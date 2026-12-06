import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { RowActions } from "@/components/admin/RowActions";
import { useAdminDelete, useAdminList, useAdminSave } from "@/api/admin";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { GalleryItem } from "@/lib/types";

const MAX_SIZE_MB = 5;
const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp";

export default function GalleryTable() {
  const { data = [], isPending, isError, error, refetch } = useAdminList<GalleryItem>("gallery");
  const save = useAdminSave<FormData>("gallery");
  const remove = useAdminDelete("gallery");
  const [open, setOpen] = useState(false);
  const [editRow, setEditRow] = useState<GalleryItem | null>(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  // Pratinjau file yang dipilih (dibuat di browser, belum di-upload).
  // URL lama baru dilepas SETELAH gambar baru tampil, supaya tidak ada gambar rusak sesaat.
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const openDialog = (row: GalleryItem | null) => {
    setEditRow(row);
    setTitle(row?.title ?? "");
    setFile(null);
    setOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (selected && selected.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`File terlalu besar. Maksimal ${MAX_SIZE_MB} MB.`);
      e.target.value = "";
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editRow && !file) {
      toast.error("Pilih gambar terlebih dahulu");
      return;
    }
    const formData = new FormData();
    formData.append("title", title);
    if (file) formData.append("image", file);

    try {
      await save.mutateAsync({ id: editRow?.id, payload: formData });
      toast.success(editRow ? "Foto berhasil diperbarui" : "Foto berhasil ditambahkan");
      setOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menyimpan foto"));
    }
  };

  const handleDelete = async (row: GalleryItem) => {
    if (!confirm(`Hapus foto "${row.title}"? File gambarnya juga akan dihapus.`)) return;
    try {
      await remove.mutateAsync(row.id);
      toast.success("Foto berhasil dihapus");
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menghapus foto"));
    }
  };

  const columns: ColumnDef<GalleryItem>[] = [
    { accessorKey: "title", header: "Judul" },
    {
      accessorKey: "url",
      header: "Gambar",
      enableSorting: false,
      cell: ({ row }) => <img src={row.original.url} alt={row.original.title} loading="lazy" className="h-12 w-16 object-cover rounded" />,
    },
    { accessorKey: "created_at", header: "Tanggal", cell: ({ row }) => formatDate(row.original.created_at) },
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

  const shownImage = previewUrl ?? editRow?.url;

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap gap-2 items-center justify-between">
        <div>
          <CardTitle>Galeri Foto</CardTitle>
          <CardDescription>Format JPG, PNG, atau WEBP, maksimal {MAX_SIZE_MB} MB.</CardDescription>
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
          emptyText="Belum ada foto"
        />
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editRow ? "Edit Foto" : "Tambah Foto"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 mt-2">
            <div>
              <Label htmlFor="gallery-title">Judul</Label>
              <Input
                id="gallery-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={255}
                required
              />
            </div>
            <div>
              <Label htmlFor="gallery-image">
                Gambar {editRow ? "(kosongkan kalau tidak diganti)" : "*"}
              </Label>
              <input
                id="gallery-image"
                type="file"
                accept={ACCEPTED_TYPES}
                onChange={handleFileChange}
                className="block w-full text-sm mt-1"
              />
              {shownImage && (
                <img src={shownImage} alt="Pratinjau" className="h-24 mt-2 rounded border object-cover" />
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "Mengupload..." : "Simpan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
