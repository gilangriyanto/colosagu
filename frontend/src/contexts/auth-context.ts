import { createContext } from "react";
import type { User } from "@/lib/types";

export interface AuthContextValue {
  /** Admin yang sedang login, atau null. */
  user: User | null;
  /** true selama token yang tersimpan sedang dicek ke server. */
  isLoading: boolean;
  /** Melempar error (dari API) kalau login gagal. */
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
