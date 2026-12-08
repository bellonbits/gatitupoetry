/**
 * Gatitu Conservatory Web Audio Engine
 * Polyphonic instrumental synthesis + real-time convolution chamber reverb,
 * crossfade bus management, and reading-progress harmonic synchronization.
 * Also supports standard HTML5 Audio playback when an http(s)/local file audio_url is provided.
 */

function midiOffsetToFreq(rootHz, semitones) {
  return rootHz * Math.pow(2, semitones / 12)
}

export class ConservatoryAudioEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.convolver = null
    this.reverbGain = null
    this.dryGain = null
    this.readingFilter = null

    this.activeSession = null
    this.volume = 0.68
    this.muted = false
    this.duckMultiplier = 1.0
    this.readingIntensity = 0.35 // 0.0 .. 1.0
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()

      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = this.muted ? 0 : this.volume

      this.readingFilter = this.ctx.createBiquadFilter()
      this.readingFilter.type = 'lowpass'
      this.readingFilter.frequency.value = 1850
      this.readingFilter.Q.value = 0.55

      this.dryGain = this.ctx.createGain()
      this.dryGain.gain.value = 0.66

      this.reverbGain = this.ctx.createGain()
      this.reverbGain.gain.value = 0.52

      this.convolver = this.ctx.createConvolver()
      this.convolver.buffer = this.createChamberImpulse(3.6, 2.4)

      this.readingFilter.connect(this.dryGain)
      this.readingFilter.connect(this.convolver)
      this.convolver.connect(this.reverbGain)

      this.dryGain.connect(this.masterGain)
      this.reverbGain.connect(this.masterGain)
      this.masterGain.connect(this.ctx.destination)
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
    return this.ctx
  }

  createChamberImpulse(durationSec = 3.5, decay = 2.3) {
    const rate = this.ctx.sampleRate
    const length = Math.floor(rate * durationSec)
    const impulse = this.ctx.createBuffer(2, length, rate)
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch)
      let lp = 0
      for (let i = 0; i < length; i++) {
        const t = i / length
        const env = Math.pow(1 - t, decay) * (1 - Math.exp(-i / (rate * 0.02)))
        const white = Math.random() * 2 - 1
        // Gentle warm damping of high frequencies in hall tail
        lp = lp * 0.72 + white * 0.28
        data[i] = lp * env * 0.55
      }
    }
    return impulse
  }

  createPinkNoiseBuffer(seconds = 4) {
    const rate = this.ctx.sampleRate
    const length = rate * seconds
    const buffer = this.ctx.createBuffer(1, length, rate)
    const output = buffer.getChannelData(0)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      b3 = 0.86650 * b3 + white * 0.3104856
      b4 = 0.55000 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.0168980
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.025
      b6 = white * 0.115926
    }
    return buffer
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val))
    this.applyMasterGain()
  }

  setMuted(isMuted) {
    this.muted = Boolean(isMuted)
    this.applyMasterGain()
  }

  setDucking(isDucked) {
    this.duckMultiplier = isDucked ? 0.34 : 1.0
    this.applyMasterGain()
  }

  applyMasterGain() {
    if (!this.ctx || !this.masterGain) return
    const target = this.muted ? 0 : this.volume * this.duckMultiplier
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12)
  }

  setReadingIntensity(intensity) {
    this.readingIntensity = Math.max(0.1, Math.min(1, intensity))
    if (!this.ctx || !this.readingFilter) return
    const baseCutoff = 1250 + this.readingIntensity * 1650
    this.readingFilter.frequency.setTargetAtTime(baseCutoff, this.ctx.currentTime, 0.45)
  }

  /**
   * Crossfades smoothly into the requested track
   */
  playTrack(track, startOffsetSec = 0) {
    const ctx = this.ensureContext()
    if (!ctx) return

    // Fade out existing session if active
    if (this.activeSession) {
      this.stopSession(this.activeSession, track.fade_out_duration || 2.0)
      this.activeSession = null
    }

    const sessionBus = ctx.createGain()
    sessionBus.gain.setValueAtTime(0.0001, ctx.currentTime)
    const fadeIn = track.fade_in_duration || 2.5
    sessionBus.gain.linearRampToValueAtTime(0.9, ctx.currentTime + fadeIn)
    sessionBus.connect(this.readingFilter)

    const session = {
      track,
      bus: sessionBus,
      startedAt: ctx.currentTime - startOffsetSec,
      elapsedOffset: startOffsetSec,
      stopped: false,
      timers: [],
      ambientNodes: [],
      htmlAudio: null,
      chordIndex: 0,
      stepIndex: 0
    }

    // Support external licensed audio file URLs if configured
    if (track.audio_url && !track.audio_url.startsWith('procedural://')) {
      const audio = new Audio(track.audio_url)
      audio.crossOrigin = 'anonymous'
      audio.loop = track.loop_enabled !== false
      audio.currentTime = startOffsetSec
      const mediaSource = ctx.createMediaElementSource(audio)
      mediaSource.connect(sessionBus)
      audio.play().catch(() => {})
      session.htmlAudio = audio
    } else {
      this.startProceduralComposition(session)
    }

    this.activeSession = session
  }

  pauseCurrent(fadeSec = 0.8) {
    if (!this.activeSession || !this.ctx) return 0
    const elapsed = this.getElapsedSeconds()
    this.stopSession(this.activeSession, fadeSec)
    this.activeSession = null
    return elapsed
  }

  getElapsedSeconds() {
    if (!this.activeSession || !this.ctx) return 0
    const dur = this.activeSession.track.duration || 210
    const raw = this.ctx.currentTime - this.activeSession.startedAt
    if (this.activeSession.track.loop_enabled !== false) {
      return ((raw % dur) + dur) % dur
    }
    return Math.min(raw, dur)
  }

  seekTo(seconds) {
    if (!this.activeSession || !this.ctx) return
    if (this.activeSession.htmlAudio) {
      this.activeSession.htmlAudio.currentTime = seconds
    }
    this.activeSession.startedAt = this.ctx.currentTime - seconds
  }

  stopSession(session, fadeSec = 1.6) {
    if (!session || session.stopped) return
    session.stopped = true
    session.timers.forEach((id) => clearTimeout(id))
    session.timers = []

    if (this.ctx && session.bus) {
      const now = this.ctx.currentTime
      session.bus.gain.cancelScheduledValues(now)
      session.bus.gain.setValueAtTime(Math.max(session.bus.gain.value, 0.0001), now)
      session.bus.gain.linearRampToValueAtTime(0.0001, now + fadeSec)

      setTimeout(() => {
        session.ambientNodes.forEach((n) => {
          try {
            n.stop?.()
            n.disconnect?.()
          } catch {}
        })
        if (session.htmlAudio) {
          session.htmlAudio.pause()
          session.htmlAudio.src = ''
        }
        try {
          session.bus.disconnect()
        } catch {}
      }, fadeSec * 1000 + 180)
    }
  }

  startProceduralComposition(session) {
    const profile = session.track.synthProfile || {
      voice: 'felt-piano-strings',
      bpm: 50,
      rootHz: 174.61,
      scale: [0, 2, 4, 7, 9, 12],
      chords: [[0, 4, 7, 11], [-3, 0, 4, 9]],
      ambientType: 'warm-air'
    }

    // 1. Start subtle atmospheric bed (forest wind, warm room tone, or estuary mist)
    this.startAmbientBed(session, profile.ambientType)

    // 2. Schedule phrase loop
    const beatMs = (60 / profile.bpm) * 1000

    const tick = () => {
      if (session.stopped || !this.ctx) return

      const now = this.ctx.currentTime
      const chords = profile.chords
      const chord = chords[session.chordIndex % chords.length]
      const stepInBar = session.stepIndex % 8

      this.triggerMusicalStep(session.bus, profile, chord, stepInBar, now)

      session.stepIndex += 1
      if (session.stepIndex % 8 === 0) {
        session.chordIndex += 1
      }

      // Subtle human rubato (+/- 45ms) so timing breathes like a live instrumentalist
      const rubato = (Math.random() - 0.5) * 80
      const timerId = setTimeout(tick, Math.max(260, beatMs * 0.75 + rubato))
      session.timers.push(timerId)
      if (session.timers.length > 8) session.timers.shift()
    }

    tick()
  }

  startAmbientBed(session, ambientType) {
    const ctx = this.ctx
    const noiseSrc = ctx.createBufferSource()
    noiseSrc.buffer = this.createPinkNoiseBuffer(5)
    noiseSrc.loop = true

    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    if (ambientType === 'forest-breeze-birds') {
      filter.type = 'bandpass'
      filter.frequency.value = 520
      filter.Q.value = 1.4
      gain.gain.value = 0.085

      // Slow breeze modulation
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.frequency.value = 0.09
      lfoGain.gain.value = 220
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)
      lfo.start()
      session.ambientNodes.push(lfo)
    } else if (ambientType === 'estuary-mist') {
      filter.type = 'lowpass'
      filter.frequency.value = 340
      gain.gain.value = 0.065
    } else if (ambientType === 'celestial-shimmer') {
      filter.type = 'bandpass'
      filter.frequency.value = 880
      filter.Q.value = 2.8
      gain.gain.value = 0.03
    } else {
      filter.type = 'lowpass'
      filter.frequency.value = 260
      gain.gain.value = 0.035
    }

    noiseSrc.connect(filter)
    filter.connect(gain)
    gain.connect(session.bus)
    noiseSrc.start()
    session.ambientNodes.push(noiseSrc)
  }

  triggerMusicalStep(bus, profile, chord, stepInBar, now) {
    const intensity = this.readingIntensity
    const root = profile.rootHz
    const voice = profile.voice

    // Bar downbeat: foundational harmony
    if (stepInBar === 0) {
      if (voice === 'cello-piano') {
        this.playFeltPianoNote(bus, midiOffsetToFreq(root, chord[0] - 12), now, 4.2, 0.16)
        this.playFeltPianoNote(bus, midiOffsetToFreq(root, chord[2]), now + 0.06, 3.6, 0.13)
        this.playBowedCello(bus, midiOffsetToFreq(root, chord[1]), now + 0.18, 4.4, 0.16 + intensity * 0.07)
      } else if (voice === 'orchestral-swell' || voice === 'ethereal-pad' || voice === 'sacred-harmonium') {
        chord.forEach((semi, idx) => {
          const octaveOffset = idx === 0 ? -12 : 0
          this.playWarmPadVoice(
            bus,
            midiOffsetToFreq(root, semi + octaveOffset),
            now + idx * 0.08,
            5.2,
            0.075 + intensity * 0.035,
            voice === 'sacred-harmonium' ? 'harmonium' : 'strings'
          )
        })
      } else if (voice === 'nocturne-jazz') {
        // Upright bass pizzicato + soft major 9th chord
        this.playPluckedString(bus, midiOffsetToFreq(root, chord[0] - 12), now, 2.4, 0.22, 260)
        chord.slice(1).forEach((semi, i) => {
          this.playFeltPianoNote(bus, midiOffsetToFreq(root, semi), now + 0.08 + i * 0.045, 3.1, 0.1)
        })
      } else {
        // Felt piano / guitar / nature piano / tintinnabuli
        this.playFeltPianoNote(bus, midiOffsetToFreq(root, chord[0] - 12), now, 4.4, 0.16)
        this.playFeltPianoNote(bus, midiOffsetToFreq(root, chord[1]), now + 0.05, 3.8, 0.13)
        if (voice === 'felt-piano-strings' && intensity > 0.35) {
          this.playWarmPadVoice(
            bus,
            midiOffsetToFreq(root, chord[2]),
            now + 0.2,
            4.5,
            0.055 * intensity,
            'strings'
          )
        }
      }
      return
    }

    // Arpeggiated & melodic inner steps
    if (voice === 'acoustic-guitar-piano') {
      const noteSemi = chord[stepInBar % chord.length] + (stepInBar > 4 ? 12 : 0)
      this.playPluckedString(bus, midiOffsetToFreq(root, noteSemi), now, 2.1, 0.15, 1150)
      if (stepInBar === 4 && Math.random() < 0.75) {
        const topSemi = profile.scale[(stepInBar + 3) % profile.scale.length] + 12
        this.playFeltPianoNote(bus, midiOffsetToFreq(root, topSemi), now + 0.04, 2.8, 0.11)
      }
      return
    }

    if (voice === 'sparse-piano') {
      // Generous Satie-like silence; play only on selected beats
      if (stepInBar === 3 || (stepInBar === 6 && Math.random() < 0.65)) {
        const semi = chord[stepInBar % chord.length] + 12
        this.playFeltPianoNote(bus, midiOffsetToFreq(root, semi), now, 3.6, 0.12)
      }
      return
    }

    if (voice === 'nature-piano') {
      if (stepInBar % 2 === 1 && Math.random() < 0.72) {
        const pick = profile.scale[Math.floor(Math.random() * profile.scale.length)] + 12
        this.playFeltPianoNote(bus, midiOffsetToFreq(root, pick), now, 2.9, 0.11)
      }
      // Occasional delicate overtone birdsong phrase
      if (stepInBar === 5 && Math.random() < 0.45) {
        this.playForestBirdCall(bus, now + 0.15)
      }
      return
    }

    // Lyrical upper responses scaled gently by reading intensity
    const playProbability = 0.35 + intensity * 0.42
    if ((stepInBar === 2 || stepInBar === 4 || stepInBar === 6) && Math.random() < playProbability) {
      const scaleNote = profile.scale[(stepInBar + Math.floor(Math.random() * 3)) % profile.scale.length]
      const octave = intensity > 0.62 && stepInBar === 6 ? 12 : 0
      this.playFeltPianoNote(
        bus,
        midiOffsetToFreq(root, scaleNote + octave),
        now,
        3.0,
        0.095 + intensity * 0.04
      )
    }
  }

  playFeltPianoNote(bus, freq, time, duration = 3.2, peakGain = 0.14) {
    const ctx = this.ctx
    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const env = ctx.createGain()

    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(freq, time)

    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(freq * 2, time)
    const osc2Gain = ctx.createGain()
    osc2Gain.gain.setValueAtTime(0.14, time)
    osc2Gain.gain.exponentialRampToValueAtTime(0.001, time + duration * 0.45)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(Math.min(3200, freq * 5.5), time)
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.6), time + duration)

    env.gain.setValueAtTime(0.0001, time)
    env.gain.linearRampToValueAtTime(peakGain, time + 0.022)
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration)

    osc1.connect(filter)
    osc2.connect(osc2Gain)
    osc2Gain.connect(filter)
    filter.connect(env)
    env.connect(bus)

    osc1.start(time)
    osc2.start(time)
    osc1.stop(time + duration + 0.05)
    osc2.stop(time + duration + 0.05)
  }

  playPluckedString(bus, freq, time, duration = 2.2, peakGain = 0.16, brightnessHz = 1100) {
    const ctx = this.ctx
    const osc = ctx.createOscillator()
    const sub = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const env = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, time)
    sub.type = 'sine'
    sub.frequency.setValueAtTime(freq, time)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(brightnessHz, time)
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.4), time + duration * 0.8)

    env.gain.setValueAtTime(0.0001, time)
    env.gain.linearRampToValueAtTime(peakGain, time + 0.012)
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration)

    osc.connect(filter)
    sub.connect(filter)
    filter.connect(env)
    env.connect(bus)

    osc.start(time)
    sub.start(time)
    osc.stop(time + duration + 0.05)
    sub.stop(time + duration + 0.05)
  }

  playBowedCello(bus, freq, time, duration = 4.2, peakGain = 0.16) {
    const ctx = this.ctx
    const osc = ctx.createOscillator()
    const vibrato = ctx.createOscillator()
    const vibGain = ctx.createGain()
    const formant = ctx.createBiquadFilter()
    const env = ctx.createGain()

    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(freq, time)

    vibrato.frequency.setValueAtTime(5.1, time)
    vibGain.gain.setValueAtTime(0.0, time)
    vibGain.gain.linearRampToValueAtTime(freq * 0.009, time + 1.1)
    vibrato.connect(vibGain)
    vibGain.connect(osc.frequency)

    formant.type = 'lowpass'
    formant.frequency.setValueAtTime(freq * 3.4, time)
    formant.Q.value = 1.2

    env.gain.setValueAtTime(0.0001, time)
    env.gain.linearRampToValueAtTime(peakGain, time + 0.95)
    env.gain.setValueAtTime(peakGain * 0.85, time + duration * 0.65)
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration)

    osc.connect(formant)
    formant.connect(env)
    env.connect(bus)

    osc.start(time)
    vibrato.start(time)
    osc.stop(time + duration + 0.06)
    vibrato.stop(time + duration + 0.06)
  }

  playWarmPadVoice(bus, freq, time, duration = 5.0, peakGain = 0.08, mode = 'strings') {
    const ctx = this.ctx
    const oscA = ctx.createOscillator()
    const oscB = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const env = ctx.createGain()

    oscA.type = mode === 'harmonium' ? 'triangle' : 'sawtooth'
    oscB.type = 'sine'
    oscA.frequency.setValueAtTime(freq, time)
    oscB.frequency.setValueAtTime(freq * 1.0035, time) // gentle ensemble chorus

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(mode === 'harmonium' ? 680 : 920, time)

    env.gain.setValueAtTime(0.0001, time)
    env.gain.linearRampToValueAtTime(peakGain, time + 1.6)
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration)

    oscA.connect(filter)
    oscB.connect(filter)
    filter.connect(env)
    env.connect(bus)

    oscA.start(time)
    oscB.start(time)
    oscA.stop(time + duration + 0.08)
    oscB.stop(time + duration + 0.08)
  }

  playForestBirdCall(bus, time) {
    const ctx = this.ctx
    const notes = [1760, 2093, 1975]
    notes.forEach((hz, idx) => {
      const t = time + idx * 0.16
      const osc = ctx.createOscillator()
      const env = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(hz, t)
      osc.frequency.exponentialRampToValueAtTime(hz * 1.08, t + 0.09)
      env.gain.setValueAtTime(0.0001, t)
      env.gain.linearRampToValueAtTime(0.022, t + 0.02)
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.14)
      osc.connect(env)
      env.connect(bus)
      osc.start(t)
      osc.stop(t + 0.15)
    })
  }
}

export const conservatoryEngine = new ConservatoryAudioEngine()
