import { reactive, computed } from 'vue'
import { TRACKS, getTrackById } from '@/data/tracks'
import { conservatoryEngine } from '@/audio/conservatorySynth'

const STORAGE_KEY = 'gatitu_audio_prefs_v1'

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

const savedPrefs = loadPrefs()

const state = reactive({
  musicEnabled: false, // Never autoplays unexpectedly; requires explicit user action
  isPlaying: false,
  currentTrackId: savedPrefs.currentTrackId || TRACKS[0].track_id,
  volume: typeof savedPrefs.volume === 'number' ? savedPrefs.volume : 0.7,
  isMuted: Boolean(savedPrefs.isMuted),
  elapsedSeconds: 0,
  pausedAtSeconds: 0,
  readingIntensity: 0.35,
  showTrackInfo: false,
  isNarrating: false,
  narrationPoemSlug: null,
  narrationStanzaIndex: -1
})

conservatoryEngine.setVolume(state.volume)
conservatoryEngine.setMuted(state.isMuted)

let progressInterval = null

function persistPrefs() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        currentTrackId: state.currentTrackId,
        volume: state.volume,
        isMuted: state.isMuted
      })
    )
  } catch {}
}

function startProgressTicker() {
  stopProgressTicker()
  progressInterval = setInterval(() => {
    if (state.isPlaying) {
      state.elapsedSeconds = conservatoryEngine.getElapsedSeconds()
    }
  }, 350)
}

function stopProgressTicker() {
  if (progressInterval) {
    clearInterval(progressInterval)
    progressInterval = null
  }
}

export function useAudioManager() {
  const currentTrack = computed(() => getTrackById(state.currentTrackId))

  const progressPercent = computed(() => {
    const dur = currentTrack.value?.duration || 210
    return Math.min(100, Math.max(0, (state.elapsedSeconds / dur) * 100))
  })

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0))
    const m = Math.floor(s / 60)
    const rem = s % 60
    return `${m}:${rem < 10 ? '0' : ''}${rem}`
  }

  function enableAndPlayTrack(trackId) {
    const targetId = trackId || state.currentTrackId
    const isSameTrack = targetId === state.currentTrackId
    state.currentTrackId = targetId
    state.musicEnabled = true
    state.isPlaying = true
    const offset = isSameTrack ? state.pausedAtSeconds : 0
    state.pausedAtSeconds = 0
    conservatoryEngine.playTrack(getTrackById(targetId), offset)
    startProgressTicker()
    persistPrefs()
  }

  function togglePlay() {
    if (state.isPlaying) {
      state.pausedAtSeconds = conservatoryEngine.pauseCurrent(0.9)
      state.isPlaying = false
      stopProgressTicker()
    } else {
      enableAndPlayTrack(state.currentTrackId)
    }
  }

  function toggleMusicMaster() {
    if (state.musicEnabled && state.isPlaying) {
      state.pausedAtSeconds = conservatoryEngine.pauseCurrent(1.2)
      state.isPlaying = false
      state.musicEnabled = false
      stopProgressTicker()
    } else {
      enableAndPlayTrack(state.currentTrackId)
    }
  }

  /**
   * Called when entering an individual poem or collection:
   * - Always updates the paired track ready in the player
   * - If visitor has explicitly enabled music playback, smoothly crossfades to match!
   */
  function syncTrackForPoem(trackId, initialIntensity = 0.3) {
    if (!trackId) return
    updateReadingIntensity(initialIntensity)
    if (trackId === state.currentTrackId) return

    state.currentTrackId = trackId
    state.pausedAtSeconds = 0
    state.elapsedSeconds = 0
    persistPrefs()

    if (state.musicEnabled && state.isPlaying) {
      conservatoryEngine.playTrack(getTrackById(trackId), 0)
    }
  }

  function skipTrack(direction = 1) {
    const idx = TRACKS.findIndex((t) => t.track_id === state.currentTrackId)
    const nextIdx = (idx + direction + TRACKS.length) % TRACKS.length
    const nextTrack = TRACKS[nextIdx]
    state.pausedAtSeconds = 0
    state.elapsedSeconds = 0
    if (state.isPlaying || state.musicEnabled) {
      enableAndPlayTrack(nextTrack.track_id)
    } else {
      state.currentTrackId = nextTrack.track_id
      persistPrefs()
    }
  }

  function seekPercent(pct) {
    const dur = currentTrack.value?.duration || 210
    const targetSec = (Math.max(0, Math.min(100, pct)) / 100) * dur
    state.elapsedSeconds = targetSec
    state.pausedAtSeconds = targetSec
    if (state.isPlaying) {
      conservatoryEngine.seekTo(targetSec)
    }
  }

  function setVolume(val) {
    state.volume = Math.max(0, Math.min(1, Number(val)))
    if (state.volume > 0 && state.isMuted) {
      state.isMuted = false
      conservatoryEngine.setMuted(false)
    }
    conservatoryEngine.setVolume(state.volume)
    persistPrefs()
  }

  function toggleMute() {
    state.isMuted = !state.isMuted
    conservatoryEngine.setMuted(state.isMuted)
    persistPrefs()
  }

  function updateReadingIntensity(val) {
    state.readingIntensity = val
    conservatoryEngine.setReadingIntensity(val)
  }

  // Optional Poetic Spoken Narration (Web Speech API with gentle musical ducking)
  function stopNarration() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    state.isNarrating = false
    state.narrationPoemSlug = null
    state.narrationStanzaIndex = -1
    conservatoryEngine.setDucking(false)
  }

  function togglePoemNarration(poem) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false
    if (state.isNarrating && state.narrationPoemSlug === poem.slug) {
      stopNarration()
      return true
    }

    stopNarration()
    state.isNarrating = true
    state.narrationPoemSlug = poem.slug
    conservatoryEngine.setDucking(true)

    const voices = window.speechSynthesis.getVoices()
    const preferredVoice =
      voices.find((v) => /en/i.test(v.lang) && /Samantha|Daniel|Serena|Karen|Moira|Natural/i.test(v.name)) ||
      voices.find((v) => /en/i.test(v.lang)) ||
      null

    const utterances = []
    const headerUtt = new SpeechSynthesisUtterance(`${poem.title}, by ${poem.author}.`)
    headerUtt.rate = 0.86
    headerUtt.pitch = 0.96
    if (preferredVoice) headerUtt.voice = preferredVoice
    utterances.push({ utt: headerUtt, stanzaIdx: -1 })

    poem.stanzas.forEach((stanza, idx) => {
      const text = stanza.lines
        .map((l) => (typeof l === 'string' ? l : l.text))
        .join(' ... ')
      const u = new SpeechSynthesisUtterance(text)
      u.rate = 0.84
      u.pitch = 0.95
      if (preferredVoice) u.voice = preferredVoice
      utterances.push({ utt: u, stanzaIdx: idx })
    })

    utterances.forEach((item, i) => {
      item.utt.onstart = () => {
        state.narrationStanzaIndex = item.stanzaIdx
      }
      if (i === utterances.length - 1) {
        item.utt.onend = () => {
          stopNarration()
        }
        item.utt.onerror = () => {
          stopNarration()
        }
      }
      window.speechSynthesis.speak(item.utt)
    })

    return true
  }

  return {
    state,
    tracks: TRACKS,
    currentTrack,
    progressPercent,
    formatTime,
    enableAndPlayTrack,
    togglePlay,
    toggleMusicMaster,
    syncTrackForPoem,
    skipTrack,
    seekPercent,
    setVolume,
    toggleMute,
    updateReadingIntensity,
    togglePoemNarration,
    stopNarration
  }
}
