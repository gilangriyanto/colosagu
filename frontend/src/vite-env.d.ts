/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Alamat API backend, contoh: https://api.colosagu.id/api */
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Midtrans Snap (dimuat dinamis dari snap_js_url hanya saat donasi online aktif). */
interface MidtransSnapCallbacks {
  onSuccess?: (result: unknown) => void;
  onPending?: (result: unknown) => void;
  onError?: (result: unknown) => void;
  onClose?: () => void;
}

interface Window {
  snap?: {
    pay: (token: string, callbacks?: MidtransSnapCallbacks) => void;
  };
}
