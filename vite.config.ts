import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    // A port of its own: 5173 is often taken by another project, and an e-mail
    // link pointing at the wrong port opens the wrong app. strictPort makes
    // Vite stop with a clear error instead of silently moving elsewhere.
    port: Number(process.env.PORT) || 5180,
    strictPort: true,
    // Keeps API calls same-origin in development, so VITE_API_URL only has to
    // be set for deployed builds.
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true,
        // Forward the client IP (X-Forwarded-For), as Vercel does in production:
        // the sign-in and e-mail limits are counted per IP.
        xfwd: true,
      },
    },
  },

  build: {
    // Source maps make production stack traces readable without shipping
    // the original sources to the browser.
    sourcemap: "hidden",
    rollupOptions: {
      output: {
        // Rolldown (Vite 8) only accepts the function form here.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom)[\\/]/.test(id)) {
            return "react";
          }
          // Nothing else is pinned: naming a library here would promote it
          // to a static dependency of the entry chunk.
        },
      },
    },
  },
});
