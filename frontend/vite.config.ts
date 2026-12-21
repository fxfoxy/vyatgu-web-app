import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // Порт nginx берём из корневого .env (NGINX_PORT), чтобы dev-прокси
  // совпадал с docker-compose. По умолчанию — 8080.
  const rootEnv = loadEnv(mode, '..', '')
  const apiTarget = `http://127.0.0.1:${rootEnv.NGINX_PORT || '8080'}`

  return {
    // Прод: файлы собираются в /dist/ (nginx раздаёт их оттуда).
    // Dev: приложение остаётся в корне — http://localhost:5173/
    base: command === 'build' ? '/dist/' : '/',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
    build: {
      // Сборка в отдельный каталог: рядом лежат index.php и health.php,
      // которые мы не должны затирать.
      outDir: '../app/public/dist',
      emptyOutDir: true,
    },
    test: {
      // Тесты живут рядом с модулями: src/**/*.test.ts(x).
      include: ['src/**/*.test.{ts,tsx}'],
      environment: 'jsdom',
      setupFiles: ['./src/test-setup.ts'],
    },
  }
})
