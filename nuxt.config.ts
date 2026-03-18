// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  // Activation du module Pinia pour la gestion d'état côté serveur
  modules: ['@pinia/nuxt'],
})
