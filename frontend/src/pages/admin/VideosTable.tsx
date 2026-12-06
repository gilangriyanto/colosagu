import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { RowActions } from "@/components/admin/RowActions";
import { useAdminDelete, useAdminList, useAdminSave } from "@/api/admin";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Video } from "@/lib/types";

interface VideoForm {
  title: string;
  description: string;
  youtube_url: string;
  thumbnail_url: string;
  is_featured: boolean;
}

const emptyForm: VideoForm = { title: "", description: "", youtube_url: "", thumbnail_url: "", is_featured: false };

export default function VideosTable() {
  const { data: videos = [], isPending, isError, error, refetch } = useAdminList<Video>("videos");
  const save = useAdminSave<Omit<VideoForm, "description" | "thumbnail_url"> & { description: string | null; thumbnail_url: string | null }>("videos");
  const remove = useAdminDelete("videos");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [formData, setFormData] = useState<VideoForm>(emptyForm);

  const openDialog = (video: Video | null) => {
    setEditingVideo(video);
    setFormData(video ? {
      title: video.title,
      description: video.description ?? "",
      youtube_url: video.youtube_url,
      thumbnail_url: video.thumbnail_url ?? "",
      is_featured: video.is_featured,
    } : emptyForm);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save.mutateAsync({
        id: editingVideo?.id,
        payload: {
          ...formData,
          description: formData.description.trim() || null,
          thumbnail_url: formData.thumbnail_url.trim() || null,
        },
      });
      toast.success(editingVideo ? "Video berhasil diperbarui" : "Video berhasil ditambahkan");
      setIsDialogOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menyimpan video"));
    }
  };

  const handleDelete = async (video: Video) => {
    if (!confirm(`Hapus video "${video.title}"?`)) return;
    try {
      await remove.mutateAsync(video.id);
      toast.success("Video berhasil dihapus");
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menghapus video"));
    }
  };

  const columns: ColumnDef<Video>[] = [
    {
      accessorKey: "title",
      header: "Judul",
      cell: ({ row }) => <p className="max-w-xs font-medium truncate">{row.original.title}</p>,
    },
    {
      accessorKey: "youtube_url",
      header: "Link YouTube",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <a
            href={row.original.youtube_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Buka di YouTube"
            className="text-blue-600 hover:text-blue-800"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
          <span className="text-xs text-gray-500 truncate max-w-32">{row.original.youtube_url}</span>
        </div>
      ),
    },
    {
      accessorKey: "is_featured",
      header: "Featured",
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs ${row.original.is_featured ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
          {row.original.is_featured ? "Ya" : "Tidak"}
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
        <h2 className="text-2xl font-bold">Manajemen Video Channel</h2>
        <Button onClick={() => openDialog(null)}>
          <Plus className="w-4 h-4 mr-2" />
          Tambah Video
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingVideo ? "Edit Video" : "Tambah Video Baru"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Judul Video *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  maxLength={255}
                  required
                />
              </div>
              <div>
                <Label htmlFor="youtube_url">URL YouTube *</Label>
                <Input
                  id="youtube_url"
                  type="url"
                  value={formData.youtube_url}
                  onChange={(e) => setFormData({ ...formData, youtube_url: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                maxLength={5000}
              />
            </div>

            <div>
              <Label htmlFor="thumbnail_url">URL Thumbnail</Label>
              <Input
                id="thumbnail_url"
                type="url"
                value={formData.thumbnail_url}
                onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
                placeholder="https://img.youtube.com/vi/..."
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_featured"
                checked={formData.is_featured}
                onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
              />
              <Label htmlFor="is_featured">Video Unggulan (tampil di halaman depan)</Label>
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "Menyimpan..." : editingVideo ? "Update" : "Simpan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AdminDataTable
        columns={columns}
        data={videos}
        isPending={isPending}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        emptyText="Belum ada video"
      />
    </div>
  );
}
