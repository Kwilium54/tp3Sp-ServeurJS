import { defineStore } from 'pinia'

export interface Beer {
  id: number
  name: string
  price: string
  rating: {
    average: number
    reviews: number
  }
  image: string
}

export const useBeersStore = defineStore('beers', () => {

  const beers = ref<Beer[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const favorites = ref<Beer[]>([])
  const searchQuery = ref('')
  const currentPage = ref(1)

  const ITEMS_PER_PAGE = 9

  const filteredBeers = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()
    if (!query) return beers.value
    return beers.value.filter(beer =>
      beer.name.toLowerCase().includes(query)
    )
  })

  const totalPages = computed(() =>
    Math.ceil(filteredBeers.value.length / ITEMS_PER_PAGE)
  )

  const paginatedBeers = computed(() => {
    const start = (currentPage.value - 1) * ITEMS_PER_PAGE
    return filteredBeers.value.slice(start, start + ITEMS_PER_PAGE)
  })


  async function fetchBeers() {
    loading.value = true
    error.value = null
    try {
      const data = await $fetch<Beer[]>('https://api.sampleapis.com/beers/ale')
      beers.value = data || []
    } catch (e: any) {
      error.value = `Impossible de charger les bières : ${e.message || 'Erreur inconnue'}`
    } finally {
      loading.value = false
    }
  }

  /** Remplace directement la liste des bières*/
  function setBeers(data: Beer[]) {
    beers.value = data
  }

  /** Remplace la liste des favoris*/
  function setFavorites(newFavorites: Beer[]) {
    favorites.value = newFavorites
  }

  /** Ajoute une bière aux favoris si elle n'y est pas déjà */
  function addToFavorites(beer: Beer) {
    if (!favorites.value.find(f => f.id === beer.id)) {
      favorites.value.push(beer)
    }
  }

  /** Retire une bière des favoris par son identifiant */
  function removeFromFavorites(beerId: number) {
    favorites.value = favorites.value.filter(f => f.id !== beerId)
  }

  /** Vide entièrement la liste des favoris */
  function clearFavorites() {
    favorites.value = []
  }

  /** Indique si une bière est dans les favoris */
  function isFavorite(beerId: number): boolean {
    return favorites.value.some(f => f.id === beerId)
  }

  /**
   * Met à jour le terme de recherche et remet la pagination à la page 1
   */
  function setSearchQuery(query: string) {
    searchQuery.value = query
    currentPage.value = 1
  }

  /** Change la page courante si elle est dans les bornes */
  function setPage(page: number) {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page
    }
  }

  return {
    // State
    beers,
    loading,
    error,
    favorites,
    searchQuery,
    currentPage,
    ITEMS_PER_PAGE,
    // Getters
    filteredBeers,
    totalPages,
    paginatedBeers,
    // Actions
    fetchBeers,
    setBeers,
    setFavorites,
    addToFavorites,
    removeFromFavorites,
    clearFavorites,
    isFavorite,
    setSearchQuery,
    setPage,
  }
})
