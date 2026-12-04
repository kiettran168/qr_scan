import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import basicSsl from '@vitejs/plugin-basic-ssl'

// basicSsl serves the dev server over HTTPS (self-signed). Phones only allow
// camera access on HTTPS pages, so this is what makes LAN testing work.
export default defineConfig({
  base: './', // relative paths: the build works on any static host / subfolder
  plugins: [vue(), basicSsl()],
  server: { host: true },
  preview: { host: true },
})
