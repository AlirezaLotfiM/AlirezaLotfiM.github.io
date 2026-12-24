import { fileURLToPath, URL } from 'node:url'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const require = createRequire(import.meta.url)
const pkg = require('./package.json')

// The font host only accepts the public site origin. Keep the local copy out of dist.
function serveLocalFont(server) {
  server.middlewares.use('/fonts/PeydaWebVF.woff2', async (_req, res) => {
    try {
      const bytes = await readFile(new URL('./node_modules/PeydaWebVF.woff2', import.meta.url))
        .catch(async () => {
          const response = await fetch('https://portfolio-data.alirezalotfimoghaddam.ir/Fonts/PeydaWebVF.woff2')
          if (!response.ok) throw new Error('Font unavailable')
          return Buffer.from(await response.arrayBuffer())
        })
      res.writeHead(200, { 'Content-Type': 'font/woff2', 'Cache-Control': 'max-age=86400' })
      res.end(bytes)
    } catch {
      res.writeHead(503).end()
    }
  })
}

// https://vitejs.dev/config/
export default defineConfig({
  base: '/', // <--- این خط خیلی مهمه!
  plugins: [vue({ template: { compilerOptions: { comments: false } } }), {
    name: 'local-portfolio-font',
    configureServer: serveLocalFont,
    configurePreviewServer: serveLocalFont
  }],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version)
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/@vue/') || id.includes('/node_modules/vue/')) return 'vue-runtime'
        }
      }
    }
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true
  },
})
