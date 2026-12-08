<script setup>
import { ref, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PoeticIllustration from '@/components/PoeticIllustration.vue'
import { useAuthStore } from '@/composables/useAuthStore'

const route = useRoute()
const router = useRouter()
const { authState, registerPoet, login } = useAuthStore()

// 'register' | 'login' | 'admin'
const activeTab = ref(
  route.query.mode === 'admin'
    ? 'admin'
    : route.query.mode === 'login'
      ? 'login'
      : 'register'
)

watch(
  () => route.query.mode,
  (mode) => {
    if (mode === 'admin' || mode === 'login' || mode === 'register') {
      activeTab.value = mode
      errorMsg.value = ''
    }
  }
)

const showPassword = ref(false)
const errorMsg = ref('')

const regForm = reactive({
  name: '',
  penName: '',
  email: '',
  password: '',
  bio: ''
})

const loginForm = reactive({
  identifier: '',
  password: ''
})

const adminForm = reactive({
  identifier: '',
  password: ''
})

async function handleRegister() {
  errorMsg.value = ''
  try {
    await registerPoet(regForm)
    router.push('/studio')
  } catch (err) {
    errorMsg.value = err.message || 'Registration could not be completed.'
  }
}

async function handlePoetLogin() {
  errorMsg.value = ''
  try {
    const user = await login({
      identifier: loginForm.identifier,
      password: loginForm.password,
      requireAdmin: false
    })
    router.push(user.role === 'admin' ? '/admin' : '/studio')
  } catch (err) {
    errorMsg.value = err.message || 'Sign in failed.'
  }
}

async function handleAdminLogin() {
  errorMsg.value = ''
  try {
    await login({
      identifier: adminForm.identifier,
      password: adminForm.password,
      requireAdmin: true
    })
    router.push('/admin')
  } catch (err) {
    errorMsg.value = err.message || 'Editorial Admin login failed.'
  }
}
</script>

<template>
  <div class="auth-view editorial-container">
    <div class="auth-layout">
      <!-- Left Artistic Folio Column -->
      <div class="auth-folio-intro">
        <span class="eyebrow">Gatitu Literary Fellowship &amp; Editorial Desk</span>
        <h1 id="page-heading" tabindex="-1" class="auth-main-title">
          Every honest voice deserves clean paper and unhurried silence.
        </h1>
        <p class="auth-lead">
          Register as a contributing poet to compose and publish your original verse paired with our conservatory scores, or sign in to the Editorial Admin Desk as Gatitu Mwangi.
        </p>

        <div class="auth-painting-card">
          <PoeticIllustration motif="silhouettes" :interactive="false" />
        </div>
      </div>

      <!-- Right Authentication Forms Column -->
      <div class="auth-card">
        <div class="auth-tabs" role="tablist" aria-label="Account threshold">
          <button
            type="button"
            role="tab"
            class="auth-tab"
            :aria-selected="activeTab === 'register' ? 'true' : 'false'"
            :class="{ 'is-active': activeTab === 'register' }"
            @click="activeTab = 'register'; errorMsg = ''"
          >
            Register as Poet
          </button>
          <button
            type="button"
            role="tab"
            class="auth-tab"
            :aria-selected="activeTab === 'login' ? 'true' : 'false'"
            :class="{ 'is-active': activeTab === 'login' }"
            @click="activeTab = 'login'; errorMsg = ''"
          >
            Poet Sign In
          </button>
          <button
            type="button"
            role="tab"
            class="auth-tab"
            :aria-selected="activeTab === 'admin' ? 'true' : 'false'"
            :class="{ 'is-active': activeTab === 'admin' }"
            @click="activeTab = 'admin'; errorMsg = ''"
          >
            Admin Login
          </button>
        </div>

        <div v-if="errorMsg" class="auth-alert" role="alert">
          {{ errorMsg }}
        </div>

        <!-- 1. REGISTER AS POET -->
        <form
          v-if="activeTab === 'register'"
          method="POST"
          action="/api/auth/register"
          aria-labelledby="reg-heading"
          class="auth-form"
          @submit.prevent="handleRegister"
        >
          <h2 id="reg-heading" class="form-title">Create Your Poet Account</h2>

          <div class="field">
            <label for="reg-name">Full Name <span aria-hidden="true">*</span></label>
            <input
              id="reg-name"
              v-model="regForm.name"
              name="name"
              type="text"
              autocomplete="name"
              required
              placeholder="Your full name"
            />
          </div>

          <div class="field">
            <label for="reg-pen-name">Literary Pen Name (Optional)</label>
            <input
              id="reg-pen-name"
              v-model="regForm.penName"
              name="penName"
              type="text"
              placeholder="How your name appears beneath your poems"
            />
          </div>

          <div class="field">
            <label for="reg-email">Email Address <span aria-hidden="true">*</span></label>
            <input
              id="reg-email"
              v-model="regForm.email"
              name="email"
              type="email"
              autocomplete="email"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              required
              placeholder="you@example.com"
            />
          </div>

          <div class="field">
            <div class="label-row">
              <label for="reg-password">Password <span aria-hidden="true">*</span></label>
              <button
                type="button"
                class="pwd-toggle"
                :aria-pressed="showPassword ? 'true' : 'false'"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
            <input
              id="reg-password"
              v-model="regForm.password"
              name="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="new-password"
              minlength="6"
              required
              aria-describedby="reg-pwd-hint"
            />
            <span id="reg-pwd-hint" class="hint">At least 6 characters.</span>
          </div>

          <div class="field">
            <label for="reg-bio">Brief Poet Bio (Optional)</label>
            <textarea
              id="reg-bio"
              v-model="regForm.bio"
              name="bio"
              rows="2"
              maxlength="300"
              placeholder="A line or two about the landscapes or questions you write from…"
            ></textarea>
          </div>

          <button type="submit" class="btn-literary is-primary submit-full" :disabled="authState.loading">
            {{ authState.loading ? 'Creating Poet Folio…' : 'Register & Enter Poet’s Studio' }}
          </button>
        </form>

        <!-- 2. POET SIGN IN -->
        <form
          v-else-if="activeTab === 'login'"
          method="POST"
          action="/api/auth/login"
          aria-labelledby="login-heading"
          class="auth-form"
          @submit.prevent="handlePoetLogin"
        >
          <h2 id="login-heading" class="form-title">Welcome Back to the Studio</h2>

          <div class="field">
            <label for="login-email">Email Address <span aria-hidden="true">*</span></label>
            <input
              id="login-email"
              v-model="loginForm.identifier"
              name="identifier"
              type="text"
              autocomplete="username"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              required
              placeholder="you@example.com"
            />
          </div>

          <div class="field">
            <div class="label-row">
              <label for="login-password">Password <span aria-hidden="true">*</span></label>
              <button
                type="button"
                class="pwd-toggle"
                :aria-pressed="showPassword ? 'true' : 'false'"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
            <input
              id="login-password"
              v-model="loginForm.password"
              name="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              required
            />
          </div>

          <button type="submit" class="btn-literary is-primary submit-full" :disabled="authState.loading">
            {{ authState.loading ? 'Signing In…' : 'Sign In & Write' }}
          </button>
        </form>

        <!-- 3. ADMIN LOGIN (GATITU MWANGI EDITORIAL DESK) -->
        <form
          v-else
          method="POST"
          action="/api/auth/login"
          aria-labelledby="admin-login-heading"
          class="auth-form"
          @submit.prevent="handleAdminLogin"
        >
          <h2 id="admin-login-heading" class="form-title">Editorial Admin Desk</h2>
          <p class="admin-desc">
            Sign in with your administrator credentials to publish poems and curate the archive.
          </p>

          <div class="field">
            <label for="admin-id">Admin Email or Username <span aria-hidden="true">*</span></label>
            <input
              id="admin-id"
              v-model="adminForm.identifier"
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

          <div class="field">
            <div class="label-row">
              <label for="admin-pwd">Admin Password <span aria-hidden="true">*</span></label>
              <button
                type="button"
                class="pwd-toggle"
                :aria-pressed="showPassword ? 'true' : 'false'"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
            <input
              id="admin-pwd"
              v-model="adminForm.password"
              name="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              required
            />
          </div>

          <button type="submit" class="btn-literary is-primary submit-full" :disabled="authState.loading">
            {{ authState.loading ? 'Entering Admin Desk…' : 'Enter Editorial Admin Desk' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.auth-view {
  padding-block: clamp(3rem, 7vh, 5.5rem);
}

.auth-layout {
  display: grid;
  grid-template-columns: 1fr 1.05fr;
  gap: clamp(2.5rem, 6vw, 5rem);
  align-items: start;
}

.auth-main-title {
  font-size: clamp(2.2rem, 4.2vw, 3.45rem);
  margin-block: 0.45rem 1rem;
}

.auth-lead {
  font-family: var(--font-verse);
  font-size: 1.1rem;
  line-height: 1.72;
  color: var(--ink-secondary);
  margin-block-end: 2rem;
}

.auth-painting-card {
  max-inline-size: 28rem;
}

.auth-card {
  padding: clamp(1.5rem, 3.5vw, 2.5rem);
  background: var(--paper-elevated);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
}

.auth-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  padding-block-end: 1.25rem;
  border-block-end: 1px solid var(--border-hairline);
  margin-block-end: 1.5rem;
}

.auth-tab {
  padding: 0.5rem 0.95rem;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-secondary);
  font-size: 0.78rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;

  &:hover,
  &.is-active {
    background: var(--forest-deep);
    border-color: var(--forest-deep);
    color: #FAF8F3;
  }
}

.auth-alert {
  margin-block-end: 1.25rem;
  padding: 0.8rem 1rem;
  border-radius: 6px;
  background: rgba(140, 45, 35, 0.1);
  border: 1px solid rgba(140, 45, 35, 0.35);
  color: #7A231A;
  font-size: 0.88rem;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.form-title {
  font-size: 1.75rem;
}

.admin-desc {
  font-family: var(--font-verse);
  font-size: 0.98rem;
  color: var(--ink-secondary);
}

.admin-credentials-box {
  padding: 0.85rem 1rem;
  background: var(--paper-warm);
  border: 1px solid var(--border-hairline);
  border-radius: 8px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;

  .cred-line {
    font-size: 0.82rem;
    margin-block-start: 0.2rem;
    color: var(--ink-primary);

    code {
      padding: 0.1rem 0.35rem;
      background: var(--paper-elevated);
      border-radius: 4px;
      font-size: 0.8rem;
    }
  }
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.32rem;

  label {
    font-size: 0.82rem;
    font-weight: 500;
  }

  input,
  textarea {
    font: inherit;
    font-size: max(1rem, 0.96rem);
    min-block-size: 3rem;
    padding: 0.7rem 0.9rem;
    border: 1px solid var(--border-strong);
    border-radius: 6px;
    background: var(--paper-bg);
    color: var(--ink-primary);
  }

  .hint {
    font-size: 0.76rem;
    color: var(--ink-muted);
  }
}

.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pwd-toggle {
  border: 0;
  background: transparent;
  color: var(--forest-canopy);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.submit-full {
  width: 100%;
  justify-content: center;
  margin-block-start: 0.4rem;
}

@media (max-width: 900px) {
  .auth-layout {
    grid-template-columns: 1fr;
  }
}
</style>
