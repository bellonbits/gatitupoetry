<script setup>
import { useRouter } from 'vue-router'
import { POEMS } from '@/data/poems'
import { useLibraryStore } from '@/composables/useLibraryStore'

const router = useRouter()
const { store } = useLibraryStore()

function openRandomPoem() {
  const pick = POEMS[Math.floor(Math.random() * POEMS.length)]
  router.push(`/poem/${pick.slug}`)
}
</script>

<template>
  <footer v-if="!store.isReadingMode" class="site-footer">
    <div class="editorial-container footer-grid">
      <div class="footer-manifesto">
        <span class="eyebrow">Gatitu Mwangi · Digital Literary Sanctuary</span>
        <p class="footer-quote">
          “A room where verse is never hurried, margins hold silence like timber holds warmth, and instrumental sound belongs to the line.”
        </p>
        <button type="button" class="btn-literary" @click="openRandomPoem">
          Open an Unread Poem
        </button>
      </div>

      <nav class="footer-nav" aria-label="Archive">
        <span class="eyebrow">The Archive</span>
        <ul role="list">
          <li><RouterLink to="/">Immersive Journey</RouterLink></li>
          <li><RouterLink to="/explore">Explore by Emotion &amp; Nature</RouterLink></li>
          <li><RouterLink to="/library">Complete Poetry Library</RouterLink></li>
          <li><RouterLink to="/collections">Twelve Curated Collections</RouterLink></li>
          <li><RouterLink to="/search">Search Verse &amp; Themes</RouterLink></li>
        </ul>
      </nav>

      <nav class="footer-nav" aria-label="Editorial">
        <span class="eyebrow">Fellowship &amp; Editorial</span>
        <ul role="list">
          <li><RouterLink to="/studio">Poet’s Writing Studio</RouterLink></li>
          <li><RouterLink to="/auth?mode=register">Register &amp; Publish Verse</RouterLink></li>
          <li><RouterLink to="/admin">Editorial Admin Login (Gatitu Mwangi)</RouterLink></li>
          <li><RouterLink to="/journal">Literary Journal &amp; Essays</RouterLink></li>
          <li><RouterLink to="/saved">Saved Poems Anthology</RouterLink></li>
          <li><RouterLink to="/about">About &amp; Poetic Vision</RouterLink></li>
        </ul>
      </nav>
    </div>

    <div class="editorial-container footer-colophon">
      <span>© {{ new Date().getFullYear() }} Gatitu Literary Press. Original poetry &amp; conservatory soundscapes.</span>
      <span>Set in Cormorant Garamond &amp; Newsreader · Press <kbd>/</kbd> to search</span>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.site-footer {
  margin-block-start: clamp(5rem, 10vw, 9rem);
  padding-block: clamp(3.5rem, 7vw, 6rem) 7rem;
  border-block-start: 1px solid var(--border-hairline);
  background: var(--paper-warm);
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr;
  gap: clamp(2rem, 5vw, 4.5rem);
}

.footer-quote {
  font-family: var(--font-display);
  font-size: clamp(1.35rem, 2.1vw, 1.75rem);
  font-style: italic;
  line-height: 1.42;
  color: var(--ink-primary);
  margin-block: 0.95rem 1.6rem;
  max-inline-size: 30ch;
}

.footer-nav {
  ul {
    list-style: none;
    margin: 0.95rem 0 0;
    padding: 0;
    display: grid;
    gap: 0.6rem;
  }

  a {
    font-size: 0.9rem;
    color: var(--ink-secondary);
    text-decoration: none;
    transition: color 0.2s ease;

    &:hover {
      color: var(--ink-primary);
      text-decoration: underline;
      text-underline-offset: 4px;
    }
  }
}

.footer-colophon {
  margin-block-start: 3.5rem;
  padding-block-start: 1.5rem;
  border-block-start: 1px solid var(--border-hairline);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.78rem;
  color: var(--ink-muted);

  kbd {
    padding: 0.1rem 0.4rem;
    border: 1px solid var(--border-strong);
    border-radius: 4px;
    font-family: var(--font-ui);
    font-size: 0.72rem;
  }
}

@media (max-width: 860px) {
  .footer-grid {
    grid-template-columns: 1fr;
  }
}
</style>
