import { Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Tombol Edit & Hapus di setiap baris tabel admin. */
export function RowActions({ onEdit, onDelete, disabled }: { onEdit: () => void; onDelete: () => void; disabled?: boolean }) {
  return (
    <div className="flex space-x-2">
      <Button variant="outline" size="sm" onClick={onEdit} disabled={disabled} aria-label="Edit">
        <Edit className="w-4 h-4" />
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={onDelete}
        disabled={disabled}
        aria-label="Hapus"
        className="text-red-600 hover:text-red-800"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}
