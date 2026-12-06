import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchMe, loginRequest, logoutRequest } from "@/api/auth";
import { tokenStorage, UNAUTHORIZED_EVENT } from "@/lib/api";
import type { User } from "@/lib/types";
import { AuthContext } from "./auth-context";

/**
 * Menyimpan status login admin.
 * - Saat aplikasi dibuka, token yang tersimpan dicek ke server (GET /auth/me).
 * - Kalau server menolak token (401) kapan pun, admin otomatis logout
 *   dan ProtectedRoute mengarahkan ke halaman login.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(() => tokenStorage.get() !== null);

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    queryClient.removeQueries({ queryKey: ["admin"] });
  }, [queryClient]);

  useEffect(() => {
    if (!tokenStorage.get()) return;

    let cancelled = false;
    fetchMe()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        if (!cancelled) clearSession();
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  useEffect(() => {
    const onUnauthorized = () => {
      clearSession();
      toast.error("Sesi login sudah berakhir. Silakan login lagi.");
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [clearSession]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest(email, password);
    tokenStorage.set(result.token);
    setUser(result.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Token mungkin sudah tidak berlaku; tetap bersihkan sesi di browser.
    }
    clearSession();
  }, [clearSession]);

  const value = useMemo(() => ({ user, isLoading, login, logout }), [user, isLoading, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
