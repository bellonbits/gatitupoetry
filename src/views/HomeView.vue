<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ThreeAtmosphere from '@/components/ThreeAtmosphere.vue'
import PoeticIllustration from '@/components/PoeticIllustration.vue'
import PoemFolioRow from '@/components/PoemFolioRow.vue'
import { POEMS, getPoemBySlug } from '@/data/poems'
import { COLLECTIONS, EMOTIONS } from '@/data/collections'
import { JOURNAL_ESSAYS } from '@/data/journal'
import { useAudioManager } from '@/composables/useAudioManager'

gsap.registerPlugin(ScrollTrigger)

const { state: audioState, enableAndPlayTrack, togglePlay } = useAudioManager()

const homeRoot = ref(null)
const selectedEmotion = ref('Stillness')

const openingPoem = computed(
  () => POEMS.find((p) => p.heroPoem) || getPoemBySlug('what-the-table-remembers') || POEMS[0]
)

const scrollChapters = computed(() => [
  {
    chapterRoman: 'Scene I · Forest & Watershed',
    moodLabel: 'Nature and Seasons',
    tint: 'var(--forest-tint)',
    poem: getPoemBySlug('grammar-of-the-watershed') || POEMS[0],
    selectedLines: [
      'Up where snowmelt threads through black spruce roots,',
      'water speaks only in infinitives:',
      'to gather, to yield, to descend without humiliation.',
      'No boulder persuades the creek to hurry;',
      'no drought convinces the moss that softness was a mistake.'
    ]
  },
  {
    chapterRoman: 'Scene II · Timber & Impermanence',
    moodLabel: 'Time and Mortality',
    tint: 'var(--earth-tint)',
    poem: getPoemBySlug('rings-inside-the-felled-elm') || POEMS[0],
    selectedLines: [
      'Notice too: it was the tight, starved winters',
      'that made the densest grain—',
      'wood the violin-maker searches timber-yards to find',
      'because easy summers never hold resonance half so clear.'
    ]
  },
  {
    chapterRoman: 'Scene III · Thaw & Quiet Mending',
    moodLabel: 'Hope and Healing',
    tint: 'var(--blue-tint)',
    poem: getPoemBySlug('how-bone-knits-in-winter') || POEMS[0],
    selectedLines: [
      'Then one afternoon you laugh without checking first',
      'whether sorrow gave you permission.',
      'You notice a wren tilting its throat on wet hawthorn.',
      'You buy oranges for Saturday because Saturday exists again.'
    ]
  }
])

const emotionFilteredPoems = computed(() =>
  POEMS.filter((p) =>
    p.emotions.some((e) => e.toLowerCase() === selectedEmotion.value.toLowerCase())
  ).slice(0, 4)
)

function beginWithScore() {
  if (audioState.isPlaying) {
    togglePlay()
  } else {
    enableAndPlayTrack(openingPoem.value.trackId)
  }
}

function scrollToChapters() {
  const target = document.getElementById('poetic-scenes')
  target?.scrollIntoView({ behavior: 'smooth' })
}

let gsapCtx = null

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  gsapCtx = gsap.context(() => {
    // Cinematic opening sequence
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.from('.hero-eyebrow', { y: 18, opacity: 0, duration: 0.9 })
      .from('.hero-title', { y: 28, opacity: 0, duration: 1.15 }, '-=0.55')
      .from('.hero-verse-line', { y: 18, opacity: 0, stagger: 0.14, duration: 0.95 }, '-=0.65')
      .from('.hero-controls', { y: 16, opacity: 0, duration: 0.85 }, '-=0.45')

    // Scroll-triggered poetic scenes (keep text visible; animate gentle settle only)
    gsap.utils.toArray('.poetic-scene').forEach((sceneEl) => {
      const lines = sceneEl.querySelectorAll('.scene-line')
      const ill = sceneEl.querySelector('.scene-illustration')
      const meta = sceneEl.querySelector('.scene-meta')

      gsap.from(meta, {
        y: 18,
        duration: 0.85,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sceneEl,
          start: 'top 92%',
          once: true
        }
      })

      gsap.from(lines, {
        y: 18,
        stagger: 0.08,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sceneEl,
          start: 'top 90%',
          once: true
        }
      })

      if (ill) {
        gsap.from(ill, {
          scale: 0.96,
          duration: 1.0,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sceneEl,
            start: 'top 90%',
            once: true
          }
        })
      }
    })
  }, homeRoot.value)
})

onBeforeUnmount(() => {
  gsapCtx?.revert()
})
</script>

<template>
  <div ref="homeRoot" class="home-experience">
    <!-- 1. FULL-SCREEN IMMERSIVE LITERARY OPENING -->
    <section class="hero-stage">
      <ThreeAtmosphere mood="forest" />

      <div class="editorial-container hero-split-layout">
        <div class="hero-content">
          <p class="eyebrow hero-eyebrow">
            Gatitu Mwangi · A Living Exhibition of Verse, Paper Art &amp; Instrumental Sound
          </p>

          <h1 id="page-heading" tabindex="-1" class="hero-title">
            Where language slows to the speed of breathing.
          </h1>

          <blockquote class="hero-poem-preview">
            <p
              v-for="(line, idx) in openingPoem.stanzas[0].lines"
              :key="idx"
              class="hero-verse-line"
            >
              {{ typeof line === 'string' ? line : line.text }}
            </p>
            <footer class="hero-poem-citation">
              — From <RouterLink :to="`/poem/${openingPoem.slug}`">{{ openingPoem.title }}</RouterLink>
              by {{ openingPoem.author }}
            </footer>
          </blockquote>

          <div class="hero-controls">
            <RouterLink :to="`/poem/${openingPoem.slug}`" class="btn-literary is-primary">
              Enter Opening Poem
            </RouterLink>

            <button type="button" class="btn-literary" @click="beginWithScore">
              <span>{{ audioState.isPlaying ? 'Pause Instrumental Score' : 'Listen with Instrumental Score' }}</span>
            </button>

            <RouterLink to="/studio" class="btn-literary">
              Write &amp; Publish Verse
            </RouterLink>

            <button type="button" class="scroll-cue-btn" @click="scrollToChapters">
              <span>Descend</span>
              <span aria-hidden="true">↓</span>
            </button>
          </div>
        </div>

        <div class="hero-paper-painting">
          <PoeticIllustration
            :motif="openingPoem.illustrationMotif || 'mountains'"
            :custom-src="openingPoem.customPaintingDataUrl || ''"
            :decorative="false"
            :label="`Watercolor paper painting accompanying ${openingPoem.title}`"
          />
        </div>
      </div>
    </section>

    <!-- 2. SCROLL-TRIGGERED POETIC STORYTELLING SCENES -->
    <section id="poetic-scenes" class="scenes-wrapper" aria-label="Selected Poetic Scenes">
      <article
        v-for="(chapter, index) in scrollChapters"
        :key="chapter.chapterRoman"
        class="poetic-scene"
        :class="{ 'is-reversed': index % 2 === 1 }"
        :style="{ '--scene-bg': chapter.tint }"
      >
        <div class="editorial-container scene-grid">
          <div class="scene-text-col">
            <div class="scene-meta">
              <span class="eyebrow">{{ chapter.chapterRoman }}</span>
              <h2 class="scene-poem-title">{{ chapter.poem.title }}</h2>
              <p class="scene-author">By {{ chapter.poem.author }} · {{ chapter.moodLabel }}</p>
            </div>

            <div class="scene-stanza">
              <p v-for="(line, lIdx) in chapter.selectedLines" :key="lIdx" class="scene-line">
                {{ line }}
              </p>
            </div>

            <div class="scene-actions">
              <RouterLink :to="`/poem/${chapter.poem.slug}`" class="btn-literary">
                Read Complete Poem
              </RouterLink>
              <button
                type="button"
                class="scene-audio-link"
                @click="enableAndPlayTrack(chapter.poem.trackId)"
              >
                ♪ Accompany with Paired Score
              </button>
            </div>
          </div>

          <div class="scene-illustration">
            <PoeticIllustration :motif="chapter.poem.illustrationMotif" />
          </div>
        </div>
      </article>
    </section>

    <!-- 3. INTERACTIVE EMOTIONAL THRESHOLD -->
    <section class="emotion-compass-section">
      <div class="editorial-container">
        <div class="section-heading-row">
          <div>
            <span class="eyebrow">Threshold of Discovery</span>
            <h2 class="section-title">How do you arrive today?</h2>
          </div>
          <p class="section-lead">
            Choose an interior weather to surface poems and instrumental compositions tuned to that state of attention.
          </p>
        </div>

        <div class="emotion-selector" role="group" aria-label="Filter featured poems by emotion">
          <button
            v-for="emotion in EMOTIONS"
            :key="emotion.id"
            type="button"
            class="pill-tag emotion-pill"
            :class="{ 'is-active': selectedEmotion === emotion.label }"
            :aria-pressed="selectedEmotion === emotion.label ? 'true' : 'false'"
            @click="selectedEmotion = emotion.label"
          >
            {{ emotion.label }}
          </button>
        </div>

        <div class="emotion-folio-list">
          <PoemFolioRow
            v-for="poem in emotionFilteredPoems"
            :key="poem.slug"
            :poem="poem"
          />
        </div>

        <div class="section-cta-row">
          <RouterLink to="/explore" class="btn-literary">
            Open Full Emotional &amp; Natural Atlas
          </RouterLink>
          <RouterLink to="/library" class="btn-literary">
            Browse Complete Archive ({{ POEMS.length }} Poems)
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- 4. TWELVE CURATED COLLECTIONS EXHIBITION INDEX -->
    <section class="collections-showcase">
      <div class="editorial-container">
        <div class="section-heading-row">
          <div>
            <span class="eyebrow">Twelve Curated Rooms</span>
            <h2 class="section-title">Thematic Collections</h2>
          </div>
          <RouterLink to="/collections" class="text-arrow-link">
            Enter All Twelve Rooms →
          </RouterLink>
        </div>

        <ul class="collections-ledger" role="list">
          <li v-for="col in COLLECTIONS" :key="col.slug" class="collection-ledger-item">
            <RouterLink :to="`/collections/${col.slug}`" class="collection-ledger-link">
              <span class="col-roman">{{ col.roman }}</span>
              <div class="col-body">
                <h3 class="col-name">{{ col.title }}</h3>
                <p class="col-sub">{{ col.subtitle }}</p>
              </div>
              <span class="col-nature">{{ col.natureElement }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>

    <!-- 5. FELLOWSHIP INVITATION: REGISTER & PUBLISH YOUR POEMS -->
    <section class="fellowship-invitation">
      <div class="editorial-container fellowship-grid">
        <div class="fellowship-art">
          <PoeticIllustration motif="birds" />
        </div>
        <div class="fellowship-copy">
          <span class="eyebrow">Open Literary Fellowship</span>
          <h2 class="section-title">Inscribe Your Own Verse Upon the Page</h2>
          <p class="fellowship-text">
            Alongside the complete works of <strong>Gatitu Mwangi</strong>, the sanctuary welcomes contributing poets. Register your pen name, pair your lines with watercolor paper paintings and chamber compositions, and publish to the living archive.
          </p>
          <div class="section-cta-row">
            <RouterLink to="/auth?mode=register" class="btn-literary is-primary">
              Register &amp; Post Poems
            </RouterLink>
            <RouterLink to="/studio" class="btn-literary">
              Open Poet’s Studio
            </RouterLink>
            <RouterLink to="/admin" class="btn-literary">
              Admin Desk (Gatitu Mwangi)
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. LITERARY JOURNAL PREVIEW -->
    <section class="journal-invitation">
      <div class="editorial-container">
        <div class="section-heading-row">
          <div>
            <span class="eyebrow">Literary Reflections</span>
            <h2 class="section-title">From the Gatitu Journal</h2>
          </div>
          <RouterLink to="/journal" class="text-arrow-link">
            Read All Essays →
          </RouterLink>
        </div>

        <div class="journal-duo">
          <article
            v-for="essay in JOURNAL_ESSAYS.slice(0, 2)"
            :key="essay.slug"
            class="journal-preview-item"
          >
            <span class="eyebrow">{{ essay.issue }} · {{ essay.readingMinutes }} min essay</span>
            <h3 class="essay-title">
              <RouterLink :to="`/journal/${essay.slug}`">{{ essay.title }}</RouterLink>
            </h3>
            <p class="essay-subtitle">{{ essay.subtitle }}</p>
            <blockquote class="essay-pull">“{{ essay.pullQuote }}”</blockquote>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.hero-stage {
  position: relative;
  min-block-size: calc(100dvh - var(--header-height));
  display: flex;
  align-items: center;
  padding-block: clamp(3.5rem, 8vh, 6.5rem);
  overflow: hidden;
}

.hero-split-layout {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1.18fr 0.82fr;
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}

.hero-content {
  position: relative;
  max-inline-size: 48rem;
}

.hero-paper-painting {
  padding: 0.65rem;
}

.fellowship-invitation {
  padding-block: clamp(4.5rem, 10vh, 7.5rem);
  border-block-start: 1px solid var(--border-hairline);
  background: var(--paper-warm);
}

.fellowship-grid {
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}

.fellowship-text {
  font-family: var(--font-verse);
  font-size: 1.1rem;
  line-height: 1.75;
  color: var(--ink-secondary);
  margin-block-start: 1rem;
  max-inline-size: 54ch;
}

.hero-eyebrow {
  margin-block-end: 1.25rem;
}

.hero-title {
  font-size: clamp(2.65rem, 6.2vw, 5.35rem);
  font-weight: 300;
  line-height: 1.04;
  max-inline-size: 16ch;
  margin-block-end: clamp(2rem, 4.5vh, 3.25rem);
}

.hero-poem-preview {
  margin: 0 0 clamp(2.2rem, 4.5vh, 3.25rem);
  padding-inline-start: clamp(1.1rem, 2.5vw, 2rem);
  border-inline-start: 1.5px solid var(--forest-canopy);

  .hero-verse-line {
    font-family: var(--font-verse);
    font-size: clamp(1.14rem, 1.9vw, 1.48rem);
    line-height: 1.72;
    color: var(--ink-primary);
  }

  .hero-poem-citation {
    margin-block-start: 0.9rem;
    font-size: 0.84rem;
    color: var(--ink-muted);

    a {
      color: var(--forest-canopy);
      text-underline-offset: 3px;
    }
  }
}

[data-surface-tone='nocturne'] .hero-poem-preview .hero-poem-citation a {
  color: #9CC0A7;
}

.hero-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem 1.2rem;
}

.scroll-cue-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-block-size: 2.5rem;
  padding: 0.4rem 0.75rem;
  border: 0;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.78rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;

  &:hover {
    color: var(--ink-primary);
  }
}

/* Poetic Scroll Scenes */
.poetic-scene {
  background: var(--scene-bg, var(--paper-warm));
  padding-block: clamp(5rem, 12vh, 8.5rem);
  border-block-start: 1px solid var(--border-hairline);
}

.scene-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: clamp(2.5rem, 6vw, 5.5rem);
  align-items: center;
}

.poetic-scene.is-reversed .scene-text-col {
  order: 2;
}

.scene-poem-title {
  font-size: clamp(2rem, 3.8vw, 3.25rem);
  margin-block: 0.45rem 0.25rem;
}

.scene-author {
  font-size: 0.85rem;
  color: var(--ink-muted);
  margin-block-end: 1.85rem;
}

.scene-stanza {
  margin-block-end: 2.2rem;

  .scene-line {
    font-family: var(--font-verse);
    font-size: clamp(1.12rem, 1.65vw, 1.38rem);
    line-height: 1.82;
    color: var(--ink-primary);
  }
}

.scene-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 1.5rem;
}

.scene-audio-link {
  border: 0;
  background: transparent;
  color: var(--forest-canopy);
  font-size: 0.82rem;
  letter-spacing: 0.05em;
  padding: 0.4rem 0;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
}

[data-surface-tone='nocturne'] .scene-audio-link {
  color: #9CC0A7;
}

/* Emotion Threshold */
.emotion-compass-section,
.collections-showcase,
.journal-invitation {
  padding-block: clamp(4.5rem, 10vh, 7.5rem);
  border-block-start: 1px solid var(--border-hairline);
}

.section-heading-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1.5rem;
  margin-block-end: clamp(2rem, 4vw, 3.25rem);
}

.section-title {
  font-size: clamp(2.1rem, 4vw, 3.4rem);
  margin-block-start: 0.35rem;
}

.section-lead {
  max-inline-size: 42ch;
  font-family: var(--font-verse);
  font-size: 1.06rem;
  color: var(--ink-secondary);
}

.emotion-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-block-end: 2rem;
}

.emotion-pill {
  font-size: 0.82rem;
  padding: 0.45rem 1.05rem;
}

.section-cta-row {
  margin-block-start: 2.5rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

/* Collections Exhibition Ledger */
.collections-ledger {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  column-gap: clamp(2rem, 5vw, 4.5rem);
}

.collection-ledger-item {
  border-block-end: 1px solid var(--border-hairline);
}

.collection-ledger-link {
  display: grid;
  grid-template-columns: 2.6rem 1fr auto;
  gap: 1rem;
  align-items: baseline;
  padding-block: 1.35rem;
  text-decoration: none;
  transition: padding-inline-start 0.3s var(--ease-poetic);

  &:hover {
    padding-inline-start: 0.5rem;

    .col-name {
      color: var(--forest-canopy);
    }
  }

  .col-roman {
    font-family: var(--font-display);
    font-style: italic;
    font-size: 1.15rem;
    color: var(--ink-muted);
  }

  .col-name {
    font-size: 1.55rem;
    margin-block-end: 0.2rem;
    transition: color 0.25s ease;
  }

  .col-sub {
    font-family: var(--font-verse);
    font-size: 0.94rem;
    color: var(--ink-secondary);
  }

  .col-nature {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--ink-muted);
  }
}

.text-arrow-link {
  font-size: 0.82rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--forest-canopy);

  &:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
}

[data-surface-tone='nocturne'] .text-arrow-link {
  color: #9CC0A7;
}

/* Journal Duo */
.journal-duo {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: clamp(2rem, 5vw, 4.5rem);
}

.journal-preview-item {
  padding-block-start: 1.5rem;
  border-block-start: 1px solid var(--border-strong);

  .essay-title {
    font-size: clamp(1.6rem, 2.5vw, 2.15rem);
    margin-block: 0.55rem 0.65rem;

    a {
      text-decoration: none;
      &:hover {
        text-decoration: underline;
        text-underline-offset: 4px;
      }
    }
  }

  .essay-subtitle {
    font-size: 0.96rem;
    color: var(--ink-secondary);
    margin-block-end: 1.15rem;
  }

  .essay-pull {
    margin: 0;
    padding-inline-start: 1rem;
    border-inline-start: 1.5px solid var(--earth-clay);
    font-family: var(--font-verse);
    font-style: italic;
    font-size: 1rem;
    color: var(--ink-primary);
  }
}

@media (max-width: 900px) {
  .hero-split-layout,
  .fellowship-grid,
  .scene-grid,
  .collections-ledger,
  .journal-duo {
    grid-template-columns: 1fr;
  }

  .poetic-scene.is-reversed .scene-text-col {
    order: 0;
  }
}
</style>
