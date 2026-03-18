<template>
  <div>
    <header>
      <h1>🍺 Bière Explorer</h1>
      <nav>
        <NuxtLink to="/beers">Toutes les bières</NuxtLink>
        <NuxtLink to="/favorites">
          ⭐ Favoris
          <span v-if="favoritesCount > 0">({{ favoritesCount }})</span>
        </NuxtLink>
      </nav>
    </header>

    <main>
      <NuxtPage />
    </main>

    <footer>
      <p>TP3 – IUT Charlemagne – Nuxt 3 + Pinia (SSR)</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useBeersStore } from '~/stores/store'
import { storeToRefs } from 'pinia'

const beersStore = useBeersStore()
const { favorites } = storeToRefs(beersStore)
const favoritesCount = computed(() => favorites.value.length)
</script>

<style>
  body {
    font-family: sans-serif;
    margin: 0;
    padding: 0;
  }

  header {
    background: #333;
    color: white;
    padding: 1rem 2rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  header nav {
    display: flex;
    gap: 1.5rem;
  }

  header a {
    color: white;
    text-decoration: none;
  }

  main {
    max-width: 1100px;
    margin: 2rem auto;
    padding: 0 1rem;
  }

  footer {
    text-align: center;
    padding: 1rem;
    background: #eee;
    margin-top: 2rem;
  }
</style>
