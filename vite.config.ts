import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Base './' memastikan asset berjalan lancar di GitHub Pages sub-path maupun custom domain.
export default defineConfig({
  plugins: [react()],
  base: './',
})
