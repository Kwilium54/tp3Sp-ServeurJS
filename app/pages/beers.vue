<script setup lang="ts">
import { useBeersStore } from '~/stores/store'
import { storeToRefs } from 'pinia'

const beersStore = useBeersStore()
const {
  loading,
  error,
  searchQuery,
  currentPage,
  paginatedBeers,
  filteredBeers,
  totalPages,
} = storeToRefs(beersStore)

await useAsyncData('beers', async () => {
  if (beersStore.beers.length === 0) {
    await beersStore.fetchBeers()
  }
})

function handleSearch(event: Event) {
  const input = event.target as HTMLInputElement
  beersStore.setSearchQuery(input.value)
}

function toggleFavorite(beer: any) {
  if (beersStore.isFavorite(beer.id)) {
    beersStore.removeFromFavorites(beer.id)
  } else {
    beersStore.addToFavorites(beer)
  }
}

const pageNumbers = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  const pages: (number | '...')[] = []

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    pages.push(1)
    if (current > 3) pages.push('...')
    const start = Math.max(2, current - 1)
    const end = Math.min(total - 1, current + 1)
    for (let i = start; i <= end; i++) pages.push(i)
    if (current < total - 2) pages.push('...')
    pages.push(total)
  }

  return pages
})


/** Convertit une note (0-5) en chaîne d'étoiles */
function renderStars(average: number): string {
  const filled = Math.round(Math.max(0, Math.min(5, average)))
  return '★'.repeat(filled) + '☆'.repeat(5 - filled)
}

/** Fallback si l'image de la bière ne charge pas */
function handleImageError(event: Event) {
  const img = event.target as HTMLImageElement
  img.src = 'https://placehold.co/200x200?text=🍺'
  img.onerror = null 
}

async function retryFetch() {
  await beersStore.fetchBeers()
}
</script>

<template>
  <div>
    <h1>Catalogue de Bières</h1>

    <!-- Barre de recherche -->
    <div>
      <input
        type="text"
        :value="searchQuery"
        @input="handleSearch"
        placeholder="🔍 Rechercher une bière par nom..."
        aria-label="Rechercher une bière"
      />
      <span v-if="searchQuery">
        {{ filteredBeers.length }} résultat{{ filteredBeers.length > 1 ? 's' : '' }}
      </span>
    </div>

    <!-- Chargement -->
    <div v-if="loading" aria-live="polite">
      <p>Chargement des bières en cours…</p>
    </div>

    <!-- Gestion des erreurs -->
    <div v-else-if="error" role="alert">
      <p>⚠️ Une erreur est survenue</p>
      <p>{{ error }}</p>
      <button @click="retryFetch">🔄 Réessayer</button>
    </div>

    <!-- Contenu principal -->
    <div v-else>

      <!-- Aucun résultat pour la recherche -->
      <div v-if="filteredBeers.length === 0">
        <p>Aucune bière trouvée pour « {{ searchQuery }} ».</p>
        <button @click="beersStore.setSearchQuery('')">
          Effacer la recherche
        </button>
      </div>

      <div v-else>
        <!-- Grille de bières -->
        <div>
          <article
            v-for="beer in paginatedBeers"
            :key="beer.id"
          >
            <img
              :src="beer.image"
              :alt="beer.name"
              @error="handleImageError"
              loading="lazy"
            />

            <div>
              <h2>{{ beer.name }}</h2>
              <div :title="`Note : ${beer.rating.average} / 5`">
                {{ renderStars(beer.rating.average) }}
              </div>
              <p>
                {{ beer.rating.average.toFixed(1) }} / 5
                <span>({{ beer.rating.reviews }} avis)</span>
              </p>
              <p>{{ beer.price }}</p>
            </div>

            <button
              @click="toggleFavorite(beer)"
              :aria-label="beersStore.isFavorite(beer.id) ? `Retirer ${beer.name} des favoris` : `Ajouter ${beer.name} aux favoris`"
            >
              {{ beersStore.isFavorite(beer.id) ? '⭐ Retirer des favoris' : '☆ Ajouter aux favoris' }}
            </button>
          </article>
        </div>

        <!-- Pagination -->
        <nav aria-label="Pagination" v-if="totalPages > 1">
          <button
            @click="beersStore.setPage(currentPage - 1)"
            :disabled="currentPage === 1"
            aria-label="Page précédente"
          >
            ← Précédent
          </button>

          <template v-for="page in pageNumbers" :key="`page-${page}`">
            <span v-if="page === '...'" aria-hidden="true">…</span>
            <button
              v-else
              @click="beersStore.setPage(Number(page))"
              :aria-current="currentPage === page ? 'page' : undefined"
            >
              {{ page }}
            </button>
          </template>

          <button
            @click="beersStore.setPage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            aria-label="Page suivante"
          >
            Suivant →
          </button>
        </nav>

        <p>
          Page {{ currentPage }} / {{ totalPages }} —
          {{ filteredBeers.length }} bière{{ filteredBeers.length > 1 ? 's' : '' }} au total
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
  h1 {
    margin-bottom: 1rem;
  }

  input[type="text"] {
    padding: 0.4rem 0.6rem;
    font-size: 1rem;
    width: 300px;
    margin-bottom: 1rem;
  }

  div > article {
    border: 1px solid #ccc;
    padding: 0.75rem;
    margin-bottom: 1rem;
  }

  article img {
    width: 80px;
    height: 80px;
    object-fit: contain;
    display: block;
    margin-bottom: 0.5rem;
  }

  article h2 {
    font-size: 1rem;
    margin: 0.25rem 0;
  }

  article button {
    margin-top: 0.5rem;
    padding: 0.3rem 0.6rem;
    cursor: pointer;
  }

  nav {
    margin-top: 1rem;
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
  }

  nav button {
    padding: 0.3rem 0.6rem;
    cursor: pointer;
  }

  nav button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
</style>
