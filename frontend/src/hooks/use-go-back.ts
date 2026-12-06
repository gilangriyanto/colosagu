import { useNavigate } from "react-router-dom";

/** Kembali ke halaman sebelumnya; kalau dibuka langsung dari link, ke beranda. */
export function useGoBack(fallback = "/") {
  const navigate = useNavigate();
  return () => {
    const hasHistory = (window.history.state as { idx?: number } | null)?.idx;
    if (hasHistory) navigate(-1);
    else navigate(fallback);
  };
}
