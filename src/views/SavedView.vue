<script setup>
import PoemFolioRow from '@/components/PoemFolioRow.vue'
import { useLibraryStore } from '@/composables/useLibraryStore'
import { useAudioManager } from '@/composables/useAudioManager'

const { savedPoems, getNote, saveNote } = useLibraryStore()
const { enableAndPlayTrack } = useAudioManager()

function playAnthologyScore() {
  if (savedPoems.value.length) {
    enableAndPlayTrack(savedPoems.value[0].trackId)
  }
}

function exportCommonplaceBook() {
  if (!savedPoems.value.length) return
  const blocks = savedPoems.value.map((poem) => {
    const body = poem.stanzas
      .map((s) => {
        const head = s.sectionTitle ? `${s.sectionTitle}\n` : ''
        const lines = s.lines.map((l) => (typeof l === 'string' ? l : l.text)).join('\n')
        return head + lines
      })
      .join('\n\n')
    const note = getNote(poem.slug)
    return `${poem.title.toUpperCase()}\nBy ${poem.author} (${poem.collectionTitle})\n\n${body}${
      note ? `\n\n[Personal Margin Note: ${note}]` : ''
    }`
  })

  const text = `GATITU — PERSONAL COMMONPLACE BOOK\nExported ${new Date().toLocaleDateString()}\n\n${'—'.repeat(
    36
  )}\n\n${blocks.join(`\n\n${'—'.repeat(36)}\n\n`)}\n`

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'gatitu-commonplace-book.txt'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="saved-view editorial-container">
    <header class="saved-header">
      <div>
        <span class="eyebrow">Personal Commonplace Book</span>
        <h1 id="page-heading" tabindex="-1" class="saved-title">Saved Poems</h1>
        <p class="saved-lead">
          Your private anthology of kept verses and margin reflections—preserved locally in your browser for quiet return.
        </p>
      </div>

      <div v-if="savedPoems.length" class="saved-actions">
        <button type="button" class="btn-literary is-primary" @click="playAnthologyScore">
          ♪ Play Anthology Score
        </button>
        <button type="button" class="btn-literary" @click="exportCommonplaceBook">
          Export Commonplace Folio (.txt)
        </button>
      </div>
    </header>

    <section v-if="savedPoems.length" class="saved-list" aria-label="Saved poems">
      <div v-for="poem in savedPoems" :key="poem.slug" class="saved-folio-block">
        <PoemFolioRow :poem="poem" />

        <div class="saved-note-editor">
          <label :for="`saved-note-${poem.slug}`" class="eyebrow">
            Margin Reflection on “{{ poem.title }}”
          </label>
          <input
            :id="`saved-note-${poem.slug}`"
            type="text"
            :value="getNote(poem.slug)"
            placeholder="Add a brief reflection or date you read this poem…"
            class="margin-input"
            @input="saveNote(poem.slug, $event.target.value)"
          />
        </div>
      </div>
    </section>

    <div v-else class="empty-saved">
      <h2>Your commonplace book is currently uninscribed.</h2>
      <p>
        As you read through the archive, save poems that speak to you so they gather here as a personal folio.
      </p>
      <div class="empty-actions">
        <RouterLink to="/explore" class="btn-literary is-primary">Explore Poems</RouterLink>
        <RouterLink to="/library" class="btn-literary">Open Full Library</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.saved-view {
  padding-block: clamp(3rem, 7vh, 5.5rem);
}

.saved-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1.5rem;
  padding-block-end: 2.5rem;
  border-block-end: 1px solid var(--border-strong);
  margin-block-end: 1rem;
}

.saved-title {
  font-size: clamp(2.4rem, 5vw, 4.2rem);
  margin-block: 0.4rem 0.75rem;
}

.saved-lead {
  font-family: var(--font-verse);
  font-size: 1.1rem;
  color: var(--ink-secondary);
  max-inline-size: 52ch;
}

.saved-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.saved-folio-block {
  margin-block-end: 0.5rem;
}

.saved-note-editor {
  padding: 0.75rem 1rem 1.35rem 4.5rem;
  border-block-end: 1px solid var(--border-hairline);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  background: color-mix(in srgb, var(--paper-warm) 45%, transparent);

  .margin-input {
    width: 100%;
    max-inline-size: 46rem;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--border-hairline);
    border-radius: 6px;
    background: var(--paper-elevated);
    color: var(--ink-primary);
    font-family: var(--font-verse);
    font-size: 0.95rem;
  }
}

.empty-saved {
  padding-block: 5rem;
  text-align: center;
  max-inline-size: 38rem;
  margin-inline: auto;

  h2 {
    font-size: 2rem;
    margin-block-end: 0.75rem;
  }

  p {
    font-family: var(--font-verse);
    font-size: 1.08rem;
    color: var(--ink-secondary);
    margin-block-end: 1.85rem;
  }

  .empty-actions {
    display: flex;
    justify-content: center;
    gap: 0.9rem;
  }
}

@media (max-width: 780px) {
  .saved-note-editor {
    padding-inline-start: 1rem;
  }
}
</style>
