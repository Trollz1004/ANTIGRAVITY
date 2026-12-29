import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, "REACT_APP_");
  return {
    plugins: [react()],
    resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
    // The pages still read the backend address under its original name.
    define: {
      "process.env.REACT_APP_BACKEND_URL": JSON.stringify(env.REACT_APP_BACKEND_URL ?? ""),
    },
    // ops/start-crm.sh serves this folder.
    build: { outDir: "build", emptyOutDir: true },
    server: { port: 3000 },
  };
});
