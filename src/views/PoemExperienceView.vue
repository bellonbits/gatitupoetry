<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import gsap from 'gsap'
import ThreeAtmosphere from '@/components/ThreeAtmosphere.vue'
import PoeticIllustration from '@/components/PoeticIllustration.vue'
import PoemShareCardModal from '@/components/PoemShareCardModal.vue'
import { POEMS, getPoemBySlug, getAdjacentPoems } from '@/data/poems'
import { getTrackById } from '@/data/tracks'
import { useAudioManager } from '@/composables/useAudioManager'
import { useLibraryStore } from '@/composables/useLibraryStore'

const route = useRoute()

const {
  state: audioState,
  enableAndPlayTrack,
  togglePlay,
  syncTrackForPoem,
  updateReadingIntensity,
  togglePoemNarration,
  stopNarration
} = useAudioManager()

const {
  store,
  isSaved,
  toggleSaved,
  getNote,
  saveNote,
  toggleReadingMode,
  setFontScale,
  setSurfaceTone
} = useLibraryStore()

const articleRef = ref(null)
const poemBodyRef = ref(null)
const readingProgress = ref(0)
const shareFeedback = ref('')
const showMarginNote = ref(false)
const showShareCardModal = ref(false)
const draftNote = ref('')

const poem = computed(() => getPoemBySlug(route.params.slug) || POEMS[0])
const adjacent = computed(() => getAdjacentPoems(poem.value.slug))
const pairedTrack = computed(() => getTrackById(poem.value.trackId))

const isScorePlayingForPoem = computed(
  () => audioState.isPlaying && audioState.currentTrackId === poem.value.trackId
)

const isNarratingThisPoem = computed(
  () => audioState.isNarrating && audioState.narrationPoemSlug === poem.value.slug
)

const atmosphereMood = computed(() => {
  const el = poem.value.natureElement
  if (el === 'Oceans' || el === 'Rivers' || el === 'Skies') return 'ocean'
  if (el === 'Trees' || el === 'Landscapes') return 'earth'
  return 'forest'
})

function handleScoreToggle() {
  if (isScorePlayingForPoem.value) {
    togglePlay()
  } else {
    enableAndPlayTrack(poem.value.trackId)
  }
}

function handleNarrationToggle() {
  const ok = togglePoemNarration(poem.value)
  if (!ok) {
    shareFeedback.value = 'Voice narration is not supported in this browser.'
    setTimeout(() => (shareFeedback.value = ''), 3000)
  }
}

async function handleSharePoem() {
  const url = window.location.href
  const excerpt = poem.value.openingExcerpt
  const shareText = `“${excerpt}” — ${poem.value.title} by ${poem.value.author} on Gatitu`

  if (navigator.share) {
    try {
      await navigator.share({
        title: `${poem.value.title} — ${poem.value.author}`,
        text: shareText,
        url
      })
      return
    } catch {}
  }

  try {
    await navigator.clipboard.writeText(`${shareText}\n${url}`)
    shareFeedback.value = 'Excerpt & link copied to clipboard'
  } catch {
    shareFeedback.value = 'Link ready in address bar'
  }
  setTimeout(() => {
    shareFeedback.value = ''
  }, 3200)
}

function updateScrollAndMusicSync() {
  const el = poemBodyRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const viewportH = window.innerHeight
  const totalTravel = rect.height + viewportH * 0.45
  const scrolled = viewportH * 0.65 - rect.top
  const ratio = Math.max(0, Math.min(1, scrolled / Math.max(1, totalTravel)))
  readingProgress.value = Math.round(ratio * 100)

  // Reading & Instrumental Music Synchronization:
  // Gentle curve from introIntensity -> peakIntensity -> outroIntensity
  const sync = poem.value.syncProfile || {
    introIntensity: 0.26,
    peakIntensity: 0.78,
    outroIntensity: 0.36
  }
  let targetIntensity
  if (ratio < 0.62) {
    const t = ratio / 0.62
    targetIntensity = sync.introIntensity + (sync.peakIntensity - sync.introIntensity) * Math.sin(t * Math.PI * 0.5)
  } else {
    const t = (ratio - 0.62) / 0.38
    targetIntensity = sync.peakIntensity - (sync.peakIntensity - sync.outroIntensity) * t
  }
  updateReadingIntensity(targetIntensity)
}

function animatePoemEntrance() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (!articleRef.value) return
  const stanzas = articleRef.value.querySelectorAll('.poem-stanza')
  const headerEls = articleRef.value.querySelectorAll('.poem-anim-head')
  gsap.killTweensOf([...headerEls, ...stanzas])
  gsap.fromTo(
    headerEls,
    { y: 14 },
    { y: 0, opacity: 1, stagger: 0.06, duration: 0.65, ease: 'power3.out', clearProps: 'transform' }
  )
  gsap.fromTo(
    stanzas,
    { y: 16 },
    { y: 0, opacity: 1, stagger: 0.08, duration: 0.7, delay: 0.08, ease: 'power3.out', clearProps: 'transform' }
  )
}

watch(
  () => poem.value.slug,
  async (newSlug) => {
    stopNarration()
    draftNote.value = getNote(newSlug)
    showMarginNote.value = Boolean(draftNote.value)
    const intro = poem.value.syncProfile?.introIntensity || 0.28
    syncTrackForPoem(poem.value.trackId, intro)
    await nextTick()
    updateScrollAndMusicSync()
    animatePoemEntrance()
  },
  { immediate: true }
)

function onNoteInput() {
  saveNote(poem.value.slug, draftNote.value)
}

onMounted(() => {
  window.addEventListener('scroll', updateScrollAndMusicSync, { passive: true })
  updateScrollAndMusicSync()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateScrollAndMusicSync)
  stopNarration()
})
</script>

<template>
  <div class="poem-experience-page" :class="{ 'is-quiet-mode': store.isReadingMode }">
    <!-- Hairline Reading Progress Bar -->
    <div
      class="reading-progress-bar"
      role="progressbar"
      aria-label="Poem reading progress"
      :aria-valuenow="readingProgress"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div class="reading-progress-fill" :style="{ width: `${readingProgress}%` }"></div>
    </div>

    <!-- Subtle Three.js Backdrop in Hero Region (hidden in distraction-free quiet mode) -->
    <div v-if="!store.isReadingMode" class="poem-ambient-backdrop">
      <ThreeAtmosphere :mood="atmosphereMood" :show-pause-control="false" />
    </div>

    <article ref="articleRef" class="poem-article">
      <!-- Top Context & Quiet Reading Toolbar -->
      <div class="reading-container poem-toolbar poem-anim-head">
        <RouterLink :to="`/collections/${poem.collectionSlug}`" class="collection-back-link">
          ← {{ poem.collectionTitle }}
        </RouterLink>

        <div class="reading-controls">
          <button
            type="button"
            class="toolbar-chip"
            :class="{ 'is-active': store.isReadingMode }"
            :aria-pressed="store.isReadingMode ? 'true' : 'false'"
            @click="toggleReadingMode"
          >
            {{ store.isReadingMode ? 'Quiet Mode On' : 'Quiet Reading' }}
          </button>

          <button
            type="button"
            class="toolbar-chip"
            :aria-label="store.fontScale === 'large' ? 'Use standard verse size' : 'Use larger verse size'"
            @click="setFontScale(store.fontScale === 'large' ? 'normal' : 'large')"
          >
            {{ store.fontScale === 'large' ? 'Aa Standard' : 'Aa Generous' }}
          </button>

          <div class="tone-dots" role="group" aria-label="Paper tone">
            <button
              type="button"
              class="tone-dot is-paper"
              :class="{ 'is-selected': store.surfaceTone === 'paper' }"
              aria-label="Cotton paper background"
              @click="setSurfaceTone('paper')"
            ></button>
            <button
              type="button"
              class="tone-dot is-sepia"
              :class="{ 'is-selected': store.surfaceTone === 'sepia' }"
              aria-label="Warm vellum background"
              @click="setSurfaceTone('sepia')"
            ></button>
            <button
              type="button"
              class="tone-dot is-nocturne"
              :class="{ 'is-selected': store.surfaceTone === 'nocturne' }"
              aria-label="Nocturne forest background"
              @click="setSurfaceTone('nocturne')"
            ></button>
          </div>
        </div>
      </div>

      <!-- Poem Title, Author & Metadata Header -->
      <header class="reading-container poem-header">
        <p class="eyebrow poem-anim-head">
          Folio {{ poem.number }} · {{ poem.category }} · {{ poem.form }} · {{ poem.readingMinutes }} min
        </p>

        <h1 id="page-heading" tabindex="-1" class="poem-main-title poem-anim-head">
          {{ poem.title }}
        </h1>

        <p class="poem-author-line poem-anim-head">
          By <strong>{{ poem.author }}</strong>
          <span aria-hidden="true"> · </span>
          <time :datetime="poem.isoDate">{{ poem.date }}</time>
        </p>

        <!-- Paired Instrumental Score & Optional Spoken Narration Bar -->
        <div class="audio-pairing-strip poem-anim-head">
          <button
            type="button"
            class="score-play-pill"
            :class="{ 'is-playing': isScorePlayingForPoem }"
            @click="handleScoreToggle"
          >
            <span class="icon" aria-hidden="true">{{ isScorePlayingForPoem ? '❚❚' : '♪' }}</span>
            <span>
              {{
                isScorePlayingForPoem
                  ? `Accompanying: ${pairedTrack.title}`
                  : `Listen with Score: ${pairedTrack.title}`
              }}
            </span>
          </button>

          <button
            type="button"
            class="narration-pill"
            :class="{ 'is-active': isNarratingThisPoem }"
            @click="handleNarrationToggle"
          >
            <span>{{ isNarratingThisPoem ? 'Stop Voice Narration' : 'Spoken Narration' }}</span>
          </button>

          <button
            type="button"
            class="narration-pill"
            @click="showShareCardModal = true"
          >
            <span>✦ Share Poetry Card</span>
          </button>
        </div>

        <!-- Artistic Paper-Paint Illustration Plate (dims away in Quiet Reading Mode) -->
        <figure v-if="!store.isReadingMode" class="poem-illustration-plate poem-anim-head">
          <PoeticIllustration
            :motif="poem.illustrationMotif"
            :custom-src="poem.customPaintingDataUrl || ''"
            :decorative="false"
            :label="`Watercolor paper painting of ${poem.natureElement} accompanying ${poem.title}`"
          />
        </figure>

        <blockquote v-if="poem.epigraph" class="poem-epigraph poem-anim-head">
          {{ poem.epigraph }}
        </blockquote>
      </header>

      <!-- THE POEM BODY — Intentional Stanzas, Line Breaks & Spatial Offsets -->
      <div
        ref="poemBodyRef"
        class="reading-container poem-verse-body"
        :class="{ 'is-large-type': store.fontScale === 'large' }"
      >
        <section
          v-for="(stanza, sIdx) in poem.stanzas"
          :key="sIdx"
          class="poem-stanza"
          :class="{
            'is-prose-poem': stanza.type === 'prose',
            'is-haiku-stanza': stanza.type === 'haiku',
            'is-narrated-stanza': isNarratingThisPoem && audioState.narrationStanzaIndex === sIdx
          }"
        >
          <h2 v-if="stanza.sectionTitle" class="stanza-section-heading">
            {{ stanza.sectionTitle }}
          </h2>

          <p v-if="stanza.type === 'prose'" class="prose-poem-block">
            {{ stanza.lines.map((l) => (typeof l === 'string' ? l : l.text)).join(' ') }}
          </p>

          <div v-else class="verse-lines">
            <div
              v-for="(line, lIdx) in stanza.lines"
              :key="lIdx"
              class="verse-line"
              :style="
                typeof line === 'object' && line.indent
                  ? { paddingInlineStart: `${line.indent * 2.2}rem` }
                  : undefined
              "
            >
              {{ typeof line === 'string' ? line : line.text }}
            </div>
          </div>
        </section>
      </div>

      <!-- Poet's Reflection, Themes, Save, Margin Note & Share -->
      <footer class="reading-container poem-colophon">
        <div class="colophon-ornament" aria-hidden="true">✦</div>

        <p v-if="poem.reflectionNote" class="reflection-note">
          {{ poem.reflectionNote }}
        </p>

        <div class="poem-taxonomies">
          <RouterLink
            v-for="em in poem.emotions"
            :key="em"
            :to="{ path: '/search', query: { q: em } }"
            class="pill-tag"
          >
            {{ em }}
          </RouterLink>
          <RouterLink
            :to="{ path: '/search', query: { q: poem.natureElement } }"
            class="pill-tag"
          >
            {{ poem.natureElement }}
          </RouterLink>
          <span v-for="th in poem.themes" :key="th" class="pill-tag">
            {{ th }}
          </span>
        </div>

        <div class="poem-actions-bar">
          <button
            type="button"
            class="btn-literary"
            :class="{ 'is-primary': isSaved(poem.slug) }"
            :aria-pressed="isSaved(poem.slug) ? 'true' : 'false'"
            @click="toggleSaved(poem.slug)"
          >
            {{ isSaved(poem.slug) ? '✓ Saved in Commonplace Book' : 'Save to Favourites' }}
          </button>

          <button
            type="button"
            class="btn-literary"
            @click="showMarginNote = !showMarginNote"
          >
            {{ showMarginNote ? 'Hide Margin Note' : 'Add Personal Margin Note' }}
          </button>

          <button type="button" class="btn-literary" @click="showShareCardModal = true">
            Share as Poetry Card
          </button>

          <button type="button" class="btn-literary" @click="handleSharePoem">
            Copy / Share Link
          </button>
        </div>

        <p v-if="shareFeedback" class="share-status" role="status" aria-live="polite">
          {{ shareFeedback }}
        </p>

        <!-- Personal Reader Margin Note -->
        <div v-if="showMarginNote" class="margin-note-box">
          <label :for="`note-${poem.slug}`" class="eyebrow">
            Your Private Commonplace Reflection (Stored Locally)
          </label>
          <textarea
            :id="`note-${poem.slug}`"
            v-model="draftNote"
            rows="3"
            placeholder="Write what this poem stirred or reminded you of…"
            @input="onNoteInput"
          ></textarea>
        </div>

        <!-- Paired Musical Score Metadata Card -->
        <div v-if="!store.isReadingMode" class="paired-score-card">
          <div>
            <span class="eyebrow">Adaptive Instrumental Pairing · {{ pairedTrack.genre }}</span>
            <h3 class="paired-title">{{ pairedTrack.title }}</h3>
            <p class="paired-meta">{{ pairedTrack.artist }} · {{ pairedTrack.mood }}</p>
            <p class="paired-liner">{{ pairedTrack.linerNotes }}</p>
          </div>
          <button type="button" class="btn-literary" @click="handleScoreToggle">
            {{ isScorePlayingForPoem ? 'Pause Score' : 'Play Score' }}
          </button>
        </div>

        <!-- Previous & Next Poem Sequential Journey (smoothly crossfades soundtrack) -->
        <nav class="poem-sequence-nav" aria-label="Adjacent poems">
          <RouterLink :to="`/poem/${adjacent.prev.slug}`" class="seq-link">
            <span class="eyebrow">← Previous Poem</span>
            <span class="seq-title">{{ adjacent.prev.title }}</span>
            <span class="seq-author">{{ adjacent.prev.author }}</span>
          </RouterLink>

          <RouterLink :to="`/poem/${adjacent.next.slug}`" class="seq-link is-next">
            <span class="eyebrow">Next Poem →</span>
            <span class="seq-title">{{ adjacent.next.title }}</span>
            <span class="seq-author">{{ adjacent.next.author }}</span>
          </RouterLink>
        </nav>
      </footer>
    </article>
    <PoemShareCardModal
      :open="showShareCardModal"
      :poem="poem"
      @close="showShareCardModal = false"
    />
  </div>
</template>

<style scoped lang="scss">
.poem-experience-page {
  position: relative;
  padding-block: clamp(2rem, 5vh, 4rem) clamp(4rem, 9vh, 7rem);
}

.reading-progress-bar {
  position: fixed;
  inset-block-start: var(--header-height);
  inset-inline: 0;
  z-index: 790;
  height: 2px;
  background: transparent;
}

.reading-progress-fill {
  height: 100%;
  background: var(--forest-canopy);
  transition: width 0.15s ease-out;
}

[data-surface-tone='nocturne'] .reading-progress-fill {
  background: #A4C7AF;
}

.poem-ambient-backdrop {
  position: absolute;
  inset-block-start: 0;
  inset-inline: 0;
  height: 36rem;
  opacity: 0.72;
  pointer-events: none;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 1) 45%, transparent 100%);
}

.poem-article {
  position: relative;
  z-index: 2;
}

.poem-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-block-end: clamp(2.2rem, 5vh, 3.5rem);
}

.collection-back-link {
  font-size: 0.78rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--ink-muted);

  &:hover {
    color: var(--ink-primary);
  }
}

.reading-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.toolbar-chip {
  min-block-size: 1.95rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: color-mix(in srgb, var(--paper-elevated) 80%, transparent);
  color: var(--ink-secondary);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;

  &:hover,
  &.is-active {
    background: var(--forest-deep);
    border-color: var(--forest-deep);
    color: #FAF8F3;
  }
}

.tone-dots {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding-inline-start: 0.3rem;
}

.tone-dot {
  width: 1.35rem;
  height: 1.35rem;
  border-radius: 50%;
  border: 1.5px solid var(--border-strong);

  &.is-paper {
    background: #F5F1E8;
  }
  &.is-sepia {
    background: #E7DAC2;
  }
  &.is-nocturne {
    background: #1B3022;
  }

  &.is-selected {
    box-shadow: 0 0 0 2px var(--paper-bg), 0 0 0 3.5px var(--forest-canopy);
  }
}

/* Poem Header */
.poem-header {
  margin-block-end: clamp(2.75rem, 6vh, 4.25rem);
}

.poem-main-title {
  font-size: clamp(2.5rem, 5.4vw, 4.4rem);
  font-weight: 400;
  line-height: 1.07;
  margin-block: 0.55rem 0.85rem;
}

.poem-author-line {
  font-family: var(--font-verse);
  font-size: 1.05rem;
  color: var(--ink-secondary);
  margin-block-end: 1.65rem;

  strong {
    font-weight: 500;
    color: var(--ink-primary);
  }
}

.audio-pairing-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-block-end: 2.25rem;
}

.score-play-pill,
.narration-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-block-size: 2.35rem;
  padding: 0.4rem 1.05rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--paper-elevated);
  color: var(--ink-primary);
  font-size: 0.78rem;
  letter-spacing: 0.04em;
  transition:
    background-color 0.3s ease,
    color 0.3s ease;

  &:hover,
  &.is-playing,
  &.is-active {
    background: var(--forest-deep);
    border-color: var(--forest-deep);
    color: #FAF8F3;
  }
}

.poem-illustration-plate {
  margin: 0.5rem 0 2.75rem;
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 0;
  display: flex;
  justify-content: center;
}

.poem-epigraph {
  margin: 0;
  padding-inline-start: 1.15rem;
  border-inline-start: 1.5px solid var(--earth-clay);
  font-family: var(--font-verse);
  font-style: italic;
  font-size: 1.05rem;
  color: var(--ink-secondary);
}

/* Verse Typography — Intentional Lineation & Breathing Room */
.poem-verse-body {
  font-family: var(--font-verse);
  font-size: clamp(1.18rem, 1.6vw, 1.36rem);
  line-height: 1.88;
  color: var(--ink-primary);

  &.is-large-type {
    font-size: clamp(1.36rem, 2.05vw, 1.62rem);
    line-height: 1.94;
  }
}

.poem-stanza {
  margin-block-end: 2.15rem;
  padding-inline-start: 0.25rem;
  border-inline-start: 2px solid transparent;
  transition:
    border-color 0.35s ease,
    background-color 0.35s ease;

  &.is-narrated-stanza {
    padding-inline-start: 1rem;
    border-inline-start-color: var(--forest-canopy);
    background: color-mix(in srgb, var(--paper-warm) 55%, transparent);
    border-radius: 0 6px 6px 0;
  }

  &.is-haiku-stanza {
    max-inline-size: 28ch;
    margin-block-end: 2.6rem;
  }
}

.stanza-section-heading {
  font-family: var(--font-display);
  font-size: 1.28rem;
  font-style: italic;
  color: var(--ink-muted);
  margin-block: 2.6rem 0.9rem;
}

.verse-line {
  min-block-size: 1.5em;
}

.prose-poem-block {
  text-align: left;
  line-height: 1.92;
  max-inline-size: 58ch;
}

/* Colophon & Companion Footer */
.poem-colophon {
  margin-block-start: 3.5rem;
  padding-block-start: 2rem;
  border-block-start: 1px solid var(--border-hairline);
}

.colophon-ornament {
  text-align: center;
  color: var(--ink-muted);
  font-size: 0.9rem;
  margin-block-end: 1.5rem;
}

.reflection-note {
  font-family: var(--font-verse);
  font-style: italic;
  font-size: 0.98rem;
  line-height: 1.68;
  color: var(--ink-secondary);
  margin-block-end: 1.65rem;
}

.poem-taxonomies {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-block-end: 2rem;
}

.poem-actions-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-block-end: 1rem;
}

.share-status {
  font-size: 0.82rem;
  color: var(--forest-canopy);
  margin-block-end: 1.25rem;
}

.margin-note-box {
  margin-block: 1.5rem 2rem;
  padding: 1.25rem;
  background: var(--paper-warm);
  border: 1px solid var(--border-hairline);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;

  textarea {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--border-strong);
    border-radius: 6px;
    background: var(--paper-elevated);
    color: var(--ink-primary);
    font-family: var(--font-verse);
    font-size: 1rem;
    resize: vertical;
  }
}

.paired-score-card {
  margin-block-start: 2.5rem;
  padding: 1.5rem 1.65rem;
  background: var(--paper-warm);
  border: 1px solid var(--border-hairline);
  border-radius: 8px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1.25rem;

  .paired-title {
    font-size: 1.45rem;
    margin-block: 0.25rem 0.15rem;
  }

  .paired-meta {
    font-size: 0.8rem;
    color: var(--ink-muted);
    margin-block-end: 0.55rem;
  }

  .paired-liner {
    font-family: var(--font-verse);
    font-size: 0.94rem;
    color: var(--ink-secondary);
    max-inline-size: 50ch;
  }
}

.poem-sequence-nav {
  margin-block-start: 3.25rem;
  padding-block-start: 2rem;
  border-block-start: 1px solid var(--border-strong);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;

  .seq-link {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    text-decoration: none;

    &.is-next {
      text-align: right;
      align-items: flex-end;
    }

    .seq-title {
      font-family: var(--font-display);
      font-size: clamp(1.35rem, 2.2vw, 1.75rem);

      &:hover {
        text-decoration: underline;
        text-underline-offset: 4px;
      }
    }

    .seq-author {
      font-size: 0.8rem;
      color: var(--ink-muted);
    }
  }
}

@media (max-width: 640px) {
  .poem-experience-view {
    padding-block-end: 8.5rem;
  }

  .poem-sequence-nav {
    grid-template-columns: 1fr;

    .seq-link.is-next {
      text-align: left;
      align-items: flex-start;
    }
  }
}
</style>
