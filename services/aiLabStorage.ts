import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";

export type AiLabRecordKind = "chat" | "decision" | "search" | "translation";

export interface SavedAiLabRecord {
  id: string;
  uid: string;
  kind: AiLabRecordKind;
  title: string;
  summary: string;
  createdAtMs: number;
}

const LOCAL_KEY_PREFIX = "iqro_ai_lab_saved_v1_";

function isVerifiedFirebaseUser(uid: string): boolean {
  const current = auth.currentUser;
  return Boolean(current && current.uid === uid && current.emailVerified);
}

export function loadLocalAiLabRecords(uid: string): SavedAiLabRecord[] {
  try {
    const raw = localStorage.getItem(`${LOCAL_KEY_PREFIX}${uid || "guest"}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAiLabRecords(uid: string, items: SavedAiLabRecord[]): void {
  try {
    localStorage.setItem(`${LOCAL_KEY_PREFIX}${uid || "guest"}`, JSON.stringify(items.slice(0, 40)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function listAiLabRecords(uid?: string | null): Promise<SavedAiLabRecord[]> {
  const effectiveUid = uid || "guest";
  const localItems = loadLocalAiLabRecords(effectiveUid);
  if (!uid || !isVerifiedFirebaseUser(uid)) {
    return localItems;
  }

  try {
    const colRef = collection(db, "users", uid, "aiLabItems");
    const q = query(colRef, orderBy("createdAt", "desc"), limit(25));
    const snap = await getDocs(q);
    const cloudItems: SavedAiLabRecord[] = snap.docs.map((d) => {
      const data = d.data() as {
        uid?: string;
        kind?: AiLabRecordKind;
        title?: string;
        summary?: string;
        createdAt?: { toMillis?: () => number };
      };
      return {
        id: d.id,
        uid: data.uid || uid,
        kind: data.kind || "chat",
        title: data.title || "",
        summary: data.summary || "",
        createdAtMs:
          typeof data.createdAt?.toMillis === "function" ? data.createdAt.toMillis() : Date.now(),
      };
    });
    saveLocalAiLabRecords(uid, cloudItems);
    return cloudItems;
  } catch (err) {
    console.warn("Unable to load cloud AI Lab notes, using local cache:", err);
    return localItems;
  }
}

export async function saveAiLabRecord(
  uid: string | null | undefined,
  record: { kind: AiLabRecordKind; title: string; summary: string }
): Promise<SavedAiLabRecord> {
  const effectiveUid = uid || "guest";
  const cleanTitle = record.title.trim().slice(0, 155) || "AI Lab Note";
  const cleanSummary = record.summary.trim().slice(0, 3900) || "-";
  const itemId = `item_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const newItem: SavedAiLabRecord = {
    id: itemId,
    uid: effectiveUid,
    kind: record.kind,
    title: cleanTitle,
    summary: cleanSummary,
    createdAtMs: Date.now(),
  };

  const existing = loadLocalAiLabRecords(effectiveUid);
  saveLocalAiLabRecords(effectiveUid, [newItem, ...existing]);

  if (uid && isVerifiedFirebaseUser(uid)) {
    const path = `users/${uid}/aiLabItems/${itemId}`;
    try {
      await setDoc(doc(db, "users", uid, "aiLabItems", itemId), {
        uid,
        kind: record.kind,
        title: cleanTitle,
        summary: cleanSummary,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }

  return newItem;
}

export async function deleteAiLabRecord(uid: string | null | undefined, itemId: string): Promise<void> {
  const effectiveUid = uid || "guest";
  const filtered = loadLocalAiLabRecords(effectiveUid).filter((item) => item.id !== itemId);
  saveLocalAiLabRecords(effectiveUid, filtered);

  if (uid && isVerifiedFirebaseUser(uid)) {
    const path = `users/${uid}/aiLabItems/${itemId}`;
    try {
      await deleteDoc(doc(db, "users", uid, "aiLabItems", itemId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
}
