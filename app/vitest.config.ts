import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

// La lógica probada es pura (sin auto-imports de Nuxt), así que basta el entorno node.
export default defineConfig({
  resolve: { alias: { '~': fileURLToPath(new URL('./app', import.meta.url)) } },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
})
