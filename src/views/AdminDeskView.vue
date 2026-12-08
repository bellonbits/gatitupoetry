<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import PoemComposerForm from '@/components/PoemComposerForm.vue'
import { POEMS } from '@/data/poems'
import { useAuthStore } from '@/composables/useAuthStore'

const router = useRouter()
const {
  authState,
  isAdmin,
  communityPoems,
  login,
  logout,
  togglePoemFeatured,
  deletePoem
} = useAuthStore()

const activeTab = ref('publish') // 'publish' | 'archive' | 'poets'
const archiveFilter = ref('all') // 'all' | 'official' | 'community'
const editingPoem = ref(null)
const loginError = ref('')
const showPwd = ref(false)

function startEditPoem(poem) {
  editingPoem.value = poem
  activeTab.value = 'publish'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function onPoemUpdated() {
  editingPoem.value = null
  activeTab.value = 'archive'
}

function cancelEditPoem() {
  editingPoem.value = null
  activeTab.value = 'archive'
}

const adminLoginForm = reactive({
  identifier: '',
  password: ''
})

async function handleInlineAdminLogin() {
  loginError.value = ''
  try {
    await login({
      identifier: adminLoginForm.identifier,
      password: adminLoginForm.password,
      requireAdmin: true
    })
  } catch (err) {
    loginError.value = err.message || 'Invalid admin credentials.'
  }
}

async function handleAdminLogout() {
  await logout()
  router.push('/')
}

const filteredArchivePoems = computed(() => {
  if (archiveFilter.value === 'official') {
    return POEMS.filter((p) => !p.isCommunityPoem)
  }
  if (archiveFilter.value === 'community') {
    return POEMS.filter((p) => p.isCommunityPoem)
  }
  return POEMS
})
</script>

<template>
  <div class="admin-desk-view editorial-container">
    <!-- INLINE ADMIN LOGIN GATE WHEN NOT SIGNED IN AS ADMIN -->
    <section v-if="!isAdmin" class="admin-login-gate">
      <span class="eyebrow">Restricted Editorial Threshold</span>
      <h1 id="page-heading" tabindex="-1" class="admin-title">
        Editorial Admin Login
      </h1>
      <p class="admin-lead">
        Sign in to publish official poems directly into the twelve collections, curate featured works, and review community poet contributions.
      </p>

      <div v-if="loginError" class="gate-error" role="alert">
        {{ loginError }}
      </div>

      <form
        method="POST"
        action="/api/auth/login"
        aria-labelledby="page-heading"
        class="gate-form"
        @submit.prevent="handleInlineAdminLogin"
      >
        <div class="gate-field">
          <label for="adm-gate-id">Admin Email or Username <span aria-hidden="true">*</span></label>
          <input
            id="adm-gate-id"
            v-model="adminLoginForm.identifier"
            name="identifier"
            type="text"
            autocomplete="username"
            autocorrect="off"
            autocapitalize="none"
            spellcheck="false"
            required
            placeholder="Enter email or username"
          />
        </div>

        <div class="gate-field">
          <div class="pwd-row">
            <label for="adm-gate-pwd">Password <span aria-hidden="true">*</span></label>
            <button
              type="button"
              class="text-toggle"
              :aria-pressed="showPwd ? 'true' : 'false'"
              @click="showPwd = !showPwd"
            >
              {{ showPwd ? 'Hide' : 'Show' }}
            </button>
          </div>
          <input
            id="adm-gate-pwd"
            v-model="adminLoginForm.password"
            name="password"
            :type="showPwd ? 'text' : 'password'"
            autocomplete="current-password"
            required
          />
        </div>

        <button type="submit" class="btn-literary is-primary" :disabled="authState.loading">
          {{ authState.loading ? 'Signing In…' : 'Sign In & Open Publishing Desk' }}
        </button>
      </form>
    </section>

    <!-- AUTHENTICATED ADMIN EDITORIAL DASHBOARD -->
    <template v-else>
      <header class="admin-header">
        <div>
          <span class="eyebrow">Chief Poet &amp; Editor-in-Chief · Signed in as {{ authState.user.name }}</span>
          <h1 id="page-heading" tabindex="-1" class="admin-title">
            Editorial Publishing &amp; Curation Desk
          </h1>
        </div>

        <div class="admin-stats-and-exit">
          <div class="stat-pill">
            <strong>{{ POEMS.length }}</strong> Total Poems
          </div>
          <div class="stat-pill">
            <strong>{{ communityPoems.length }}</strong> Community Submissions
          </div>
          <div class="stat-pill">
            <strong>{{ authState.poets.length }}</strong> Registered Poets
          </div>
          <button type="button" class="btn-literary" @click="handleAdminLogout">
            Sign Out
          </button>
        </div>
      </header>

      <div class="admin-tabs">
        <button
          type="button"
          class="admin-tab"
          :class="{ 'is-active': activeTab === 'publish' }"
          @click="activeTab = 'publish'"
        >
          {{ editingPoem ? `I. Editing: ${editingPoem.title}` : 'I. Publish New Poem Now' }}
        </button>
        <button
          type="button"
          class="admin-tab"
          :class="{ 'is-active': activeTab === 'archive' }"
          @click="activeTab = 'archive'"
        >
          II. Curate Archive ({{ POEMS.length }})
        </button>
        <button
          type="button"
          class="admin-tab"
          :class="{ 'is-active': activeTab === 'poets' }"
          @click="activeTab = 'poets'"
        >
          III. Registered Poets ({{ authState.poets.length }})
        </button>
      </div>

      <!-- TAB I: PUBLISH OR EDIT POEM AS GATITU MWANGI -->
      <section v-if="activeTab === 'publish'" aria-label="Admin poem publisher">
        <PoemComposerForm
          :admin-mode="true"
          :initial-poem="editingPoem"
          @updated="onPoemUpdated"
          @cancel="cancelEditPoem"
        />
      </section>

      <!-- TAB II: ARCHIVE CURATION TABLE -->
      <section v-else-if="activeTab === 'archive'" class="archive-curation" aria-label="Archive curation">
        <div class="curation-filters">
          <button
            type="button"
            class="pill-tag"
            :class="{ 'is-active': archiveFilter === 'all' }"
            @click="archiveFilter = 'all'"
          >
            All Works ({{ POEMS.length }})
          </button>
          <button
            type="button"
            class="pill-tag"
            :class="{ 'is-active': archiveFilter === 'official' }"
            @click="archiveFilter = 'official'"
          >
            Gatitu Mwangi Archive ({{ POEMS.length - communityPoems.length }})
          </button>
          <button
            type="button"
            class="pill-tag"
            :class="{ 'is-active': archiveFilter === 'community' }"
            @click="archiveFilter = 'community'"
          >
            Community Poets ({{ communityPoems.length }})
          </button>
        </div>

        <div class="table-wrap">
          <table class="curation-table">
            <caption class="visually-hidden">Complete poetry archive management table</caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Title &amp; Poet</th>
                <th scope="col">Collection</th>
                <th scope="col">Form</th>
                <th scope="col">Origin</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="poem in filteredArchivePoems" :key="poem.slug">
                <td>{{ poem.number }}</td>
                <td>
                  <RouterLink :to="`/poem/${poem.slug}`" class="tbl-title">
                    {{ poem.title }}
                  </RouterLink>
                  <span class="tbl-author">By {{ poem.author }} · {{ poem.date }}</span>
                </td>
                <td>{{ poem.collectionTitle }}</td>
                <td>{{ poem.form }}</td>
                <td>
                  <span class="origin-badge" :class="{ 'is-community': poem.isCommunityPoem }">
                    {{ poem.isCommunityPoem ? 'Community' : 'Official' }}
                  </span>
                </td>
                <td class="tbl-actions">
                  <button
                    type="button"
                    class="pill-tag"
                    @click="startEditPoem(poem)"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class="pill-tag"
                    :class="{ 'is-active': poem.featured }"
                    @click="togglePoemFeatured(poem)"
                  >
                    {{ poem.featured ? '★ Featured' : '☆ Feature' }}
                  </button>
                  <button
                    type="button"
                    class="tbl-delete-btn"
                    @click="deletePoem(poem.slug)"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- TAB III: REGISTERED POETS -->
      <section v-else class="poets-roster" aria-label="Registered poets">
        <ul class="poets-grid" role="list">
          <li v-for="poet in authState.poets" :key="poet.id" class="poet-card">
            <span class="eyebrow">{{ poet.role === 'admin' ? 'Founder & Chief Poet' : 'Registered Poet' }}</span>
            <h3>{{ poet.name }}</h3>
            <p>{{ poet.bio || 'Contributing poet in the Gatitu Literary Sanctuary.' }}</p>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
.admin-desk-view {
  padding-block: clamp(3rem, 7vh, 5.5rem);
}

.admin-login-gate {
  max-inline-size: 38rem;
  margin-inline: auto;
  padding: clamp(2rem, 4.5vw, 3rem);
  background: var(--paper-elevated);
  border: 1px solid var(--border-strong);
  border-radius: 12px;
}

.admin-title {
  font-size: clamp(2.1rem, 4.2vw, 3.35rem);
  margin-block: 0.35rem 0.65rem;
}

.admin-lead {
  font-family: var(--font-verse);
  font-size: 1.05rem;
  color: var(--ink-secondary);
  margin-block-end: 1.5rem;
}

.cred-helper-strip {
  padding: 0.85rem 1rem;
  background: var(--paper-warm);
  border: 1px solid var(--border-hairline);
  border-radius: 8px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin-block-end: 1.35rem;

  p {
    font-size: 0.82rem;
    margin-block-start: 0.2rem;
  }

  code {
    padding: 0.1rem 0.35rem;
    background: var(--paper-elevated);
    border-radius: 4px;
  }
}

.gate-error {
  margin-block-end: 1rem;
  padding: 0.75rem 1rem;
  background: rgba(140, 45, 35, 0.1);
  border: 1px solid rgba(140, 45, 35, 0.35);
  border-radius: 6px;
  color: #7A231A;
  font-size: 0.88rem;
}

.gate-form {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.gate-field {
  display: flex;
  flex-direction: column;
  gap: 0.32rem;

  label {
    font-size: 0.82rem;
    font-weight: 500;
  }

  input {
    font: inherit;
    font-size: max(1rem, 0.96rem);
    min-block-size: 3rem;
    padding: 0.7rem 0.9rem;
    border: 1px solid var(--border-strong);
    border-radius: 6px;
    background: var(--paper-bg);
    color: var(--ink-primary);
  }
}

.pwd-row {
  display: flex;
  justify-content: space-between;
}

.text-toggle {
  border: 0;
  background: transparent;
  color: var(--forest-canopy);
  font-size: 0.75rem;
  text-transform: uppercase;
}

/* Dashboard Header */
.admin-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1.5rem;
  padding-block-end: 2rem;
  border-block-end: 1px solid var(--border-strong);
  margin-block-end: 2rem;
}

.admin-stats-and-exit {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}

.stat-pill {
  padding: 0.4rem 0.85rem;
  background: var(--paper-warm);
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  font-size: 0.78rem;
}

.admin-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 1.75rem;
  border-block-end: 1px solid var(--border-hairline);
  margin-block-end: 2.25rem;
}

.admin-tab {
  border: 0;
  background: transparent;
  padding: 0.5rem 0 0.85rem;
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

.curation-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-block-end: 1.5rem;
}

.table-wrap {
  overflow-x: auto;
}

.curation-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 0.88rem;

  th,
  td {
    padding: 0.95rem 0.75rem;
    border-block-end: 1px solid var(--border-hairline);
    vertical-align: middle;
  }

  th {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--ink-muted);
  }

  .tbl-title {
    display: block;
    font-family: var(--font-display);
    font-size: 1.25rem;
    font-weight: 500;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  .tbl-author {
    font-size: 0.76rem;
    color: var(--ink-muted);
  }
}

.origin-badge {
  display: inline-block;
  padding: 0.18rem 0.6rem;
  border-radius: 999px;
  font-size: 0.7rem;
  background: var(--forest-tint);
  color: var(--forest-deep);

  &.is-community {
    background: var(--earth-tint);
    color: var(--earth-umber);
  }
}

.tbl-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.tbl-delete-btn {
  border: 1px solid rgba(140, 45, 35, 0.35);
  background: transparent;
  color: #8C2D23;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  font-size: 0.7rem;
}

.poets-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
  gap: 1.25rem;
}

.poet-card {
  padding: 1.5rem;
  background: var(--paper-elevated);
  border: 1px solid var(--border-hairline);
  border-radius: 8px;

  h3 {
    font-size: 1.55rem;
    margin-block: 0.35rem 0.45rem;
  }

  p {
    font-family: var(--font-verse);
    font-size: 0.96rem;
    color: var(--ink-secondary);
  }
}
</style>
