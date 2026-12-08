<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import PoemComposerForm from '@/components/PoemComposerForm.vue'
import PoemFolioRow from '@/components/PoemFolioRow.vue'
import { useAuthStore } from '@/composables/useAuthStore'

const router = useRouter()
const { authState, isAuthenticated, isAdmin, myPoems, logout, deletePoem } = useAuthStore()

const activeSection = ref('compose') // 'compose' | 'mine'

async function handleSignOut() {
  await logout()
  router.push('/auth?mode=login')
}

async function handleRemoveMyPoem(poem) {
  await deletePoem(poem.slug)
}
</script>

<template>
  <div class="studio-view editorial-container">
    <!-- Guest Prompt if Not Yet Signed In -->
    <section v-if="!isAuthenticated" class="guest-gate">
      <span class="eyebrow">Poet’s Writing &amp; Publishing Studio</span>
      <h1 id="page-heading" tabindex="-1" class="studio-title">
        Join the Literary Sanctuary to Publish Your Verse
      </h1>
      <p class="studio-lead">
        Create a poet account in under a minute to compose original poems, pair them with watercolor paper paintings and conservatory scores, and share them inside the archive.
      </p>
      <div class="gate-actions">
        <RouterLink to="/auth?mode=register" class="btn-literary is-primary">
          Register as a Poet
        </RouterLink>
        <RouterLink to="/auth?mode=login" class="btn-literary">
          Sign In to Existing Folio
        </RouterLink>
        <RouterLink to="/auth?mode=admin" class="btn-literary">
          Admin Login (Gatitu Mwangi)
        </RouterLink>
      </div>
    </section>

    <!-- Authenticated Poet Studio -->
    <template v-else>
      <header class="studio-header">
        <div>
          <span class="eyebrow">
            {{ isAdmin ? 'Chief Poet & Editorial Studio' : 'Contributing Poet’s Studio' }}
          </span>
          <h1 id="page-heading" tabindex="-1" class="studio-title">
            {{ authState.user.penName || authState.user.name }}
          </h1>
          <p class="studio-bio">{{ authState.user.bio }}</p>
        </div>

        <div class="studio-header-actions">
          <RouterLink v-if="isAdmin" to="/admin" class="btn-literary">
            Open Editorial Admin Desk
          </RouterLink>
          <button type="button" class="btn-literary" @click="handleSignOut">
            Sign Out
          </button>
        </div>
      </header>

      <div class="studio-nav-tabs">
        <button
          type="button"
          class="studio-tab"
          :class="{ 'is-active': activeSection === 'compose' }"
          @click="activeSection = 'compose'"
        >
          Compose &amp; Publish Poem
        </button>
        <button
          type="button"
          class="studio-tab"
          :class="{ 'is-active': activeSection === 'mine' }"
          @click="activeSection = 'mine'"
        >
          Your Published Poems ({{ myPoems.length }})
        </button>
      </div>

      <section v-if="activeSection === 'compose'" aria-label="Compose poem">
        <PoemComposerForm :admin-mode="isAdmin" />
      </section>

      <section v-else class="my-poems-ledger" aria-label="Your published poems">
        <div v-if="myPoems.length">
          <div v-for="poem in myPoems" :key="poem.slug" class="my-poem-entry">
            <PoemFolioRow :poem="poem" />
            <div class="entry-manage-bar">
              <RouterLink :to="`/poem/${poem.slug}`" class="pill-tag">
                Open Reading Room →
              </RouterLink>
              <button
                v-if="poem.isCommunityPoem || isAdmin"
                type="button"
                class="remove-btn"
                @click="handleRemoveMyPoem(poem)"
              >
                Unpublish Poem
              </button>
            </div>
          </div>
        </div>
        <div v-else class="empty-mine">
          <p>You have not published a poem from your studio yet.</p>
          <button type="button" class="btn-literary is-primary" @click="activeSection = 'compose'">
            Write Your First Poem
          </button>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
.studio-view {
  padding-block: clamp(3rem, 7vh, 5.5rem);
}

.guest-gate {
  max-inline-size: 46rem;
  margin-inline: auto;
  text-align: center;
  padding: clamp(2.5rem, 6vw, 4rem);
  background: var(--paper-warm);
  border: 1px solid var(--border-hairline);
  border-radius: 12px;

  .gate-actions {
    margin-block-start: 2rem;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.85rem;
  }
}

.studio-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1.5rem;
  padding-block-end: 2rem;
  border-block-end: 1px solid var(--border-strong);
  margin-block-end: 2rem;
}

.studio-title {
  font-size: clamp(2.3rem, 4.6vw, 3.85rem);
  margin-block: 0.35rem 0.5rem;
}

.studio-lead,
.studio-bio {
  font-family: var(--font-verse);
  font-size: 1.08rem;
  color: var(--ink-secondary);
  max-inline-size: 54ch;
}

.studio-header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.studio-nav-tabs {
  display: flex;
  gap: 1.75rem;
  margin-block-end: 2.25rem;
  border-block-end: 1px solid var(--border-hairline);
}

.studio-tab {
  border: 0;
  background: transparent;
  padding: 0.55rem 0 0.8rem;
  font-family: var(--font-display);
  font-size: 1.45rem;
  color: var(--ink-muted);
  border-block-end: 2px solid transparent;

  &:hover,
  &.is-active {
    color: var(--ink-primary);
    border-block-end-color: var(--forest-deep);
  }
}

.entry-manage-bar {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-block: 0.5rem 1rem;
}

.remove-btn {
  border: 1px solid rgba(140, 45, 35, 0.35);
  background: transparent;
  color: #8C2D23;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.empty-mine {
  padding-block: 3.5rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2rem;
  font-family: var(--font-verse);
  font-size: 1.1rem;
  color: var(--ink-secondary);
}
</style>
