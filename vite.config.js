import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    // ── Dev Proxy ──────────────────────────────────────────
    // في التطوير: Vite يوجه /api → Express (port 3001)
    // في الإنتاج: Express يخدم كل شي من نفس المنفذ
    // ──────────────────────────────────────────────────────
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    outDir: "dist",
    minify: "terser",
    sourcemap: false,
  },
});
