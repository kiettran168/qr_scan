import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import basicSsl from '@vitejs/plugin-basic-ssl'

// basicSsl serves the dev server over HTTPS (self-signed). Phones only allow
// camera access on HTTPS pages, so this is what makes LAN testing work.
export default defineConfig({
  // Absolute asset paths so sticker addresses like /r/<id> load correctly.
  // GitHub Pages on a project path (user.github.io/repo/) sets VITE_BASE=/repo/ (done by the workflow).
  base: process.env.VITE_BASE || '/',
  plugins: [vue(), basicSsl()],
  server: { host: true },
  preview: { host: true },
})
