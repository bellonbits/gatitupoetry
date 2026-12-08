<script setup>
import { ref, computed, watch } from 'vue'
import { artUrl } from '@/config/media'

const VALID_MOTIFS = new Set([
  'mountains',
  'forest',
  'oceans',
  'rivers',
  'trees',
  'birds',
  'silhouettes',
  'skies',
  'abstract',
  'landscape'
])

const props = defineProps({
  motif: {
    type: String,
    default: 'mountains'
  },
  customSrc: {
    type: String,
    default: ''
  },
  label: {
    type: String,
    default: ''
  },
  decorative: {
    type: Boolean,
    default: true
  },
  interactive: {
    type: Boolean,
    default: true
  }
})

const imageFailed = ref(false)
const offsetX = ref(0)
const offsetY = ref(0)

const normalizedMotif = computed(() =>
  VALID_MOTIFS.has(props.motif) ? props.motif : 'landscape'
)

const paintingSrc = computed(() => {
  if (props.customSrc) return props.customSrc
  return artUrl(normalizedMotif.value)
})

const altText = computed(() => {
  if (props.decorative) return ''
  return props.label || `Watercolor painting of ${normalizedMotif.value}`
})

watch(
  () => [props.motif, props.customSrc],
  () => {
    imageFailed.value = false
  }
)

function onPointerMove(e) {
  if (!props.interactive) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const rect = e.currentTarget.getBoundingClientRect()
  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5
  offsetX.value = nx * 8
  offsetY.value = ny * 6
}

function onPointerLeave() {
  offsetX.value = 0
  offsetY.value = 0
}

const paintingTransform = computed(() => ({
  transform: `translate3d(${offsetX.value.toFixed(2)}px, ${offsetY.value.toFixed(2)}px, 0)`
}))
</script>

<template>
  <div
    class="poetic-illustration"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <div
      v-if="!imageFailed"
      class="paper-painting-canvas"
      :class="{ 'is-custom-upload': Boolean(customSrc) }"
      :style="paintingTransform"
    >
      <img
        :src="paintingSrc"
        :alt="altText"
        :aria-hidden="decorative ? 'true' : undefined"
        class="paper-painting-img"
        loading="lazy"
        decoding="async"
        @error="imageFailed = true"
      />
    </div>

    <!-- Fine-line botanical ink fallback -->
    <svg
      v-else
      viewBox="0 0 420 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      :aria-hidden="decorative ? 'true' : undefined"
      :role="decorative ? undefined : 'img'"
      class="illustration-svg"
    >
      <title v-if="!decorative && label">{{ label }}</title>
      <circle cx="305" cy="76" r="34" fill="#845F47" fill-opacity="0.16" />
      <path
        d="M18 232 L118 106 L192 178 L278 78 L398 232 Z"
        fill="#243848"
        fill-opacity="0.1"
      />
      <path
        d="M46 248 L156 124 L232 196 L316 118 L388 248"
        stroke="currentColor"
        stroke-width="1.4"
      />
    </svg>
  </div>
</template>

<style scoped lang="scss">
.poetic-illustration {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 0;
  padding: 0;
}

.paper-painting-canvas {
  width: 100%;
  display: flex;
  justify-content: center;
  background: transparent;
  border: 0;
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.paper-painting-img {
  display: block;
  width: 100%;
  max-inline-size: 100%;
  height: auto;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
  mix-blend-mode: multiply;
  -webkit-mask-image: radial-gradient(
    ellipse 82% 80% at 50% 50%,
    #000 52%,
    rgba(0, 0, 0, 0.72) 72%,
    rgba(0, 0, 0, 0.22) 88%,
    transparent 99%
  );
  mask-image: radial-gradient(
    ellipse 82% 80% at 50% 50%,
    #000 52%,
    rgba(0, 0, 0, 0.72) 72%,
    rgba(0, 0, 0, 0.22) 88%,
    transparent 99%
  );
  transition: filter 0.45s ease;
}

:global([data-surface-tone='nocturne']) .paper-painting-img {
  mix-blend-mode: normal;
  filter: brightness(1.16) contrast(0.96) saturate(0.9);
  box-shadow: none;
}

.illustration-svg {
  width: 100%;
  height: auto;
}
</style>
