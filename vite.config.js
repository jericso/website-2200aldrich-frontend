import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Content-Security-Policy for production builds. Applied only at build time
// because the Vite dev server injects inline scripts for hot reloading.
// Note: frame-ancestors and other header-only directives must be set on the
// web server; they are ignored in a <meta> tag.
const getCsp = (streamBaseUrl) => [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'", // react-bootstrap sets inline styles
  "img-src 'self' data:", // Bootstrap uses data: SVGs for icons
  "font-src 'self'",
  "connect-src 'self'",
  `frame-src ${new URL(streamBaseUrl).origin}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const cspPlugin = (streamBaseUrl) => ({
  name: 'inject-csp',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: getCsp(streamBaseUrl) },
      injectTo: 'head-prepend',
    },
  ],
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    cspPlugin(loadEnv(mode, process.cwd()).VITE_STREAM_BASE_URL),
  ],
  server: {
    // Forward API calls to website-2200aldrich-backend during development.
    proxy: {
      '/api': {
        target: 'http://localhost:3006',
        changeOrigin: true,
      },
    },
  },
}))
