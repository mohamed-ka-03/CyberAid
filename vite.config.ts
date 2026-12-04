import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  // Chemins relatifs : le site fonctionne aussi dans un sous-dossier (GitHub Pages).
  base: './',
  plugins: [react(), tailwindcss()],
})
