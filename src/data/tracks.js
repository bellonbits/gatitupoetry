/**
 * Original Royalty-Free Procedural & Generative Conservatory Soundtracks
 * Composed specifically for Gatitu Poetry using Web Audio polyphonic synthesis
 * & convolution hall acoustics, plus optional external audio_url playback support.
 */
export const TRACKS = [
  {
    track_id: 'trk-soft-piano-strings',
    title: 'Letters Unsent at Dusk',
    artist: 'Gatitu Ensemble · Clara Lindqvist',
    audio_url: 'procedural://letters-unsent-at-dusk',
    duration: 214,
    durationFormatted: '3:34',
    genre: 'Emotional Piano & Gentle Strings',
    mood: 'Tender, intimate, lingering warmth',
    associated_poems: ['what-the-table-remembers', 'the-cartography-of-staying', 'the-second-cup'],
    loop_enabled: true,
    fade_in_duration: 2.6,
    fade_out_duration: 2.2,
    linerNotes:
      'Voiced for muted felt piano and chamber viola swell in F major / D minor. Written to accompany verses about love that endures inside domestic silence.',
    synthProfile: {
      voice: 'felt-piano-strings',
      bpm: 54,
      rootHz: 174.61, // F3
      scale: [0, 2, 4, 7, 9, 12, 14, 16],
      chords: [
        [0, 4, 7, 11],
        [-3, 0, 4, 9],
        [-5, 0, 2, 7],
        [-2, 2, 5, 9]
      ],
      ambientType: 'warm-air',
      brightness: 0.48
    }
  },
  {
    track_id: 'trk-melancholic-piano',
    title: 'Room with One North Window',
    artist: 'Julian Mercer',
    audio_url: 'procedural://room-with-one-north-window',
    duration: 198,
    durationFormatted: '3:18',
    genre: 'Minimal Melancholic Piano',
    mood: 'Solitary, nocturnal, reflective',
    associated_poems: ['table-for-one-at-november', 'night-ferry-without-passengers'],
    loop_enabled: true,
    fade_in_duration: 3.0,
    fade_out_duration: 2.4,
    linerNotes:
      'Sparse, single-mic felt uprights with generous rests between phrases, leaving space for lines of solitude to breathe unhurriedly.',
    synthProfile: {
      voice: 'sparse-piano',
      bpm: 44,
      rootHz: 146.83, // D3
      scale: [0, 2, 3, 7, 8, 12, 14, 15],
      chords: [
        [0, 3, 7, 14],
        [-4, 0, 3, 10],
        [-2, 3, 7, 12],
        [-5, -2, 2, 7]
      ],
      ambientType: 'room-tone',
      brightness: 0.34
    }
  },
  {
    track_id: 'trk-forest-ambient-piano',
    title: 'Canopy After First Rain',
    artist: 'Gatitu Mwangi & High Pines Ensemble',
    audio_url: 'procedural://canopy-after-first-rain',
    duration: 246,
    durationFormatted: '4:06',
    genre: 'Nature-Inspired Ambient & Soft Piano',
    mood: 'Earthy, botanical, rain-washed stillness',
    associated_poems: ['grammar-of-the-watershed', 'three-autumns-in-cedar', 'moss-ledger'],
    loop_enabled: true,
    fade_in_duration: 3.2,
    fade_out_duration: 2.8,
    linerNotes:
      'Combines filtered wind through wet pine needles, distant dawn overtone bird-calls, and crystalline upper-register piano droplets.',
    synthProfile: {
      voice: 'nature-piano',
      bpm: 50,
      rootHz: 196.0, // G3
      scale: [0, 2, 4, 7, 9, 11, 12, 14],
      chords: [
        [0, 4, 7, 11],
        [-3, 0, 4, 7],
        [2, 5, 9, 12],
        [-5, 0, 4, 9]
      ],
      ambientType: 'forest-breeze-birds',
      brightness: 0.56
    }
  },
  {
    track_id: 'trk-gentle-orchestral',
    title: 'First Light Over the Moraine',
    artist: 'Chamber North Collective',
    audio_url: 'procedural://first-light-over-the-moraine',
    duration: 228,
    durationFormatted: '3:48',
    genre: 'Soft Orchestral Composition',
    mood: 'Hopeful, spacious, quietly luminous',
    associated_poems: ['how-bone-knits-in-winter', 'small-psalm-for-april-mud'],
    loop_enabled: true,
    fade_in_duration: 2.8,
    fade_out_duration: 2.4,
    linerNotes:
      'Slowly unfolding chamber strings and warm horn harmonies moving from minor suspension into open fifths as stanzas progress.',
    synthProfile: {
      voice: 'orchestral-swell',
      bpm: 52,
      rootHz: 164.81, // E3
      scale: [0, 2, 4, 6, 7, 9, 11, 12],
      chords: [
        [0, 4, 7, 11],
        [4, 7, 11, 14],
        [-3, 0, 4, 9],
        [-1, 4, 7, 11]
      ],
      ambientType: 'warm-air',
      brightness: 0.58
    }
  },
  {
    track_id: 'trk-warm-piano-guitar',
    title: 'Cedar Box & River Stones',
    artist: 'Mateo Álvarez & Clara Lindqvist',
    audio_url: 'procedural://cedar-box-and-river-stones',
    duration: 205,
    durationFormatted: '3:25',
    genre: 'Acoustic Guitar & Warm Piano',
    mood: 'Nostalgic, sun-warmed, amber-toned',
    associated_poems: ['pockets-full-of-mica', 'grandmothers-radio-through-pine-boards'],
    loop_enabled: true,
    fade_in_duration: 2.4,
    fade_out_duration: 2.2,
    linerNotes:
      'Fingerpicked nylon-string guitar harmonics braided with soft upright chords, evoking late afternoon sun across wooden floorboards.',
    synthProfile: {
      voice: 'acoustic-guitar-piano',
      bpm: 62,
      rootHz: 220.0, // A3
      scale: [0, 2, 4, 7, 9, 12, 14, 16],
      chords: [
        [0, 4, 7, 12],
        [-3, 0, 4, 9],
        [-7, -3, 0, 4],
        [-5, 0, 2, 7]
      ],
      ambientType: 'warm-air',
      brightness: 0.62
    }
  },
  {
    track_id: 'trk-slow-cello-piano',
    title: 'Elegy in Winter Water',
    artist: 'Soren Lindholm (Solo Cello & Piano)',
    audio_url: 'procedural://elegy-in-winter-water',
    duration: 252,
    durationFormatted: '4:12',
    genre: 'Gentle Strings, Cello & Atmospheric Piano',
    mood: 'Elegiac, dignified, deeply resonant',
    associated_poems: ['rings-inside-the-felled-elm', 'my-fathers-watch-stopped-at-four'],
    loop_enabled: true,
    fade_in_duration: 3.4,
    fade_out_duration: 2.8,
    linerNotes:
      'Long-bowed baritone cello lines over low octave piano resonances—honoring grief, aging, and the quiet dignity of time passing.',
    synthProfile: {
      voice: 'cello-piano',
      bpm: 42,
      rootHz: 130.81, // C3
      scale: [0, 2, 3, 5, 7, 8, 10, 12],
      chords: [
        [0, 3, 7, 12],
        [-4, 0, 3, 8],
        [-2, 2, 5, 10],
        [-5, 0, 2, 7]
      ],
      ambientType: 'estuary-mist',
      brightness: 0.36
    }
  },
  {
    track_id: 'trk-ethereal-dreamscape',
    title: 'Architecture of Sleep',
    artist: 'Vespera Soundworks',
    audio_url: 'procedural://architecture-of-sleep',
    duration: 260,
    durationFormatted: '4:20',
    genre: 'Atmospheric Soundscapes',
    mood: 'Dreamlike, weightless, nocturnal wonder',
    associated_poems: ['the-house-with-staircases-of-fog', 'atlas-of-unmapped-islands'],
    loop_enabled: true,
    fade_in_duration: 3.6,
    fade_out_duration: 3.0,
    linerNotes:
      'Glass harmonica overtones, bowed vibraphone shimmer, and drifting sub-octave tides for poems born at the threshold of sleep.',
    synthProfile: {
      voice: 'ethereal-pad',
      bpm: 40,
      rootHz: 185.0, // F#3
      scale: [0, 2, 4, 6, 7, 9, 11, 14],
      chords: [
        [0, 4, 7, 11],
        [2, 6, 9, 14],
        [-3, 2, 6, 9],
        [-5, 0, 4, 7]
      ],
      ambientType: 'celestial-shimmer',
      brightness: 0.52
    }
  },
  {
    track_id: 'trk-minimalist-cinematic',
    title: 'The Weight of Unremarkable Hours',
    artist: 'Henrik Vestergaard',
    audio_url: 'procedural://the-weight-of-unremarkable-hours',
    duration: 235,
    durationFormatted: '3:55',
    genre: 'Minimalist Classical & Ambient Cinematic',
    mood: 'Philosophical, poised, expansive',
    associated_poems: [
      'before-the-kettle-speaks',
      'notes-on-waking-in-a-borrowed-century',
      'census-of-quiet-streets',
      'monument-to-the-unrecorded'
    ],
    loop_enabled: true,
    fade_in_duration: 2.8,
    fade_out_duration: 2.5,
    linerNotes:
      'Inspired by Baltic tintinnabuli technique: one voice steps along a modal scale while a companion voice rings triad bells around a steady center.',
    synthProfile: {
      voice: 'tintinnabuli-cinematic',
      bpm: 48,
      rootHz: 146.83, // D3
      scale: [0, 2, 3, 5, 7, 9, 10, 12],
      chords: [
        [0, 3, 7, 12],
        [-2, 3, 7, 10],
        [-4, 0, 5, 9],
        [-5, 0, 2, 7]
      ],
      ambientType: 'estuary-mist',
      brightness: 0.44
    }
  },
  {
    track_id: 'trk-meditative-sacred',
    title: 'Vespers in Uncarved Stone',
    artist: 'Solstice Consort',
    audio_url: 'procedural://vespers-in-uncarved-stone',
    duration: 270,
    durationFormatted: '4:30',
    genre: 'Meditative Instrumental Composition',
    mood: 'Sacred, still, contemplative peace',
    associated_poems: ['vespers-for-the-uncertain', 'liturgy-of-open-palms'],
    loop_enabled: true,
    fade_in_duration: 3.8,
    fade_out_duration: 3.2,
    linerNotes:
      'Wooden harmonium drones, pure fifths, and slow bell harmonics echoing as if through a stone chapel open to mountain air.',
    synthProfile: {
      voice: 'sacred-harmonium',
      bpm: 38,
      rootHz: 138.59, // Db3
      scale: [0, 2, 4, 7, 9, 12, 14, 19],
      chords: [
        [0, 7, 12, 16],
        [-3, 4, 9, 12],
        [-5, 2, 7, 14],
        [0, 5, 7, 12]
      ],
      ambientType: 'room-tone',
      brightness: 0.4
    }
  },
  {
    track_id: 'trk-soft-nocturne-jazz',
    title: 'Late Train Through the Old Quarter',
    artist: 'Idris Vance Trio',
    audio_url: 'procedural://late-train-through-the-old-quarter',
    duration: 218,
    durationFormatted: '3:38',
    genre: 'Soft Jazz Instrumental',
    mood: 'Warm, nocturnal, humane, grounded',
    associated_poems: [
      'the-baker-on-mercer-street',
      'shelter-under-the-canvas-awning',
      'mother-tongue-in-a-northern-mouth',
      'two-passports-and-an-olive-branch'
    ],
    loop_enabled: true,
    fade_in_duration: 2.5,
    fade_out_duration: 2.2,
    linerNotes:
      'Warm upright bass pizzicato, brushed air, and late-night major-ninth piano voicings for poems of human kinship, cities, and belonging.',
    synthProfile: {
      voice: 'nocturne-jazz',
      bpm: 56,
      rootHz: 155.56, // Eb3
      scale: [0, 2, 4, 7, 9, 11, 14, 16],
      chords: [
        [0, 4, 7, 11, 14],
        [-3, 0, 4, 7, 11],
        [-5, -1, 2, 7, 9],
        [-7, -3, 0, 5, 9]
      ],
      ambientType: 'warm-air',
      brightness: 0.5
    }
  }
]

export function getTrackById(trackId) {
  return TRACKS.find((t) => t.track_id === trackId) || TRACKS[0]
}
