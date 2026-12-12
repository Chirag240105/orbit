/// <reference types="vitest" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
<<<<<<< HEAD
  server: { port: 5173, proxy: { "/api": "http://127.0.0.1:8000" } },
  test: { environment: "jsdom", setupFiles: ["./tests/setup.ts"], globals: true, include: ["tests/**/*.test.{ts,tsx}"] },
=======
  server: { port: 5173, proxy: { "/api": "http://127.0.0.1:8000", "/ws": { target: "ws://127.0.0.1:8000", ws: true } } },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three", "@react-three/fiber", "@react-three/drei"],
          mediapipe: ["@mediapipe/tasks-vision"],
          vendor: ["react", "react-dom", "react-router-dom", "@tanstack/react-query"],
        },
      },
    },
  },
  test: { environment: "jsdom", setupFiles: ["./tests/setup.ts"], globals: true },
>>>>>>> bf89046a12c9dc0b1bcd6809d32a60b527b6d772
});
