
import React, { useState, useContext, useEffect, ReactNode } from 'react';
import { Ayah, Surah } from '../types';
import { triggerHaptic } from '../utils/haptics';
import { auth } from '../services/firebase';
import { pushBookmarkToCloud, removeBookmarkFromCloud } from '../services/firebaseSyncService';
import { getSingletonContext } from '../utils/singletonContext';

export interface BookmarkedAyah extends Ayah {
  surahNumber: number;
  surahName: string;
}

interface BookmarkContextType {
  bookmarks: BookmarkedAyah[];
  addBookmark: (ayah: Ayah, surah: Surah) => void;
  removeBookmark: (ayahNumberInQuran: number) => void;
  isBookmarked: (ayahNumberInQuran: number) => boolean;
}

const BookmarkContext = getSingletonContext<BookmarkContextType | undefined>('bookmark', undefined);

export const BookmarkProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [bookmarks, setBookmarks] = useState<BookmarkedAyah[]>([]);

  useEffect(() => {
    const loadFromStorage = () => {
      try {
        const storedBookmarks = localStorage.getItem('quran_bookmarks');
        if (storedBookmarks) {
          const parsed = JSON.parse(storedBookmarks);
          if (Array.isArray(parsed)) {
            setBookmarks(prev =>
              JSON.stringify(prev) === JSON.stringify(parsed) ? prev : parsed
            );
          }
        } else {
          setBookmarks(prev => (prev.length === 0 ? prev : []));
        }
      } catch (error) {
        console.error("Failed to parse bookmarks from localStorage", error);
        setBookmarks(prev => (prev.length === 0 ? prev : []));
      }
    };
    loadFromStorage();
    window.addEventListener('iqro-sync-updated', loadFromStorage);
    return () => window.removeEventListener('iqro-sync-updated', loadFromStorage);
  }, []);

  const saveBookmarks = (updatedBookmarks: BookmarkedAyah[]) => {
    setBookmarks(updatedBookmarks);
    try {
      localStorage.setItem('quran_bookmarks', JSON.stringify(updatedBookmarks));
      localStorage.setItem('iqro_last_sync_at', new Date().toISOString());
      queueMicrotask(() => {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('iqro-sync-updated'));
        }
      });
    } catch {
      // Ignore storage errors
    }
  };

  const addBookmark = (ayah: Ayah, surah: Surah) => {
    if (isBookmarked(ayah.number)) return;
    const newBookmark: BookmarkedAyah = {
      ...ayah,
      surahNumber: surah.number,
      surahName: surah.englishName
    };
    const updatedBookmarks = [...bookmarks, newBookmark].sort((a,b) => a.number - b.number);
    saveBookmarks(updatedBookmarks);
    if (auth.currentUser && auth.currentUser.emailVerified) {
      void pushBookmarkToCloud(auth.currentUser, newBookmark).catch(() => undefined);
    }
    triggerHaptic('success');
  };

  const removeBookmark = (ayahNumberInQuran: number) => {
    const updatedBookmarks = bookmarks.filter(bm => bm.number !== ayahNumberInQuran);
    saveBookmarks(updatedBookmarks);
    if (auth.currentUser && auth.currentUser.emailVerified) {
      void removeBookmarkFromCloud(auth.currentUser, ayahNumberInQuran).catch(() => undefined);
    }
  };

  const isBookmarked = (ayahNumberInQuran: number): boolean => {
    return bookmarks.some(bm => bm.number === ayahNumberInQuran);
  };

  return (
    <BookmarkContext.Provider value={{ bookmarks, addBookmark, removeBookmark, isBookmarked }}>
      {children}
    </BookmarkContext.Provider>
  );
};

export const useBookmarks = (): BookmarkContextType => {
  const context = useContext(BookmarkContext);
  if (context === undefined) {
    throw new Error('useBookmarks must be used within a BookmarkProvider');
  }
  return context;
};
