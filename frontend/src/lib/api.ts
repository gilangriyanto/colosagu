import axios, { AxiosError } from "axios";

/**
 * Satu-satunya pintu frontend ke backend.
 * Alamat API diambil dari VITE_API_URL (file .env), contoh: https://api.colosagu.id/api
 */
const baseURL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

if (!baseURL) {
  // Gagal dengan jelas saat build/dev kalau .env lupa diisi.
  throw new Error("VITE_API_URL belum diisi. Salin frontend/.env.example menjadi .env lalu isi alamat API.");
}

const TOKEN_KEY = "colosagu_admin_token";

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Event yang dikirim saat token ditolak server (kedaluwarsa / dicabut). */
export const UNAUTHORIZED_EVENT = "colosagu:unauthorized";

export const api = axios.create({
  baseURL,
  headers: { Accept: "application/json" },
  timeout: 20_000,
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const sentToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && sentToken) {
      tokenStorage.clear();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  },
);

interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}

/** Ambil pesan error yang bisa dibaca manusia dari respons API. */
export function getErrorMessage(error: unknown, fallback = "Terjadi kesalahan. Silakan coba lagi."): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const body = error.response?.data;
    const firstFieldError = body?.errors ? Object.values(body.errors)[0]?.[0] : undefined;
    if (firstFieldError) return firstFieldError;
    if (body?.message) return body.message;
    if (!error.response) return "Tidak bisa terhubung ke server. Periksa koneksi internet Anda.";
  }
  return fallback;
}
