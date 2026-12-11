// https://nuxt.com/docs/api/configuration/nuxt-config
// `sheets` solo si hay hoja configurada; sin credenciales la app corre en modo demo (navegador).
const storage = process.env.NUXT_PUBLIC_STORAGE || (process.env.GOOGLE_SPREADSHEET_ID ? 'sheets' : 'local')

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt', '@vite-pwa/nuxt'],
  runtimeConfig: {
    public: { storage },
    googleServiceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    googlePrivateKey: process.env.GOOGLE_PRIVATE_KEY,
    googleSpreadsheetId: process.env.GOOGLE_SPREADSHEET_ID,
    // Clave de prueba pública de thesportsdb; la «3» fue deshabilitada
    sportsdbApiKey: process.env.SPORTSDB_API_KEY || '123',
  },
  // El modo local importa los catálogos JSON de la raíz del monorepo
  vite: { server: { fs: { allow: ['..'] } } },
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Panini FIFA World Cup 2026',
      short_name: 'Panini 2026',
      description: 'Tracker personal del álbum Panini FIFA World Cup 2026',
      theme_color: '#16a085',
      background_color: '#f9fafb',
      display: 'standalone',
      orientation: 'portrait',
      icons: [
        { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    },
    workbox: {
      // La app es SSR: no existe un index.html estático que precachear, así que
      // las navegaciones se cachean al visitarlas (red primero, caché si no hay red).
      navigateFallback: null,
      globPatterns: ['**/*.{js,css,html,png,svg,ico}'],
      runtimeCaching: [
        {
          urlPattern: ({ request }: { request: Request }) => request.mode === 'navigate',
          handler: 'NetworkFirst',
          options: { cacheName: 'paginas', networkTimeoutSeconds: 3 },
        },
        {
          urlPattern: /\/api\/matches$/,
          handler: 'NetworkFirst',
          options: { cacheName: 'partidos', networkTimeoutSeconds: 3 },
        },
      ],
    },
    client: {
      installPrompt: true,
    },
    devOptions: {
      enabled: false,
    },
  },
})
