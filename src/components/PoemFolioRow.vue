<script setup>
import { computed } from 'vue'
import { getTrackById } from '@/data/tracks'
import { useAudioManager } from '@/composables/useAudioManager'
import { useLibraryStore } from '@/composables/useLibraryStore'

const props = defineProps({
  poem: {
    type: Object,
    required: true
  },
  showCollection: {
    type: Boolean,
    default: true
  }
})

const { state, enableAndPlayTrack, togglePlay } = useAudioManager()
const { isSaved, toggleSaved } = useLibraryStore()

const pairedTrack = computed(() => getTrackById(props.poem.trackId))
const isThisTrackPlaying = computed(
  () => state.isPlaying && state.currentTrackId === props.poem.trackId
)

function handleScoreClick() {
  if (isThisTrackPlaying.value) {
    togglePlay()
  } else {
    enableAndPlayTrack(props.poem.trackId)
  }
}
</script>

<template>
  <article class="poem-folio-row">
    <div class="folio-numeral" aria-hidden="true">{{ poem.number }}</div>

    <div class="folio-main">
      <div class="folio-meta-top">
        <RouterLink
          v-if="showCollection"
          :to="`/collections/${poem.collectionSlug}`"
          class="folio-collection"
        >
          {{ poem.collectionTitle }}
        </RouterLink>
        <span class="meta-dot" aria-hidden="true">·</span>
        <span>{{ poem.form }}</span>
        <span class="meta-dot" aria-hidden="true">·</span>
        <span>{{ poem.readingMinutes }} min read</span>
      </div>

      <h3 class="folio-title">
        <RouterLink :to="`/poem/${poem.slug}`" class="title-link">
          {{ poem.title }}
        </RouterLink>
      </h3>

      <p class="folio-excerpt">“{{ poem.openingExcerpt }}”</p>

      <div class="folio-bottom">
        <span class="folio-author">By {{ poem.author }} · {{ poem.date }}</span>

        <div class="folio-emotions">
          <span v-for="em in poem.emotions" :key="em" class="emotion-chip">{{ em }}</span>
        </div>
      </div>
    </div>

    <div class="folio-actions">
      <button
        type="button"
        class="score-preview-btn"
        :class="{ 'is-active': isThisTrackPlaying }"
        :aria-label="
          isThisTrackPlaying
            ? `Pause score ${pairedTrack.title} for ${poem.title}`
            : `Listen to score ${pairedTrack.title} for ${poem.title}`
        "
        @click="handleScoreClick"
      >
        <span class="score-icon" aria-hidden="true">{{ isThisTrackPlaying ? '❚❚' : '♪' }}</span>
        <span class="score-name">{{ pairedTrack.title }}</span>
      </button>

      <button
        type="button"
        class="bookmark-btn"
        :class="{ 'is-saved': isSaved(poem.slug) }"
        :aria-pressed="isSaved(poem.slug) ? 'true' : 'false'"
        :aria-label="
          isSaved(poem.slug)
            ? `Remove ${poem.title} from saved poems`
            : `Save ${poem.title} to favourites`
        "
        @click="toggleSaved(poem.slug)"
      >
        {{ isSaved(poem.slug) ? 'Saved' : 'Save' }}
      </button>
    </div>
  </article>
</template>

<style scoped lang="scss">
.poem-folio-row {
  display: grid;
  grid-template-columns: 3.2rem 1fr auto;
  gap: clamp(1rem, 2.5vw, 2.25rem);
  align-items: start;
  padding-block: clamp(1.6rem, 3vw, 2.35rem);
  border-block-end: 1px solid var(--border-hairline);
  transition: background-color 0.3s ease;
}

.folio-numeral {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-style: italic;
  color: var(--ink-muted);
  padding-block-start: 0.25rem;
}

.folio-meta-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--ink-muted);
  margin-block-end: 0.45rem;
}

.folio-collection {
  color: var(--forest-canopy);
  text-decoration: none;
  font-weight: 500;

  &:hover {
    text-decoration: underline;
  }
}

[data-surface-tone='nocturne'] .folio-collection {
  color: #9CC0A7;
}

.folio-title {
  font-size: clamp(1.55rem, 2.4vw, 2.15rem);
  margin-block-end: 0.5rem;

  .title-link {
    text-decoration: none;
    transition: color 0.25s ease;

    &:hover {
      color: var(--earth-umber);
    }
  }
}

[data-surface-tone='nocturne'] .folio-title .title-link:hover {
  color: #D2B49C;
}

.folio-excerpt {
  font-family: var(--font-verse);
  font-style: italic;
  font-size: 1.04rem;
  line-height: 1.65;
  color: var(--ink-secondary);
  max-inline-size: 62ch;
  margin-block-end: 0.85rem;
}

.folio-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.folio-author {
  font-size: 0.8rem;
  color: var(--ink-muted);
}

.folio-emotions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.emotion-chip {
  font-size: 0.7rem;
  padding: 0.12rem 0.55rem;
  border-radius: 999px;
  background: var(--paper-warm);
  color: var(--ink-secondary);
}

.folio-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.55rem;
  padding-block-start: 0.2rem;
}

.score-preview-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-block-size: 2rem;
  padding: 0.3rem 0.78rem;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-secondary);
  font-size: 0.74rem;
  max-inline-size: 14rem;
  transition:
    border-color 0.25s ease,
    background-color 0.25s ease,
    color 0.25s ease;

  .score-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover,
  &.is-active {
    background: var(--forest-deep);
    border-color: var(--forest-deep);
    color: #FAF8F3;
  }
}

.bookmark-btn {
  min-block-size: 1.9rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.71rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;

  &:hover,
  &.is-saved {
    border-color: var(--earth-umber);
    color: var(--earth-umber);
    font-weight: 500;
  }
}

[data-surface-tone='nocturne'] .bookmark-btn.is-saved {
  border-color: #D2B49C;
  color: #D2B49C;
}

@media (max-width: 780px) {
  .poem-folio-row {
    grid-template-columns: 1fr;
    gap: 0.85rem;
  }

  .folio-numeral {
    display: none;
  }

  .folio-actions {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
  }
}
</style>
