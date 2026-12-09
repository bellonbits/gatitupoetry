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
    label: 'Handmade Parchment',
    backdrop: '#CFC3B0',
    backdropShadow: 'rgba(42, 31, 18, 0.28)',
    paper: '#EFE6D5',
    paperEdge: '#E2D4BC',
    ink: '#2A231B',
    inkMuted: '#6D5E4E',
    accent: '#8C6D46',
    botanical: 'rgba(48, 39, 29, 0.48)',
    artBlend: 'multiply',
    artOpacity: 0.08
  },
  {
    id: 'ivory',
    label: 'Warm Ivory',
    backdrop: '#DDD6C8',
    backdropShadow: 'rgba(27, 48, 34, 0.2)',
    paper: '#F7F3EA',
    paperEdge: '#ECE5D5',
    ink: '#1B3022',
    inkMuted: '#5C645A',
    accent: '#B89B5E',
    botanical: 'rgba(27, 48, 34, 0.42)',
    artBlend: 'multiply',
    artOpacity: 0.09
  },
  {
    id: 'nocturne',
    label: 'Forest Nocturne',
    backdrop: '#0D1310',
    backdropShadow: 'rgba(0, 0, 0, 0.55)',
    paper: '#16201B',
    paperEdge: '#101814',
    ink: '#EDE9DF',
    inkMuted: '#A2B2A7',
    accent: '#B89B5E',
    botanical: 'rgba(184, 155, 94, 0.42)',
    artBlend: 'screen',
    artOpacity: 0.08
  },
  {
    id: 'fjord',
    label: 'Twilight Slate',
    backdrop: '#111A22',
    backdropShadow: 'rgba(0, 0, 0, 0.5)',
    paper: '#1B2834',
    paperEdge: '#141E28',
    ink: '#F2EFE9',
    inkMuted: '#9BB4C7',
    accent: '#9BB4C7',
    botanical: 'rgba(155, 180, 199, 0.4)',
    artBlend: 'screen',
    artOpacity: 0.08
  }
]

const selectedFormat = ref('story')
const selectedTheme = ref('vellum')
const selectedStanzaIdx = ref(-1) // -1 = Full Poem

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

const activeStanzas = computed(() => {
  if (selectedStanzaIdx.value === -1) {
    return (props.poem?.stanzas || []).map((s) => ({
      sectionTitle: s.sectionTitle || '',
      lines: (s.lines || []).map((l) => (typeof l === 'string' ? l : l.text))
    }))
  }
  const chosen = stanzaOptions.value[selectedStanzaIdx.value] || stanzaOptions.value[0]
  return chosen ? [{ sectionTitle: '', lines: chosen.lines }] : []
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

function buildDeckledPaperPath(ctx, x, y, w, h) {
  const step = 10
  ctx.beginPath()
  const jitter = (i, seed) =>
    Math.sin(i * 1.7 + seed) * 2.2 + Math.cos(i * 3.1 + seed * 2) * 1.3

  ctx.moveTo(x, y)
  for (let px = x + step; px <= x + w; px += step) {
    ctx.lineTo(px, y + jitter(px * 0.08, 1))
  }
  for (let py = y + step; py <= y + h; py += step) {
    ctx.lineTo(x + w + jitter(py * 0.08, 2), py)
  }
  for (let px = x + w - step; px >= x; px -= step) {
    ctx.lineTo(px, y + h + jitter(px * 0.08, 3))
  }
  for (let py = y + h - step; py >= y; py -= step) {
    ctx.lineTo(x + jitter(py * 0.08, 4), py)
  }
  ctx.closePath()
}

function drawFourPointStar(ctx, cx, cy, r, color) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(cx, cy - r)
  ctx.quadraticCurveTo(cx, cy, cx + r, cy)
  ctx.quadraticCurveTo(cx, cy, cx, cy + r)
  ctx.quadraticCurveTo(cx, cy, cx - r, cy)
  ctx.quadraticCurveTo(cx, cy, cx, cy - r)
  ctx.stroke()
  ctx.restore()
}

function drawCrescentMoon(ctx, cx, cy, r, color) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.arc(cx, cy, r, -Math.PI * 0.35, Math.PI * 0.65, false)
  ctx.quadraticCurveTo(cx + r * 0.25, cy + r * 0.1, cx + Math.cos(-Math.PI * 0.35) * r, cy + Math.sin(-Math.PI * 0.35) * r)
  ctx.stroke()
  ctx.restore()
}

function drawBotanicalSprig(ctx, originX, originY, scale, flipX, flipY, color) {
  ctx.save()
  ctx.translate(originX, originY)
  ctx.scale(flipX ? -scale : scale, flipY ? -scale : scale)
  ctx.strokeStyle = color
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Curved main stem
  ctx.lineWidth = 2.0
  ctx.beginPath()
  ctx.moveTo(0, 220)
  ctx.bezierCurveTo(-18, 150, 14, 80, -8, 0)
  ctx.stroke()

  // Side twig
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(-2, 130)
  ctx.quadraticCurveTo(-48, 102, -74, 72)
  ctx.stroke()

  // Helper to draw a veined botanical leaf
  const drawLeaf = (lx, ly, angle, len, wid) => {
    ctx.save()
    ctx.translate(lx, ly)
    ctx.rotate(angle)
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(wid, -len * 0.45, 0, -len)
    ctx.quadraticCurveTo(-wid, -len * 0.45, 0, 0)
    ctx.stroke()

    ctx.lineWidth = 0.9
    ctx.beginPath()
    ctx.moveTo(0, -4)
    ctx.lineTo(0, -len * 0.82)
    ctx.stroke()
    ctx.restore()
  }

  drawLeaf(-6, 175, -0.75, 58, 16)
  drawLeaf(-2, 152, 0.7, 54, 15)
  drawLeaf(-34, 106, -1.1, 48, 14)
  drawLeaf(-64, 78, -0.8, 42, 12)
  drawLeaf(-4, 82, 0.85, 52, 14)
  drawLeaf(-6, 48, -0.7, 42, 12)

  // 5-petal wildflower blossom at tip
  ctx.save()
  ctx.translate(-10, -18)
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI * 2) / 5 - 0.25)
    ctx.lineWidth = 1.7
    ctx.beginPath()
    ctx.moveTo(0, -6)
    ctx.bezierCurveTo(22, -24, 24, -56, 0, -62)
    ctx.bezierCurveTo(-24, -56, -22, -24, 0, -6)
    ctx.stroke()

    // Fine petal vein lines
    ctx.lineWidth = 0.8
    ctx.beginPath()
    ctx.moveTo(0, -12)
    ctx.lineTo(0, -44)
    ctx.moveTo(-5, -16)
    ctx.lineTo(-8, -36)
    ctx.moveTo(5, -16)
    ctx.lineTo(8, -36)
    ctx.stroke()
    ctx.restore()
  }

  // Flower center stamens
  ctx.lineWidth = 1.3
  ctx.beginPath()
  ctx.arc(0, 0, 7, 0, Math.PI * 2)
  ctx.stroke()
  for (let s = 0; s < 10; s++) {
    const a = (s * Math.PI * 2) / 10
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7)
    ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14)
    ctx.stroke()
  }
  ctx.restore()

  ctx.restore()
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

    // 1. Linen table backdrop
    ctx.fillStyle = theme.backdrop
    ctx.fillRect(0, 0, W, H)

    ctx.save()
    ctx.globalAlpha = 0.045
    ctx.strokeStyle = theme.ink
    ctx.lineWidth = 1
    for (let x = 0; x < W; x += 14) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, H)
      ctx.stroke()
    }
    for (let y = 0; y < H; y += 14) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(W, y)
      ctx.stroke()
    }
    ctx.restore()

    // 2. Deckled-edge handmade parchment sheet
    const marginX = Math.round(W * 0.065)
    const marginY = Math.round(H * 0.048)
    const paperW = W - marginX * 2
    const paperH = H - marginY * 2

    ctx.save()
    ctx.shadowColor = theme.backdropShadow
    ctx.shadowBlur = 36
    ctx.shadowOffsetX = 4
    ctx.shadowOffsetY = 16
    buildDeckledPaperPath(ctx, marginX, marginY, paperW, paperH)
    const paperGrad = ctx.createRadialGradient(
      W * 0.5,
      H * 0.45,
      paperW * 0.1,
      W * 0.5,
      H * 0.5,
      Math.max(paperW, paperH) * 0.72
    )
    paperGrad.addColorStop(0, theme.paper)
    paperGrad.addColorStop(1, theme.paperEdge)
    ctx.fillStyle = paperGrad
    ctx.fill()
    ctx.restore()

    // Clip inside paper for fibers, faint watercolor, and botanicals
    ctx.save()
    buildDeckledPaperPath(ctx, marginX, marginY, paperW, paperH)
    ctx.clip()

    // Subtle organic paper fibers
    ctx.save()
    ctx.globalAlpha = 0.04
    for (let i = 0; i < 2400; i++) {
      const gx = marginX + (((i * 7919) % 10000) / 10000) * paperW
      const gy = marginY + (((i * 104729) % 10000) / 10000) * paperH
      ctx.fillStyle = i % 2 === 0 ? theme.ink : theme.accent
      ctx.fillRect(gx, gy, 2, 2)
    }
    ctx.restore()

    // Very subtle watercolor wash in center background
    const artSrc = props.poem.customPaintingDataUrl || artUrl(props.poem.illustrationMotif || 'landscape')
    const [artImg, logoImg] = await Promise.all([loadImage(artSrc), loadImage(LOGO_URL)])
    if (artImg) {
      ctx.save()
      ctx.globalAlpha = theme.artOpacity
      ctx.globalCompositeOperation = theme.artBlend
      const targetW = paperW * 0.8
      const targetH = (artImg.height / artImg.width) * targetW
      ctx.drawImage(artImg, (W - targetW) / 2, marginY + paperH * 0.22, targetW, targetH)
      ctx.restore()
    }

    // 3. Botanical ink drawings in opposite corners + celestial sparkles
    const sprigScale = W / 1080
    drawBotanicalSprig(ctx, marginX + paperW - 110 * sprigScale, marginY + 185 * sprigScale, 1.08 * sprigScale, false, false, theme.botanical)
    drawBotanicalSprig(ctx, marginX + 115 * sprigScale, marginY + paperH - 185 * sprigScale, 1.05 * sprigScale, true, true, theme.botanical)

    drawCrescentMoon(ctx, marginX + 130 * sprigScale, marginY + 145 * sprigScale, 18 * sprigScale, theme.botanical)
    drawFourPointStar(ctx, marginX + 86 * sprigScale, marginY + 215 * sprigScale, 9 * sprigScale, theme.botanical)
    drawFourPointStar(ctx, marginX + 182 * sprigScale, marginY + 185 * sprigScale, 6 * sprigScale, theme.botanical)
    drawFourPointStar(ctx, marginX + paperW - 105 * sprigScale, marginY + paperH - 145 * sprigScale, 10 * sprigScale, theme.botanical)
    drawFourPointStar(ctx, marginX + paperW - 148 * sprigScale, marginY + paperH - 190 * sprigScale, 6 * sprigScale, theme.botanical)

    ctx.restore() // end paper clip

    // 4. Header: Eyebrow + Calligraphic Title + Ornamental Divider
    const topY = marginY + Math.round(paperH * 0.075)
    ctx.textAlign = 'center'
    ctx.fillStyle = theme.inkMuted
    ctx.font = `500 ${Math.round(W * 0.019)}px "Plus Jakarta Sans", -apple-system, sans-serif`
    const eyebrow = `${(props.poem.collectionTitle || 'A POEM FROM GATITU').toUpperCase()}`
    ctx.fillText(eyebrow, W / 2, topY)

    const titleSize = Math.round(W * 0.068)
    ctx.fillStyle = theme.ink
    ctx.font = `400 ${titleSize}px "Great Vibes", "Cormorant Garamond", cursive`
    const maxTitleW = paperW * 0.68
    const titleLines = wrapTextLines(ctx, props.poem.title, maxTitleW)
    let cursorY = topY + Math.round(titleSize * 1.05)
    for (const tl of titleLines) {
      ctx.fillText(tl, W / 2, cursorY)
      cursorY += titleSize * 1.02
    }

    // Ornamental divider: ───── ✦ ─────
    const divY = cursorY - titleSize * 0.35
    ctx.strokeStyle = theme.accent
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(W / 2 - 120, divY)
    ctx.lineTo(W / 2 - 22, divY)
    ctx.moveTo(W / 2 + 22, divY)
    ctx.lineTo(W / 2 + 120, divY)
    ctx.stroke()
    ctx.fillStyle = theme.accent
    ctx.font = `400 ${Math.round(W * 0.024)}px "Cormorant Garamond", Georgia, serif`
    ctx.fillText('✦', W / 2, divY + 7)

    // 5. FULL POEM BODY — Auto-scaled left-aligned literary block centered on the sheet
    const footerTop = marginY + paperH - Math.round(paperH * 0.115)
    const bodyTop = divY + Math.round(paperH * 0.036)
    const bodyHeight = footerTop - bodyTop
    const maxVerseW = paperW * 0.62

    let verseFontSize = fmt.id === 'story' ? Math.round(W * 0.031) : Math.round(W * 0.027)
    let renderedBlocks = []
    let totalHeight = 0
    let maxMeasuredLineW = 0

    for (let attempt = 0; attempt < 14; attempt++) {
      ctx.font = `400 ${verseFontSize}px "Newsreader", "Cormorant Garamond", Georgia, serif`
      const lineH = verseFontSize * 1.44
      const stanzaGap = verseFontSize * 0.92
      renderedBlocks = []
      totalHeight = 0
      maxMeasuredLineW = 0

      activeStanzas.value.forEach((stanza, sIdx) => {
        if (stanza.sectionTitle) {
          renderedBlocks.push({ type: 'heading', text: stanza.sectionTitle })
          totalHeight += lineH
        }
        for (const rawLine of stanza.lines) {
          const wrapped = wrapTextLines(ctx, rawLine, maxVerseW)
          for (const wl of wrapped) {
            maxMeasuredLineW = Math.max(maxMeasuredLineW, ctx.measureText(wl).width)
            renderedBlocks.push({ type: 'line', text: wl })
            totalHeight += lineH
          }
        }
        if (sIdx < activeStanzas.value.length - 1) {
          renderedBlocks.push({ type: 'gap' })
          totalHeight += stanzaGap
        }
      })

      if (totalHeight <= bodyHeight * 0.93 || verseFontSize <= 14) break
      verseFontSize = Math.max(14, Math.floor(verseFontSize * 0.91))
    }

    const lineH = verseFontSize * 1.44
    const stanzaGap = verseFontSize * 0.92
    const blockStartX = Math.max(marginX + paperW * 0.18, (W - maxMeasuredLineW) / 2)
    let verseY = bodyTop + Math.max(0, (bodyHeight - totalHeight) / 2) + verseFontSize * 0.85

    ctx.textAlign = 'left'
    for (const item of renderedBlocks) {
      if (item.type === 'gap') {
        verseY += stanzaGap
        continue
      }
      if (item.type === 'heading') {
        ctx.fillStyle = theme.accent
        ctx.font = `600 ${Math.round(verseFontSize * 0.82)}px "Plus Jakarta Sans", sans-serif`
        ctx.fillText(item.text.toUpperCase(), blockStartX, verseY)
        verseY += lineH
        continue
      }
      ctx.fillStyle = theme.ink
      ctx.font = `400 ${verseFontSize}px "Newsreader", "Cormorant Garamond", Georgia, serif`
      ctx.fillText(item.text, blockStartX, verseY)
      verseY += lineH
    }

    // 6. Footer Ornament, Author & Gatitu Colophon
    ctx.textAlign = 'center'
    ctx.fillStyle = theme.accent
    ctx.font = `400 ${Math.round(W * 0.028)}px "Cormorant Garamond", Georgia, serif`
    ctx.fillText('❦', W / 2, footerTop + 6)

    const authorY = footerTop + Math.round(W * 0.038)
    ctx.fillStyle = theme.inkMuted
    ctx.font = `500 ${Math.round(W * 0.0175)}px "Plus Jakarta Sans", -apple-system, sans-serif`
    ctx.fillText(
      `BY ${(props.poem.author || 'Gatitu Mwangi').toUpperCase()}  ·  GATITU POETRY`,
      W / 2,
      authorY
    )

    if (logoImg) {
      const iconSize = 24
      ctx.save()
      ctx.globalAlpha = 0.82
      ctx.beginPath()
      ctx.roundRect(W / 2 - 12, authorY + 12, iconSize, iconSize, 5)
      ctx.clip()
      ctx.drawImage(logoImg, W / 2 - 12, authorY + 12, iconSize, iconSize)
      ctx.restore()
    }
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
    selectedStanzaIdx.value = -1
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
                <span class="swatch-dot" :style="{ background: theme.paper, borderColor: theme.accent }"></span>
                <span>{{ theme.label }}</span>
              </button>
            </div>
          </div>

          <div v-if="stanzaOptions.length > 1" class="control-group">
            <label for="stanza-select" class="control-label">3. Poem Scope on Card</label>
            <select id="stanza-select" v-model.number="selectedStanzaIdx" class="stanza-select">
              <option :value="-1">Full Poem (All {{ stanzaOptions.length }} Stanzas)</option>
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
