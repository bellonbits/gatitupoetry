<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PoeticIllustration from '@/components/PoeticIllustration.vue'
import PoemFolioRow from '@/components/PoemFolioRow.vue'
import { JOURNAL_ESSAYS, getEssayBySlug } from '@/data/journal'
import { getPoemBySlug } from '@/data/poems'

const route = useRoute()

const activeEssay = computed(() => {
  const slug = route.params.slug
  return slug ? getEssayBySlug(slug) : null
})

const companionPoems = computed(() => {
  if (!activeEssay.value) return []
  return activeEssay.value.relatedPoemSlugs
    .map((s) => getPoemBySlug(s))
    .filter(Boolean)
})
</script>

<template>
  <div class="journal-view editorial-container">
    <!-- INDIVIDUAL ESSAY READING VIEW (/journal/:slug) -->
    <template v-if="activeEssay">
      <div class="reading-container">
        <nav class="journal-back" aria-label="Breadcrumb">
          <RouterLink to="/journal">← All Journal Folios</RouterLink>
        </nav>

        <header class="essay-header">
          <span class="eyebrow">{{ activeEssay.issue }} · {{ activeEssay.readingMinutes }} min read</span>
          <h1 id="page-heading" tabindex="-1" class="essay-main-title">
            {{ activeEssay.title }}
          </h1>
          <p class="essay-lead">{{ activeEssay.subtitle }}</p>
          <p class="essay-byline">By {{ activeEssay.author }} · {{ activeEssay.date }}</p>

          <div class="essay-art-plate">
            <PoeticIllustration :motif="activeEssay.motif" />
          </div>
        </header>

        <div class="essay-prose">
          <p>{{ activeEssay.paragraphs[0] }}</p>

          <blockquote class="essay-pullquote">
            “{{ activeEssay.pullQuote }}”
          </blockquote>

          <p v-for="(para, idx) in activeEssay.paragraphs.slice(1)" :key="idx">
            {{ para }}
          </p>
        </div>

        <section v-if="companionPoems.length" class="companion-poems">
          <span class="eyebrow">Companion Poems Referenced in This Reflection</span>
          <PoemFolioRow v-for="poem in companionPoems" :key="poem.slug" :poem="poem" />
        </section>
      </div>
    </template>

    <!-- JOURNAL OVERVIEW (/journal) -->
    <template v-else>
      <header class="journal-intro">
        <span class="eyebrow">Critical &amp; Contemplative Dispatches</span>
        <h1 id="page-heading" tabindex="-1" class="essay-main-title">The Gatitu Journal</h1>
        <p class="essay-lead">
          Essays on poetics, typographic silence, ecological attention, commonplace notebooks, and the marriage of instrumental composition with verse.
        </p>
      </header>

      <div class="essays-list">
        <article
          v-for="essay in JOURNAL_ESSAYS"
          :key="essay.slug"
          class="essay-row"
        >
          <div class="essay-row-art">
            <PoeticIllustration :motif="essay.motif" />
          </div>

          <div class="essay-row-content">
            <span class="eyebrow">{{ essay.issue }} · {{ essay.readingMinutes }} min essay · {{ essay.date }}</span>
            <h2 class="essay-row-title">
              <RouterLink :to="`/journal/${essay.slug}`">{{ essay.title }}</RouterLink>
            </h2>
            <p class="essay-row-sub">{{ essay.subtitle }}</p>
            <blockquote class="essay-row-quote">“{{ essay.pullQuote }}”</blockquote>
            <div class="essay-row-foot">
              <span>By {{ essay.author }}</span>
              <RouterLink :to="`/journal/${essay.slug}`" class="read-essay-link">
                Read Full Essay →
              </RouterLink>
            </div>
          </div>
        </article>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.journal-view {
  padding-block: clamp(3rem, 7vh, 5.5rem);
}

.journal-back {
  margin-block-end: 2rem;

  a {
    font-size: 0.78rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    text-decoration: none;
    color: var(--ink-muted);

    &:hover {
      color: var(--ink-primary);
    }
  }
}

.journal-intro {
  max-inline-size: 54rem;
  margin-block-end: clamp(3rem, 6vh, 4.75rem);
}

.essay-main-title {
  font-size: clamp(2.35rem, 4.8vw, 4.1rem);
  margin-block: 0.45rem 0.9rem;
}

.essay-lead {
  font-family: var(--font-verse);
  font-size: 1.18rem;
  line-height: 1.68;
  color: var(--ink-secondary);
}

.essay-byline {
  margin-block: 1rem 2rem;
  font-size: 0.85rem;
  color: var(--ink-muted);
}

.essay-art-plate {
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 0;
  margin-block-end: 2.5rem;
}

.essay-prose {
  font-family: var(--font-verse);
  font-size: 1.16rem;
  line-height: 1.88;
  color: var(--ink-primary);
  display: grid;
  gap: 1.65rem;
}

.essay-pullquote {
  margin: 0.75rem 0;
  padding: 1rem 0 1rem 1.4rem;
  border-inline-start: 2px solid var(--forest-canopy);
  font-family: var(--font-display);
  font-style: italic;
  font-size: clamp(1.5rem, 2.5vw, 1.95rem);
  line-height: 1.38;
  color: var(--ink-primary);
}

.companion-poems {
  margin-block-start: 4rem;
  padding-block-start: 2.5rem;
  border-block-start: 1px solid var(--border-strong);
}

/* Overview List */
.essays-list {
  display: grid;
  gap: clamp(2.5rem, 5vh, 4rem);
}

.essay-row {
  display: grid;
  grid-template-columns: 0.55fr 1.45fr;
  gap: clamp(1.75rem, 4vw, 3.5rem);
  align-items: center;
  padding-block-end: clamp(2.5rem, 5vh, 3.5rem);
  border-block-end: 1px solid var(--border-hairline);
}

.essay-row-art {
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 0;
}

.essay-row-title {
  font-size: clamp(1.75rem, 3vw, 2.45rem);
  margin-block: 0.45rem 0.6rem;

  a {
    text-decoration: none;
    &:hover {
      color: var(--forest-canopy);
    }
  }
}

.essay-row-sub {
  font-size: 1rem;
  color: var(--ink-secondary);
  margin-block-end: 1rem;
}

.essay-row-quote {
  margin: 0 0 1.25rem;
  padding-inline-start: 1rem;
  border-inline-start: 1.5px solid var(--earth-clay);
  font-family: var(--font-verse);
  font-style: italic;
  font-size: 0.98rem;
  color: var(--ink-primary);
}

.essay-row-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.82rem;
  color: var(--ink-muted);
}

.read-essay-link {
  color: var(--forest-canopy);
  text-decoration: none;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 500;

  &:hover {
    text-decoration: underline;
  }
}

[data-surface-tone='nocturne'] .read-essay-link {
  color: #9CC0A7;
}

@media (max-width: 820px) {
  .essay-row {
    grid-template-columns: 1fr;
  }
}
</style>
