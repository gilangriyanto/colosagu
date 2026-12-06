import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { RowActions } from "@/components/admin/RowActions";
import { useAdminDelete, useAdminList, useAdminSave } from "@/api/admin";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { PROGRAM_STATUSES, type Program } from "@/lib/types";

const iconOptions = [
  { value: "Sprout", label: "Sprout (Tunas)" },
  { value: "BookOpen", label: "BookOpen (Buku)" },
  { value: "Users", label: "Users (Pengguna)" },
  { value: "TreePine", label: "TreePine (Pohon)" },
  { value: "Leaf", label: "Leaf (Daun)" },
  { value: "Heart", label: "Heart (Hati)" },
  { value: "Globe", label: "Globe (Dunia)" },
  { value: "Target", label: "Target (Sasaran)" },
];

const statusColors: Record<string, string> = {
  Aktif: "bg-green-100 text-green-800",
  Berkelanjutan: "bg-blue-100 text-blue-800",
  Ekspansi: "bg-orange-100 text-orange-800",
};

type ProgramForm = Pick<Program, "title" | "description" | "icon" | "status" | "is_active">;

const emptyForm: ProgramForm = { title: "", description: "", icon: "", status: "Aktif", is_active: true };

export default function ProgramsTable() {
  const { data: programs = [], isPending, isError, error, refetch } = useAdminList<Program>("programs");
  const save = useAdminSave<ProgramForm>("programs");
  const remove = useAdminDelete("programs");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [formData, setFormData] = useState<ProgramForm>(emptyForm);

  const openDialog = (program: Program | null) => {
    setEditingProgram(program);
    setFormData(program ? {
      title: program.title,
      description: program.description,
      icon: program.icon,
      status: program.status,
      is_active: program.is_active,
    } : emptyForm);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.icon) {
      toast.error("Pilih icon program terlebih dahulu");
      return;
    }
    try {
      await save.mutateAsync({ id: editingProgram?.id, payload: formData });
      toast.success(editingProgram ? "Program berhasil diperbarui" : "Program berhasil ditambahkan");
      setIsDialogOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menyimpan program"));
    }
  };

  const handleDelete = async (program: Program) => {
    if (!confirm(`Hapus program "${program.title}"?`)) return;
    try {
      await remove.mutateAsync(program.id);
      toast.success("Program berhasil dihapus");
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menghapus program"));
    }
  };

  const columns: ColumnDef<Program>[] = [
    {
      accessorKey: "title",
      header: "Judul Program",
      cell: ({ row }) => <p className="max-w-xs font-medium truncate">{row.original.title}</p>,
    },
    {
      accessorKey: "description",
      header: "Deskripsi",
      cell: ({ row }) => <p className="max-w-xs text-sm text-muted-foreground line-clamp-2">{row.original.description}</p>,
    },
    {
      accessorKey: "icon",
      header: "Icon",
      cell: ({ row }) => <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{row.original.icon}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs ${statusColors[row.original.status] ?? "bg-purple-100 text-purple-800"}`}>
          {row.original.status}
        </span>
      ),
    },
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
      accessorKey: "created_at",
      header: "Tanggal Dibuat",
      cell: ({ row }) => <span className="text-sm">{formatDate(row.original.created_at)}</span>,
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
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 justify-between items-center">
        <h2 className="text-2xl font-bold">Manajemen Aksi Colo Sagu</h2>
        <Button onClick={() => openDialog(null)}>
          <Plus className="w-4 h-4 mr-2" />
          Tambah Program
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingProgram ? "Edit Program" : "Tambah Program Baru"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <Label htmlFor="title">Judul Program *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                maxLength={255}
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Deskripsi *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                maxLength={5000}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="icon">Icon *</Label>
                <Select value={formData.icon} onValueChange={(value) => setFormData({ ...formData, icon: value })}>
                  <SelectTrigger id="icon">
                    <SelectValue placeholder="Pilih icon" />
                  </SelectTrigger>
                  <SelectContent>
                    {iconOptions.map((icon) => (
                      <SelectItem key={icon.value} value={icon.value}>{icon.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROGRAM_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">Program Aktif</Label>
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "Menyimpan..." : editingProgram ? "Update" : "Simpan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AdminDataTable
        columns={columns}
        data={programs}
        isPending={isPending}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        emptyText="Belum ada program"
      />
    </div>
  );
}
