<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import PoeticIllustration from '@/components/PoeticIllustration.vue'
import PoemFolioRow from '@/components/PoemFolioRow.vue'
import { COLLECTIONS, getCollectionBySlug } from '@/data/collections'
import { getPoemsByCollection } from '@/data/poems'
import { getTrackById } from '@/data/tracks'
import { useAudioManager } from '@/composables/useAudioManager'

const route = useRoute()
const { state: audioState, enableAndPlayTrack, syncTrackForPoem } = useAudioManager()

const activeCollection = computed(() => {
  const slug = route.params.slug
  return slug ? getCollectionBySlug(slug) : null
})

const activePoems = computed(() => {
  if (!activeCollection.value) return []
  return getPoemsByCollection(activeCollection.value.slug)
})

const activeTrack = computed(() => {
  if (!activeCollection.value) return null
  return getTrackById(activeCollection.value.defaultTrackId)
})

const adjacentCollections = computed(() => {
  if (!activeCollection.value) return { prev: null, next: null }
  const idx = COLLECTIONS.findIndex((c) => c.slug === activeCollection.value.slug)
  return {
    prev: COLLECTIONS[(idx - 1 + COLLECTIONS.length) % COLLECTIONS.length],
    next: COLLECTIONS[(idx + 1) % COLLECTIONS.length]
  }
})

watch(
  activeCollection,
  (col) => {
    if (col?.defaultTrackId) {
      syncTrackForPoem(col.defaultTrackId, 0.35)
    }
  },
  { immediate: true }
)
</script>

<template>
  <div class="collections-view editorial-container">
    <!-- SINGLE COLLECTION EXHIBITION ROOM (/collections/:slug) -->
    <template v-if="activeCollection">
      <nav class="breadcrumb-nav" aria-label="Breadcrumb">
        <RouterLink to="/collections">← All Twelve Collections</RouterLink>
      </nav>

      <header class="room-header">
        <div class="room-header-text">
          <span class="eyebrow">
            Collection {{ activeCollection.roman }} · {{ activeCollection.category }} · {{ activeCollection.natureElement }}
          </span>
          <h1 id="page-heading" tabindex="-1" class="room-title">
            {{ activeCollection.title }}
          </h1>
          <p class="room-subtitle">{{ activeCollection.subtitle }}</p>
          <p class="room-curator-note">{{ activeCollection.curatorNote }}</p>

          <div class="room-actions">
            <RouterLink
              v-if="activePoems[0]"
              :to="`/poem/${activePoems[0].slug}`"
              class="btn-literary is-primary"
            >
              Begin Reading Sequence
            </RouterLink>

            <button
              v-if="activeTrack"
              type="button"
              class="btn-literary"
              @click="enableAndPlayTrack(activeTrack.track_id)"
            >
              <span>
                {{
                  audioState.isPlaying && audioState.currentTrackId === activeTrack.track_id
                    ? `Playing: ${activeTrack.title}`
                    : `♪ Play Room Score: ${activeTrack.title}`
                }}
              </span>
            </button>
          </div>
        </div>

        <div class="room-art">
          <PoeticIllustration
            :motif="activeCollection.motif"
            :decorative="false"
            :label="`Artistic illustration for ${activeCollection.title}`"
          />
        </div>
      </header>

      <section class="room-poems-section" aria-label="Poems in this collection">
        <div class="section-bar">
          <span class="eyebrow">{{ activePoems.length }} Works in This Room</span>
          <div class="emotion-row">
            <span v-for="em in activeCollection.emotions" :key="em" class="pill-tag">
              {{ em }}
            </span>
          </div>
        </div>

        <PoemFolioRow
          v-for="poem in activePoems"
          :key="poem.slug"
          :poem="poem"
          :show-collection="false"
        />
      </section>

      <nav class="adjacent-rooms" aria-label="Adjacent collections">
        <RouterLink
          v-if="adjacentCollections.prev"
          :to="`/collections/${adjacentCollections.prev.slug}`"
          class="adj-link"
        >
          <span class="eyebrow">← Previous Room</span>
          <span class="adj-name">{{ adjacentCollections.prev.roman }}. {{ adjacentCollections.prev.title }}</span>
        </RouterLink>

        <RouterLink
          v-if="adjacentCollections.next"
          :to="`/collections/${adjacentCollections.next.slug}`"
          class="adj-link is-next"
        >
          <span class="eyebrow">Next Room →</span>
          <span class="adj-name">{{ adjacentCollections.next.roman }}. {{ adjacentCollections.next.title }}</span>
        </RouterLink>
      </nav>
    </template>

    <!-- ALL TWELVE CURATED COLLECTIONS OVERVIEW (/collections) -->
    <template v-else>
      <header class="collections-intro">
        <span class="eyebrow">Curated Literary Exhibition</span>
        <h1 id="page-heading" tabindex="-1" class="room-title">Twelve Thematic Collections</h1>
        <p class="room-curator-note">
          Each collection is arranged like an intimate gallery chamber—pairing original poems with botanical and landscape drawings and an adaptive instrumental composition.
        </p>
      </header>

      <div class="collections-gallery">
        <article
          v-for="col in COLLECTIONS"
          :key="col.slug"
          class="collection-exhibit"
        >
          <div class="exhibit-art">
            <PoeticIllustration :motif="col.motif" />
          </div>

          <div class="exhibit-content">
            <span class="eyebrow">
              Room {{ col.roman }} · {{ getPoemsByCollection(col.slug).length }} Poems · {{ col.natureElement }}
            </span>
            <h2 class="exhibit-title">
              <RouterLink :to="`/collections/${col.slug}`">{{ col.title }}</RouterLink>
            </h2>
            <p class="exhibit-sub">{{ col.subtitle }}</p>
            <p class="exhibit-note">{{ col.curatorNote }}</p>

            <div class="exhibit-footer">
              <RouterLink :to="`/collections/${col.slug}`" class="btn-literary">
                Enter Collection
              </RouterLink>
              <button
                type="button"
                class="score-link-btn"
                @click="enableAndPlayTrack(col.defaultTrackId)"
              >
                ♪ {{ getTrackById(col.defaultTrackId).title }}
              </button>
            </div>
          </div>
        </article>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.collections-view {
  padding-block: clamp(3rem, 7vh, 5.5rem);
}

.breadcrumb-nav {
  margin-block-end: 2rem;

  a {
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    text-decoration: none;
    color: var(--ink-muted);

    &:hover {
      color: var(--ink-primary);
    }
  }
}

.collections-intro {
  max-inline-size: 52rem;
  margin-block-end: clamp(3rem, 6vh, 4.75rem);
}

.room-header {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
  padding-block-end: clamp(3rem, 6vh, 4.5rem);
  border-block-end: 1px solid var(--border-strong);
}

.room-title {
  font-size: clamp(2.5rem, 5vw, 4.35rem);
  margin-block: 0.45rem 0.75rem;
}

.room-subtitle {
  font-family: var(--font-display);
  font-style: italic;
  font-size: clamp(1.3rem, 2.2vw, 1.7rem);
  color: var(--ink-primary);
  margin-block-end: 1rem;
}

.room-curator-note {
  font-family: var(--font-verse);
  font-size: 1.08rem;
  line-height: 1.72;
  color: var(--ink-secondary);
  max-inline-size: 56ch;
}

.room-actions {
  margin-block-start: 2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
}

.room-poems-section {
  margin-block-start: 2.5rem;
}

.section-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding-block-end: 1rem;
  border-block-end: 1px solid var(--border-hairline);
}

.emotion-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.adjacent-rooms {
  margin-block-start: 4rem;
  padding-block-start: 2rem;
  border-block-start: 1px solid var(--border-strong);
  display: flex;
  justify-content: space-between;
  gap: 1.5rem;

  .adj-link {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    text-decoration: none;

    &.is-next {
      text-align: right;
      margin-inline-start: auto;
    }

    .adj-name {
      font-family: var(--font-display);
      font-size: 1.55rem;

      &:hover {
        text-decoration: underline;
        text-underline-offset: 4px;
      }
    }
  }
}

/* Gallery of 12 Collections */
.collections-gallery {
  display: grid;
  gap: clamp(2.5rem, 5vh, 4rem);
}

.collection-exhibit {
  display: grid;
  grid-template-columns: 0.65fr 1.35fr;
  gap: clamp(1.75rem, 4vw, 3.5rem);
  align-items: center;
  padding-block-end: clamp(2.5rem, 5vh, 3.75rem);
  border-block-end: 1px solid var(--border-hairline);
}

.exhibit-art {
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 0;
}

.exhibit-title {
  font-size: clamp(1.9rem, 3.2vw, 2.7rem);
  margin-block: 0.35rem 0.35rem;

  a {
    text-decoration: none;
    &:hover {
      color: var(--forest-canopy);
    }
  }
}

.exhibit-sub {
  font-family: var(--font-display);
  font-style: italic;
  font-size: 1.22rem;
  margin-block-end: 0.75rem;
}

.exhibit-note {
  font-family: var(--font-verse);
  font-size: 1rem;
  line-height: 1.68;
  color: var(--ink-secondary);
  margin-block-end: 1.45rem;
  max-inline-size: 62ch;
}

.exhibit-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.25rem;
}

.score-link-btn {
  border: 0;
  background: transparent;
  color: var(--forest-canopy);
  font-size: 0.82rem;
  padding: 0.3rem 0;

  &:hover {
    text-decoration: underline;
  }
}

[data-surface-tone='nocturne'] .score-link-btn {
  color: #9CC0A7;
}

@media (max-width: 860px) {
  .room-header,
  .collection-exhibit {
    grid-template-columns: 1fr;
  }
}
</style>
