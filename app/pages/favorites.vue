<script setup lang="ts">
import { useBeersStore } from '~/stores/store'
import { storeToRefs } from 'pinia'

const beersStore = useBeersStore()
const { favorites } = storeToRefs(beersStore)

function handleImageError(event: Event) {
  const img = event.target as HTMLImageElement
  img.src = 'https://placehold.co/200x200?text=🍺'
  img.onerror = null
}

function renderStars(average: number): string {
  const filled = Math.round(Math.max(0, Math.min(5, average)))
  return '★'.repeat(filled) + '☆'.repeat(5 - filled)
}
</script>

<template>
  <div>
    <h1>Mes Bières Favorites</h1>

    <div v-if="favorites.length === 0">
      <p>Pas encore de favoris</p>
      <p>Explorez le catalogue et ajoutez vos bières préférées !</p>
      <NuxtLink to="/beers">Découvrir les bières</NuxtLink>
    </div>

    <div v-else>
      <p>
        Vous avez <strong>{{ favorites.length }}</strong>
        bière{{ favorites.length > 1 ? 's' : '' }} en favori{{ favorites.length > 1 ? 's' : '' }}.
      </p>

      <div>
        <article
          v-for="beer in favorites"
          :key="beer.id"
        >
          <img
            :src="beer.image"
            :alt="beer.name"
            @error="handleImageError"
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
            @click="beersStore.removeFromFavorites(beer.id)"
            :aria-label="`Retirer ${beer.name} des favoris`"
          >
            Retirer des favoris
          </button>
        </article>
      </div>

      <div>
        <NuxtLink to="/beers">← Retour au catalogue</NuxtLink>
        <button @click="beersStore.clearFavorites()">
          Tout supprimer
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
  h1 {
    margin-bottom: 1rem;
  }

  div[role="note"] {
    background: #f0f0f0;
    padding: 0.75rem;
    margin-bottom: 1rem;
    border-left: 3px solid #666;
  }

  article {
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

  div > a, div > button {
    margin-right: 1rem;
    padding: 0.3rem 0.6rem;
    cursor: pointer;
  }
</style>
