import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
// Alamat API diatur lewat VITE_API_URL di file .env (bukan proxy di sini).
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // React & router dipisah ke file sendiri (jarang berubah → awet di cache browser).
        // Library lain dibiarkan diatur Vite, supaya kode khusus admin (editor,
        // tabel) tetap di chunk admin dan tidak diunduh pengunjung biasa.
        manualChunks(id) {
          if (/node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|@remix-run)[\\/]/.test(id)) {
            return "react";
          }
          return undefined;
        },
      },
    },
  },
});
