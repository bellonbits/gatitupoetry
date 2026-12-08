<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as THREE from 'three'

const props = defineProps({
  mood: {
    type: String,
    default: 'forest' // 'forest' | 'ocean' | 'earth' | 'nocturne'
  },
  showPauseControl: {
    type: Boolean,
    default: true
  }
})

const containerRef = ref(null)
const isPaused = ref(false)

let renderer = null
let scene = null
let camera = null
let terrainMesh = null
let secondRidgeMesh = null
let particlesPoints = null
let sculptureGroup = null
let rafId = null
let clock = null
let targetMouseX = 0
let targetMouseY = 0
let currentMouseX = 0
let currentMouseY = 0

const MOOD_PALETTES = {
  forest: { fog: 0xf5f1e8, wire: 0x2a4734, secondary: 0x845f47, particles: 0x3f5d72 },
  ocean: { fog: 0xeef2f4, wire: 0x243848, secondary: 0x486953, particles: 0x593e2e },
  earth: { fog: 0xf4eee5, wire: 0x593e2e, secondary: 0x2a4734, particles: 0x3f5d72 },
  nocturne: { fog: 0x151d19, wire: 0x7ca088, secondary: 0x8ca2b2, particles: 0xd6cbb8 }
}

function getActivePalette() {
  const isNocturne = document.documentElement.getAttribute('data-surface-tone') === 'nocturne'
  if (isNocturne) return MOOD_PALETTES.nocturne
  return MOOD_PALETTES[props.mood] || MOOD_PALETTES.forest
}

function initThree() {
  const el = containerRef.value
  if (!el) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) {
    isPaused.value = true
  }

  const width = el.clientWidth || window.innerWidth
  const height = el.clientHeight || window.innerHeight
  const palette = getActivePalette()

  scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(palette.fog, 0.038)

  camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120)
  camera.position.set(0, 3.2, 14)
  camera.lookAt(0, 0.6, 0)

  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  } catch {
    return
  }

  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  el.appendChild(renderer.domElement)

  // 1. Undulating Topographic Watershed Terrain Ribbon
  const terrainGeo = new THREE.PlaneGeometry(34, 20, 56, 32)
  terrainGeo.rotateX(-Math.PI * 0.47)
  const terrainMat = new THREE.MeshBasicMaterial({
    color: palette.wire,
    wireframe: true,
    transparent: true,
    opacity: 0.12
  })
  terrainMesh = new THREE.Mesh(terrainGeo, terrainMat)
  terrainMesh.position.set(0, -2.4, -2)
  scene.add(terrainMesh)

  // 2. Distant Secondary Mountain Contour Layer
  const ridgeGeo = new THREE.PlaneGeometry(38, 16, 36, 18)
  ridgeGeo.rotateX(-Math.PI * 0.44)
  const ridgeMat = new THREE.MeshBasicMaterial({
    color: palette.secondary,
    wireframe: true,
    transparent: true,
    opacity: 0.07
  })
  secondRidgeMesh = new THREE.Mesh(ridgeGeo, ridgeMat)
  secondRidgeMesh.position.set(0, -1.2, -8)
  scene.add(secondRidgeMesh)

  // 3. Delicate Poetic Sculpture Ring (Astrolabe of Time & Seasons)
  sculptureGroup = new THREE.Group()
  const ringGeo1 = new THREE.TorusGeometry(2.9, 0.012, 12, 96)
  const ringMat1 = new THREE.MeshBasicMaterial({
    color: palette.wire,
    transparent: true,
    opacity: 0.18
  })
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1)
  ring1.rotation.x = 0.55
  ring1.rotation.y = 0.3

  const ringGeo2 = new THREE.TorusGeometry(2.15, 0.01, 12, 84)
  const ringMat2 = new THREE.MeshBasicMaterial({
    color: palette.secondary,
    transparent: true,
    opacity: 0.15
  })
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2)
  ring2.rotation.x = -0.4
  ring2.rotation.z = 0.6

  sculptureGroup.add(ring1, ring2)
  sculptureGroup.position.set(3.6, 1.8, -3.5)
  scene.add(sculptureGroup)

  // 4. Floating Botanical Pollen & Paper-Mote Particles
  const count = 130
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26
    positions[i * 3 + 1] = (Math.random() - 0.2) * 11
    positions[i * 3 + 2] = (Math.random() - 0.5) * 18
  }
  const particleGeo = new THREE.BufferGeometry()
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const particleMat = new THREE.PointsMaterial({
    color: palette.particles,
    size: 0.075,
    transparent: true,
    opacity: 0.35
  })
  particlesPoints = new THREE.Points(particleGeo, particleMat)
  scene.add(particlesPoints)

  clock = new THREE.Clock()
  deformTerrain(0)
  renderer.render(scene, camera)

  if (!isPaused.value) {
    animate()
  }
}

function deformTerrain(elapsed) {
  if (!terrainMesh) return
  const pos = terrainMesh.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const wave1 = Math.sin(x * 0.28 + elapsed * 0.22) * 0.55
    const wave2 = Math.cos(z * 0.34 + elapsed * 0.16) * 0.45
    const ridge = Math.sin((x + z) * 0.18 - elapsed * 0.1) * 0.35
    pos.setY(i, wave1 + wave2 + ridge)
  }
  pos.needsUpdate = true
}

function animate() {
  if (isPaused.value || !renderer) return
  rafId = requestAnimationFrame(animate)

  const elapsed = clock ? clock.getElapsedTime() : 0
  deformTerrain(elapsed)

  if (sculptureGroup) {
    sculptureGroup.rotation.y = elapsed * 0.06
    sculptureGroup.rotation.z = Math.sin(elapsed * 0.14) * 0.12
  }

  if (particlesPoints) {
    particlesPoints.rotation.y = elapsed * 0.018
    particlesPoints.position.y = Math.sin(elapsed * 0.25) * 0.25
  }

  currentMouseX += (targetMouseX - currentMouseX) * 0.035
  currentMouseY += (targetMouseY - currentMouseY) * 0.035

  camera.position.x = currentMouseX * 1.1
  camera.position.y = 3.2 + currentMouseY * 0.55
  camera.lookAt(0, 0.6, 0)

  renderer.render(scene, camera)
}

function updateColors() {
  if (!scene || !terrainMesh) return
  const palette = getActivePalette()
  scene.fog.color.setHex(palette.fog)
  terrainMesh.material.color.setHex(palette.wire)
  if (secondRidgeMesh) secondRidgeMesh.material.color.setHex(palette.secondary)
  if (particlesPoints) particlesPoints.material.color.setHex(palette.particles)
  if (renderer && isPaused.value) {
    renderer.render(scene, camera)
  }
}

function togglePause() {
  isPaused.value = !isPaused.value
  if (!isPaused.value) {
    if (clock) clock.start()
    animate()
  } else if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function onPointerMove(e) {
  if (isPaused.value) return
  targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2
  targetMouseY = -(e.clientY / window.innerHeight - 0.5) * 2
}

function onResize() {
  const el = containerRef.value
  if (!el || !renderer || !camera) return
  const width = el.clientWidth || window.innerWidth
  const height = el.clientHeight || window.innerHeight
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
  if (isPaused.value) renderer.render(scene, camera)
}

function onVisibilityChange() {
  if (document.hidden && rafId) {
    cancelAnimationFrame(rafId)
    rafId = null
  } else if (!document.hidden && !isPaused.value) {
    animate()
  }
}

watch(() => props.mood, updateColors)

let observer = null

onMounted(() => {
  initThree()
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVisibilityChange)

  observer = new MutationObserver(updateColors)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-surface-tone']
  })
})

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  if (observer) observer.disconnect()

  if (scene) {
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose()
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
        else obj.material.dispose()
      }
    })
  }
  if (renderer) {
    renderer.dispose()
    if (renderer.domElement?.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement)
    }
  }
})
</script>

<template>
  <div class="three-atmosphere-wrap">
    <div ref="containerRef" class="three-canvas-host" aria-hidden="true"></div>
    <button
      v-if="showPauseControl"
      type="button"
      class="ambient-motion-toggle"
      @click="togglePause"
    >
      <span class="dot" :class="{ 'is-paused': isPaused }" aria-hidden="true"></span>
      <span>{{ isPaused ? 'Resume Ambient Landscape' : 'Pause Ambient Landscape' }}</span>
    </button>
  </div>
</template>

<style scoped lang="scss">
.three-atmosphere-wrap {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.three-canvas-host {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.ambient-motion-toggle {
  position: absolute;
  inset-block-end: 1.5rem;
  inset-inline-start: var(--gutter);
  z-index: 5;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-block-size: 2rem;
  padding: 0.3rem 0.75rem;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: color-mix(in srgb, var(--paper-bg) 78%, transparent);
  backdrop-filter: blur(6px);
  color: var(--ink-muted);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition:
    color 0.25s ease,
    border-color 0.25s ease;

  &:hover {
    color: var(--ink-primary);
    border-color: var(--border-strong);
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--forest-moss);

    &.is-paused {
      background: var(--earth-clay);
    }
  }
}

@media (max-width: 720px) {
  .ambient-motion-toggle {
    display: none;
  }
}
</style>
