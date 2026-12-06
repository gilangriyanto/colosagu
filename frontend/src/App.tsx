import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoadingState } from "@/components/states/QueryStates";
import { AuthProvider } from "@/contexts/AuthProvider";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import BlogListPage from "./components/BlogListPage";
import BlogDetailPage from "./components/BlogDetailPage";
import AllPrograms from "./components/AllPrograms";
import GalleryPage from "./components/GalleryPage";

// Halaman admin (termasuk editor artikel) dimuat terpisah, hanya saat dibuka,
// supaya pengunjung biasa tidak perlu mengunduh kodenya.
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data dianggap segar 1 menit; tidak ada refetch otomatis/polling.
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <Suspense fallback={<LoadingState fullScreen />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/blog" element={<BlogListPage />} />
              <Route path="/artikel/:id" element={<BlogDetailPage />} />
              <Route path="/programs" element={<AllPrograms />} />
              <Route path="/gallery" element={<GalleryPage />} />

              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
