import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import vercel from './vercel.json' with { type: 'json' }

const siteHeaders = vercel.headers.find(rule => rule.source === '/(.*)').headers

export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: { headers: Object.fromEntries(siteHeaders.map(({ key, value }) => [key, value])) },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three[\\/]build[\\/]three\.core\.js$/ },
            { name: 'three-renderer', test: /three[\\/]build[\\/]three\.module\.js$/ },
          ],
        },
      },
    },
  },
})
