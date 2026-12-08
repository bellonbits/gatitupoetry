<script setup>
import ThreeAtmosphere from '@/components/ThreeAtmosphere.vue'
import PoeticIllustration from '@/components/PoeticIllustration.vue'
import { TRACKS } from '@/data/tracks'
import { POEMS } from '@/data/poems'
import { COLLECTIONS } from '@/data/collections'
import { useAudioManager } from '@/composables/useAudioManager'

const { state: audioState, enableAndPlayTrack, togglePlay } = useAudioManager()

function auditionTrack(trackId) {
  if (audioState.isPlaying && audioState.currentTrackId === trackId) {
    togglePlay()
  } else {
    enableAndPlayTrack(trackId)
  }
}
</script>

<template>
  <div class="about-view">
    <section class="about-hero">
      <ThreeAtmosphere mood="earth" :show-pause-control="false" />
      <div class="editorial-container about-hero-inner">
        <span class="eyebrow">Manifesto &amp; Architectural Vision</span>
        <h1 id="page-heading" tabindex="-1" class="about-title">
          Poetry is not content to be consumed; it is an interior weather to be inhabited.
        </h1>
        <p class="about-lead">
          Gatitu was conceived as an independent digital literary sanctuary—uniting original contemporary verse, natural illustration, restrained spatial landscapes, and adaptive chamber compositions.
        </p>
      </div>
    </section>

    <section class="editorial-container pillars-section">
      <div class="pillars-grid">
        <article class="pillar-item">
          <span class="eyebrow">I · Typography &amp; Breath</span>
          <h2>Intentional Lineation</h2>
          <p>
            A poem’s line break is musical notation for human lungs. Every work in Gatitu preserves exact stanzaic proportion, caesura, and margin—never compressed into ordinary web paragraphs.
          </p>
        </article>

        <article class="pillar-item">
          <span class="eyebrow">II · Adaptive Sound</span>
          <h2>Music That Belongs to the Line</h2>
          <p>
            Each poem is paired with an instrumental score—felt piano, solo baritone cello, fingerpicked acoustic guitar, or forest wind—whose harmonic warmth responds subtly as you descend through the stanzas.
          </p>
        </article>

        <article class="pillar-item">
          <span class="eyebrow">III · Natural Kinship</span>
          <h2>Paper, Timber &amp; Watersheds</h2>
          <p>
            Inspired by archival rag paper, moss canopy, fjord slate, and umber bark, our visual palette rejects loud digital glare in favour of calm, restorative long-session reading.
          </p>
        </article>
      </div>
    </section>

    <section class="editorial-container manifesto-split">
      <div class="manifesto-art">
        <PoeticIllustration motif="mountains" />
      </div>
      <div class="manifesto-prose">
        <span class="eyebrow">The Archive in Numbers</span>
        <h2>Built for Slow Return</h2>
        <p>
          Rather than endless algorithmic feeds, Gatitu curates <strong>{{ POEMS.length }} original poems</strong> arranged across <strong>{{ COLLECTIONS.length }} thematic rooms</strong> and accompanied by <strong>{{ TRACKS.length }} bespoke conservatory soundtracks</strong>.
        </p>
        <p>
          Sound never intrudes uninvited: playback begins solely at your touch, crossfading gently from cello elegy to forest piano as you move from one poem’s threshold into the next.
        </p>
        <div class="manifesto-cta">
          <RouterLink to="/poem/what-the-table-remembers" class="btn-literary is-primary">
            Read the Opening Poem
          </RouterLink>
          <RouterLink to="/collections" class="btn-literary">
            Walk the Twelve Collections
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- CONSERVATORY SOUNDTRACK LISTENING DIRECTORY -->
    <section class="editorial-container conservatory-section" aria-labelledby="conservatory-title">
      <div class="conservatory-header">
        <div>
          <span class="eyebrow">The Gatitu Conservatory</span>
          <h2 id="conservatory-title" class="conservatory-heading">
            Ten Adaptive Instrumental Compositions
          </h2>
        </div>
        <p class="conservatory-note">
          Audition any score below. Once enabled, the soundtrack accompanies your reading across the entire archive.
        </p>
      </div>

      <ul class="tracks-directory" role="list">
        <li v-for="track in TRACKS" :key="track.track_id" class="track-row">
          <div class="track-row-main">
            <span class="eyebrow">{{ track.genre }} · {{ track.durationFormatted }}</span>
            <h3>{{ track.title }}</h3>
            <p class="track-row-artist">{{ track.artist }} — <em>{{ track.mood }}</em></p>
            <p class="track-row-liner">{{ track.linerNotes }}</p>
          </div>

          <button
            type="button"
            class="btn-literary"
            :class="{
              'is-primary': audioState.isPlaying && audioState.currentTrackId === track.track_id
            }"
            @click="auditionTrack(track.track_id)"
          >
            {{
              audioState.isPlaying && audioState.currentTrackId === track.track_id
                ? '❚❚ Playing'
                : '♪ Audition Score'
            }}
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped lang="scss">
.about-hero {
  position: relative;
  padding-block: clamp(4.5rem, 11vh, 8rem);
  border-block-end: 1px solid var(--border-hairline);
  overflow: hidden;
}

.about-hero-inner {
  position: relative;
  z-index: 2;
  max-inline-size: 58rem;
}

.about-title {
  font-size: clamp(2.4rem, 5.2vw, 4.35rem);
  font-weight: 300;
  line-height: 1.08;
  margin-block: 0.6rem 1.35rem;
}

.about-lead {
  font-family: var(--font-verse);
  font-size: clamp(1.12rem, 1.8vw, 1.32rem);
  line-height: 1.72;
  color: var(--ink-secondary);
  max-inline-size: 52ch;
}

.pillars-section {
  padding-block: clamp(4rem, 8vh, 6rem);
  border-block-end: 1px solid var(--border-hairline);
}

.pillars-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(2rem, 4vw, 3.5rem);
}

.pillar-item {
  h2 {
    font-size: 1.85rem;
    margin-block: 0.45rem 0.75rem;
  }

  p {
    font-family: var(--font-verse);
    font-size: 1.03rem;
    line-height: 1.74;
    color: var(--ink-secondary);
  }
}

.manifesto-split {
  padding-block: clamp(4rem, 8vh, 6.5rem);
  border-block-end: 1px solid var(--border-hairline);
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}

.manifesto-art {
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 0;
}

.manifesto-prose {
  h2 {
    font-size: clamp(2rem, 3.5vw, 2.85rem);
    margin-block: 0.4rem 1rem;
  }

  p {
    font-family: var(--font-verse);
    font-size: 1.08rem;
    line-height: 1.78;
    color: var(--ink-secondary);
    margin-block-end: 1.15rem;
    max-inline-size: 56ch;

    strong {
      color: var(--ink-primary);
      font-weight: 500;
    }
  }

  .manifesto-cta {
    margin-block-start: 1.8rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem;
  }
}

.conservatory-section {
  padding-block: clamp(4rem, 8vh, 6rem);
}

.conservatory-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1.5rem;
  padding-block-end: 2rem;
  border-block-end: 1px solid var(--border-strong);
}

.conservatory-heading {
  font-size: clamp(2rem, 3.8vw, 3rem);
  margin-block-start: 0.35rem;
}

.conservatory-note {
  font-family: var(--font-verse);
  font-size: 1rem;
  color: var(--ink-secondary);
  max-inline-size: 42ch;
}

.tracks-directory {
  list-style: none;
  margin: 0;
  padding: 0;
}

.track-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  padding-block: 1.65rem;
  border-block-end: 1px solid var(--border-hairline);

  .track-row-main {
    max-inline-size: 48rem;

    h3 {
      font-size: 1.65rem;
      margin-block: 0.25rem 0.2rem;
    }

    .track-row-artist {
      font-size: 0.85rem;
      color: var(--ink-muted);
      margin-block-end: 0.5rem;
    }

    .track-row-liner {
      font-family: var(--font-verse);
      font-size: 0.96rem;
      color: var(--ink-secondary);
    }
  }
}

@media (max-width: 880px) {
  .pillars-grid,
  .manifesto-split {
    grid-template-columns: 1fr;
  }
}
</style>
