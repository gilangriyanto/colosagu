import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { RowActions } from "@/components/admin/RowActions";
import { useAdminDelete, useAdminList, useAdminSave } from "@/api/admin";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { DonationEvent } from "@/lib/types";

type EventForm = Pick<DonationEvent, "name" | "start_date" | "end_date" | "is_active">;

const emptyForm: EventForm = { name: "", start_date: "", end_date: "", is_active: true };

export default function EventsTable() {
  const { data = [], isPending, isError, error, refetch } = useAdminList<DonationEvent>("donation-events");
  const save = useAdminSave<EventForm>("donation-events");
  const remove = useAdminDelete("donation-events");
  const [open, setOpen] = useState(false);
  const [editRow, setEditRow] = useState<DonationEvent | null>(null);
  const [form, setForm] = useState<EventForm>(emptyForm);

  const openDialog = (row: DonationEvent | null) => {
    setEditRow(row);
    // Tanggal dari API sudah berformat YYYY-MM-DD, cocok untuk <input type="date">.
    setForm(row ? { name: row.name, start_date: row.start_date, end_date: row.end_date, is_active: row.is_active } : emptyForm);
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.end_date < form.start_date) {
      toast.error("Tanggal selesai tidak boleh sebelum tanggal mulai");
      return;
    }
    try {
      await save.mutateAsync({ id: editRow?.id, payload: form });
      toast.success(editRow ? "Event berhasil diperbarui" : "Event berhasil ditambahkan");
      setOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menyimpan event"));
    }
  };

  const handleDelete = async (row: DonationEvent) => {
    if (!confirm(`Hapus event "${row.name}"?`)) return;
    try {
      await remove.mutateAsync(row.id);
      toast.success("Event berhasil dihapus");
    } catch (err) {
      // 409: event sudah punya donasi → pesan dari API menjelaskan solusinya.
      toast.error(getErrorMessage(err, "Gagal menghapus event"));
    }
  };

  const columns: ColumnDef<DonationEvent>[] = [
    { accessorKey: "name", header: "Nama Event" },
    { accessorKey: "start_date", header: "Mulai", cell: ({ row }) => formatDate(row.original.start_date) },
    { accessorKey: "end_date", header: "Selesai", cell: ({ row }) => formatDate(row.original.end_date) },
    {
      accessorKey: "is_active",
      header: "Aktif",
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs ${row.original.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
          {row.original.is_active ? "Ya" : "Tidak"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => (
        <RowActions
          onEdit={() => openDialog(row.original)}
          onDelete={() => void handleDelete(row.original)}
          disabled={remove.isPending}
        />
      ),
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap gap-2 items-center justify-between">
        <div>
          <CardTitle>Daftar Event Donasi</CardTitle>
          <CardDescription>
            Event yang aktif dan sedang berjalan (tanggal hari ini di antara mulai–selesai) dipakai untuk donasi online.
          </CardDescription>
        </div>
        <Button onClick={() => openDialog(null)} size="sm" className="gap-2">
          <Plus className="w-4 h-4" />
          Tambah
        </Button>
      </CardHeader>
      <CardContent>
        <AdminDataTable
          columns={columns}
          data={data}
          isPending={isPending}
          isError={isError}
          error={error}
          onRetry={() => void refetch()}
          emptyText="Belum ada event"
        />
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editRow ? "Edit Event" : "Tambah Event"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 mt-2">
            <div>
              <Label htmlFor="event-name">Nama Event</Label>
              <Input
                id="event-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                maxLength={255}
                required
              />
            </div>
            <div>
              <Label htmlFor="event-start">Tanggal Mulai</Label>
              <Input
                id="event-start"
                type="date"
                value={form.start_date}
                onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="event-end">Tanggal Selesai</Label>
              <Input
                id="event-end"
                type="date"
                min={form.start_date || undefined}
                value={form.end_date}
                onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))}
                required
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="event-active"
                checked={form.is_active}
                onCheckedChange={(checked) => setForm((f) => ({ ...f, is_active: checked }))}
              />
              <Label htmlFor="event-active">Aktif</Label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending ? "Menyimpan..." : "Simpan"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
