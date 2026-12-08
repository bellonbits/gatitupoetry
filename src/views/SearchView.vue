<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PoemFolioRow from '@/components/PoemFolioRow.vue'
import { POEMS } from '@/data/poems'
import { EMOTIONS, NATURE_MOTIFS } from '@/data/collections'

const route = useRoute()
const router = useRouter()

const searchQuery = ref(String(route.query.q || ''))
const activeTag = ref('')

watch(
  () => route.query.q,
  (val) => {
    if (typeof val === 'string') searchQuery.value = val
  }
)

function applyPromptChip(term) {
  if (activeTag.value === term) {
    activeTag.value = ''
    searchQuery.value = ''
  } else {
    activeTag.value = term
    searchQuery.value = term
  }
  router.replace({ path: '/search', query: searchQuery.value ? { q: searchQuery.value } : {} })
}

const searchMatches = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return POEMS.map((poem) => ({ poem, matchedLine: null }))

  const results = []
  for (const poem of POEMS) {
    let matchedLine = null
    for (const stanza of poem.stanzas) {
      for (const line of stanza.lines) {
        const text = typeof line === 'string' ? line : line.text
        if (text.toLowerCase().includes(q)) {
          matchedLine = text
          break
        }
      }
      if (matchedLine) break
    }

    const inMeta =
      poem.title.toLowerCase().includes(q) ||
      poem.author.toLowerCase().includes(q) ||
      poem.collectionTitle.toLowerCase().includes(q) ||
      poem.form.toLowerCase().includes(q) ||
      poem.natureElement.toLowerCase().includes(q) ||
      poem.emotions.some((e) => e.toLowerCase().includes(q)) ||
      poem.themes.some((t) => t.toLowerCase().includes(q))

    if (matchedLine || inMeta) {
      results.push({ poem, matchedLine })
    }
  }
  return results
})

const suggestedKeywords = [
  'silence',
  'winter',
  'river',
  'rain',
  'table',
  'childhood',
  'cedar',
  'belonging',
  'solitude',
  'dawn'
]
</script>

<template>
  <div class="search-view editorial-container">
    <header class="search-header">
      <span class="eyebrow">Verse Concordance &amp; Keyword Discovery</span>
      <h1 id="page-heading" tabindex="-1" class="search-title">Search Poetry</h1>
      <p class="search-lead">
        Search across titles, individual lines of verse, themes, emotions, natural elements, and poets.
      </p>

      <form class="search-form" role="search" @submit.prevent>
        <label for="concordance-input" class="visually-hidden">
          Enter a word, verse phrase, theme, or emotion
        </label>
        <input
          id="concordance-input"
          v-model="searchQuery"
          type="search"
          class="concordance-input"
          placeholder="Type a word such as ‘rain’, ‘silence’, ‘elm’, ‘longing’, or ‘table’…"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="clear-btn"
          @click="searchQuery = ''"
        >
          Clear
        </button>
      </form>

      <div class="concordance-suggestions">
        <span class="eyebrow">Poetic Threads:</span>
        <button
          v-for="word in suggestedKeywords"
          :key="word"
          type="button"
          class="pill-tag"
          :class="{ 'is-active': searchQuery.toLowerCase() === word }"
          @click="applyPromptChip(word)"
        >
          {{ word }}
        </button>
      </div>

      <div class="concordance-suggestions">
        <span class="eyebrow">Nature &amp; Emotion:</span>
        <button
          v-for="nat in NATURE_MOTIFS.slice(0, 5)"
          :key="nat.id"
          type="button"
          class="pill-tag"
          :class="{ 'is-active': searchQuery.toLowerCase() === nat.label.toLowerCase() }"
          @click="applyPromptChip(nat.label)"
        >
          {{ nat.label }}
        </button>
        <button
          v-for="em in EMOTIONS.slice(0, 4)"
          :key="em.id"
          type="button"
          class="pill-tag"
          :class="{ 'is-active': searchQuery.toLowerCase() === em.label.toLowerCase() }"
          @click="applyPromptChip(em.label)"
        >
          {{ em.label }}
        </button>
      </div>
    </header>

    <section class="concordance-results" aria-live="polite">
      <div class="results-bar">
        <span class="eyebrow">
          <template v-if="searchQuery.trim()">
            {{ searchMatches.length }} {{ searchMatches.length === 1 ? 'Poem' : 'Poems' }} matching “{{ searchQuery }}”
          </template>
          <template v-else>
            Full Concordance ({{ POEMS.length }} Works)
          </template>
        </span>
      </div>

      <div v-if="searchMatches.length">
        <div
          v-for="{ poem, matchedLine } in searchMatches"
          :key="poem.slug"
          class="matched-entry"
        >
          <p v-if="matchedLine" class="matched-verse-callout">
            <span class="eyebrow">Matched Line in Verse:</span>
            <em>“{{ matchedLine }}”</em>
          </p>
          <PoemFolioRow :poem="poem" />
        </div>
      </div>

      <div v-else class="no-results">
        <p>No verse in the archive currently holds “{{ searchQuery }}”.</p>
        <button type="button" class="btn-literary" @click="searchQuery = ''">
          Browse All Poems
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.search-view {
  padding-block: clamp(3rem, 7vh, 5.5rem);
}

.search-header {
  max-inline-size: 54rem;
  margin-block-end: 3rem;
}

.search-title {
  font-size: clamp(2.4rem, 5vw, 4.2rem);
  margin-block: 0.4rem 0.75rem;
}

.search-lead {
  font-family: var(--font-verse);
  font-size: 1.1rem;
  color: var(--ink-secondary);
  margin-block-end: 1.75rem;
}

.search-form {
  position: relative;
  display: flex;
  align-items: center;
  margin-block-end: 1.35rem;
}

.concordance-input {
  width: 100%;
  padding: 1.05rem 5rem 1.05rem 1.25rem;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--paper-elevated);
  color: var(--ink-primary);
  font-family: var(--font-verse);
  font-size: 1.2rem;
}

.clear-btn {
  position: absolute;
  inset-inline-end: 0.85rem;
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: var(--paper-warm);
  color: var(--ink-secondary);
  font-size: 0.74rem;
}

.concordance-suggestions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  margin-block-end: 0.75rem;
}

.results-bar {
  padding-block-end: 0.75rem;
  border-block-end: 1px solid var(--border-strong);
}

.matched-verse-callout {
  margin-block-start: 1.15rem;
  margin-block-end: -1rem;
  padding: 0.55rem 0.9rem;
  background: var(--paper-warm);
  border-inline-start: 2px solid var(--forest-canopy);
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.6rem;

  em {
    font-family: var(--font-verse);
    font-size: 0.98rem;
    color: var(--ink-primary);
  }
}

.no-results {
  padding-block: 4rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2rem;

  p {
    font-family: var(--font-verse);
    font-size: 1.15rem;
    color: var(--ink-secondary);
  }
}
</style>
