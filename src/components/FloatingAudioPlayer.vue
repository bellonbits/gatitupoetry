<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import gsap from 'gsap'
import { useAudioManager } from '@/composables/useAudioManager'
import { POEMS } from '@/data/poems'

const router = useRouter()
const {
  state,
  currentTrack,
  progressPercent,
  formatTime,
  togglePlay,
  toggleMusicMaster,
  skipTrack,
  seekPercent,
  setVolume,
  toggleMute
} = useAudioManager()

const playerRef = ref(null)
const isMinimized = ref(false)
const showDetails = ref(false)

function onProgressClick(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  const pct = ((e.clientX - rect.left) / rect.width) * 100
  seekPercent(pct)
}

function getAssociatedPoems(track) {
  if (!track?.associated_poems) return []
  return track.associated_poems
    .map((slug) => POEMS.find((p) => p.slug === slug))
    .filter(Boolean)
}

function goToPoem(slug) {
  showDetails.value = false
  router.push(`/poem/${slug}`)
}

onMounted(() => {
  if (playerRef.value && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.fromTo(
      playerRef.value,
      { y: 28, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.0, delay: 0.4, ease: 'power3.out' }
    )
  }
})

watch(showDetails, (open) => {
  if (!open) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  requestAnimationFrame(() => {
    const panel = playerRef.value?.querySelector('.track-liner-panel')
    if (panel) {
      gsap.fromTo(panel, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' })
    }
  })
})
</script>

<template>
  <aside
    ref="playerRef"
    class="floating-audio-player"
    :class="{ 'is-playing': state.isPlaying, 'is-minimized': isMinimized }"
    aria-label="Instrumental Poetry Soundtrack Player"
  >
    <!-- Optional Expandable Liner Notes Drawer -->
    <div v-if="showDetails && !isMinimized" class="track-liner-panel">
      <div class="liner-header">
        <div>
          <span class="eyebrow">Instrumental Score · {{ currentTrack.genre }}</span>
          <h3 class="liner-title">{{ currentTrack.title }}</h3>
          <p class="liner-artist">{{ currentTrack.artist }}</p>
        </div>
        <button
          type="button"
          class="icon-btn"
          aria-label="Close track liner notes"
          @click="showDetails = false"
        >
          ✕
        </button>
      </div>

      <p class="liner-notes">{{ currentTrack.linerNotes }}</p>

      <dl class="liner-meta">
        <div>
          <dt>Atmosphere</dt>
          <dd>{{ currentTrack.mood }}</dd>
        </div>
        <div>
          <dt>Crossfade</dt>
          <dd>{{ currentTrack.fade_in_duration }}s in · {{ currentTrack.fade_out_duration }}s out</dd>
        </div>
      </dl>

      <div v-if="getAssociatedPoems(currentTrack).length" class="liner-poems">
        <span class="eyebrow">Poems Scored to This Composition</span>
        <div class="poem-chips">
          <button
            v-for="p in getAssociatedPoems(currentTrack)"
            :key="p.slug"
            type="button"
            class="pill-tag"
            @click="goToPoem(p.slug)"
          >
            {{ p.title }}
          </button>
        </div>
      </div>
    </div>

    <!-- Main Floating Folio Bar -->
    <div class="player-bar">
      <!-- Music Master Toggle Pill -->
      <button
        type="button"
        class="music-master-btn"
        :class="{ 'is-on': state.isPlaying }"
        :aria-label="state.isPlaying ? 'Turn instrumental music off' : 'Enable instrumental music'"
        @click="toggleMusicMaster"
      >
        <span class="sound-bars" :class="{ 'is-active': state.isPlaying }" aria-hidden="true">
          <span></span><span></span><span></span><span></span>
        </span>
        <span class="master-label">{{ state.isPlaying ? 'Sound On' : 'Enable Score' }}</span>
      </button>

      <template v-if="!isMinimized">
        <!-- Track Metadata -->
        <div class="track-identity">
          <div class="track-title-row">
            <span class="track-title">{{ currentTrack.title }}</span>
            <span class="track-time">
              {{ formatTime(state.elapsedSeconds) }} / {{ currentTrack.durationFormatted }}
            </span>
          </div>
          <span class="track-composer">{{ currentTrack.artist }} · {{ currentTrack.genre }}</span>

          <!-- Interactive Progress Hairline -->
          <div
            class="progress-rail"
            role="slider"
            tabindex="0"
            aria-label="Track playback progress"
            :aria-valuenow="Math.round(progressPercent)"
            aria-valuemin="0"
            aria-valuemax="100"
            @click="onProgressClick"
            @keydown.right.prevent="seekPercent(progressPercent + 5)"
            @keydown.left.prevent="seekPercent(progressPercent - 5)"
          >
            <div class="progress-fill" :style="{ width: `${progressPercent}%` }"></div>
          </div>
        </div>

        <!-- Transport Controls -->
        <div class="transport-controls">
          <button
            type="button"
            class="icon-btn"
            aria-label="Previous instrumental track"
            @click="skipTrack(-1)"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path d="M6 6v12M18 6l-9 6 9 6V6z" stroke="currentColor" stroke-width="1.6" fill="none" />
            </svg>
          </button>

          <button
            type="button"
            class="play-btn"
            :aria-label="state.isPlaying ? 'Pause instrumental soundtrack' : 'Play instrumental soundtrack'"
            @click="togglePlay"
          >
            <svg v-if="!state.isPlaying" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M8 5.5v13l10.5-6.5L8 5.5z" fill="currentColor" />
            </svg>
            <svg v-else viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M8 6h2.8v12H8zM13.2 6H16v12h-2.8z" fill="currentColor" />
            </svg>
          </button>

          <button
            type="button"
            class="icon-btn"
            aria-label="Next instrumental track"
            @click="skipTrack(1)"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path d="M18 6v12M6 6l9 6-9 6V6z" stroke="currentColor" stroke-width="1.6" fill="none" />
            </svg>
          </button>
        </div>

        <!-- Volume, Liner Notes & Collapse -->
        <div class="utility-controls">
          <button
            type="button"
            class="icon-btn"
            :aria-label="state.isMuted ? 'Unmute audio' : 'Mute audio'"
            @click="toggleMute"
          >
            <svg v-if="!state.isMuted && state.volume > 0" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path
                d="M11 5L6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                fill="none"
              />
            </svg>
            <svg v-else viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path
                d="M11 5L6 9H3v6h3l5 4V5zM16 9l5 6M21 9l-5 6"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                fill="none"
              />
            </svg>
          </button>

          <label for="gatitu-volume-range" class="visually-hidden">Soundtrack Volume</label>
          <input
            id="gatitu-volume-range"
            type="range"
            min="0"
            max="1"
            step="0.02"
            :value="state.isMuted ? 0 : state.volume"
            class="volume-slider"
            @input="setVolume($event.target.value)"
          />

          <button
            type="button"
            class="icon-btn notes-btn"
            :aria-expanded="showDetails ? 'true' : 'false'"
            aria-label="Toggle composition liner notes"
            @click="showDetails = !showDetails"
          >
            Notes
          </button>
        </div>
      </template>

      <button
        type="button"
        class="icon-btn minimize-btn"
        :aria-label="isMinimized ? 'Expand soundtrack player' : 'Minimize soundtrack player'"
        @click="isMinimized = !isMinimized"
      >
        {{ isMinimized ? '＋' : '—' }}
      </button>
    </div>
  </aside>
</template>

<style scoped lang="scss">
.floating-audio-player {
  position: fixed;
  inset-block-end: 1.25rem;
  inset-inline-end: var(--gutter);
  z-index: 900;
  width: min(39rem, calc(100vw - 2rem));
  transition: width 0.35s var(--ease-poetic);

  &.is-minimized {
    width: auto;
  }
}

.track-liner-panel {
  margin-block-end: 0.65rem;
  padding: 1.35rem 1.5rem;
  background: color-mix(in srgb, var(--paper-elevated) 96%, transparent);
  backdrop-filter: blur(16px);
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  box-shadow: 0 18px 42px rgba(20, 26, 22, 0.12);

  .liner-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    margin-block-end: 0.8rem;
  }

  .liner-title {
    font-size: 1.35rem;
    margin-block-start: 0.2rem;
  }

  .liner-artist {
    font-size: 0.82rem;
    color: var(--ink-muted);
  }

  .liner-notes {
    font-family: var(--font-verse);
    font-size: 0.96rem;
    line-height: 1.62;
    color: var(--ink-secondary);
    margin-block-end: 0.9rem;
  }

  .liner-meta {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    margin: 0 0 0.95rem;
    padding-block: 0.75rem;
    border-block: 1px solid var(--border-hairline);

    dt {
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: var(--ink-muted);
    }

    dd {
      margin: 0.18rem 0 0;
      font-size: 0.82rem;
      color: var(--ink-primary);
    }
  }

  .poem-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-block-start: 0.45rem;
  }
}

.player-bar {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.6rem 0.85rem;
  background: color-mix(in srgb, var(--paper-elevated) 92%, transparent);
  backdrop-filter: blur(14px);
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  box-shadow: 0 12px 34px rgba(22, 27, 23, 0.1);
}

.music-master-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-block-size: 2.25rem;
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--border-hairline);
  background: var(--paper-warm);
  color: var(--ink-primary);
  font-size: 0.73rem;
  font-weight: 500;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  white-space: nowrap;
  transition:
    background-color 0.3s ease,
    color 0.3s ease;

  &.is-on {
    background: var(--forest-deep);
    border-color: var(--forest-deep);
    color: #FAF8F3;
  }
}

.sound-bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;

  span {
    width: 2px;
    height: 4px;
    background: currentColor;
    border-radius: 1px;
    transition: height 0.2s ease;
  }

  &.is-active span {
    @media (prefers-reduced-motion: no-preference) {
      animation: soundWave 1.2s ease-in-out infinite;
    }
    height: 10px;
  }

  &.is-active span:nth-child(2) {
    animation-delay: 0.22s;
  }
  &.is-active span:nth-child(3) {
    animation-delay: 0.44s;
  }
  &.is-active span:nth-child(4) {
    animation-delay: 0.15s;
  }
}

@keyframes soundWave {
  0%,
  100% {
    height: 3px;
  }
  50% {
    height: 12px;
  }
}

.track-identity {
  flex: 1;
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.track-title-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5rem;
}

.track-title {
  font-family: var(--font-display);
  font-size: 1.02rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.track-time {
  font-size: 0.69rem;
  color: var(--ink-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.track-composer {
  font-size: 0.7rem;
  color: var(--ink-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.progress-rail {
  position: relative;
  height: 6px;
  padding-block: 2px;
  cursor: pointer;
  margin-block-start: 2px;

  &::before {
    content: '';
    position: absolute;
    inset-inline: 0;
    top: 50%;
    height: 2px;
    transform: translateY(-50%);
    background: var(--border-hairline);
    border-radius: 2px;
  }
}

.progress-fill {
  position: relative;
  height: 2px;
  background: var(--forest-canopy);
  border-radius: 2px;
  transition: width 0.25s linear;
}

[data-surface-tone='nocturne'] .progress-fill {
  background: #9CC0A7;
}

.transport-controls,
.utility-controls {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.play-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.15rem;
  height: 2.15rem;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: transparent;
  color: var(--ink-primary);
  transition:
    background-color 0.25s ease,
    color 0.25s ease;

  &:hover {
    background: var(--forest-deep);
    border-color: var(--forest-deep);
    color: #FAF8F3;
  }
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-inline-size: 1.85rem;
  min-block-size: 1.85rem;
  padding: 0.25rem 0.4rem;
  border: 0;
  background: transparent;
  color: var(--ink-secondary);
  border-radius: 999px;
  font-size: 0.72rem;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;

  &:hover {
    color: var(--ink-primary);
    background: rgba(128, 128, 128, 0.12);
  }
}

.notes-btn {
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border: 1px solid var(--border-hairline);
  padding-inline: 0.6rem;
}

.volume-slider {
  width: 3.8rem;
  accent-color: var(--forest-canopy);
  cursor: pointer;
}

@media (max-width: 780px) {
  .floating-audio-player {
    inset-inline: 0.75rem;
    inset-block-end: 0.75rem;
    width: auto;
  }

  .utility-controls .volume-slider {
    display: none;
  }

  .master-label {
    display: none;
  }
}

@media (max-width: 640px) {
  .player-bar {
    flex-wrap: wrap;
    border-radius: 1.25rem;
    padding: 0.65rem 0.85rem;
    gap: 0.5rem 0.65rem;
  }

  .music-master-btn {
    padding: 0.35rem 0.65rem;
  }

  .track-identity {
    flex: 1 1 calc(100% - 4rem);
    min-inline-size: 0;
  }

  .transport-controls {
    order: 3;
    flex: 1;
  }

  .utility-controls {
    order: 4;
    justify-content: flex-end;
  }
}
</style>
