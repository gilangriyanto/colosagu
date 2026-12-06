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
import { Editor } from "@/components/blocks/editor-00/editor";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { RowActions } from "@/components/admin/RowActions";
import { useAdminDelete, useAdminList, useAdminSave } from "@/api/admin";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { BlogPost } from "@/lib/types";

type BlogPostForm = Pick<BlogPost, "title" | "excerpt" | "content" | "author" | "is_published">;

const emptyForm: BlogPostForm = { title: "", excerpt: "", content: "", author: "Colo Sagu Team", is_published: true };

/** true kalau HTML editor tidak berisi teks maupun gambar. */
const isEmptyHtml = (html: string) =>
  !/<img\b/i.test(html) && html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim() === "";

export default function BlogPostsTable() {
  const { data: blogPosts = [], isPending, isError, error, refetch } = useAdminList<BlogPost>("blog-posts");
  const save = useAdminSave<BlogPostForm>("blog-posts");
  const remove = useAdminDelete("blog-posts");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [formData, setFormData] = useState<BlogPostForm>(emptyForm);
  // Dipakai sebagai "key" supaya editor dibuat ulang dengan isi yang benar setiap dialog dibuka.
  const [editorKey, setEditorKey] = useState(0);

  const openDialog = (post: BlogPost | null) => {
    setEditingPost(post);
    setFormData(post ? {
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      author: post.author,
      is_published: post.is_published,
    } : emptyForm);
    setEditorKey((key) => key + 1);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEmptyHtml(formData.content)) {
      toast.error("Isi artikel tidak boleh kosong");
      return;
    }
    try {
      await save.mutateAsync({ id: editingPost?.id, payload: formData });
      toast.success(editingPost ? "Artikel berhasil diperbarui" : "Artikel berhasil ditambahkan");
      setIsDialogOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menyimpan artikel"));
    }
  };

  const handleDelete = async (post: BlogPost) => {
    if (!confirm(`Hapus artikel "${post.title}"?`)) return;
    try {
      await remove.mutateAsync(post.id);
      toast.success("Artikel berhasil dihapus");
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menghapus artikel"));
    }
  };

  const columns: ColumnDef<BlogPost>[] = [
    {
      accessorKey: "title",
      header: "Judul Artikel",
      cell: ({ row }) => <p className="max-w-xs font-medium truncate">{row.original.title}</p>,
    },
    {
      accessorKey: "excerpt",
      header: "Ringkasan",
      cell: ({ row }) => <p className="max-w-xs text-sm text-muted-foreground line-clamp-2">{row.original.excerpt}</p>,
    },
    { accessorKey: "author", header: "Penulis", cell: ({ row }) => <span className="text-sm">{row.original.author}</span> },
    {
      accessorKey: "is_published",
      header: "Dipublikasi",
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs ${row.original.is_published ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
          {row.original.is_published ? "Ya" : "Draft"}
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
        <h2 className="text-2xl font-bold">Manajemen Blog Colo</h2>
        <Button onClick={() => openDialog(null)}>
          <Plus className="w-4 h-4 mr-2" />
          Tambah Artikel
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPost ? "Edit Artikel" : "Tambah Artikel Baru"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <Label htmlFor="title">Judul Artikel *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                maxLength={255}
                required
              />
            </div>

            <div>
              <Label htmlFor="excerpt">Ringkasan *</Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                rows={3}
                maxLength={1000}
                placeholder="Ringkasan singkat artikel (tampil di daftar artikel)..."
                required
              />
            </div>

            <div>
              <span className="text-sm font-medium leading-none">Isi Artikel *</span>
              <div className="mt-2 lexical-editor">
                <Editor
                  key={editorKey}
                  initialHtml={editingPost?.content}
                  onHtmlChange={(html) => setFormData((prev) => ({ ...prev, content: html }))}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="author">Penulis</Label>
              <Input
                id="author"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                maxLength={100}
                placeholder="Colo Sagu Team"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_published"
                checked={formData.is_published}
                onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
              />
              <Label htmlFor="is_published">Publikasikan artikel (kalau mati, tersimpan sebagai draft)</Label>
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "Menyimpan..." : editingPost ? "Update" : "Simpan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AdminDataTable
        columns={columns}
        data={blogPosts}
        isPending={isPending}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        emptyText="Belum ada artikel"
      />
    </div>
  );
}
