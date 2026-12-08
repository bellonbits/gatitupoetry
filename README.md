# Gatitu — An Immersive Interactive Poetry & Instrumental Soundscape Experience

Gatitu is an experimental digital literary platform dedicated to reading, discovering, and experiencing original poetry accompanied by adaptive chamber and ambient instrumental compositions.

## Architecture & Stack

- **Vue 3 + Vite + Vue Router** — Single-page literary application enhanced with the native View Transitions API and accessible focus management.
- **Sass (Modern Compiler)** — Natural editorial palette (cotton paper, warm vellum, deep forest green, fjord slate blue, umber earth, sumi charcoal) with three live reading surface tones (`Paper`, `Vellum`, `Nocturne`).
- **Three.js** — Restrained topographic watershed landscapes, floating botanical motes, and sculptural rings with pause controls and `prefers-reduced-motion` support.
- **GSAP + ScrollTrigger & Lenis** — Cinematic opening sequences, scroll-triggered poetic storytelling scenes, and unhurried smooth scrolling.
- **Web Audio Conservatory Engine** — Real-time polyphonic synthesis with a 3.6-second stereo chamber convolution reverb, 10 adaptive instrumental scores, smooth poem-to-poem crossfading, reading-scroll harmonic synchronization, and optional spoken-word narration.

## Main Pages

1. **Home (`/`)** — Full-screen 3D atmospheric opening poem, three scroll-triggered poetic chapters, emotional discovery threshold, collections index, and journal dispatches.
2. **Explore (`/explore`)** — Serendipity random-poem drawer, discovery by Emotion, interactive Nature & Landscape illustration plates, and recently published folios.
3. **Poetry Library (`/library`)** — Complete literary archive of 24 original poems filterable by collection, poetic form, category, and arrangement.
4. **Collections (`/collections` & `/collections/:slug`)** — Twelve curated thematic poetry rooms with curatorial essays, bespoke illustrations, and room scores.
5. **Poem Experience (`/poem/:slug`)** — Intentional stanza and spatial lineation, reading progress bar, reading-synchronized instrumental accompaniment, spoken narration, quiet reading mode, personal margin notes, favourites, sharing, and adjacent poem navigation.
6. **About (`/about`)** — Literary manifesto and the 10-track Gatitu Conservatory audition directory.
7. **Journal (`/journal` & `/journal/:slug`)** — Long-form critical and contemplative essays on typography, sound, ecology, and commonplace books.
8. **Saved Poems (`/saved`)** — Personal commonplace book stored locally with margin reflections and `.txt` anthology export.
9. **Search (`/search` + `/` or `Cmd/Ctrl+K` quick `<dialog>`)** — Full verse concordance highlighting matched lines of poetry in context.

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
# gatitupoetry
