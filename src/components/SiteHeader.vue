<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLibraryStore } from '@/composables/useLibraryStore'
import { useAuthStore } from '@/composables/useAuthStore'
import { LOGO_URL } from '@/config/media'

const route = useRoute()
const { store, savedPoems, setSurfaceTone, toggleReadingMode, openSearchModal } = useLibraryStore()
const { authState, isAuthenticated, isAdmin } = useAuthStore()

const mobileMenuOpen = ref(false)

const navItems = [
  { to: '/explore', label: 'Explore' },
  { to: '/library', label: 'Library' },
  { to: '/collections', label: 'Collections' },
  { to: '/journal', label: 'Journal' },
  { to: '/studio', label: 'Write' },
  { to: '/about', label: 'About' }
]

const tones = [
  { id: 'paper', label: 'Paper' },
  { id: 'sepia', label: 'Vellum' },
  { id: 'nocturne', label: 'Nocturne' }
]

function cycleTone() {
  const idx = tones.findIndex((t) => t.id === store.surfaceTone)
  const next = tones[(idx + 1) % tones.length]
  setSurfaceTone(next.id)
}

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false
  }
)
</script>

<template>
  <header class="site-header" :class="{ 'is-reading-quiet': store.isReadingMode }">
    <a href="#main-content" class="skip-link visually-hidden">Skip to poetry</a>

    <div class="editorial-container header-inner">
      <RouterLink to="/" class="brand-mark" aria-label="Gatitu Poetry Home">
        <span class="brand-symbol" aria-hidden="true">
          <img :src="LOGO_URL" alt="" class="brand-logo-img" width="34" height="34" />
        </span>
        <span class="brand-word">Gatitu</span>
      </RouterLink>

      <nav class="primary-nav" aria-label="Primary">
        <ul class="nav-list" role="list">
          <li v-for="item in navItems" :key="item.to">
            <RouterLink
              :to="item.to"
              class="nav-link"
              :aria-current="route.path.startsWith(item.to) ? 'page' : undefined"
            >
              {{ item.label }}
            </RouterLink>
          </li>
        </ul>
      </nav>

      <div class="header-actions">
        <button
          type="button"
          class="action-pill"
          aria-label="Open quick poetry search"
          @click="openSearchModal"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <circle cx="11" cy="11" r="6.8" stroke="currentColor" stroke-width="1.5" fill="none" />
            <line x1="16.2" y1="16.2" x2="21" y2="21" stroke="currentColor" stroke-width="1.5" />
          </svg>
          <span class="action-text">Search</span>
        </button>

        <RouterLink
          v-if="isAdmin"
          to="/admin"
          class="action-pill admin-pill auth-pill"
          aria-label="Admin Desk"
          :aria-current="route.path === '/admin' ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3Z" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
          <span class="action-text">Admin Desk</span>
        </RouterLink>
        <RouterLink
          v-else-if="isAuthenticated"
          to="/studio"
          class="action-pill auth-pill"
          :aria-label="`${authState.user.penName} Studio`"
          :aria-current="route.path === '/studio' ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path d="M5 20c1.6-3.4 4.2-5 7-5s5.4 1.6 7 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <span class="action-text">{{ authState.user.penName }}</span>
        </RouterLink>
        <RouterLink
          v-else
          to="/auth"
          class="action-pill auth-pill"
          aria-label="Join or Admin Sign In"
          :aria-current="route.path === '/auth' ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path d="M5 20c1.6-3.4 4.2-5 7-5s5.4 1.6 7 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <span class="action-text">Join / Admin</span>
        </RouterLink>

        <RouterLink
          to="/saved"
          class="action-pill"
          aria-label="Saved Poems"
          :aria-current="route.path === '/saved' ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path d="M6 4h12v16l-6-4-6 4V4Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
          </svg>
          <span class="action-text">Saved</span>
          <span v-if="savedPoems.length" class="saved-count">{{ savedPoems.length }}</span>
        </RouterLink>

        <button
          type="button"
          class="action-pill tone-btn"
          :aria-label="`Change paper surface tone, currently ${store.surfaceTone}`"
          @click="cycleTone"
        >
          <span class="tone-swatch" :data-tone="store.surfaceTone" aria-hidden="true"></span>
          <span class="action-text">
            {{ store.surfaceTone === 'paper' ? 'Paper' : store.surfaceTone === 'sepia' ? 'Vellum' : 'Night' }}
          </span>
        </button>

        <button
          v-if="store.isReadingMode"
          type="button"
          class="action-pill reading-exit-btn"
          @click="toggleReadingMode"
        >
          Exit Quiet Mode
        </button>

        <button
          type="button"
          class="mobile-menu-trigger"
          :aria-expanded="mobileMenuOpen ? 'true' : 'false'"
          aria-controls="mobile-literary-drawer"
          aria-label="Toggle navigation menu"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <span>{{ mobileMenuOpen ? 'Close' : 'Menu' }}</span>
        </button>
      </div>
    </div>

    <!-- Responsive Mobile Literary Drawer -->
    <div
      v-if="mobileMenuOpen"
      id="mobile-literary-drawer"
      class="mobile-drawer"
    >
      <nav aria-label="Mobile Primary">
        <ul class="mobile-nav-list" role="list">
          <li><RouterLink to="/">Home — Journey</RouterLink></li>
          <li v-for="item in navItems" :key="item.to">
            <RouterLink :to="item.to">{{ item.label }}</RouterLink>
          </li>
          <li><RouterLink to="/saved">Saved Poems ({{ savedPoems.length }})</RouterLink></li>
          <li><RouterLink to="/auth">Register / Poet Sign In</RouterLink></li>
          <li><RouterLink to="/admin">Admin Publishing Desk</RouterLink></li>
          <li><RouterLink to="/search">Search Archive</RouterLink></li>
        </ul>
      </nav>
    </div>
  </header>
</template>

<style scoped lang="scss">
.site-header {
  position: sticky;
  inset-block-start: 0;
  z-index: 800;
  background: color-mix(in srgb, var(--paper-bg) 86%, transparent);
  backdrop-filter: blur(12px);
  border-block-end: 1px solid var(--border-hairline);
  transition:
    opacity 0.45s var(--ease-poetic),
    background-color 0.45s var(--ease-poetic);

  &.is-reading-quiet {
    background: transparent;
    border-block-end-color: transparent;

    .primary-nav,
    .brand-word {
      opacity: 0.25;
      transition: opacity 0.3s ease;
    }

    &:hover .primary-nav,
    &:hover .brand-word,
    &:focus-within .primary-nav,
    &:focus-within .brand-word {
      opacity: 1;
    }
  }
}

.header-inner {
  min-block-size: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
  color: var(--ink-primary);

  .brand-symbol {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .brand-logo-img {
    display: block;
    width: 34px;
    height: 34px;
    border-radius: 8px;
    object-fit: cover;
    mix-blend-mode: multiply;
  }

  .brand-word {
    font-family: var(--font-signature);
    font-size: 2.1rem;
    font-weight: 400;
    letter-spacing: 0.02em;
    line-height: 1;
    padding-block-start: 0.12rem;
    color: var(--forest-deep);
  }
}

:global([data-surface-tone='nocturne']) .brand-mark {
  .brand-logo-img {
    mix-blend-mode: normal;
  }

  .brand-word {
    color: var(--ink-primary);
  }
}

.nav-list {
  display: flex;
  align-items: center;
  gap: clamp(1.1rem, 2.2vw, 2.25rem);
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-block-size: 2rem;
  font-size: 0.82rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--ink-secondary);
  transition: color 0.25s ease;

  &::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    inset-block-end: 2px;
    height: 1.5px;
    background: currentColor;
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 0.3s var(--ease-poetic);
  }

  &:hover,
  &[aria-current='page'] {
    color: var(--ink-primary);
  }

  &[aria-current='page']::after {
    transform: scaleX(1);
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.action-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  min-block-size: 2.1rem;
  padding: 0.3rem 0.78rem;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-secondary);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-decoration: none;
  transition:
    border-color 0.25s ease,
    color 0.25s ease,
    background-color 0.25s ease;

  &:hover,
  &[aria-current='page'] {
    color: var(--ink-primary);
    border-color: var(--border-strong);
  }
}

.reading-exit-btn,
.admin-pill {
  background: var(--forest-deep);
  border-color: var(--forest-deep);
  color: #FAF8F3;
}

.saved-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-inline-size: 1.15rem;
  height: 1.15rem;
  padding-inline: 0.25rem;
  border-radius: 999px;
  background: var(--forest-deep);
  color: #FAF8F3;
  font-size: 0.66rem;
}

.tone-swatch {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: #F5F1E8;

  &[data-tone='sepia'] {
    background: #E2CFAF;
  }

  &[data-tone='nocturne'] {
    background: #1B3022;
  }
}

.mobile-menu-trigger {
  display: none;
  min-block-size: 2.1rem;
  padding: 0.3rem 0.8rem;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-primary);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.mobile-drawer {
  padding: 1.25rem var(--gutter) 1.75rem;
  border-block-start: 1px solid var(--border-hairline);
  background: var(--paper-elevated);

  .mobile-nav-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.65rem;

    a {
      display: block;
      padding-block: 0.45rem;
      font-family: var(--font-display);
      font-size: 1.45rem;
      text-decoration: none;
      border-block-end: 1px solid var(--border-hairline);
    }
  }
}

@media (max-width: 960px) {
  .header-inner {
    gap: 0.75rem;
  }

  .primary-nav {
    display: none;
  }

  .mobile-menu-trigger {
    display: inline-flex;
    align-items: center;
  }

  .action-text {
    display: none;
  }

  .header-actions {
    gap: 0.35rem;
  }

  .action-pill {
    padding: 0.3rem 0.55rem;
    min-block-size: 2rem;
    gap: 0.3rem;
  }
}

@media (max-width: 560px) {
  .brand-mark {
    gap: 0.45rem;

    .brand-logo-img {
      width: 30px;
      height: 30px;
    }

    .brand-word {
      font-size: 1.85rem;
    }
  }

  .auth-pill {
    display: none;
  }

  .mobile-menu-trigger {
    min-block-size: 2rem;
    padding: 0.3rem 0.68rem;
  }
}
</style>
