import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig(() => ({
  base: '/', // ✅ Ensures all asset URLs start with "/"

  plugins: [
    react(),
    tailwindcss()
  ],

  build: {
    outDir: 'dist', // optional — already default
    assetsDir: 'assets', // static files go to /dist/assets
    sourcemap: false, // set to true for debugging prod
    emptyOutDir: true,
  },

  server: {
    host: '0.0.0.0',
    port: 8080,
    strictPort: true,
    cors: true,
    hmr: {
      protocol: 'ws',
      host: 'localhost',
    },
  },
}))