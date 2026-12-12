export type PiScope = 'username' | 'payments' | 'wallet_address';

export interface PiAuthenticatedUser {
  uid: string;
  username?: string;
}

export interface PiAuthResult {
  accessToken: string;
  user: PiAuthenticatedUser;
}

export interface PiPaymentTransaction {
  txid: string;
  verified?: boolean;
  _link?: string;
}

export interface PiPaymentStatus {
  developer_approved: boolean;
  transaction_verified: boolean;
  developer_completed: boolean;
  cancelled: boolean;
  user_cancelled: boolean;
}

export interface PiPaymentDTO {
  identifier: string;
  user_uid: string;
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
  from_address?: string;
  to_address?: string;
  direction: 'user_to_app' | 'app_to_user';
  created_at: string;
  network?: string;
  transaction: PiPaymentTransaction | null;
  status: PiPaymentStatus;
}

export interface PiPaymentData {
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
}

export interface PiPaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void | Promise<void>;
  onReadyForServerCompletion: (paymentId: string, txid: string) => void | Promise<void>;
  onCancel: (paymentId: string) => void;
  onError: (error: Error, payment?: PiPaymentDTO) => void;
}

export interface PiSDK {
  init: (config: { version: '2.0' }) => Promise<void> | void;
  authenticate: (
    scopes: PiScope[],
    onIncompletePaymentFound: (payment: PiPaymentDTO) => void
  ) => Promise<PiAuthResult>;
  createPayment: (
    paymentData: PiPaymentData,
    callbacks: PiPaymentCallbacks
  ) => void;
}

declare global {
  interface Window {
    Pi?: PiSDK;
  }
}

export {};
