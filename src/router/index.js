import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import ExploreView from '@/views/ExploreView.vue'
import LibraryView from '@/views/LibraryView.vue'
import CollectionsView from '@/views/CollectionsView.vue'
import PoemExperienceView from '@/views/PoemExperienceView.vue'
import AboutView from '@/views/AboutView.vue'
import JournalView from '@/views/JournalView.vue'
import SavedView from '@/views/SavedView.vue'
import SearchView from '@/views/SearchView.vue'
import AuthView from '@/views/AuthView.vue'
import PoetStudioView from '@/views/PoetStudioView.vue'
import AdminDeskView from '@/views/AdminDeskView.vue'
import { getPoemBySlug } from '@/data/poems'
import { getCollectionBySlug } from '@/data/collections'
import { getEssayBySlug } from '@/data/journal'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: 'Gatitu — Immersive Interactive Poetry Experience' }
  },
  {
    path: '/explore',
    name: 'explore',
    component: ExploreView,
    meta: { title: 'Explore Poetry by Emotion & Nature | Gatitu' }
  },
  {
    path: '/library',
    name: 'library',
    component: LibraryView,
    meta: { title: 'Poetry Library & Complete Literary Archive | Gatitu' }
  },
  {
    path: '/collections',
    name: 'collections',
    component: CollectionsView,
    meta: { title: 'Twelve Curated Poetry Collections | Gatitu' }
  },
  {
    path: '/collections/:slug',
    name: 'collection-detail',
    component: CollectionsView,
    meta: { title: 'Curated Collection | Gatitu' }
  },
  {
    path: '/poem/:slug',
    name: 'poem-experience',
    component: PoemExperienceView,
    meta: { title: 'Poem Experience | Gatitu' }
  },
  {
    path: '/about',
    name: 'about',
    component: AboutView,
    meta: { title: 'About the Literary Sanctuary & Conservatory | Gatitu' }
  },
  {
    path: '/journal',
    name: 'journal',
    component: JournalView,
    meta: { title: 'Literary Journal & Poetic Essays | Gatitu' }
  },
  {
    path: '/journal/:slug',
    name: 'journal-essay',
    component: JournalView,
    meta: { title: 'Journal Essay | Gatitu' }
  },
  {
    path: '/saved',
    name: 'saved',
    component: SavedView,
    meta: { title: 'Saved Poems & Commonplace Book | Gatitu' }
  },
  {
    path: '/search',
    name: 'search',
    component: SearchView,
    meta: { title: 'Search Verse & Poetic Themes | Gatitu' }
  },
  {
    path: '/auth',
    name: 'auth',
    component: AuthView,
    meta: { title: 'Register as Poet or Sign In | Gatitu' }
  },
  {
    path: '/studio',
    name: 'studio',
    component: PoetStudioView,
    meta: { title: 'Poet’s Writing & Publishing Studio | Gatitu' }
  },
  {
    path: '/admin',
    name: 'admin',
    component: AdminDeskView,
    meta: { title: 'Editorial Admin Desk · Gatitu Mwangi | Gatitu' }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  }
})

// Progressive enhancement: View Transitions API + Accessibility Focus & Page Title Routing
let isInitialLoad = true

router.beforeResolve((to, from, next) => {
  if (
    isInitialLoad ||
    to.path === from.path ||
    typeof document === 'undefined' ||
    !document.startViewTransition ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    isInitialLoad = false
    next()
    return
  }

  const transition = document.startViewTransition(() => {
    next()
  })

  transition.finished.finally(() => {
    const heading = document.getElementById('page-heading')
    heading?.focus({ preventScroll: true })
  })
})

router.afterEach((to) => {
  if (typeof document === 'undefined') return

  if (to.name === 'poem-experience') {
    const poem = getPoemBySlug(to.params.slug)
    document.title = poem
      ? `${poem.title} by ${poem.author} | Gatitu Poetry`
      : 'Poem Experience | Gatitu'
  } else if (to.name === 'collection-detail') {
    const col = getCollectionBySlug(to.params.slug)
    document.title = col ? `${col.title} — Collection ${col.roman} | Gatitu` : 'Collection | Gatitu'
  } else if (to.name === 'journal-essay') {
    const essay = getEssayBySlug(to.params.slug)
    document.title = essay ? `${essay.title} | Gatitu Journal` : 'Journal | Gatitu'
  } else {
    document.title = to.meta?.title || 'Gatitu — Immersive Poetry Experience'
  }

  if (!document.startViewTransition && !isInitialLoad) {
    requestAnimationFrame(() => {
      document.getElementById('page-heading')?.focus({ preventScroll: true })
    })
  }
  isInitialLoad = false
})

export default router
