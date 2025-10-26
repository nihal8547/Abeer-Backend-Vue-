import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Separate Firebase into its own chunk
          firebase: ['firebase/app', 'firebase/firestore', 'firebase/auth', 'firebase/storage'],
          // Separate Vue ecosystem
          vue: ['vue', 'vue-router'],
          // Separate UI libraries
          ui: ['lucide-vue-next'],
          // Separate utility libraries
          utils: ['xlsx']
        }
      }
    },
    chunkSizeWarningLimit: 1000,
    target: 'es2015',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  },
  optimizeDeps: {
    include: [
      'firebase/app',
      'firebase/firestore', 
      'firebase/auth',
      'firebase/storage',
      'vue',
      'vue-router',
      'lucide-vue-next',
      'xlsx'
    ]
  }
})
