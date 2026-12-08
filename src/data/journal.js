export const JOURNAL_ESSAYS = [
  {
    id: 'essay-01',
    slug: 'architecture-of-white-space',
    issue: 'Folio I · Poetics & Typography',
    title: 'The Architecture of White Space: Why Verse Requires Silence Around It',
    subtitle:
      'In a digital culture engineered to fill every pixel and second, the line break remains one of our last instruments of measured breath.',
    author: 'Gatitu Mwangi',
    date: 'November 24, 2026',
    readingMinutes: 5,
    motif: 'abstract',
    relatedPoemSlugs: ['what-the-table-remembers', 'the-cartography-of-staying'],
    pullQuote:
      'Margin is not empty paper; it is the acoustic chamber in which a spoken line finishes ringing before the next thought enters.',
    paragraphs: [
      'Prose marches from left margin to right until the window runs out of room; poetry stops voluntarily in open air. That voluntary stopping—the line break, the stanzaic pause, the wide vellum margin—is not decorative restraint. It is score notation for human breath.',
      'When we read compressed blocks of digital text on glowingfeeds, our breathing subtly shallows to match the relentless cadence of information. A poem set with generous typographic proportion asks the opposite physiological response: slow down, let the eye rest upon white paper, allow an image of walnut grain or snowmelt to register in the body before demanding a conclusion.',
      'At Gatitu, every poem is treated not as a blog entry inside a content stream, but as a room with deliberate acoustics. Typography, paper warmth, botanical line-drawing, and instrumental resonance are tuned to restore the dignity of unhurried attention.'
    ]
  },
  {
    id: 'essay-02',
    slug: 'composing-for-the-inner-ear',
    issue: 'Folio II · Sound & Literature',
    title: 'Composing for the Inner Ear: When Instrumental Music Belongs to a Poem',
    subtitle:
      'Notes on pairing felt piano, bowed cello, and forest acoustics with verse without crowding the reader’s own internal voice.',
    author: 'Gatitu Mwangi',
    date: 'November 10, 2026',
    readingMinutes: 6,
    motif: 'forest',
    relatedPoemSlugs: ['rings-inside-the-felled-elm', 'grammar-of-the-watershed'],
    pullQuote:
      'Music written for reading must leave the middle register hollow enough for the reader’s silent voice to sit inside the chord.',
    paragraphs: [
      'Most recorded music demands foreground loyalty: strong melodic hooks, dense midrange arrangement, insistent percussion. Set beneath a poem, ordinary background tracks compete directly with the inner phonetic voice that pronounces words silently as we read.',
      'To compose instrumental scores that belong to poetry rather than distract from it, we stripped away percussive urgency and left wide harmonic intervals—open fifths, suspended ninths on muted felt piano, slow cello bowings below middle C, and high natural overtones like wind moving through wet spruce.',
      'As you travel downward through a multi-stanza poem on Gatitu, the accompaniment responds with barely perceptible warmth—opening harmonic filters near the emotional crest of a work and settling back into quiet resonance through its final lines, preserving complete freedom of reading speed.'
    ]
  },
  {
    id: 'essay-03',
    slug: 'landscape-as-elder-kin',
    issue: 'Folio III · Ecology & Verse',
    title: 'Watershed Poetics: Writing Nature Without Turning Earth Into Scenery',
    subtitle:
      'Moving past pastoral nostalgia toward an honest, attentive kinship with rivers, timber rings, winter mud, and migrating birds.',
    author: 'Gatitu Mwangi',
    date: 'October 18, 2026',
    readingMinutes: 5,
    motif: 'mountains',
    relatedPoemSlugs: ['how-bone-knits-in-winter', 'small-psalm-for-april-mud'],
    pullQuote:
      'A tree is not a metaphor waiting for our biography; yet when we attend closely to how sap rises in February, our own endurance clarifies.',
    paragraphs: [
      'Romantic nature writing often treated mountains and oceans either as theatrical backdrops for human drama or as fragile postcards untouched by labor and history. Yet anyone who has lived beside a working river or pruned frost-split orchard boughs knows the natural world is tougher, stranger, and far more instructive than ornament.',
      'When we count drought rings inside a felled elm or observe wild garlic piercing black April ditch-mud, we encounter survival without self-pity. Literature rooted in actual seasons gives us vocabulary for grief, convalescence, and aging that neither denies winter nor doubts thaw.'
    ]
  },
  {
    id: 'essay-04',
    slug: 'commonplace-books-and-slow-keeping',
    issue: 'Folio IV · Cultural Memory',
    title: 'The Lost Craft of the Commonplace Book',
    subtitle:
      'Why keeping three poems by heart—or gathered in a quiet folio—changes how we inhabit difficult years.',
    author: 'Gatitu Mwangi',
    date: 'September 29, 2026',
    readingMinutes: 4,
    motif: 'rivers',
    relatedPoemSlugs: ['pockets-full-of-mica', 'census-of-quiet-streets'],
    pullQuote:
      'We bookmark hundreds of articles we never revisit; we return to a single true stanza for thirty winters.',
    paragraphs: [
      'For centuries readers carried stitched linen notebooks—commonplace books—into which they copied by hand the verses, fragments, and letters they could not afford to forget. Copying slowed reading to the speed of ink drying on rag paper.',
      'A poem saved at twenty-five often waits quietly until forty before revealing why you needed it. When grief, separation, or sudden awe arrives at two in the morning, analytical essays offer thin shelter; four honest lines of verse can hold a person upright until daylight.'
    ]
  }
]

export function getEssayBySlug(slug) {
  return JOURNAL_ESSAYS.find((e) => e.slug === slug) || null
}
