/// <reference types="node" />
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const serverHosts = env.SERVER_ALLOWED_HOSTS
    ? env.SERVER_ALLOWED_HOSTS.split(",").map((h) => h.trim()).filter(Boolean)
    : undefined;
  const previewHosts = env.VITE_ALLOWED_HOSTS
    ? env.VITE_ALLOWED_HOSTS.split(",").map((h) => h.trim()).filter(Boolean)
    : undefined;

  return {
    base: "/",
    plugins: [react()],
    server: serverHosts ? { allowedHosts: serverHosts } : undefined,
    preview: previewHosts ? { allowedHosts: previewHosts } : undefined,
  };
});
