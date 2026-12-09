<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { artUrl, LOGO_URL } from '@/config/media'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  poem: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close'])

const dialogRef = ref(null)
const canvasRef = ref(null)
const statusMessage = ref('')
const isRendering = ref(false)
const canNativeShareFiles = ref(false)

const FORMATS = [
  { id: 'story', label: 'Status / IG Story', ratio: '9:16', width: 1080, height: 1920 },
  { id: 'portrait', label: 'IG Post', ratio: '4:5', width: 1080, height: 1350 },
  { id: 'square', label: 'X / Square', ratio: '1:1', width: 1200, height: 1200 }
]

const THEMES = [
  {
    id: 'vellum',
    label: 'Warm Vellum',
    bg: '#F5F1E8',
    bgEdge: '#EAE2D0',
    ink: '#1B3022',
    inkMuted: '#5B6259',
    accent: '#B89B5E',
    frame: 'rgba(27, 48, 34, 0.22)',
    artBlend: 'multiply',
    artOpacity: 0.24
  },
  {
    id: 'nocturne',
    label: 'Nocturne',
    bg: '#151D19',
    bgEdge: '#0E1411',
    ink: '#EDE9DF',
    inkMuted: '#A9B7AE',
    accent: '#A9C7B3',
    frame: 'rgba(237, 233, 223, 0.2)',
    artBlend: 'screen',
    artOpacity: 0.16
  },
  {
    id: 'sepia',
    label: 'Pressed Sepia',
    bg: '#EFE7D6',
    bgEdge: '#E2D5BE',
    ink: '#231C16',
    inkMuted: '#6A5848',
    accent: '#845F47',
    frame: 'rgba(89, 62, 46, 0.24)',
    artBlend: 'multiply',
    artOpacity: 0.22
  },
  {
    id: 'fjord',
    label: 'Fjord Dusk',
    bg: '#1B2834',
    bgEdge: '#121B24',
    ink: '#F2EFE9',
    inkMuted: '#9BB4C7',
    accent: '#9BB4C7',
    frame: 'rgba(155, 180, 199, 0.25)',
    artBlend: 'screen',
    artOpacity: 0.16
  }
]

const selectedFormat = ref('story')
const selectedTheme = ref('vellum')
const selectedStanzaIdx = ref(0)

const stanzaOptions = computed(() => {
  const list = props.poem?.stanzas || []
  return list.map((s, idx) => {
    const firstLine = s.lines?.[0]
    const preview = typeof firstLine === 'string' ? firstLine : firstLine?.text || ''
    return {
      idx,
      label: s.sectionTitle || `Stanza ${idx + 1}`,
      preview: preview.slice(0, 34) + (preview.length > 34 ? '…' : ''),
      lines: (s.lines || []).map((l) => (typeof l === 'string' ? l : l.text))
    }
  })
})

const activeLines = computed(() => {
  const chosen = stanzaOptions.value[selectedStanzaIdx.value] || stanzaOptions.value[0]
  return chosen ? chosen.lines : [props.poem?.openingExcerpt || '']
})

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null)
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  const lines = []
  let current = ''
  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = test
    }
  }
  if (current) lines.push(current)
  return lines.length ? lines : ['']
}

async function renderCard() {
  const canvas = canvasRef.value
  if (!canvas || !props.poem) return
  isRendering.value = true

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready
    }

    const fmt = FORMATS.find((f) => f.id === selectedFormat.value) || FORMATS[0]
    const theme = THEMES.find((t) => t.id === selectedTheme.value) || THEMES[0]

    canvas.width = fmt.width
    canvas.height = fmt.height
    const ctx = canvas.getContext('2d')
    const W = fmt.width
    const H = fmt.height

    // 1. Paper gradient background
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.35, W * 0.1, W * 0.5, H * 0.5, Math.max(W, H) * 0.8)
    grad.addColorStop(0, theme.bg)
    grad.addColorStop(1, theme.bgEdge)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)

    // 2. Subtle paper fiber grain
    ctx.save()
    ctx.globalAlpha = 0.035
    for (let i = 0; i < 1800; i++) {
      const gx = ((i * 7919) % 10000) / 10000 * W
      const gy = ((i * 104729) % 10000) / 10000 * H
      ctx.fillStyle = i % 2 === 0 ? theme.ink : theme.accent
      ctx.fillRect(gx, gy, 2, 2)
    }
    ctx.restore()

    // 3. Feathered watercolor illustration in upper/background plate
    const artSrc = props.poem.customPaintingDataUrl || artUrl(props.poem.illustrationMotif || 'landscape')
    const [artImg, logoImg] = await Promise.all([loadImage(artSrc), loadImage(LOGO_URL)])

    if (artImg) {
      ctx.save()
      ctx.globalAlpha = theme.artOpacity
      ctx.globalCompositeOperation = theme.artBlend
      const targetW = W * 0.84
      const targetH = (artImg.height / artImg.width) * targetW
      const drawX = (W - targetW) / 2
      const drawY = fmt.id === 'story' ? H * 0.12 : H * 0.08
      ctx.drawImage(artImg, drawX, drawY, targetW, targetH)
      ctx.restore()

      // Soft radial vignette over art so edges melt into paper
      const vig = ctx.createRadialGradient(W * 0.5, drawY + targetH * 0.5, targetW * 0.18, W * 0.5, drawY + targetH * 0.5, targetW * 0.58)
      vig.addColorStop(0, 'rgba(0,0,0,0)')
      vig.addColorStop(1, theme.bg)
      ctx.save()
      ctx.globalAlpha = 0.72
      ctx.fillStyle = vig
      ctx.fillRect(0, 0, W, H)
      ctx.restore()
    }

    // 4. Editorial double-hairline frame & corner accents
    const pad = Math.round(W * 0.065)
    ctx.strokeStyle = theme.frame
    ctx.lineWidth = 2
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2)

    const innerPad = pad + 12
    ctx.lineWidth = 1
    ctx.strokeRect(innerPad, innerPad, W - innerPad * 2, H - innerPad * 2)

    // Gold/accent corner ticks
    ctx.fillStyle = theme.accent
    const tick = 10
    ctx.fillRect(pad - 2, pad - 2, tick, 3)
    ctx.fillRect(pad - 2, pad - 2, 3, tick)
    ctx.fillRect(W - pad - tick + 2, pad - 2, tick, 3)
    ctx.fillRect(W - pad - 1, pad - 2, 3, tick)
    ctx.fillRect(pad - 2, H - pad - 1, tick, 3)
    ctx.fillRect(pad - 2, H - pad - tick + 2, 3, tick)
    ctx.fillRect(W - pad - tick + 2, H - pad - 1, tick, 3)
    ctx.fillRect(W - pad - 1, H - pad - tick + 2, 3, tick)

    const contentPad = pad + 64
    const maxTextW = W - contentPad * 2

    // 5. Top eyebrow (Collection · Form)
    ctx.textAlign = 'center'
    ctx.fillStyle = theme.inkMuted
    ctx.font = `500 ${Math.round(W * 0.02)}px "Plus Jakarta Sans", -apple-system, sans-serif`
    const eyebrow = `${(props.poem.collectionTitle || 'Gatitu Archive').toUpperCase()}  ·  ${(props.poem.form || 'VERSE').toUpperCase()}`
    ctx.fillText(eyebrow, W / 2, innerPad + 64)

    // 6. Poem Title
    const titleSize = Math.round(W * 0.056)
    ctx.fillStyle = theme.ink
    ctx.font = `400 ${titleSize}px "Cormorant Garamond", Georgia, serif`
    const titleLines = wrapTextLines(ctx, props.poem.title, maxTextW)
    let cursorY = innerPad + 132
    for (const tl of titleLines) {
      ctx.fillText(tl, W / 2, cursorY)
      cursorY += titleSize * 1.15
    }

    // Small ornamental divider
    cursorY += 14
    ctx.strokeStyle = theme.accent
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(W / 2 - 44, cursorY)
    ctx.lineTo(W / 2 + 44, cursorY)
    ctx.stroke()

    // 7. Verse Stanza (centered vertically in the remaining middle zone)
    const footerTop = H - innerPad - 135
    const verseZoneTop = cursorY + 46
    const verseZoneHeight = footerTop - verseZoneTop

    let verseFontSize = fmt.id === 'story' ? Math.round(W * 0.041) : Math.round(W * 0.036)
    let wrappedVerse = []

    // Auto-scale font down slightly if stanza is long
    for (let attempt = 0; attempt < 5; attempt++) {
      ctx.font = `400 ${verseFontSize}px "Newsreader", "Cormorant Garamond", Georgia, serif`
      wrappedVerse = []
      for (const rawLine of activeLines.value) {
        wrappedVerse.push(...wrapTextLines(ctx, rawLine, maxTextW))
      }
      const neededHeight = wrappedVerse.length * verseFontSize * 1.52
      if (neededHeight <= verseZoneHeight * 0.88 || verseFontSize <= 24) break
      verseFontSize = Math.round(verseFontSize * 0.9)
    }

    const lineHeight = verseFontSize * 1.52
    const totalVerseHeight = wrappedVerse.length * lineHeight
    let verseY = verseZoneTop + Math.max(0, (verseZoneHeight - totalVerseHeight) / 2) + verseFontSize * 0.5

    ctx.fillStyle = theme.ink
    ctx.font = `400 ${verseFontSize}px "Newsreader", "Cormorant Garamond", Georgia, serif`
    for (const vLine of wrappedVerse) {
      ctx.fillText(vLine, W / 2, verseY)
      verseY += lineHeight
    }

    // 8. Author & Gatitu Signature Footer
    ctx.fillStyle = theme.inkMuted
    ctx.font = `italic 400 ${Math.round(W * 0.028)}px "Cormorant Garamond", Georgia, serif`
    ctx.fillText(`— ${props.poem.author || 'Gatitu Mwangi'}`, W / 2, footerTop + 10)

    const brandY = H - innerPad - 52
    if (logoImg) {
      const iconSize = 36
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(W / 2 - 96, brandY - 28, iconSize, iconSize, 8)
      ctx.clip()
      ctx.drawImage(logoImg, W / 2 - 96, brandY - 28, iconSize, iconSize)
      ctx.restore()
    }

    ctx.textAlign = 'left'
    ctx.fillStyle = theme.ink
    ctx.font = `400 ${Math.round(W * 0.044)}px "Great Vibes", "Cormorant Garamond", cursive`
    ctx.fillText('Gatitu', W / 2 - 48, brandY)

    ctx.textAlign = 'center'
    ctx.fillStyle = theme.inkMuted
    ctx.font = `400 ${Math.round(W * 0.017)}px "Plus Jakarta Sans", sans-serif`
    ctx.fillText('gatitupoetry.vercel.app', W / 2, H - innerPad - 18)
  } finally {
    isRendering.value = false
  }
}

function getCardBlob() {
  return new Promise((resolve) => {
    canvasRef.value?.toBlob((blob) => resolve(blob), 'image/png', 1)
  })
}

async function downloadCard() {
  const blob = await getCardBlob()
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.poem.slug}-${selectedFormat.value}-card.png`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  statusMessage.value = 'Poetry card PNG downloaded — ready for IG, X, or Status.'
}

async function shareCardImage() {
  const blob = await getCardBlob()
  if (!blob) return
  const file = new File([blob], `${props.poem.slug}-card.png`, { type: 'image/png' })
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: `${props.poem.title} — Gatitu Poetry`,
        text: `“${props.poem.title}” by ${props.poem.author} on Gatitu Poetry`
      })
      statusMessage.value = 'Shared poetry card.'
      return
    } catch {
      return
    }
  }
  await downloadCard()
}

async function copyPoemLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    statusMessage.value = 'Poem link copied to clipboard.'
  } catch {
    statusMessage.value = window.location.href
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    statusMessage.value = ''
    selectedStanzaIdx.value = 0
    if (isOpen) {
      dialogRef.value?.showModal()
      canNativeShareFiles.value = Boolean(navigator.share && navigator.canShare)
      await nextTick()
      renderCard()
    } else if (dialogRef.value?.open) {
      dialogRef.value.close()
    }
  }
)

watch([selectedFormat, selectedTheme, selectedStanzaIdx, () => props.poem?.slug], () => {
  if (props.open) {
    renderCard()
  }
})
</script>

<template>
  <dialog
    ref="dialogRef"
    class="share-card-dialog"
    aria-labelledby="share-card-heading"
    @cancel.prevent="emit('close')"
    @click.self="emit('close')"
  >
    <div class="share-card-shell">
      <header class="share-card-head">
        <div>
          <span class="eyebrow">Shareable Poetry Card Studio</span>
          <h2 id="share-card-heading">Create &amp; Download Card</h2>
        </div>
        <button type="button" class="close-btn" aria-label="Close card studio" @click="emit('close')">
          ✕
        </button>
      </header>

      <div class="share-card-body">
        <div class="preview-stage">
          <canvas ref="canvasRef" class="card-canvas"></canvas>
        </div>

        <div class="card-controls">
          <div class="control-group">
            <span class="control-label">1. Format for IG / X / Status</span>
            <div class="chip-grid">
              <button
                v-for="fmt in FORMATS"
                :key="fmt.id"
                type="button"
                class="studio-chip"
                :class="{ 'is-active': selectedFormat === fmt.id }"
                @click="selectedFormat = fmt.id"
              >
                <strong>{{ fmt.label }}</strong>
                <span>{{ fmt.ratio }}</span>
              </button>
            </div>
          </div>

          <div class="control-group">
            <span class="control-label">2. Paper &amp; Ink Palette</span>
            <div class="chip-grid">
              <button
                v-for="theme in THEMES"
                :key="theme.id"
                type="button"
                class="studio-chip"
                :class="{ 'is-active': selectedTheme === theme.id }"
                @click="selectedTheme = theme.id"
              >
                <span class="swatch-dot" :style="{ background: theme.bg, borderColor: theme.accent }"></span>
                <span>{{ theme.label }}</span>
              </button>
            </div>
          </div>

          <div v-if="stanzaOptions.length > 1" class="control-group">
            <label for="stanza-select" class="control-label">3. Choose Stanza on Card</label>
            <select id="stanza-select" v-model.number="selectedStanzaIdx" class="stanza-select">
              <option v-for="opt in stanzaOptions" :key="opt.idx" :value="opt.idx">
                {{ opt.label }} — {{ opt.preview }}
              </option>
            </select>
          </div>

          <div class="action-stack">
            <button type="button" class="btn-literary is-primary" :disabled="isRendering" @click="downloadCard">
              Download PNG Card
            </button>
            <button
              v-if="canNativeShareFiles"
              type="button"
              class="btn-literary"
              :disabled="isRendering"
              @click="shareCardImage"
            >
              Share Card Directly (IG / X / WhatsApp)
            </button>
            <button type="button" class="btn-literary" @click="copyPoemLink">
              Copy Poem Link
            </button>
          </div>

          <p v-if="statusMessage" class="status-note" role="status" aria-live="polite">
            {{ statusMessage }}
          </p>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.share-card-dialog {
  width: min(62rem, calc(100vw - 1.5rem));
  max-block-size: min(92dvh, 54rem);
  padding: 0;
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  background: var(--paper-elevated);
  color: var(--ink-primary);
  box-shadow: 0 28px 70px rgba(15, 22, 18, 0.35);
  overflow: hidden;
}

.share-card-shell {
  display: flex;
  flex-direction: column;
  max-block-size: min(92dvh, 54rem);
}

.share-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.35rem;
  border-block-end: 1px solid var(--border-hairline);

  h2 {
    font-size: 1.45rem;
    margin-block-start: 0.15rem;
  }
}

.close-btn {
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 50%;
  border: 1px solid var(--border-hairline);
  background: transparent;
  color: var(--ink-secondary);
}

.share-card-body {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 1.5rem;
  padding: 1.25rem 1.35rem 1.5rem;
  overflow-y: auto;
}

.preview-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--paper-warm);
  border: 1px solid var(--border-hairline);
  border-radius: 10px;
  padding: 1rem;
  min-block-size: 18rem;
}

.card-canvas {
  max-width: 100%;
  max-height: 58vh;
  width: auto;
  height: auto;
  border-radius: 6px;
  box-shadow: 0 12px 32px rgba(20, 26, 22, 0.16);
}

.card-controls {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.control-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--ink-muted);
}

.chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.studio-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.75rem;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: var(--paper-bg);
  color: var(--ink-secondary);
  font-size: 0.76rem;

  strong {
    font-weight: 500;
    color: var(--ink-primary);
  }

  &.is-active {
    border-color: var(--forest-deep);
    background: var(--forest-tint);
    color: var(--forest-deep);
  }
}

.swatch-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 1.5px solid;
}

.stanza-select {
  width: 100%;
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--paper-bg);
  color: var(--ink-primary);
  font-size: 0.85rem;
}

.action-stack {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  margin-block-start: 0.25rem;
}

.status-note {
  font-size: 0.84rem;
  color: var(--forest-canopy);
}

@media (max-width: 780px) {
  .share-card-body {
    grid-template-columns: 1fr;
  }

  .card-canvas {
    max-height: 44vh;
  }
}
</style>
