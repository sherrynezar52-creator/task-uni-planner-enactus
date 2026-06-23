import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Ignore files with spaces in their name (the stray AI backup file)
      ignored: ['**/* *.jsx', '**/* *.js', '**/* *.tsx'],
    },
  },
})
