<script setup>
import { ref, computed } from 'vue'
import gsap from 'gsap'
import PoeticIllustration from '@/components/PoeticIllustration.vue'
import PoemFolioRow from '@/components/PoemFolioRow.vue'
import { POEMS } from '@/data/poems'
import { COLLECTIONS, EMOTIONS, NATURE_MOTIFS } from '@/data/collections'
import { useAudioManager } from '@/composables/useAudioManager'

const { enableAndPlayTrack } = useAudioManager()

const activeDimension = ref('emotions') // 'emotions' | 'nature' | 'recent'
const chosenEmotion = ref('Longing')
const chosenNature = ref('Forests')
const chosenCategory = ref('All')
const serendipityPoem = ref(POEMS[4])
const serendipityCardRef = ref(null)

const discoveredPoems = computed(() => {
  let pool = [...POEMS]
  if (chosenCategory.value !== 'All') {
    pool = pool.filter((p) => p.category === chosenCategory.value)
  }

  if (activeDimension.value === 'emotions') {
    return pool.filter((p) =>
      p.emotions.some((e) => e.toLowerCase() === chosenEmotion.value.toLowerCase())
    )
  }
  if (activeDimension.value === 'nature') {
    return pool.filter((p) => p.natureElement === chosenNature.value)
  }
  // Recently published
  return pool.sort((a, b) => b.isoDate.localeCompare(a.isoDate)).slice(0, 8)
})

function drawRandomPoem() {
  const candidates = POEMS.filter((p) => p.slug !== serendipityPoem.value.slug)
  const next = candidates[Math.floor(Math.random() * candidates.length)]
  serendipityPoem.value = next

  if (serendipityCardRef.value && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.fromTo(
      serendipityCardRef.value,
      { opacity: 0.25, y: 12 },
      { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }
    )
  }
}

function motifForNature(natureId) {
  const map = {
    Mountains: 'mountains',
    Forests: 'forest',
    Oceans: 'oceans',
    Rivers: 'rivers',
    Trees: 'trees',
    Birds: 'birds',
    Skies: 'skies',
    Landscapes: 'landscape'
  }
  return map[natureId] || 'landscape'
}
</script>

<template>
  <div class="explore-view editorial-container">
    <header class="page-intro">
      <span class="eyebrow">Literary Compass &amp; Discovery</span>
      <h1 id="page-heading" tabindex="-1" class="page-title">
        Explore Poetry by Weather, Emotion &amp; Element
      </h1>
      <p class="page-lead">
        Navigate the archive not as an alphabetical database, but by interior climate, natural landscape, or quiet serendipity.
      </p>
    </header>

    <!-- SERENDIPITY: RANDOM POEM DRAWER -->
    <section class="serendipity-chamber" aria-labelledby="serendipity-heading">
      <div class="serendipity-top">
        <div>
          <span class="eyebrow">Serendipity · Random Discovery</span>
          <h2 id="serendipity-heading" class="chamber-heading">Draw a Verse from the Quiet</h2>
        </div>
        <button type="button" class="btn-literary" @click="drawRandomPoem">
          Draw Another Poem
        </button>
      </div>

      <div ref="serendipityCardRef" class="serendipity-stage">
        <div class="serendipity-verse">
          <span class="eyebrow">
            {{ serendipityPoem.collectionTitle }} · {{ serendipityPoem.form }}
          </span>
          <h3 class="serendipity-title">
            <RouterLink :to="`/poem/${serendipityPoem.slug}`">
              {{ serendipityPoem.title }}
            </RouterLink>
          </h3>
          <p class="serendipity-byline">By {{ serendipityPoem.author }} · {{ serendipityPoem.date }}</p>

          <div class="serendipity-lines">
            <p
              v-for="(line, idx) in serendipityPoem.stanzas[0].lines.slice(0, 4)"
              :key="idx"
            >
              {{ typeof line === 'string' ? line : line.text }}
            </p>
          </div>

          <div class="serendipity-actions">
            <RouterLink :to="`/poem/${serendipityPoem.slug}`" class="btn-literary is-primary">
              Enter Reading Room
            </RouterLink>
            <button
              type="button"
              class="btn-literary"
              @click="enableAndPlayTrack(serendipityPoem.trackId)"
            >
              ♪ Play Paired Instrumental
            </button>
          </div>
        </div>

        <div class="serendipity-art">
          <PoeticIllustration :motif="serendipityPoem.illustrationMotif" />
        </div>
      </div>
    </section>

    <!-- MULTI-DIMENSIONAL DISCOVERY ATLAS -->
    <section class="discovery-atlas" aria-label="Poetry Discovery Filters">
      <div class="atlas-controls-header">
        <div class="dimension-tabs" role="group" aria-label="Discovery lens">
          <button
            type="button"
            class="dimension-btn"
            :class="{ 'is-active': activeDimension === 'emotions' }"
            @click="activeDimension = 'emotions'"
          >
            By Emotion
          </button>
          <button
            type="button"
            class="dimension-btn"
            :class="{ 'is-active': activeDimension === 'nature' }"
            @click="activeDimension = 'nature'"
          >
            By Nature &amp; Landscape
          </button>
          <button
            type="button"
            class="dimension-btn"
            :class="{ 'is-active': activeDimension === 'recent' }"
            @click="activeDimension = 'recent'"
          >
            Recently Published
          </button>
        </div>

        <div class="category-filter" role="group" aria-label="Filter by category">
          <button
            v-for="cat in ['All', 'Literature', 'Art & Culture']"
            :key="cat"
            type="button"
            class="pill-tag"
            :class="{ 'is-active': chosenCategory === cat }"
            @click="chosenCategory = cat"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <!-- Emotion Selector -->
      <div v-if="activeDimension === 'emotions'" class="emotion-atlas-grid">
        <button
          v-for="em in EMOTIONS"
          :key="em.id"
          type="button"
          class="emotion-tile"
          :class="{ 'is-selected': chosenEmotion === em.label }"
          @click="chosenEmotion = em.label"
        >
          <span class="tile-name">{{ em.label }}</span>
          <span class="tile-desc">{{ em.description }}</span>
        </button>
      </div>

      <!-- Nature Motif Interactive Plates -->
      <div v-else-if="activeDimension === 'nature'" class="nature-atlas-grid">
        <button
          v-for="nat in NATURE_MOTIFS"
          :key="nat.id"
          type="button"
          class="nature-tile"
          :class="{ 'is-selected': chosenNature === nat.id }"
          @click="chosenNature = nat.id"
        >
          <div class="nature-mini-art">
            <PoeticIllustration :motif="motifForNature(nat.id)" :interactive="false" />
          </div>
          <span class="tile-name">{{ nat.label }}</span>
          <span class="tile-desc">{{ nat.tagline }}</span>
        </button>
      </div>

      <!-- Resulting Folio List -->
      <div class="discovered-results">
        <div class="results-caption">
          <span class="eyebrow">
            Showing {{ discoveredPoems.length }}
            {{ discoveredPoems.length === 1 ? 'poem' : 'poems' }}
            <template v-if="activeDimension === 'emotions'">for {{ chosenEmotion }}</template>
            <template v-else-if="activeDimension === 'nature'">in {{ chosenNature }}</template>
            <template v-else>from Recent Folios</template>
          </span>
        </div>

        <PoemFolioRow v-for="poem in discoveredPoems" :key="poem.slug" :poem="poem" />
      </div>
    </section>

    <!-- FEATURED COLLECTIONS STRIP -->
    <section class="featured-collections-strip">
      <div class="strip-head">
        <div>
          <span class="eyebrow">Curated Exhibitions</span>
          <h2 class="chamber-heading">Featured Collections</h2>
        </div>
        <RouterLink to="/collections" class="btn-literary">View All 12 Collections</RouterLink>
      </div>

      <div class="featured-col-grid">
        <RouterLink
          v-for="col in COLLECTIONS.slice(0, 4)"
          :key="col.slug"
          :to="`/collections/${col.slug}`"
          class="featured-col-plate"
          :style="{ '--plate-tint': col.surfaceTint }"
        >
          <span class="eyebrow">Collection {{ col.roman }} · {{ col.category }}</span>
          <h3>{{ col.title }}</h3>
          <p>{{ col.subtitle }}</p>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.explore-view {
  padding-block: clamp(3rem, 7vh, 5.5rem);
}

.page-intro {
  max-inline-size: 52rem;
  margin-block-end: clamp(3rem, 6vh, 4.5rem);
}

.page-title {
  font-size: clamp(2.4rem, 5vw, 4.2rem);
  margin-block: 0.45rem 1rem;
}

.page-lead {
  font-family: var(--font-verse);
  font-size: 1.15rem;
  color: var(--ink-secondary);
}

/* Serendipity Chamber */
.serendipity-chamber {
  padding-block: clamp(1.75rem, 4vw, 3rem);
  padding-inline: 0;
  background: transparent;
  border: 0;
  border-block: 1px solid var(--border-hairline);
  border-radius: 0;
  margin-block-end: clamp(3.5rem, 7vh, 5.5rem);
}

.serendipity-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding-block-end: 1.5rem;
  border-block-end: 1px solid var(--border-hairline);
  margin-block-end: 2rem;
}

.chamber-heading {
  font-size: clamp(1.75rem, 3vw, 2.4rem);
  margin-block-start: 0.25rem;
}

.serendipity-stage {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: clamp(2rem, 5vw, 4rem);
  align-items: center;
}

.serendipity-title {
  font-size: clamp(1.9rem, 3.3vw, 2.75rem);
  margin-block: 0.4rem 0.25rem;

  a {
    text-decoration: none;
    &:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }
  }
}

.serendipity-byline {
  font-size: 0.84rem;
  color: var(--ink-muted);
  margin-block-end: 1.35rem;
}

.serendipity-lines {
  font-family: var(--font-verse);
  font-size: 1.15rem;
  line-height: 1.78;
  margin-block-end: 1.8rem;
  padding-inline-start: 1.1rem;
  border-inline-start: 1.5px solid var(--forest-canopy);
}

.serendipity-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
}

/* Discovery Atlas */
.atlas-controls-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1.25rem;
  padding-block-end: 1.25rem;
  border-block-end: 1px solid var(--border-strong);
  margin-block-end: 2rem;
}

.dimension-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.dimension-btn {
  border: 0;
  background: transparent;
  padding: 0.4rem 0;
  font-family: var(--font-display);
  font-size: 1.45rem;
  color: var(--ink-muted);
  border-block-end: 2px solid transparent;
  transition: color 0.2s ease;

  &:hover,
  &.is-active {
    color: var(--ink-primary);
    border-block-end-color: var(--forest-canopy);
  }
}

.category-filter {
  display: flex;
  gap: 0.45rem;
}

.emotion-atlas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13.5rem, 1fr));
  gap: 0.75rem;
  margin-block-end: 2.5rem;
}

.emotion-tile {
  text-align: left;
  padding: 1rem 1.15rem;
  border: 1px solid var(--border-hairline);
  border-radius: 6px;
  background: transparent;
  color: var(--ink-primary);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  transition:
    border-color 0.25s ease,
    background-color 0.25s ease;

  &:hover,
  &.is-selected {
    border-color: var(--forest-canopy);
    background: var(--paper-warm);
  }

  .tile-name {
    font-family: var(--font-display);
    font-size: 1.35rem;
    font-weight: 500;
  }

  .tile-desc {
    font-size: 0.78rem;
    color: var(--ink-muted);
  }
}

.nature-tile {
  text-align: left;
  padding: 0.5rem 0.25rem 0.9rem;
  border: 0;
  border-block-end: 1.5px solid var(--border-hairline);
  border-radius: 0;
  background: transparent;
  color: var(--ink-primary);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  transition:
    border-color 0.25s ease,
    transform 0.25s ease;

  &:hover,
  &.is-selected {
    border-block-end-color: var(--forest-deep);
    transform: translateY(-2px);
  }

  .tile-name {
    font-family: var(--font-display);
    font-size: 1.35rem;
    font-weight: 500;
  }

  .tile-desc {
    font-size: 0.78rem;
    color: var(--ink-muted);
  }
}

.nature-atlas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(14.5rem, 1fr));
  gap: 1.5rem;
  margin-block-end: 2.5rem;
}

.nature-mini-art {
  height: 7.5rem;
  display: flex;
  align-items: center;
  margin-block-end: 0.5rem;
}

.results-caption {
  padding-block-end: 0.75rem;
  border-block-end: 1px solid var(--border-hairline);
}

.featured-collections-strip {
  margin-block-start: clamp(4rem, 8vh, 6.5rem);
  padding-block-start: clamp(3rem, 6vh, 4.5rem);
  border-block-start: 1px solid var(--border-hairline);
}

.strip-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
  margin-block-end: 2rem;
}

.featured-col-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: 1.25rem;
}

.featured-col-plate {
  padding: 1.65rem;
  border: 1px solid var(--border-hairline);
  border-radius: 6px;
  background: var(--paper-warm);
  text-decoration: none;
  transition:
    border-color 0.3s ease,
    transform 0.3s var(--ease-poetic);

  &:hover {
    border-color: var(--border-strong);
    transform: translateY(-3px);
  }

  h3 {
    font-size: 1.55rem;
    margin-block: 0.45rem 0.5rem;
  }

  p {
    font-family: var(--font-verse);
    font-size: 0.95rem;
    color: var(--ink-secondary);
  }
}

@media (max-width: 820px) {
  .serendipity-stage {
    grid-template-columns: 1fr;
  }
}
</style>
