/*
  Draws a 1080 × 1350 recipe card (Instagram portrait) for sharing.
  Her words go on the card exactly as she said them (guidelines rule 6):
  never translated, corrected or cut short.
*/
import type { Recipe, Tone } from '../data/recipes'
import { dishPhotoUrl } from './photos'

const C = {
  cream: '#fbf4e6',
  paper: '#fffbf3',
  ink: '#2f221b',
  inkSoft: '#6a5345',
  terracotta: '#b4532f',
  terracottaDark: '#8a3b1e',
  yellowSoft: '#fbf0c9',
  line: '#e6d4b8',
}

const toneFill: Record<Tone, { bg: string; fg: string }> = {
  terracotta: { bg: '#f4dccd', fg: '#b4532f' },
  green: { bg: '#e2eadc', fg: '#2f4b3a' },
  yellow: { bg: '#fbf0c9', fg: '#8a3b1e' },
}

const POT =
  'M3 10h18M5 10v7a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-7M1.5 12H3M21 12h1.5M9 6.5c0-1 1-1.5 1-2.5M13 6.5c0-1 1-1.5 1-2.5'

export interface CardLabels {
  from: string
  ingredients: string
  more: (n: number) => string
  footer: string
  samplePhoto: string
}

const W = 1080
const H = 1350
const PAD = 90
const DISPLAY = '"Fraunces", Georgia, serif'
const SANS = '"Nunito Sans", system-ui, sans-serif'

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > max && line) {
      lines.push(line)
      line = word
    } else line = test
  }
  if (line) lines.push(line)
  return lines
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

async function loadPhoto(url: string | null): Promise<HTMLImageElement | null> {
  if (!url) return null
  return new Promise((resolve) => {
    const img = new Image()
    const timer = window.setTimeout(() => resolve(null), 4000) // never block sharing on a slow photo
    img.onload = () => {
      window.clearTimeout(timer)
      resolve(img)
    }
    img.onerror = () => {
      window.clearTimeout(timer)
      resolve(null)
    }
    img.src = url
  })
}

export async function drawRecipeCard(recipe: Recipe, labels: CardLabels): Promise<Blob> {
  await Promise.all(
    [`600 92px ${DISPLAY}`, `400 40px ${SANS}`, `800 40px ${SANS}`].map((f) =>
      document.fonts.load(f).catch(() => undefined),
    ),
  )

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const tone = toneFill[recipe.tone]

  // Page
  ctx.fillStyle = C.cream
  ctx.fillRect(0, 0, W, H)

  // Photo area: the dish photo when there is one (cover-cropped), else the app's placeholder
  const photo = await loadPhoto(dishPhotoUrl(recipe.dish))
  if (photo) {
    const bandH = 390
    const scale = Math.max(W / photo.naturalWidth, bandH / photo.naturalHeight)
    const sw = W / scale, sh = bandH / scale
    const sx = (photo.naturalWidth - sw) / 2, sy = (photo.naturalHeight - sh) / 2
    ctx.drawImage(photo, sx, sy, sw, sh, 0, 0, W, bandH)
    // Honesty tag, like the app: the photos are AI-generated samples
    ctx.font = `700 26px ${SANS}`
    const tw = ctx.measureText(labels.samplePhoto).width
    ctx.fillStyle = 'rgba(47, 34, 27, 0.72)'
    roundRect(ctx, PAD - 10, 274, tw + 36, 44, 22)
    ctx.fill()
    ctx.fillStyle = C.paper
    ctx.fillText(labels.samplePhoto, PAD + 8, 305)
  } else {
  ctx.fillStyle = tone.bg
  ctx.fillRect(0, 0, W, 390)
  ctx.fillStyle = tone.fg
  ctx.globalAlpha = 0.2
  for (let y = 12; y < 390; y += 28) for (let x = 12; x < W; x += 28) {
    ctx.beginPath()
    ctx.arc(x, y, 3, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  ctx.save()
  ctx.translate(W / 2 - 84, 110)
  ctx.scale(7, 7)
  ctx.strokeStyle = tone.fg
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(POT))
  ctx.restore()
  }

  // Sheet
  ctx.fillStyle = C.cream
  roundRect(ctx, 0, 340, W, H - 340, 56)
  ctx.fill()

  let y = 450
  ctx.textBaseline = 'alphabetic'

  // Dish name
  ctx.fillStyle = C.ink
  ctx.font = `600 88px ${DISPLAY}`
  for (const l of wrap(ctx, recipe.dish, W - PAD * 2)) {
    ctx.fillText(l, PAD, y)
    y += 96
  }

  // From
  ctx.fillStyle = C.terracottaDark
  ctx.font = `800 40px ${SANS}`
  ctx.fillText(labels.from, PAD, y - 20)
  y += 40

  // Her words, verbatim. Shrink the type before ever cutting them.
  let size = 42
  let lines: string[] = []
  const boxInner = W - PAD * 2 - 80
  do {
    ctx.font = `400 ${size}px ${SANS}`
    lines = wrap(ctx, `“${recipe.intro}”`, boxInner)
    if (lines.length <= 4) break
    size -= 4
  } while (size > 26)
  const lh = size * 1.35
  const boxH = lines.length * lh + 70
  ctx.fillStyle = C.yellowSoft
  roundRect(ctx, PAD, y, W - PAD * 2, boxH, 40)
  ctx.fill()
  ctx.fillStyle = C.ink
  let ty = y + 40 + size
  for (const l of lines) {
    ctx.fillText(l, PAD + 40, ty)
    ty += lh
  }
  y += boxH + 70

  // Ingredients (her words, plain, with a bullet)
  ctx.fillStyle = C.terracottaDark
  ctx.font = `800 30px ${SANS}`
  ctx.letterSpacing = '2.4px'
  ctx.fillText(labels.ingredients.toUpperCase(), PAD, y)
  ctx.letterSpacing = '0px'
  y += 56

  const footerTop = H - 120
  ctx.font = `400 38px ${SANS}`
  const shown: string[][] = []
  let used = y
  for (const ing of recipe.ingredients) {
    const l = wrap(ctx, ing.words, W - PAD * 2 - 40)
    const h = l.length * 50 + 14
    const remaining = recipe.ingredients.length - shown.length - 1
    if (used + h + (remaining > 0 ? 50 : 0) > footerTop - 20) break
    shown.push(l)
    used += h
  }
  for (const l of shown) {
    ctx.fillStyle = C.terracotta
    ctx.beginPath()
    ctx.arc(PAD + 8, y - 12, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = C.ink
    for (const part of l) {
      ctx.fillText(part, PAD + 40, y)
      y += 50
    }
    y += 14
  }
  const rest = recipe.ingredients.length - shown.length
  if (rest > 0) {
    ctx.fillStyle = C.inkSoft
    ctx.font = `700 34px ${SANS}`
    ctx.fillText(labels.more(rest), PAD + 40, y)
  }

  // Footer
  ctx.strokeStyle = C.line
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(PAD, footerTop)
  ctx.lineTo(W - PAD, footerTop)
  ctx.stroke()
  ctx.fillStyle = C.inkSoft
  ctx.font = `700 32px ${SANS}`
  ctx.fillText(labels.footer, PAD, H - 56)

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'),
  )
}
