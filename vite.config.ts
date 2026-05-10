import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const fromFiles = loadEnv(mode, process.cwd(), '')
  const apiKey =
    fromFiles.VITE_GEMINI_API_KEY?.trim() ||
    process.env.VITE_GEMINI_API_KEY?.trim() ||
    ''

  if (mode === 'production') {
    console.log(
      `[vite/build] VITE_GEMINI_API_KEY: ${apiKey ? `set (${apiKey.length} chars)` : 'MISSING — add in Render Environment and redeploy'}`,
    )
  }

  return {
    plugins: [react()],
    // Ensure hosts like Render bake the key: they inject process.env, not repo .env files
    define: {
      'import.meta.env.VITE_GEMINI_API_KEY': JSON.stringify(apiKey),
    },
  }
})
