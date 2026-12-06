import type { ReactNode } from "react";
import { AlertTriangle, Inbox, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api";

/** Tampilan standar saat data sedang dimuat. */
export function LoadingState({ message = "Memuat data...", fullScreen = false }: { message?: string; fullScreen?: boolean }) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 text-muted-foreground ${fullScreen ? "min-h-screen" : "py-16"}`}
    >
      <Loader2 className="h-8 w-8 animate-spin text-forest" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

/** Tampilan standar saat data berhasil dimuat tapi kosong. */
export function EmptyState({ title, description, icon }: { title: string; description?: string; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest/10 text-forest">
        {icon ?? <Inbox className="h-7 w-7" />}
      </div>
      <p className="text-lg font-semibold text-foreground">{title}</p>
      {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}

/** Tampilan standar saat data gagal dimuat, dengan tombol coba lagi. */
export function ErrorState({ error, onRetry, title = "Data gagal dimuat" }: { error?: unknown; onRetry?: () => void; title?: string }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <p className="text-lg font-semibold text-foreground">{title}</p>
      <p className="max-w-md text-sm text-muted-foreground">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Coba lagi
        </Button>
      )}
    </div>
  );
}
