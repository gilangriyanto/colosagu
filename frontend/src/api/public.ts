import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApiItem, BlogPost, BlogPostSummary, DonationInfo, GalleryItem, Program, Video } from "@/lib/types";

/**
 * Data untuk halaman publik. Semua diambil sekali saat halaman dibuka
 * (tanpa polling berkala), lalu di-cache oleh react-query.
 */

async function getData<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const response = await api.get<ApiItem<T>>(url, { params });
  return response.data.data;
}

export const publicKeys = {
  all: ["public"] as const,
  programs: (params: { active?: boolean }) => ["public", "programs", params] as const,
  blogPosts: (params: { limit?: number }) => ["public", "blog-posts", params] as const,
  blogPost: (id: number) => ["public", "blog-post", id] as const,
  gallery: (params: { limit?: number }) => ["public", "gallery", params] as const,
  videos: (params: { featured?: boolean; limit?: number }) => ["public", "videos", params] as const,
  donationInfo: ["public", "donation-info"] as const,
};

export function usePrograms(params: { active?: boolean } = {}) {
  return useQuery({
    queryKey: publicKeys.programs(params),
    queryFn: () => getData<Program[]>("/programs", { active: params.active ? 1 : undefined }),
  });
}

export function useBlogPosts(params: { limit?: number } = {}) {
  return useQuery({
    queryKey: publicKeys.blogPosts(params),
    queryFn: () => getData<BlogPostSummary[]>("/blog-posts", params),
  });
}

export function useBlogPost(id: number) {
  return useQuery({
    queryKey: publicKeys.blogPost(id),
    queryFn: () => getData<BlogPost>(`/blog-posts/${id}`),
    enabled: Number.isInteger(id) && id > 0,
    retry: (count, error) => !isNotFound(error) && count < 2,
  });
}

export function useGallery(params: { limit?: number } = {}) {
  return useQuery({
    queryKey: publicKeys.gallery(params),
    queryFn: () => getData<GalleryItem[]>("/gallery", params),
  });
}

export function useVideos(params: { featured?: boolean; limit?: number } = {}) {
  return useQuery({
    queryKey: publicKeys.videos(params),
    queryFn: () => getData<Video[]>("/videos", { featured: params.featured ? 1 : undefined, limit: params.limit }),
  });
}

export function useDonationInfo() {
  return useQuery({
    queryKey: publicKeys.donationInfo,
    queryFn: () => getData<DonationInfo>("/donation-info"),
  });
}

export function useCreateDonation() {
  return useMutation({
    mutationFn: async (payload: { name: string; amount: number }) => {
      const response = await api.post<ApiItem<{ order_id: string; snap_token: string }>>("/donations", payload);
      return response.data.data;
    },
  });
}

export function isNotFound(error: unknown): boolean {
  return typeof error === "object" && error !== null && "response" in error
    && (error as { response?: { status?: number } }).response?.status === 404;
}
