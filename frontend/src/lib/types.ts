// Bentuk data yang dikirim API backend (lihat backend/app/Http/Resources).

export interface ApiItem<T> {
  data: T;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export const PROGRAM_ICONS = ["Sprout", "BookOpen", "Users", "TreePine", "Leaf", "Heart", "Globe", "Target"] as const;
export type ProgramIcon = (typeof PROGRAM_ICONS)[number];

export const PROGRAM_STATUSES = ["Aktif", "Berkelanjutan", "Ekspansi", "Prioritas", "Pengembangan"] as const;

export interface Program {
  id: number;
  title: string;
  description: string;
  icon: string;
  status: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BlogPostSummary {
  id: number;
  title: string;
  excerpt: string;
  author: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface BlogPost extends BlogPostSummary {
  /** HTML yang sudah dibersihkan (disanitasi) oleh server. */
  content: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  /** URL lengkap dari API — jangan dirakit manual di frontend. */
  url: string;
  created_at: string;
  updated_at: string;
}

export interface Video {
  id: number;
  title: string;
  description: string | null;
  youtube_url: string;
  thumbnail_url: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface DonationEvent {
  id: number;
  name: string;
  /** YYYY-MM-DD */
  start_date: string;
  /** YYYY-MM-DD */
  end_date: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Donation {
  id: number;
  order_id: string;
  name: string;
  amount: number;
  status: string;
  payment_type: string | null;
  paid_at: string | null;
  donation_event_id: number;
  event_name?: string | null;
  created_at: string;
}

/** GET /donation-info. Saat payment_enabled=false, field midtrans/total/min tidak dikirim. */
export interface DonationInfo {
  payment_enabled: boolean;
  active_event: DonationEvent | null;
  midtrans?: { client_key: string; snap_js_url: string };
  total_collected?: number;
  min_amount?: number;
}
