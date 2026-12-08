<script setup>
import { onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import FloatingAudioPlayer from '@/components/FloatingAudioPlayer.vue'
import SearchDialog from '@/components/SearchDialog.vue'
import { useAuthStore } from '@/composables/useAuthStore'

gsap.registerPlugin(ScrollTrigger)

const route = useRoute()
const { bootstrapAuth } = useAuthStore()
let lenis = null
let tickerFn = null

onMounted(() => {
  bootstrapAuth()
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!prefersReduced) {
    lenis = new Lenis({
      duration: 1.18,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    })

    lenis.on('scroll', ScrollTrigger.update)
    tickerFn = (time) => {
      lenis?.raf(time * 1000)
    }
    gsap.ticker.add(tickerFn)
    gsap.ticker.lagSmoothing(0)
  }
})

watch(
  () => route.fullPath,
  () => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: true })
    }
    requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })
  }
)

onBeforeUnmount(() => {
  if (tickerFn) gsap.ticker.remove(tickerFn)
  lenis?.destroy()
})
</script>

<template>
  <div class="gatitu-shell">
    <SiteHeader />

    <main id="main-content" class="gatitu-main">
      <RouterView />
    </main>

    <SiteFooter />
    <FloatingAudioPlayer />
    <SearchDialog />
  </div>
</template>

<style scoped lang="scss">
.gatitu-shell {
  min-block-size: 100dvh;
  display: flex;
  flex-direction: column;
}

.gatitu-main {
  flex: 1;
}
</style>
