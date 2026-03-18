import { useBeersStore } from '~/stores/store'
import type { Beer } from '~/stores/store'

export default defineNuxtPlugin(() => {
  const beersStore = useBeersStore()
  const favoritesCookie = useCookie<Beer[]>('beer-favorites', {
    default: () => [],
    maxAge: 60 * 60 * 24 * 30,
    watch: true,
  })

  if (favoritesCookie.value && favoritesCookie.value.length > 0) {
    beersStore.setFavorites(favoritesCookie.value)
  }

  if (import.meta.client) {
    watch(
      () => beersStore.favorites,
      (newFavorites) => {
        favoritesCookie.value = [...newFavorites]
      },
      { deep: true }
    )
  }
})
