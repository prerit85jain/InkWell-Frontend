import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      // Auth service (includes OAuth2 flows)
      '/auth':                    { target: 'http://localhost:8081', changeOrigin: true },
      '/oauth2':                  { target: 'http://localhost:8081', changeOrigin: true },
      '/login/oauth2':            { target: 'http://localhost:8081', changeOrigin: true },
      // Post service
      '/posts':                   { target: 'http://localhost:8082', changeOrigin: true },
      // Comment service
      '/comments':                { target: 'http://localhost:8083', changeOrigin: true },
      // Category & Tag service
      '/categories':              { target: 'http://localhost:8084', changeOrigin: true },
      '/tags':                    { target: 'http://localhost:8084', changeOrigin: true },
      // Media service
      '/media':                   { target: 'http://localhost:8085', changeOrigin: true },
      // Newsletter service
      '/newsletter':              { target: 'http://localhost:8086', changeOrigin: true },
      // Notification service
      '/notifications':           { target: 'http://localhost:8087', changeOrigin: true },
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor:  ['react', 'react-dom', 'react-router-dom'],
          query:   ['react-query'],
          ui:      ['react-toastify', 'date-fns', 'lucide-react'],
        }
      }
    }
  }
})
