import { reactive } from 'vue'

export const SEED_POEMS = [
  // 1. LOVE AND RELATIONSHIPS
  {
    id: 'poem-01',
    slug: 'what-the-table-remembers',
    number: '01',
    title: 'What the Table Remembers',
    author: 'Gatitu Mwangi',
    date: 'November 18, 2026',
    isoDate: '2026-11-18',
    collectionSlug: 'love-and-relationships',
    collectionTitle: 'Love and Relationships',
    category: 'Literature',
    form: 'Free Verse',
    emotions: ['Longing', 'Tenderness', 'Stillness'],
    themes: ['Love after separation', 'Domestic memory', 'Unspoken tenderness'],
    natureElement: 'Trees',
    illustrationMotif: 'silhouettes',
    readingMinutes: 2,
    featured: true,
    heroPoem: true,
    trackId: 'trk-soft-piano-strings',
    epigraph: 'Even oak keeps the contour of the elbow that leaned for years.',
    openingExcerpt:
      'Long after your coat left the iron hook by the door, / the walnut table kept setting a place for your silence.',
    syncProfile: { introIntensity: 0.28, peakStanzaIndex: 2, peakIntensity: 0.78, outroIntensity: 0.36 },
    stanzas: [
      {
        lines: [
          'Long after your coat left the iron hook by the door,',
          'the walnut table kept setting a place for your silence.',
          'Morning light still arrives at seven and pauses',
          'over the pale ring where your porcelain cup',
          'taught the grain how to hold heat without cracking.'
        ]
      },
      {
        lines: [
          'We think departure happens all at once—',
          'a suitcase latch, gravel turning under tires,',
          'a key laid gently beside a bowl of winter pears.',
          'Nobody warns you that rooms are slow learners,'
        ]
      },
      {
        lines: [
          'that hinges continue expecting a particular weight of hand,',
          'or that love, stripped of every future tense,',
          'refuses to become nothing.',
          'Instead it settles like beeswax into timber,'
        ]
      },
      {
        lines: [
          'darkening the wood,',
          'making ordinary objects strangely water-resistant,',
          'so that years later I can rest both palms',
          'flat against the empty end of supper',
          'and feel not ruin, only the steady warmth',
          'of two people who once told the truth here.'
        ]
      }
    ],
    reflectionNote:
      'Written during late autumn rains, observing how domestic spaces outlive our arguments and hold only the quietest imprint of shared years.'
  },
  {
    id: 'poem-02',
    slug: 'the-cartography-of-staying',
    number: '02',
    title: 'The Cartography of Staying',
    author: 'Gatitu Mwangi',
    date: 'October 29, 2026',
    isoDate: '2026-10-29',
    collectionSlug: 'love-and-relationships',
    collectionTitle: 'Love and Relationships',
    category: 'Literature',
    form: 'Experimental Poetry',
    emotions: ['Longing', 'Contemplation', 'Belonging'],
    themes: ['The silence between two people', 'Intimacy', 'Endurance'],
    natureElement: 'Rivers',
    illustrationMotif: 'rivers',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-soft-piano-strings',
    openingExcerpt:
      'Between what you meant to say / and what the rain erased against the glass / lies an entire watershed.',
    syncProfile: { introIntensity: 0.25, peakStanzaIndex: 2, peakIntensity: 0.74, outroIntensity: 0.35 },
    stanzas: [
      {
        lines: [
          { text: 'Between what you meant to say', indent: 0 },
          { text: 'and what the rain erased against the glass', indent: 2 },
          { text: 'lies an entire watershed.', indent: 1 }
        ]
      },
      {
        lines: [
          { text: 'Two banks of the same river', indent: 0 },
          { text: 'never touch,', indent: 3 },
          { text: 'yet everything moving between them', indent: 1 },
          { text: 'carries silt from one shore to the other.', indent: 2 }
        ]
      },
      {
        lines: [
          { text: 'Tonight you read beneath the brass lamp;', indent: 0 },
          { text: 'I mend the torn hem of a linen sleeve.', indent: 0 },
          { text: 'Forty minutes without a syllable—', indent: 2 },
          { text: 'not distance,', indent: 3 },
          { text: 'but mooring.', indent: 3 }
        ]
      },
      {
        lines: [
          { text: 'How rare to find another human life', indent: 0 },
          { text: 'in whose company', indent: 1 },
          { text: 'silence does not ask to be rescued.', indent: 2 }
        ]
      }
    ],
    reflectionNote:
      'Spatialized on the page like two riverbanks holding a shared current between them.'
  },

  // 2. LIFE AND EXISTENCE
  {
    id: 'poem-03',
    slug: 'before-the-kettle-speaks',
    number: '03',
    title: 'Before the Kettle Speaks',
    author: 'Gatitu Mwangi',
    date: 'December 02, 2026',
    isoDate: '2026-12-02',
    collectionSlug: 'life-and-existence',
    collectionTitle: 'Life and Existence',
    category: 'Literature',
    form: 'Short Reflective',
    emotions: ['Stillness', 'Wonder', 'Contemplation'],
    themes: ['The beauty of ordinary life', 'Consciousness', 'Morning'],
    natureElement: 'Skies',
    illustrationMotif: 'abstract',
    readingMinutes: 1,
    featured: true,
    trackId: 'trk-minimalist-cinematic',
    openingExcerpt:
      'There is a three-minute republic between striking the match / and water remembering how to sing.',
    syncProfile: { introIntensity: 0.24, peakStanzaIndex: 1, peakIntensity: 0.65, outroIntensity: 0.32 },
    stanzas: [
      {
        lines: [
          'There is a three-minute republic',
          'between striking the match',
          'and water remembering how to sing.'
        ]
      },
      {
        lines: [
          'No ledger has opened yet.',
          'No grievance has put on its shoes.',
          'Only blue flame leaning under tin,',
          'sparrows stitching frost along the fence-wire,',
          'and your own lungs borrowing',
          'another unpromised measure of air.'
        ]
      },
      {
        lines: [
          'If someone asked me for proof of the soul,',
          'I would skip the cathedrals',
          'and point to how carefully a tired woman',
          'warms the teapot with a splash of boiling water',
          'though no one is coming to visit.'
        ]
      }
    ],
    reflectionNote:
      'A study of the small liturgy hidden inside ordinary weekday mornings before obligation begins.'
  },
  {
    id: 'poem-04',
    slug: 'notes-on-waking-in-a-borrowed-century',
    number: '04',
    title: 'Notes on Waking in a Borrowed Century',
    author: 'Gatitu Mwangi',
    date: 'September 14, 2026',
    isoDate: '2026-09-14',
    collectionSlug: 'life-and-existence',
    collectionTitle: 'Life and Existence',
    category: 'Art & Culture',
    form: 'Long-Form Poetry',
    emotions: ['Contemplation', 'Wonder', 'Reverence'],
    themes: ['The meaning of existence', 'Consciousness', 'Mortality and awe'],
    natureElement: 'Skies',
    illustrationMotif: 'skies',
    readingMinutes: 4,
    featured: true,
    trackId: 'trk-minimalist-cinematic',
    openingExcerpt:
      'Out of stone cooled for four billion winters, / calcium briefly learned how to look up at Orion.',
    syncProfile: { introIntensity: 0.22, peakStanzaIndex: 3, peakIntensity: 0.85, outroIntensity: 0.38 },
    stanzas: [
      {
        sectionTitle: 'I. Inventory at Dawn',
        lines: [
          'Out of stone cooled for four billion winters,',
          'calcium briefly learned how to look up at Orion.',
          'That is all a body is:',
          'minerals granted a temporary visa into astonishment,',
          'iron travelling through veins dark as subterranean creeks',
          'so a hand might lift curtains at six in the morning.'
        ]
      },
      {
        lines: [
          'Yet we spend half our lease',
          'apologizing for taking up floorboard,',
          'rehearsing answers for tribunals that never convene,',
          'postponing the plum on the windowsill until its skin wrinkles.'
        ]
      },
      {
        sectionTitle: 'II. The Measure',
        lines: [
          'Once, high above a quarry in late October,',
          'I watched a hawk ride an updraft for eleven minutes',
          'without a single visible beat of its primaries.',
          'It was not laziness; it was literacy—',
          'knowing where invisible warmth rises off dark rock.'
        ]
      },
      {
        lines: [
          'What if existence asks nothing grander of us',
          'than learning the thermals of our own brief weather?',
          'To grieve cleanly when the branch breaks.',
          'To set bread before the hungry without lecturing them on wheat.',
          'To notice the exact violet of wet slate before streetlamps flicker on.'
        ]
      },
      {
        sectionTitle: 'III. Coda',
        lines: [
          'Soon enough the minerals return to the hillside.',
          'Until then, stand by the open casement.',
          'Let cold rain touch your wrists.',
          'You are the universe catching sight of its own reflection',
          'in a puddle beside the milk crates.'
        ]
      }
    ],
    reflectionNote:
      'Structured in three movements so the minimalist tintinnabuli score opens gradually toward the second section before settling into stillness.'
  },

  // 3. NATURE AND SEASONS
  {
    id: 'poem-05',
    slug: 'grammar-of-the-watershed',
    number: '05',
    title: 'Grammar of the Watershed',
    author: 'Gatitu Mwangi',
    date: 'November 30, 2026',
    isoDate: '2026-11-30',
    collectionSlug: 'nature-and-seasons',
    collectionTitle: 'Nature and Seasons',
    category: 'Literature',
    form: 'Free Verse',
    emotions: ['Reverence', 'Stillness', 'Wonder'],
    themes: ['Humanity and nature', 'Patience', 'Ecology of attention'],
    natureElement: 'Forests',
    illustrationMotif: 'forest',
    readingMinutes: 3,
    featured: true,
    trackId: 'trk-forest-ambient-piano',
    openingExcerpt:
      'Up where snowmelt threads through black spruce roots, / water speaks only in infinitives.',
    syncProfile: { introIntensity: 0.3, peakStanzaIndex: 2, peakIntensity: 0.8, outroIntensity: 0.42 },
    stanzas: [
      {
        lines: [
          'Up where snowmelt threads through black spruce roots,',
          'water speaks only in infinitives:',
          'to gather, to yield, to descend without humiliation.',
          'No boulder persuades the creek to hurry;',
          'no drought convinces the moss that softness was a mistake.'
        ]
      },
      {
        lines: [
          'Walk two miles past the last gravel turnout',
          'and your own biography loosens its grip.',
          'The hemlocks do not care what title sits beside your name,',
          'nor how cleverly you defended yourself last Tuesday.'
        ]
      },
      {
        lines: [
          'They care only for light rationed through needles,',
          'the slow alchemy of fallen trunks turning into nurse-logs',
          'where six pale seedlings drink from an ancestor’s ribs.',
          'Every ending here is merely furniture rearranged for April.'
        ]
      },
      {
        lines: [
          'Kneel by the cold gravel bar.',
          'Cup what took three winters to filter through granite.',
          'Drink as though learning syntax all over again—',
          'fewer nouns, fewer verdicts,',
          'only clear verbs moving steadily toward the sea.'
        ]
      }
    ],
    reflectionNote:
      'Composed on paper dampened by mist along an upland spruce drainage after first frost.'
  },
  {
    id: 'poem-06',
    slug: 'three-autumns-in-cedar',
    number: '06',
    title: 'Three Autumns in Cedar',
    author: 'Gatitu Mwangi',
    date: 'October 11, 2026',
    isoDate: '2026-10-11',
    collectionSlug: 'nature-and-seasons',
    collectionTitle: 'Nature and Seasons',
    category: 'Literature',
    form: 'Haiku Sequence',
    emotions: ['Stillness', 'Reverence', 'Solitude'],
    themes: ['Seasons', 'Impermanence', 'Quiet observation'],
    natureElement: 'Forests',
    illustrationMotif: 'trees',
    readingMinutes: 1,
    featured: false,
    trackId: 'trk-forest-ambient-piano',
    openingExcerpt:
      'First frost on the gate— / the iron latch sticks until / my thumb lends it warmth.',
    syncProfile: { introIntensity: 0.25, peakStanzaIndex: 1, peakIntensity: 0.55, outroIntensity: 0.3 },
    stanzas: [
      {
        sectionTitle: 'I',
        type: 'haiku',
        lines: [
          'First frost on the gate—',
          'the iron latch sticks until',
          'my thumb lends it warmth.'
        ]
      },
      {
        sectionTitle: 'II',
        type: 'haiku',
        lines: [
          'Red leaf on black pond:',
          'a boat with no passenger',
          'crossing the mountain.'
        ]
      },
      {
        sectionTitle: 'III',
        type: 'haiku',
        lines: [
          'Split cedar stacked high;',
          'inside each pale wedge sleeps June’s',
          'unforgotten sun.'
        ]
      }
    ],
    reflectionNote:
      'Three seasonal observations spanning October frost to woodsmoke in late November.'
  },

  // 4. HUMANITY
  {
    id: 'poem-07',
    slug: 'the-baker-on-mercer-street',
    number: '07',
    title: 'The Baker on Mercer Street',
    author: 'Gatitu Mwangi',
    date: 'August 24, 2026',
    isoDate: '2026-08-24',
    collectionSlug: 'humanity',
    collectionTitle: 'Humanity',
    category: 'Art & Culture',
    form: 'Narrative Poetry',
    emotions: ['Compassion', 'Belonging', 'Wonder'],
    themes: ['Shared humanity', 'Dignity of labor', 'Ordinary mercy'],
    natureElement: 'Landscapes',
    illustrationMotif: 'landscape',
    readingMinutes: 3,
    featured: false,
    trackId: 'trk-soft-nocturne-jazz',
    openingExcerpt:
      'At four-fifteen, while headlines are still bundled in wire, / Tomas unlocks the side door dusted white as salt.',
    syncProfile: { introIntensity: 0.3, peakStanzaIndex: 2, peakIntensity: 0.72, outroIntensity: 0.4 },
    stanzas: [
      {
        lines: [
          'At four-fifteen, while headlines are still bundled in wire,',
          'Tomas unlocks the side door dusted white as salt.',
          'His knuckles carry forty winters of rye starter and steam;',
          'he knows by weight alone when dough has forgiven the cold.'
        ]
      },
      {
        lines: [
          'Through the steamed pane pass night-shift nurses in pale clogs,',
          'street-sweepers stamping slush from heavy boots,',
          'a boy walking home in yesterday’s tuxedo with untied laces.',
          'For each of them the transom window spills warm cardamom',
          'halfway across the frozen tram tracks.'
        ]
      },
      {
        lines: [
          'Near six, an old man counts small copper coins twice on his palm,',
          'comes up short, begins returning the seeded loaf to its wicker basket.',
          'Tomas does not look down at the coins.',
          'He wraps the warm bread in brown paper, adds two bruised figs,',
          'and says only, “Tell me tomorrow if the crust was too dark.”'
        ]
      },
      {
        lines: [
          'Empires collapse from podiums;',
          'civilization is repaired five ounces at a time',
          'by someone sparing a stranger his pride before sunrise.'
        ]
      }
    ],
    reflectionNote:
      'A narrative portrait of quiet civic grace witnessed on a winter street corner.'
  },
  {
    id: 'poem-08',
    slug: 'shelter-under-the-canvas-awning',
    number: '08',
    title: 'Shelter Under the Canvas Awning',
    author: 'Gatitu Mwangi',
    date: 'July 19, 2026',
    isoDate: '2026-07-19',
    collectionSlug: 'humanity',
    collectionTitle: 'Humanity',
    category: 'Literature',
    form: 'Free Verse',
    emotions: ['Compassion', 'Stillness', 'Belonging'],
    themes: ['The things people never say', 'Strangers', 'Brief kinship'],
    natureElement: 'Skies',
    illustrationMotif: 'silhouettes',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-soft-nocturne-jazz',
    openingExcerpt:
      'Seven of us pressed beneath a florist’s green striped cloth / when July cloudburst turned the avenue to pewter.',
    syncProfile: { introIntensity: 0.28, peakStanzaIndex: 1, peakIntensity: 0.68, outroIntensity: 0.35 },
    stanzas: [
      {
        lines: [
          'Seven of us pressed beneath a florist’s green striped cloth',
          'when July cloudburst turned the avenue to pewter:',
          'a courier shielding blueprints inside his jacket,',
          'two teenagers sharing one wired earphone,',
          'a widow holding bruised peonies upright like torches.'
        ]
      },
      {
        lines: [
          'For nine minutes nobody checked a glowing screen.',
          'We watched fat drops drum craters in gutter-streams,',
          'each of us secretly relieved to be delayed by weather',
          'too large to negotiate with.'
        ]
      },
      {
        lines: [
          'When sun broke sharp across wet cobblestones,',
          'we nodded once—that ancient, wordless salute',
          'of survivors disembarking the same small ferry—',
          'and walked separate ways carrying smell of crushed eucalyptus.'
        ]
      }
    ],
    reflectionNote:
      'How sudden weather strips away urban armour and restores us briefly to one another.'
  },

  // 5. FAITH AND SPIRITUALITY
  {
    id: 'poem-09',
    slug: 'vespers-for-the-uncertain',
    number: '09',
    title: 'Vespers for the Uncertain',
    author: 'Gatitu Mwangi',
    date: 'November 05, 2026',
    isoDate: '2026-11-05',
    collectionSlug: 'faith-and-spirituality',
    collectionTitle: 'Faith and Spirituality',
    category: 'Literature',
    form: 'Free Verse',
    emotions: ['Reverence', 'Contemplation', 'Stillness'],
    themes: ['Faith, doubt, and hope', 'Sacred silence', 'Attention as prayer'],
    natureElement: 'Skies',
    illustrationMotif: 'skies',
    readingMinutes: 2,
    featured: true,
    trackId: 'trk-meditative-sacred',
    openingExcerpt:
      'Lord of half-finished prayers and unlit tapers, / bless those who arrive at evening without a creed.',
    syncProfile: { introIntensity: 0.24, peakStanzaIndex: 2, peakIntensity: 0.76, outroIntensity: 0.34 },
    stanzas: [
      {
        lines: [
          'Mystery that outlives every name we carve in stone,',
          'receive those who arrive at evening without a creed—',
          'whose honesty forbade them easy hymns,',
          'yet whose chests still ache when geese arrow south at dusk.'
        ]
      },
      {
        lines: [
          'Perhaps doubt was never the opposite of faith,',
          'only faith refusing to accept counterfeit coin,',
          'waiting barefoot on cold flagstones',
          'rather than pretending the voice had already spoken.'
        ]
      },
      {
        lines: [
          'Count our quietnesses as psalms:',
          'the bowl of lentils set beside a fevered friend,',
          'the truth spoken gently when cruelty would have won applause,',
          'the long vigil beside windows that have not lightened yet.'
        ]
      },
      {
        lines: [
          'If there is an altar,',
          'let it be this wooden sill where rain collects,',
          'reflecting one punctual star through torn cloud.'
        ]
      }
    ],
    reflectionNote:
      'For readers standing in the threshold between inherited belief and honest wonder.'
  },
  {
    id: 'poem-10',
    slug: 'liturgy-of-open-palms',
    number: '10',
    title: 'Liturgy of Open Palms',
    author: 'Gatitu Mwangi',
    date: 'June 21, 2026',
    isoDate: '2026-06-21',
    collectionSlug: 'faith-and-spirituality',
    collectionTitle: 'Faith and Spirituality',
    category: 'Literature',
    form: 'Short Reflective',
    emotions: ['Reverence', 'Renewal', 'Stillness'],
    themes: ['Surrender', 'Sacredness of breath', 'Humility'],
    natureElement: 'Mountains',
    illustrationMotif: 'mountains',
    readingMinutes: 1,
    featured: false,
    trackId: 'trk-meditative-sacred',
    openingExcerpt:
      'Notice how nothing living can be held / by a clenched fist—neither river water, nor seed, nor grace.',
    syncProfile: { introIntensity: 0.25, peakStanzaIndex: 1, peakIntensity: 0.62, outroIntensity: 0.3 },
    stanzas: [
      {
        lines: [
          'Notice how nothing essential can be kept',
          'inside a clenched fist—',
          'neither river water, nor winter seed, nor light.'
        ]
      },
      {
        lines: [
          'Uncurl the fingers that spent all decade',
          'guarding small certainties.',
          'Even the mountain holds its snowfields',
          'with an open ridge,',
          'trusting July to turn height into pasture below.'
        ]
      }
    ],
    reflectionNote:
      'Inspired by high alpine basins during the summer solstice thaw.'
  },

  // 6. HOPE AND HEALING
  {
    id: 'poem-11',
    slug: 'how-bone-knits-in-winter',
    number: '11',
    title: 'How Bone Knits in Winter',
    author: 'Gatitu Mwangi',
    date: 'December 04, 2026',
    isoDate: '2026-12-04',
    collectionSlug: 'hope-and-healing',
    collectionTitle: 'Hope and Healing',
    category: 'Literature',
    form: 'Free Verse',
    emotions: ['Renewal', 'Stillness', 'Grief'],
    themes: ['Finding beauty in difficult seasons', 'Mending', 'Patience'],
    natureElement: 'Birds',
    illustrationMotif: 'birds',
    readingMinutes: 2,
    featured: true,
    trackId: 'trk-gentle-orchestral',
    openingExcerpt:
      'Healing rarely arrives dressed as triumph. / Mostly it enters like late February—mud on its hem.',
    syncProfile: { introIntensity: 0.26, peakStanzaIndex: 2, peakIntensity: 0.82, outroIntensity: 0.44 },
    stanzas: [
      {
        lines: [
          'Healing rarely arrives dressed as triumph.',
          'Mostly it enters like late February—mud on its hem,',
          'two grey weeks of thaw followed by unexpected sleet,',
          'so quiet you mistake convalescence for standing still.'
        ]
      },
      {
        lines: [
          'Ask the orchardist pruning frost-split boughs:',
          'sap climbs in darkness long before a single bud',
          'risks green against north wind.',
          'Beneath splint and wool, fracture builds its bridge in secret.'
        ]
      },
      {
        lines: [
          'Then one afternoon you laugh without checking first',
          'whether sorrow gave you permission.',
          'You notice a wren tilting its throat on wet hawthorn.',
          'You buy oranges for Saturday because Saturday exists again.'
        ]
      },
      {
        lines: [
          'Do not despise such modest resurrections.',
          'That is how winter loses its argument every year.'
        ]
      }
    ],
    reflectionNote:
      'Against loud narratives of instant recovery, honoring the quiet millimeter-by-millimeter return of appetite for life.'
  },
  {
    id: 'poem-12',
    slug: 'small-psalm-for-april-mud',
    number: '12',
    title: 'Small Psalm for April Mud',
    author: 'Gatitu Mwangi',
    date: 'April 12, 2026',
    isoDate: '2026-04-12',
    collectionSlug: 'hope-and-healing',
    collectionTitle: 'Hope and Healing',
    category: 'Literature',
    form: 'Prose Poetry',
    emotions: ['Renewal', 'Wonder', 'Tenderness'],
    themes: ['Beginning again', 'Imperfection', 'Earth'],
    natureElement: 'Landscapes',
    illustrationMotif: 'birds',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-gentle-orchestral',
    openingExcerpt:
      'Praise not the postcard meadow of May, effortless in buttercups, but this rutted lane where snowbanks collapse into brown meltwater.',
    syncProfile: { introIntensity: 0.3, peakStanzaIndex: 1, peakIntensity: 0.74, outroIntensity: 0.42 },
    stanzas: [
      {
        type: 'prose',
        lines: [
          'Praise not the postcard meadow of May, effortless in buttercups, but this rutted lane where collapsed snowbanks turn to dark meltwater and yesterday’s reeds lie flattened like wet hair. Everything newborn begins disheveled. Look closely along the ditch-bank: wild garlic spears pierce black leaf-mold before the maples even wake, pungent and unembarrassed by clay clinging to their collars.'
        ]
      },
      {
        type: 'prose',
        lines: [
          'We wait too long to feel clean enough to start over. Bring your heavy boots, your half-healed winter, your unpolished resolve. The earth does not tidy itself before inviting crocuses through; it lets thaw and mess be the very cradle of green.'
        ]
      }
    ],
    reflectionNote:
      'A prose-poem celebrating messy thresholds rather than pristine arrivals.'
  },

  // 7. LONELINESS
  {
    id: 'poem-13',
    slug: 'table-for-one-at-november',
    number: '13',
    title: 'Table for One at November',
    author: 'Gatitu Mwangi',
    date: 'November 12, 2026',
    isoDate: '2026-11-12',
    collectionSlug: 'loneliness',
    collectionTitle: 'Loneliness',
    category: 'Literature',
    form: 'Free Verse',
    emotions: ['Solitude', 'Longing', 'Stillness'],
    themes: ['Loneliness vs solitude', 'Urban evening', 'Self-companionship'],
    natureElement: 'Trees',
    illustrationMotif: 'trees',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-melancholic-piano',
    openingExcerpt:
      'At dusk the apartment across the courtyard lights up like an amber stage / where other people rehearse supper.',
    syncProfile: { introIntensity: 0.22, peakStanzaIndex: 2, peakIntensity: 0.68, outroIntensity: 0.3 },
    stanzas: [
      {
        lines: [
          'At dusk the apartment across the courtyard lights up',
          'like an amber stage where other lives rehearse supper—',
          'hands passing a wooden salad bowl,',
          'laughter muffled to cello-notes behind double panes.'
        ]
      },
      {
        lines: [
          'There is an ache in watching warmth from outside glass',
          'that no philosophy quite talks away.',
          'Name it plainly: tonight the room feels too wide',
          'for a single pair of slippers.'
        ]
      },
      {
        lines: [
          'Yet if you stay seated rather than fleeing into noise,',
          'if you slice the pear onto a good white plate',
          'and light the beeswax stub solely for your own eyes,',
          'loneliness slowly changes posture.'
        ]
      },
      {
        lines: [
          'It takes off its wet coat,',
          'pulls up the opposite chair as quiet sister Solitude,',
          'and listens while rain taps morse against the sill.'
        ]
      }
    ],
    reflectionNote:
      'Refusing to romanticize loneliness while tracing the threshold where it softens into honest self-hospitality.'
  },
  {
    id: 'poem-14',
    slug: 'night-ferry-without-passengers',
    number: '14',
    title: 'Night Ferry Without Passengers',
    author: 'Gatitu Mwangi',
    date: 'September 28, 2026',
    isoDate: '2026-09-28',
    collectionSlug: 'loneliness',
    collectionTitle: 'Loneliness',
    category: 'Literature',
    form: 'Free Verse',
    emotions: ['Solitude', 'Stillness', 'Contemplation'],
    themes: ['Distance', 'Night water', 'Unspoken thoughts'],
    natureElement: 'Oceans',
    illustrationMotif: 'oceans',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-melancholic-piano',
    openingExcerpt:
      'On the eleven-thirty crossing to the peninsula, / only the deckhand coiling wet hemp and I.',
    syncProfile: { introIntensity: 0.2, peakStanzaIndex: 1, peakIntensity: 0.64, outroIntensity: 0.28 },
    stanzas: [
      {
        lines: [
          'On the eleven-thirty crossing to the peninsula,',
          'only the deckhand coiling wet hemp and I,',
          'plus forty empty vinyl benches humming with diesel pulse.'
        ]
      },
      {
        lines: [
          'Behind our wake, harbour sodium lamps shrink',
          'to amber beads dropped on black wool.',
          'Every person carries an inland sea like this—',
          'dark water no friend, however loyal, can cross on our behalf.'
        ]
      },
      {
        lines: [
          'Lean on cold salt-railing anyway.',
          'Watch green channel buoys bow and recover in dark swell.',
          'Even alone, the hull knows its compass bearing through fog.'
        ]
      }
    ],
    reflectionNote:
      'Written aboard the last winter ferry across Puget Sound.'
  },

  // 8. CHILDHOOD AND MEMORIES
  {
    id: 'poem-15',
    slug: 'pockets-full-of-mica',
    number: '15',
    title: 'Pockets Full of Mica',
    author: 'Gatitu Mwangi',
    date: 'October 03, 2026',
    isoDate: '2026-10-03',
    collectionSlug: 'childhood-and-memories',
    collectionTitle: 'Childhood and Memories',
    category: 'Literature',
    form: 'Narrative Poetry',
    emotions: ['Nostalgia', 'Wonder', 'Tenderness'],
    themes: ['Memories that refuse to disappear', 'Childhood wonder', 'Passage of time'],
    natureElement: 'Rivers',
    illustrationMotif: 'rivers',
    readingMinutes: 3,
    featured: true,
    trackId: 'trk-warm-piano-guitar',
    openingExcerpt:
      'At eight years old we believed wealth was flat river-shale / flecked with silver scales that peeled under a thumbnail.',
    syncProfile: { introIntensity: 0.28, peakStanzaIndex: 2, peakIntensity: 0.78, outroIntensity: 0.38 },
    stanzas: [
      {
        lines: [
          'At eight years old we believed wealth was flat river-shale',
          'flecked with silver scales that peeled under a thumbnail.',
          'Every dusk my mother emptied our corduroy pockets',
          'above the laundry tub: three wet pebbles, a jay’s blue feather,',
          'acorn caps meant for bowls in kingdoms under hydrangea bushes.'
        ]
      },
      {
        lines: [
          'Back then an afternoon stretched wider than provinces.',
          'Screen doors slapped twice—wooden frame, rusted spring—',
          'a percussion marking exits into tall grass smelling of crushed mint',
          'and knees stained permanently green.'
        ]
      },
      {
        lines: [
          'Thirty years on, clearing the attic cedar chest,',
          'I find a tobacco tin rattling softly when lifted.',
          'Inside: those very river stones, dry now and grey as sparrows,',
          'saved by a woman who never told us she kept our rubble.'
        ]
      },
      {
        lines: [
          'I carry one down to the kitchen faucet,',
          'run cold tap water across its dull face,',
          'and watch buried mica flash sudden creek-light—',
          'proof that nothing truly loved goes wholly dark;',
          'it only waits for water to remember its shine.'
        ]
      }
    ],
    reflectionNote:
      'How river stones go dull in drawers until water returns their childhood lustre.'
  },
  {
    id: 'poem-16',
    slug: 'grandmothers-radio-through-pine-boards',
    number: '16',
    title: 'Grandmother’s Radio Through Pine Boards',
    author: 'Gatitu Mwangi',
    date: 'May 17, 2026',
    isoDate: '2026-05-17',
    collectionSlug: 'childhood-and-memories',
    collectionTitle: 'Childhood and Memories',
    category: 'Literature',
    form: 'Prose Poetry',
    emotions: ['Nostalgia', 'Belonging', 'Stillness'],
    themes: ['Ancestral warmth', 'Early safety', 'Memory and sound'],
    natureElement: 'Trees',
    illustrationMotif: 'landscape',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-warm-piano-guitar',
    openingExcerpt:
      'Sleep in that hillside house arrived rising upward through knotted pine floorboards: low shipping forecasts and crackled choral hymns.',
    syncProfile: { introIntensity: 0.28, peakStanzaIndex: 1, peakIntensity: 0.7, outroIntensity: 0.36 },
    stanzas: [
      {
        type: 'prose',
        lines: [
          'Sleep in that hillside house arrived rising upward through knotted pine floorboards: low shipping forecasts, crackled string quartets from a distant coastal transmitter, and the click of knitting needles keeping watch below. You did not need to understand the words about gale warnings off Dogger Bank or falling barometers; what mattered was the amber dial glowing downstairs while rain lashed corrugated iron overhead.'
        ]
      },
      {
        type: 'prose',
        lines: [
          'Decades later, whenever thunder wakes me in unfamiliar cities, part of the body still listens downward through concrete, certain that somewhere beneath all adult Responsibility an old woman in a wool cardigan is turning the tuning knob slowly through static until music holds.'
        ]
      }
    ],
    reflectionNote:
      'On acoustic memories of childhood sanctuary.'
  },

  // 9. TIME AND MORTALITY
  {
    id: 'poem-17',
    slug: 'rings-inside-the-felled-elm',
    number: '17',
    title: 'Rings Inside the Felled Elm',
    author: 'Gatitu Mwangi',
    date: 'November 22, 2026',
    isoDate: '2026-11-22',
    collectionSlug: 'time-and-mortality',
    collectionTitle: 'Time and Mortality',
    category: 'Literature',
    form: 'Free Verse',
    emotions: ['Grief', 'Reverence', 'Contemplation'],
    themes: ['The experience of growing older', 'Passage of time', 'Mortality'],
    natureElement: 'Mountains',
    illustrationMotif: 'mountains',
    readingMinutes: 3,
    featured: true,
    trackId: 'trk-slow-cello-piano',
    openingExcerpt:
      'Count inward from rough bark toward the dark pith: / wide pale bands where rain was generous, hair-thin circles of drought.',
    syncProfile: { introIntensity: 0.24, peakStanzaIndex: 2, peakIntensity: 0.84, outroIntensity: 0.36 },
    stanzas: [
      {
        lines: [
          'Count inward from rough bark toward the dark pith:',
          'wide pale bands where rain was generous,',
          'hair-thin circles where drought tightened the valley’s throat,',
          'one blackened crescent from grassfire sixty summers back',
          'that the tree simply grew around without complaint.'
        ]
      },
      {
        lines: [
          'Growing older feels remarkably like this cross-section.',
          'Youth remains intact at the very center—',
          'not lost, as poets used to lament,',
          'merely ringed round by later weathers',
          'that hold the whole trunk upright in November gales.'
        ]
      },
      {
        lines: [
          'Notice too: it was the tight, starved winters',
          'that made the densest grain—',
          'wood the violin-maker searches timber-yards to find',
          'because easy summers never hold resonance half so clear.'
        ]
      },
      {
        lines: [
          'Touch the fresh-sawn stump with bare fingers.',
          'Smell sweet sawdust rising into cold air.',
          'To be mortal is to belong to the calendar of rain,',
          'turning every hard year into instrument wood.'
        ]
      }
    ],
    reflectionNote:
      'Paired with solo cello and piano—reflecting on dendrochronology, aging, and how lean years give timber acoustic depth.'
  },
  {
    id: 'poem-18',
    slug: 'my-fathers-watch-stopped-at-four',
    number: '18',
    title: 'My Father’s Watch Stopped at Four',
    author: 'Gatitu Mwangi',
    date: 'August 09, 2026',
    isoDate: '2026-08-09',
    collectionSlug: 'time-and-mortality',
    collectionTitle: 'Time and Mortality',
    category: 'Literature',
    form: 'Free Verse',
    emotions: ['Grief', 'Tenderness', 'Stillness'],
    themes: ['Loss and grief', 'The things people never say', 'Inheritance'],
    natureElement: 'Oceans',
    illustrationMotif: 'abstract',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-slow-cello-piano',
    openingExcerpt:
      'I could wind the brass crown between thumb and forefinger, / coax the hairspring back to marching.',
    syncProfile: { introIntensity: 0.22, peakStanzaIndex: 2, peakIntensity: 0.78, outroIntensity: 0.32 },
    stanzas: [
      {
        lines: [
          'I could wind the brass crown between thumb and forefinger,',
          'coax the hairspring back to marching,',
          'make sweep-second hands resume their tidy harvest of minutes.'
        ]
      },
      {
        lines: [
          'Instead I leave it in the desk drawer pointing forever',
          'to four-seventeen on a Tuesday in March,',
          'leather strap curved permanently to a wristbone',
          'slenderer than mine.'
        ]
      },
      {
        lines: [
          'Men of his generation spoke love mostly in verbs of maintenance:',
          'bleeding radiators before November,',
          'checking tire tread before you drove back to university,',
          'standing in driveway snow until tail-lights turned the corner.'
        ]
      },
      {
        lines: [
          'Let one small clock refuse to move on.',
          'Everything else in the house obeys the calendar faithfully enough.'
        ]
      }
    ],
    reflectionNote:
      'An elegy for unspoken paternal devotion.'
  },

  // 10. DREAMS AND IMAGINATION
  {
    id: 'poem-19',
    slug: 'the-house-with-staircases-of-fog',
    number: '19',
    title: 'The House with Staircases of Fog',
    author: 'Gatitu Mwangi',
    date: 'October 27, 2026',
    isoDate: '2026-10-27',
    collectionSlug: 'dreams-and-imagination',
    collectionTitle: 'Dreams and Imagination',
    category: 'Art & Culture',
    form: 'Free Verse',
    emotions: ['Wonder', 'Longing', 'Stillness'],
    themes: ['Nocturnal imagination', 'Subconscious architecture', 'Reverie'],
    natureElement: 'Skies',
    illustrationMotif: 'skies',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-ethereal-dreamscape',
    openingExcerpt:
      'Every night behind closed eyelids we inherit mansions / no municipal surveyor could tax.',
    syncProfile: { introIntensity: 0.26, peakStanzaIndex: 2, peakIntensity: 0.76, outroIntensity: 0.38 },
    stanzas: [
      {
        lines: [
          'Every night behind closed eyelids we inherit mansions',
          'no municipal surveyor could tax:',
          'libraries shelved with letters we lacked courage to post,',
          'corridors opening straight onto childhood beaches at low tide.'
        ]
      },
      {
        lines: [
          'There the dead wear ordinary raincoats',
          'and ask sensible questions about whether roof tiles held;',
          'horses graze calmly across conservatory parquet;',
          'gravity consults desire before deciding who may rise.'
        ]
      },
      {
        lines: [
          'Do not dismiss what dissolves against morning’s pillow.',
          'Daylight measures only what has already hardened into fact;',
          'dreaming is the studio where the soul sketches',
          'who it might yet dare become.'
        ]
      }
    ],
    reflectionNote:
      'Accompanied by glass overtones and ambient tidal pads.'
  },
  {
    id: 'poem-20',
    slug: 'atlas-of-unmapped-islands',
    number: '20',
    title: 'Atlas of Unmapped Islands',
    author: 'Gatitu Mwangi',
    date: 'July 04, 2026',
    isoDate: '2026-07-04',
    collectionSlug: 'dreams-and-imagination',
    collectionTitle: 'Dreams and Imagination',
    category: 'Art & Culture',
    form: 'Experimental Poetry',
    emotions: ['Wonder', 'Solitude', 'Contemplation'],
    themes: ['Imagination', 'Inner horizons', 'Creative solitude'],
    natureElement: 'Oceans',
    illustrationMotif: 'oceans',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-ethereal-dreamscape',
    openingExcerpt:
      'Old cartographers drew sea-monsters where certainty ended; / wiser ones left pale vellum wide as breath.',
    syncProfile: { introIntensity: 0.25, peakStanzaIndex: 1, peakIntensity: 0.7, outroIntensity: 0.36 },
    stanzas: [
      {
        lines: [
          { text: 'Old cartographers drew sea-monsters where certainty ended;', indent: 0 },
          { text: 'wiser ones left pale vellum', indent: 2 },
          { text: 'wide as breath.', indent: 3 }
        ]
      },
      {
        lines: [
          { text: 'Keep an unmapped archipelago inside your ribs—', indent: 0 },
          { text: 'one cove where clocks run on tidal moonrise,', indent: 1 },
          { text: 'one headland where language has not yet named the birds,', indent: 2 },
          { text: 'one harbour unreachable by commerce.', indent: 1 }
        ]
      },
      {
        lines: [
          { text: 'Whenever the mainland claims every square mile is settled,', indent: 0 },
          { text: 'push the small skiff off wet shingle', indent: 1 },
          { text: 'and row toward the white margin of the page.', indent: 2 }
        ]
      }
    ],
    reflectionNote:
      'A typographic meditation on blank margins and creative freedom.'
  },

  // 11. IDENTITY AND BELONGING
  {
    id: 'poem-21',
    slug: 'mother-tongue-in-a-northern-mouth',
    number: '21',
    title: 'Mother Tongue in a Northern Mouth',
    author: 'Gatitu Mwangi',
    date: 'November 09, 2026',
    isoDate: '2026-11-09',
    collectionSlug: 'identity-and-belonging',
    collectionTitle: 'Identity and Belonging',
    category: 'Art & Culture',
    form: 'Free Verse',
    emotions: ['Belonging', 'Longing', 'Contemplation'],
    themes: ['Identity and ancestry', 'Language', 'Home inside oneself'],
    natureElement: 'Birds',
    illustrationMotif: 'birds',
    readingMinutes: 3,
    featured: true,
    trackId: 'trk-soft-nocturne-jazz',
    openingExcerpt:
      'Some vowels require equatorial sunlight to ripen properly; / spoken in December sleet, they fog the air like small lanterns.',
    syncProfile: { introIntensity: 0.28, peakStanzaIndex: 2, peakIntensity: 0.78, outroIntensity: 0.4 },
    stanzas: [
      {
        lines: [
          'Some vowels require red highland earth to ripen properly;',
          'spoken in December sleet, they fog cold air like small lanterns.',
          'For years I planed the edges off my surname',
          'so clerks behind glass counters would not stumble.'
        ]
      },
      {
        lines: [
          'How polite self-erasure looks at twenty-two—',
          'trading cedar smoke and river-drum consonants',
          'for rooms where nobody asks twice where you began.'
        ]
      },
      {
        lines: [
          'Then one winter evening, chopping coriander by radiator hum,',
          'my grandmother’s cadence rose unbidden in my throat,',
          'round and unhurried as rain hitting banana leaves.',
          'My shoulders dropped two inches I had carried since customs.'
        ]
      },
      {
        lines: [
          'Belonging is not choosing between two hemispheres.',
          'Ask the tern migrating pole to pole:',
          'home is the wing-span wide enough',
          'to hold every coast that shaped your flight.'
        ]
      }
    ],
    reflectionNote:
      'On reclaiming ancestral cadence and outgrowing the habit of shrinking one’s name.'
  },
  {
    id: 'poem-22',
    slug: 'two-passports-and-an-olive-branch',
    number: '22',
    title: 'Two Passports and an Olive Branch',
    author: 'Gatitu Mwangi',
    date: 'August 30, 2026',
    isoDate: '2026-08-30',
    collectionSlug: 'identity-and-belonging',
    collectionTitle: 'Identity and Belonging',
    category: 'Art & Culture',
    form: 'Free Verse',
    emotions: ['Belonging', 'Renewal', 'Tenderness'],
    themes: ['Crossed borders', 'Becoming oneself', 'Lineage'],
    natureElement: 'Oceans',
    illustrationMotif: 'oceans',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-soft-nocturne-jazz',
    openingExcerpt:
      'Neither wholly of the harbour we sailed from / nor native to the granite quay that took our ropes.',
    syncProfile: { introIntensity: 0.28, peakStanzaIndex: 1, peakIntensity: 0.72, outroIntensity: 0.38 },
    stanzas: [
      {
        lines: [
          'Neither wholly of the harbour our parents sailed from',
          'nor native to the granite quay that took their ropes,',
          'we grew up translating supper into street,',
          'street back into supper.'
        ]
      },
      {
        lines: [
          'Used to call that fracture.',
          'Now I see how grafted olive trees survive stony terraces:',
          'wild rootstock drinking deep limestone water below,',
          'sweet orchard scion bearing dark fruit in foreign wind.'
        ]
      },
      {
        lines: [
          'Stop apologizing for the seam around the bark.',
          'The graft is where the tree became twice as strong.'
        ]
      }
    ],
    reflectionNote:
      'Using orchard grafting as metaphor for bicultural lineage.'
  },

  // 12. SOCIETY AND CULTURE
  {
    id: 'poem-23',
    slug: 'census-of-quiet-streets',
    number: '23',
    title: 'Census of Quiet Streets',
    author: 'Gatitu Mwangi',
    date: 'November 27, 2026',
    isoDate: '2026-11-27',
    collectionSlug: 'society-and-culture',
    collectionTitle: 'Society and Culture',
    category: 'Art & Culture',
    form: 'Long-Form Poetry',
    emotions: ['Contemplation', 'Compassion', 'Stillness'],
    themes: ['Attention in an age of distraction', 'Civic memory', 'Modern velocity'],
    natureElement: 'Landscapes',
    illustrationMotif: 'landscape',
    readingMinutes: 3,
    featured: true,
    trackId: 'trk-minimalist-cinematic',
    openingExcerpt:
      'Our century builds engines marvellous at crossing continents / and clumsy at crossing a hallway to knock on a neighbour’s door.',
    syncProfile: { introIntensity: 0.26, peakStanzaIndex: 2, peakIntensity: 0.8, outroIntensity: 0.36 },
    stanzas: [
      {
        sectionTitle: 'I. Velocity',
        lines: [
          'Our century builds engines marvellous at crossing oceans',
          'and clumsy at crossing a hallway to knock on an elder’s door.',
          'Every pocket carries ten thousand megaphones',
          'trading outrage at the speed of glass,',
          'while municipal elms drop golden coin unnoticed onto wet benches.'
        ]
      },
      {
        sectionTitle: 'II. Resistance',
        lines: [
          'Do not underestimate the politics of slowness:',
          'reading twenty pages without checking who applauded,',
          'learning the names of five weeds pushing through railway gravel,',
          'listening to someone whose life contradicts your thesis',
          'until their voice becomes an actual face.'
        ]
      },
      {
        sectionTitle: 'III. Commons',
        lines: [
          'In the branch library on Thursday evening,',
          'rain streaks tall arched windows built in nineteen-twelve.',
          'A retired machinist reads history beside a girl studying calculus;',
          'neither buys anything, neither is measured, neither performs.',
          'Guard such rooms fiercely—',
          'they are the last green commons where citizens remember how to think.'
        ]
      }
    ],
    reflectionNote:
      'An ode to public libraries, uncommodified silence, and slow civic attention.'
  },
  {
    id: 'poem-24',
    slug: 'monument-to-the-unrecorded',
    number: '24',
    title: 'Monument to the Unrecorded',
    author: 'Gatitu Mwangi',
    date: 'September 02, 2026',
    isoDate: '2026-09-02',
    collectionSlug: 'society-and-culture',
    collectionTitle: 'Society and Culture',
    category: 'Art & Culture',
    form: 'Free Verse',
    emotions: ['Reverence', 'Compassion', 'Contemplation'],
    themes: ['Inherited histories', 'Ordinary courage', 'Collective memory'],
    natureElement: 'Mountains',
    illustrationMotif: 'mountains',
    readingMinutes: 2,
    featured: false,
    trackId: 'trk-minimalist-cinematic',
    openingExcerpt:
      'Bronze horses in public squares carry generals only; / nowhere stands granite for midwives walking three miles through sleet.',
    syncProfile: { introIntensity: 0.28, peakStanzaIndex: 2, peakIntensity: 0.76, outroIntensity: 0.38 },
    stanzas: [
      {
        lines: [
          'Bronze horses in public squares carry generals only;',
          'nowhere stands granite for midwives walking three miles through sleet,',
          'for masons whose thumbs squared cathedral lintels without signing them,',
          'for mothers hiding seed-grain inside hems through lean years.'
        ]
      },
      {
        lines: [
          'History records the fire, seldom who carried buckets from the well',
          'until their palms blistered raw,',
          'or who replanted olive saplings knowing only grandchildren',
          'would press oil from those branches.'
        ]
      },
      {
        lines: [
          'Walk gently across old cobbles.',
          'Every habitable street rests on ten thousand uncelebrated mercies',
          'that asked no plinth—only that we keep the lamp lit.'
        ]
      }
    ],
    reflectionNote:
      'Honoring the unrecorded custodians of human continuity.'
  }
]

export const POEMS = reactive([...SEED_POEMS])

export function syncArchivePoems({ customPoems = [], hiddenSlugs = [], featuredOverrides = {} } = {}) {
  const hidden = new Set(hiddenSlugs || [])
  const hasCustomHero = (customPoems || []).some((p) => p.heroPoem)

  const visibleSeeds = SEED_POEMS.filter((p) => !hidden.has(p.slug)).map((p) => {
    const override = featuredOverrides?.[p.slug]
    return {
      ...p,
      featured: override && typeof override.featured === 'boolean' ? override.featured : p.featured,
      heroPoem: hasCustomHero ? false : p.heroPoem
    }
  })

  const combined = [...(customPoems || []), ...visibleSeeds].map((poem, index) => ({
    ...poem,
    number: String(index + 1).padStart(2, '0')
  }))

  POEMS.splice(0, POEMS.length, ...combined)
}

export const POETIC_FORMS = [
  'Free Verse',
  'Long-Form Poetry',
  'Narrative Poetry',
  'Prose Poetry',
  'Haiku Sequence',
  'Experimental Poetry',
  'Short Reflective'
]

export function getPoemBySlug(slug) {
  return POEMS.find((p) => p.slug === slug) || null
}

export function getPoemsByCollection(collectionSlug) {
  return POEMS.filter((p) => p.collectionSlug === collectionSlug)
}

export function getAdjacentPoems(slug) {
  const index = POEMS.findIndex((p) => p.slug === slug)
  if (index === -1) return { prev: POEMS[0], next: POEMS[1] }
  const prev = POEMS[(index - 1 + POEMS.length) % POEMS.length]
  const next = POEMS[(index + 1) % POEMS.length]
  return { prev, next }
}
