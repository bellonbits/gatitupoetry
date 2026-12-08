<script setup>
import { ref, computed } from 'vue'
import PoemFolioRow from '@/components/PoemFolioRow.vue'
import { POEMS, POETIC_FORMS } from '@/data/poems'
import { COLLECTIONS } from '@/data/collections'

const selectedCollection = ref('all')
const selectedForm = ref('all')
const selectedCategory = ref('all')
const sortBy = ref('curated') // 'curated' | 'recent' | 'duration' | 'alpha'

const filteredPoems = computed(() => {
  let list = [...POEMS]

  if (selectedCollection.value !== 'all') {
    list = list.filter((p) => p.collectionSlug === selectedCollection.value)
  }
  if (selectedForm.value !== 'all') {
    list = list.filter((p) => p.form === selectedForm.value)
  }
  if (selectedCategory.value !== 'all') {
    list = list.filter((p) => p.category === selectedCategory.value)
  }

  if (sortBy.value === 'recent') {
    list.sort((a, b) => b.isoDate.localeCompare(a.isoDate))
  } else if (sortBy.value === 'duration') {
    list.sort((a, b) => a.readingMinutes - b.readingMinutes)
  } else if (sortBy.value === 'alpha') {
    list.sort((a, b) => a.title.localeCompare(b.title))
  }

  return list
})

function resetFilters() {
  selectedCollection.value = 'all'
  selectedForm.value = 'all'
  selectedCategory.value = 'all'
  sortBy.value = 'curated'
}
</script>

<template>
  <div class="library-view editorial-container">
    <header class="library-header">
      <span class="eyebrow">Complete Literary Archive</span>
      <h1 id="page-heading" tabindex="-1" class="library-title">The Poetry Library</h1>
      <p class="library-lead">
        Every original work in the Gatitu archive—spanning free verse, long-form cantos, narrative portraits, prose poetry, haiku sequences, and spatial experiments.
      </p>
    </header>

    <!-- Editorial Filter Bar -->
    <section class="filter-bar" aria-label="Filter archive">
      <div class="filter-field">
        <label for="lib-collection-select" class="eyebrow">Collection</label>
        <select id="lib-collection-select" v-model="selectedCollection" class="literary-select">
          <option value="all">All Twelve Collections ({{ POEMS.length }})</option>
          <option v-for="col in COLLECTIONS" :key="col.slug" :value="col.slug">
            {{ col.roman }}. {{ col.title }}
          </option>
        </select>
      </div>

      <div class="filter-field">
        <label for="lib-form-select" class="eyebrow">Poetic Form</label>
        <select id="lib-form-select" v-model="selectedForm" class="literary-select">
          <option value="all">All Poetic Forms</option>
          <option v-for="form in POETIC_FORMS" :key="form" :value="form">
            {{ form }}
          </option>
        </select>
      </div>

      <div class="filter-field">
        <label for="lib-category-select" class="eyebrow">Discipline</label>
        <select id="lib-category-select" v-model="selectedCategory" class="literary-select">
          <option value="all">Literature &amp; Art</option>
          <option value="Literature">Literature</option>
          <option value="Art & Culture">Art &amp; Culture</option>
        </select>
      </div>

      <div class="filter-field">
        <label for="lib-sort-select" class="eyebrow">Arrangement</label>
        <select id="lib-sort-select" v-model="sortBy" class="literary-select">
          <option value="curated">Curated Folio Order</option>
          <option value="recent">Recently Published</option>
          <option value="duration">Reading Duration</option>
          <option value="alpha">Alphabetical Title</option>
        </select>
      </div>
    </section>

    <div class="archive-summary-bar">
      <span class="eyebrow">
        Cataloguing {{ filteredPoems.length }} of {{ POEMS.length }} Works
      </span>
      <button
        v-if="selectedCollection !== 'all' || selectedForm !== 'all' || selectedCategory !== 'all'"
        type="button"
        class="clear-filters-btn"
        @click="resetFilters"
      >
        Reset Filters
      </button>
    </div>

    <section v-if="filteredPoems.length" class="archive-list" aria-label="Poetry catalog">
      <PoemFolioRow v-for="poem in filteredPoems" :key="poem.slug" :poem="poem" />
    </section>

    <div v-else class="empty-archive">
      <p>No poems match this exact combination of collection and poetic form.</p>
      <button type="button" class="btn-literary" @click="resetFilters">
        Restore Full Archive
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.library-view {
  padding-block: clamp(3rem, 7vh, 5.5rem);
}

.library-header {
  max-inline-size: 52rem;
  margin-block-end: clamp(2.5rem, 5vh, 4rem);
}

.library-title {
  font-size: clamp(2.5rem, 5.2vw, 4.4rem);
  margin-block: 0.4rem 0.9rem;
}

.library-lead {
  font-family: var(--font-verse);
  font-size: 1.12rem;
  color: var(--ink-secondary);
}

.filter-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.15rem;
  padding: 1.4rem 1.5rem;
  background: var(--paper-warm);
  border: 1px solid var(--border-hairline);
  border-radius: 8px;
  margin-block-end: 1.75rem;
}

.filter-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.literary-select {
  width: 100%;
  min-block-size: 2.5rem;
  padding: 0.45rem 0.75rem;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: var(--paper-elevated);
  color: var(--ink-primary);
  font-family: var(--font-ui);
  font-size: 0.85rem;
}

.archive-summary-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-block-end: 0.75rem;
  border-block-end: 1px solid var(--border-strong);
}

.clear-filters-btn {
  border: 0;
  background: transparent;
  color: var(--earth-umber);
  font-size: 0.76rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-decoration: underline;
}

.empty-archive {
  padding-block: 4rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;

  p {
    font-family: var(--font-verse);
    font-size: 1.15rem;
    color: var(--ink-secondary);
  }
}

@media (max-width: 900px) {
  .filter-bar {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 540px) {
  .filter-bar {
    grid-template-columns: 1fr;
  }
}
</style>
