<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import PoeticIllustration from '@/components/PoeticIllustration.vue'
import { COLLECTIONS, EMOTIONS, NATURE_MOTIFS } from '@/data/collections'
import { POETIC_FORMS } from '@/data/poems'
import { TRACKS } from '@/data/tracks'
import { useAuthStore, parseManuscriptToStanzas, stanzasToManuscript } from '@/composables/useAuthStore'
import { useAudioManager } from '@/composables/useAudioManager'
import { artUrl } from '@/config/media'

const props = defineProps({
  adminMode: {
    type: Boolean,
    default: false
  },
  initialPoem: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['published', 'updated', 'cancel'])

const router = useRouter()
const { authState, publishPoem, updatePoem } = useAuthStore()
const isEditing = computed(() => Boolean(props.initialPoem))
const { state: audioState, enableAndPlayTrack, togglePlay } = useAudioManager()

const ARTWORK_OPTIONS = [
  { id: 'mountains', label: 'Alpine Mountains Wash' },
  { id: 'forest', label: 'Rain-Washed Spruce Forest' },
  { id: 'oceans', label: 'Winter Ocean Horizon' },
  { id: 'rivers', label: 'Watershed Stream & Stones' },
  { id: 'trees', label: 'Solitary Autumn Elm' },
  { id: 'birds', label: 'Migrating Marsh Birds' },
  { id: 'silhouettes', label: 'Two Quiet Silhouettes' },
  { id: 'skies', label: 'Twilight Clouds & Mist' },
  { id: 'abstract', label: 'Organic Botanical Wash' },
  { id: 'landscape', label: 'Pastoral Valley Path' }
]

const form = reactive({
  title: '',
  author: props.adminMode ? 'Gatitu Mwangi' : authState.user?.penName || authState.user?.name || '',
  epigraph: '',
  collectionSlug: 'nature-and-seasons',
  form: 'Free Verse',
  natureElement: 'Forests',
  illustrationMotif: 'forest',
  customPaintingDataUrl: '',
  trackId: 'trk-forest-ambient-piano',
  emotions: ['Stillness', 'Reverence'],
  themesInput: 'Humanity and nature, Quiet observation',
  manuscript: '',
  reflectionNote: '',
  featured: props.adminMode,
  heroPoem: false
})

const submitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const titleInputRef = ref(null)

function resetFormDefaults() {
  form.title = ''
  form.author = props.adminMode ? 'Gatitu Mwangi' : authState.user?.penName || authState.user?.name || ''
  form.epigraph = ''
  form.collectionSlug = 'nature-and-seasons'
  form.form = 'Free Verse'
  form.natureElement = 'Forests'
  form.illustrationMotif = 'forest'
  form.customPaintingDataUrl = ''
  form.trackId = 'trk-forest-ambient-piano'
  form.emotions = ['Stillness', 'Reverence']
  form.themesInput = 'Humanity and nature, Quiet observation'
  form.manuscript = ''
  form.reflectionNote = ''
  form.featured = props.adminMode
  form.heroPoem = false
}

watch(
  () => props.initialPoem,
  (poem) => {
    errorMessage.value = ''
    successMessage.value = ''
    if (!poem) {
      resetFormDefaults()
      return
    }
    form.title = poem.title || ''
    form.author = poem.author || 'Gatitu Mwangi'
    form.epigraph = poem.epigraph || ''
    form.collectionSlug = poem.collectionSlug || 'nature-and-seasons'
    form.form = poem.form || 'Free Verse'
    form.natureElement = poem.natureElement || 'Forests'
    form.illustrationMotif = poem.illustrationMotif || 'forest'
    form.customPaintingDataUrl = poem.customPaintingDataUrl || ''
    form.trackId = poem.trackId || 'trk-forest-ambient-piano'
    form.emotions = Array.isArray(poem.emotions) && poem.emotions.length ? [...poem.emotions] : ['Stillness']
    form.themesInput = Array.isArray(poem.themes) ? poem.themes.join(', ') : ''
    form.manuscript = stanzasToManuscript(poem.stanzas || [])
    form.reflectionNote = poem.reflectionNote || ''
    form.featured = Boolean(poem.featured)
    form.heroPoem = Boolean(poem.heroPoem)
  },
  { immediate: true }
)

const previewStanzas = computed(() =>
  parseManuscriptToStanzas(
    form.manuscript ||
      'Write your opening lines here,\nletting each line break mark a breath.\n\nLeave a blank line to begin a new stanza.',
    form.form
  )
)

const selectedCollection = computed(
  () => COLLECTIONS.find((c) => c.slug === form.collectionSlug) || COLLECTIONS[0]
)

function onCollectionChange() {
  const col = selectedCollection.value
  if (col) {
    form.trackId = col.defaultTrackId
    form.illustrationMotif = col.motif
    form.natureElement = col.natureElement
  }
}

function toggleEmotion(label) {
  const idx = form.emotions.indexOf(label)
  if (idx >= 0) {
    if (form.emotions.length > 1) form.emotions.splice(idx, 1)
  } else if (form.emotions.length < 4) {
    form.emotions.push(label)
  }
}

function onCustomPaintingUpload(e) {
  const file = e.target.files?.[0]
  if (!file) return
  if (file.size > 3.5 * 1024 * 1024) {
    errorMessage.value = 'Please choose a paper-paint image smaller than 3.5 MB.'
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    form.customPaintingDataUrl = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

function auditionSelectedTrack() {
  if (audioState.isPlaying && audioState.currentTrackId === form.trackId) {
    togglePlay()
  } else {
    enableAndPlayTrack(form.trackId)
  }
}

async function handleSubmit() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!form.title.trim()) {
    errorMessage.value = 'Please give your poem a title.'
    titleInputRef.value?.focus()
    return
  }
  if (!form.manuscript.trim()) {
    errorMessage.value = 'Please write your poem verses in the manuscript field.'
    return
  }

  submitting.value = true
  try {
    const themes = form.themesInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    if (isEditing.value) {
      const updated = await updatePoem(props.initialPoem.slug, {
        ...form,
        author: props.adminMode
          ? form.author || 'Gatitu Mwangi'
          : authState.user?.penName || authState.user?.name,
        themes
      })
      successMessage.value = `“${updated.title}” has been updated.`
      emit('updated', updated)
      return
    }

    const created = await publishPoem({
      ...form,
      author: props.adminMode
        ? form.author || 'Gatitu Mwangi'
        : authState.user?.penName || authState.user?.name,
      themes
    })

    successMessage.value = `“${created.title}” has been published to the archive.`
    emit('published', created)

    // Reset manuscript fields for another entry or offer direct navigation
    const createdSlug = created.slug
    form.title = ''
    form.epigraph = ''
    form.manuscript = ''
    form.reflectionNote = ''
    form.customPaintingDataUrl = ''
    form.heroPoem = false

    setTimeout(() => {
      router.push(`/poem/${createdSlug}`)
    }, 650)
  } catch (err) {
    errorMessage.value = err.message || 'Unable to publish poem.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="composer-desk">
    <form
      class="composer-form"
      method="POST"
      action="/api/poems"
      aria-labelledby="composer-form-heading"
      @submit.prevent="handleSubmit"
    >
      <div class="composer-head">
        <span class="eyebrow">
          {{
            isEditing
              ? 'Editing Published Manuscript'
              : adminMode
                ? 'Official Gatitu Mwangi Manuscript Desk'
                : 'Poet’s Manuscript & Sound Pairing'
          }}
        </span>
        <h2 id="composer-form-heading" class="composer-heading">
          {{
            isEditing
              ? `Edit “${initialPoem.title}”`
              : adminMode
                ? 'Publish New Poem to the Archive'
                : 'Inscribe & Publish Your Poem'
          }}
        </h2>
      </div>

      <div v-if="errorMessage" class="form-banner is-error" role="alert">
        {{ errorMessage }}
      </div>
      <div v-if="successMessage" class="form-banner is-success" role="status" aria-live="polite">
        {{ successMessage }}
      </div>

      <div class="field-row-duo">
        <div class="form-field">
          <label for="poem-title-input">Poem Title <span aria-hidden="true">*</span></label>
          <input
            id="poem-title-input"
            ref="titleInputRef"
            v-model="form.title"
            name="title"
            type="text"
            required
            maxlength="140"
            placeholder="e.g., Rain Over the Cedar Ridge"
            @input="errorMessage = ''"
          />
        </div>

        <div class="form-field">
          <label for="poem-author-input">Poet / Author Name</label>
          <input
            id="poem-author-input"
            v-model="form.author"
            name="author"
            type="text"
            :readonly="!adminMode"
            autocomplete="name"
          />
        </div>
      </div>

      <div class="field-row-trio">
        <div class="form-field">
          <label for="poem-collection-select">Thematic Collection</label>
          <select
            id="poem-collection-select"
            v-model="form.collectionSlug"
            name="collectionSlug"
            @change="onCollectionChange"
          >
            <option v-for="col in COLLECTIONS" :key="col.slug" :value="col.slug">
              {{ col.roman }}. {{ col.title }}
            </option>
          </select>
        </div>

        <div class="form-field">
          <label for="poem-form-select">Poetic Form</label>
          <select id="poem-form-select" v-model="form.form" name="form">
            <option v-for="pf in POETIC_FORMS" :key="pf" :value="pf">{{ pf }}</option>
          </select>
        </div>

        <div class="form-field">
          <label for="poem-nature-select">Natural Element</label>
          <select id="poem-nature-select" v-model="form.natureElement" name="natureElement">
            <option v-for="nat in NATURE_MOTIFS" :key="nat.id" :value="nat.id">
              {{ nat.label }}
            </option>
          </select>
        </div>
      </div>

      <!-- Paper-Paint Artwork Selection + Custom Upload -->
      <fieldset class="artwork-fieldset">
        <legend>Paper-Paint Watercolor Illustration</legend>
        <div class="artwork-picker-grid">
          <button
            v-for="art in ARTWORK_OPTIONS"
            :key="art.id"
            type="button"
            class="artwork-thumb-btn"
            :class="{
              'is-selected': !form.customPaintingDataUrl && form.illustrationMotif === art.id
            }"
            @click="
              form.illustrationMotif = art.id;
              form.customPaintingDataUrl = ''
            "
          >
            <img :src="artUrl(art.id)" :alt="art.label" loading="lazy" />
            <span>{{ art.label }}</span>
          </button>
        </div>

        <div class="custom-art-upload">
          <label for="custom-painting-file">
            Or upload your own paper-paint artwork (JPG / PNG / WebP):
          </label>
          <input
            id="custom-painting-file"
            name="customPainting"
            type="file"
            accept="image/*"
            @change="onCustomPaintingUpload"
          />
          <button
            v-if="form.customPaintingDataUrl"
            type="button"
            class="pill-tag"
            @click="form.customPaintingDataUrl = ''"
          >
            Use Curated Watercolor Instead
          </button>
        </div>
      </fieldset>

      <!-- Adaptive Instrumental Soundtrack Pairing -->
      <div class="soundtrack-pairing-field">
        <div class="form-field">
          <label for="poem-track-select">Paired Instrumental Soundtrack</label>
          <select id="poem-track-select" v-model="form.trackId" name="trackId">
            <option v-for="trk in TRACKS" :key="trk.track_id" :value="trk.track_id">
              {{ trk.title }} — {{ trk.genre }} ({{ trk.mood }})
            </option>
          </select>
        </div>
        <button type="button" class="btn-literary audition-btn" @click="auditionSelectedTrack">
          {{
            audioState.isPlaying && audioState.currentTrackId === form.trackId
              ? '❚❚ Pause Audition'
              : '♪ Audition Score'
          }}
        </button>
      </div>

      <!-- Emotions -->
      <fieldset class="emotions-fieldset">
        <legend>Emotional Resonance (Choose up to 4)</legend>
        <div class="emotion-choices">
          <button
            v-for="em in EMOTIONS"
            :key="em.id"
            type="button"
            class="pill-tag"
            :class="{ 'is-active': form.emotions.includes(em.label) }"
            :aria-pressed="form.emotions.includes(em.label) ? 'true' : 'false'"
            @click="toggleEmotion(em.label)"
          >
            {{ em.label }}
          </button>
        </div>
      </fieldset>

      <div class="form-field">
        <label for="poem-epigraph-input">Optional Epigraph</label>
        <input
          id="poem-epigraph-input"
          v-model="form.epigraph"
          name="epigraph"
          type="text"
          maxlength="200"
          placeholder="A brief italic dedication or opening threshold line…"
        />
      </div>

      <!-- THE VERSE MANUSCRIPT -->
      <div class="form-field">
        <label for="poem-manuscript-textarea">
          Poem Manuscript <span aria-hidden="true">*</span>
        </label>
        <span id="manuscript-formatting-hint" class="field-hint">
          Every line break is preserved faithfully. Separate stanzas with a blank line. Prefix `# I. Title` for numbered sections, or indent lines with spaces for experimental typography.
        </span>
        <textarea
          id="poem-manuscript-textarea"
          v-model="form.manuscript"
          name="manuscript"
          rows="13"
          required
          aria-describedby="manuscript-formatting-hint"
          placeholder="Begin your poem here…"
          class="manuscript-textarea"
          @input="errorMessage = ''"
        ></textarea>
      </div>

      <div class="field-row-duo">
        <div class="form-field">
          <label for="poem-themes-input">Poetic Themes (comma-separated)</label>
          <input
            id="poem-themes-input"
            v-model="form.themesInput"
            name="themes"
            type="text"
            placeholder="Passage of time, Memory, Silence"
          />
        </div>

        <div class="form-field">
          <label for="poem-reflection-input">Poet’s Colophon Note (Optional)</label>
          <input
            id="poem-reflection-input"
            v-model="form.reflectionNote"
            name="reflectionNote"
            type="text"
            placeholder="Where or why this poem was written…"
          />
        </div>
      </div>

      <!-- Admin-Only Editorial Prominence Controls -->
      <fieldset v-if="adminMode" class="admin-curation-fieldset">
        <legend>Editorial Exhibition Placement</legend>
        <div class="checkbox-row">
          <input id="chk-featured" v-model="form.featured" name="featured" type="checkbox" />
          <label for="chk-featured">Feature in Curated Exhibition Highlights</label>
        </div>
        <div class="checkbox-row">
          <input id="chk-hero" v-model="form.heroPoem" name="heroPoem" type="checkbox" />
          <label for="chk-hero">Feature as Homepage Opening Poem</label>
        </div>
      </fieldset>

      <div class="submit-bar">
        <button type="submit" class="btn-literary is-primary" :disabled="submitting">
          {{
            submitting
              ? isEditing
                ? 'Saving Changes…'
                : 'Inscribing Into Archive…'
              : isEditing
                ? 'Save Poem Changes'
                : 'Publish Poem Now'
          }}
        </button>
        <button
          v-if="isEditing"
          type="button"
          class="btn-literary"
          :disabled="submitting"
          @click="emit('cancel')"
        >
          Cancel Edit
        </button>
      </div>
    </form>

    <!-- LIVE PAPER-PAINT FOLIO PROOF PREVIEW -->
    <aside class="live-proof-pane" aria-label="Live literary folio preview">
      <span class="eyebrow">Live Folio Proof · {{ selectedCollection.title }}</span>
      <h3 class="proof-title">{{ form.title || 'Untitled Poem' }}</h3>
      <p class="proof-author">By {{ form.author || 'Gatitu Mwangi' }} · {{ form.form }}</p>

      <div class="proof-artwork">
        <PoeticIllustration
          :motif="form.illustrationMotif"
          :custom-src="form.customPaintingDataUrl"
          :interactive="false"
        />
      </div>

      <blockquote v-if="form.epigraph" class="proof-epigraph">
        {{ form.epigraph }}
      </blockquote>

      <div class="proof-verses">
        <div v-for="(stanza, sIdx) in previewStanzas" :key="sIdx" class="proof-stanza">
          <h4 v-if="stanza.sectionTitle" class="proof-sec-head">{{ stanza.sectionTitle }}</h4>
          <p v-if="stanza.type === 'prose'" class="proof-prose">
            {{ stanza.lines.join(' ') }}
          </p>
          <template v-else>
            <div
              v-for="(line, lIdx) in stanza.lines"
              :key="lIdx"
              class="proof-line"
              :style="
                typeof line === 'object' && line.indent
                  ? { paddingInlineStart: `${line.indent * 1.5}rem` }
                  : undefined
              "
            >
              {{ typeof line === 'string' ? line : line.text }}
            </div>
          </template>
        </div>
      </div>
    </aside>
  </div>
</template>

<style scoped lang="scss">
.composer-desk {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(23rem, 0.92fr);
  gap: clamp(2rem, 4.5vw, 4rem);
  align-items: start;
}

.composer-form {
  min-inline-size: 0;
  width: 100%;
  padding: 0;
  background: transparent;
  border: 0;
  display: flex;
  flex-direction: column;
  gap: 1.45rem;
}

.composer-heading {
  font-size: clamp(1.8rem, 2.8vw, 2.35rem);
  margin-block-start: 0.25rem;
}

.form-banner {
  padding: 0.85rem 1.1rem;
  border-radius: 6px;
  font-size: 0.9rem;

  &.is-error {
    background: rgba(140, 45, 35, 0.1);
    border: 1px solid rgba(140, 45, 35, 0.4);
    color: #7A231A;
  }

  &.is-success {
    background: var(--forest-tint);
    border: 1px solid var(--forest-moss);
    color: var(--forest-deep);
  }
}

.field-row-duo {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 1.1rem;
}

.field-row-trio {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.form-field {
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;

  label {
    font-size: 0.8rem;
    font-weight: 500;
    letter-spacing: 0.04em;
    color: var(--ink-primary);
  }

  input,
  select,
  textarea {
    width: 100%;
    min-inline-size: 0;
    max-inline-size: 100%;
    font: inherit;
    font-size: max(1rem, 0.95rem);
    min-block-size: 3rem;
    padding: 0.68rem 0.9rem;
    border: 1px solid var(--border-strong);
    border-radius: 6px;
    background: var(--paper-bg);
    color: var(--ink-primary);
    text-overflow: ellipsis;
  }

  input[readonly] {
    opacity: 0.78;
    background: var(--paper-warm);
  }
}

.field-hint {
  font-size: 0.78rem;
  color: var(--ink-muted);
  line-height: 1.45;
}

.manuscript-textarea {
  font-family: var(--font-verse) !important;
  font-size: 1.12rem !important;
  line-height: 1.78 !important;
  resize: vertical;
}

fieldset {
  min-inline-size: 0;
  width: 100%;
  margin: 0;
  padding: 1.15rem 0 0.35rem;
  border: 0;
  border-block-start: 1px solid var(--border-hairline);
  border-radius: 0;

  legend {
    padding: 0 0.65rem 0 0;
    font-size: 0.75rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.13em;
    color: var(--ink-muted);
  }
}

.artwork-picker-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(7.25rem, 1fr));
  gap: 0.9rem;
  margin-block-start: 0.65rem;
}

.artwork-thumb-btn {
  padding: 0.45rem 0.35rem;
  border: 0;
  border-block-end: 2px solid transparent;
  border-radius: 0;
  background: transparent;
  color: var(--ink-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  text-align: center;
  transition:
    border-color 0.25s ease,
    color 0.25s ease,
    transform 0.25s ease;

  img {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: contain;
    border: 0;
    border-radius: 0;
    background: transparent;
    mix-blend-mode: multiply;
  }

  span {
    font-size: 0.68rem;
    line-height: 1.25;
  }

  &:hover,
  &.is-selected {
    border-block-end-color: var(--forest-deep);
    color: var(--ink-primary);
    font-weight: 500;
    transform: translateY(-2px);
  }
}

.custom-art-upload {
  margin-block-start: 0.9rem;
  padding-block-start: 0.85rem;
  border-block-start: 1px solid var(--border-hairline);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.8rem;
  color: var(--ink-secondary);
}

.soundtrack-pairing-field {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.85rem;
  align-items: end;
}

.audition-btn {
  min-block-size: 3rem;
}

.emotion-choices {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.admin-curation-fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;

  .checkbox-row {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.88rem;

    input[type='checkbox'] {
      width: 1.15rem;
      height: 1.15rem;
      accent-color: var(--forest-deep);
    }
  }
}

/* Live Folio Proof — Open borderless paper proof beside composer */
.live-proof-pane {
  min-inline-size: 0;
  width: 100%;
  position: sticky;
  inset-block-start: calc(var(--header-height) + 1.5rem);
  padding: 0.5rem 0.5rem 2rem 2rem;
  background: transparent;
  border: 0;
  border-inline-start: 1px solid var(--border-hairline);
  border-radius: 0;
  max-block-size: calc(100dvh - var(--header-height) - 3rem);
  overflow-y: auto;
  overflow-wrap: break-word;
}

.proof-title {
  font-size: 2rem;
  margin-block: 0.35rem 0.2rem;
}

.proof-author {
  font-size: 0.82rem;
  color: var(--ink-muted);
  margin-block-end: 1.25rem;
}

.proof-artwork {
  margin-block-end: 1.35rem;
}

.proof-epigraph {
  margin: 0 0 1.25rem;
  padding-inline-start: 0.9rem;
  border-inline-start: 1.5px solid var(--earth-clay);
  font-family: var(--font-verse);
  font-style: italic;
  font-size: 0.95rem;
  color: var(--ink-secondary);
}

.proof-verses {
  font-family: var(--font-verse);
  font-size: 1.04rem;
  line-height: 1.78;
}

.proof-stanza {
  margin-block-end: 1.25rem;
}

.proof-sec-head {
  font-style: italic;
  font-size: 1.05rem;
  color: var(--ink-muted);
  margin-block-end: 0.35rem;
}

@media (max-width: 1120px) {
  .composer-desk {
    grid-template-columns: 1fr;
  }

  .live-proof-pane {
    position: static;
    max-block-size: none;
    padding: 2rem 0 0;
    border-inline-start: 0;
    border-block-start: 1px solid var(--border-hairline);
  }

  .artwork-picker-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 680px) {
  .field-row-duo,
  .field-row-trio,
  .soundtrack-pairing-field {
    grid-template-columns: 1fr;
  }

  .artwork-picker-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
