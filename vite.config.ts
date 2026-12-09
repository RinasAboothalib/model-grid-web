import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "node:path"

// Deployed on Vercel at root, so serve assets from /.
export default defineConfig({
  base: "/",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
})
