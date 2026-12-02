import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import savioProxy from "./server-proxy.js";

export default defineConfig({
  plugins: [react(), savioProxy()],
  server: { port: 5173, open: true },
});
