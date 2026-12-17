import track from './api/track.js'
import vercel from './vercel.json'
import process from 'node:process'
import { signGallery } from './api/gallery-sign.js'
import { deleteCloudinary } from './api/cloudinary-delete.js'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['VITE_SUPABASE_', 'CLOUDINARY_'])
  function register(server) {
    server.middlewares.use('/api/track', track)
    server.middlewares.use('/api/gallery-sign', (req, res) => signGallery(req, res, env))
    server.middlewares.use('/api/cloudinary-delete', (req, res) => deleteCloudinary(req, res, env))
  }
  return {
    // Use the production browser policy in local previews too.
    preview: {
      headers: Object.fromEntries(vercel.headers[0].headers.map(({ key, value }) => [key, value])),
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [{ name: 'supabase', test: /[\\/]@supabase[\\/]/ }],
          },
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      { name: 'gallery-upload', configureServer: register, configurePreviewServer: register },
    ],
  }
})
