/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({test:{exclude:['e2e/**','node_modules/**']},plugins:[react()],build:{rollupOptions:{output:{manualChunks:{maps:['maplibre-gl'],charts:['d3']}}}}})
