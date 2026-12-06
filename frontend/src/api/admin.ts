import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApiItem } from "@/lib/types";
import { publicKeys } from "./public";

/** Nama resource di /api/admin/... */
export type AdminResource = "programs" | "blog-posts" | "gallery" | "videos" | "donation-events" | "donations";

const adminKey = (resource: AdminResource) => ["admin", resource] as const;

export function useAdminList<T>(resource: AdminResource) {
  return useQuery({
    queryKey: adminKey(resource),
    queryFn: async () => (await api.get<ApiItem<T[]>>(`/admin/${resource}`)).data.data,
  });
}

/** Setelah data admin berubah, segarkan daftar admin & semua data halaman publik. */
function useInvalidate(resource: AdminResource) {
  const queryClient = useQueryClient();
  return () => Promise.all([
    queryClient.invalidateQueries({ queryKey: adminKey(resource) }),
    queryClient.invalidateQueries({ queryKey: publicKeys.all }),
  ]);
}

/**
 * Tambah (tanpa id) atau ubah (dengan id).
 * FormData (upload file) diubah dikirim sebagai POST + _method=PUT,
 * karena PHP tidak membaca file pada request PUT multipart.
 */
export function useAdminSave<TPayload extends object | FormData, TResult = unknown>(resource: AdminResource) {
  const invalidate = useInvalidate(resource);
  return useMutation({
    mutationFn: async ({ id, payload }: { id?: number; payload: TPayload }) => {
      const url = id ? `/admin/${resource}/${id}` : `/admin/${resource}`;
      if (payload instanceof FormData) {
        if (id) payload.append("_method", "PUT");
        return (await api.post<ApiItem<TResult>>(url, payload)).data.data;
      }
      const request = id ? api.put<ApiItem<TResult>>(url, payload) : api.post<ApiItem<TResult>>(url, payload);
      return (await request).data.data;
    },
    onSuccess: invalidate,
  });
}

export function useAdminDelete(resource: AdminResource) {
  const invalidate = useInvalidate(resource);
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/${resource}/${id}`);
    },
    onSuccess: invalidate,
  });
}

/** Upload gambar di dalam artikel. Mengembalikan URL lengkap dari API. */
export async function uploadBlogImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);
  const response = await api.post<ApiItem<{ url: string }>>("/admin/blog-images", formData);
  return response.data.data.url;
}
