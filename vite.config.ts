import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      '/api': {
        target: 'https://sameday-api.demo.zitec.com',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    sourcemap: mode === "development",
  },
  base: "./",
}));
