import * as THREE from 'three'

/** The page font (next/font hashes the family name, so read it from the DOM). */
export function pageFont() {
  if (typeof document === 'undefined') return 'system-ui, sans-serif'
  return getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif'
}

export function monoFont() {
  if (typeof document === 'undefined') return 'ui-monospace, monospace'
  const probe = document.querySelector('.mono, .label') as HTMLElement | null
  return probe ? getComputedStyle(probe).fontFamily : 'ui-monospace, monospace'
}

export function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return { canvas, ctx, texture }
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export const GRAD = ['#a78bfa', '#22d3ee', '#f0abfc'] as const

export function gradient(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  g.addColorStop(0, GRAD[0])
  g.addColorStop(0.55, GRAD[1])
  g.addColorStop(1, GRAD[2])
  return g
}

/** A centred text label on a transparent background. */
export function labelTexture(text: string, opts: { size?: number; weight?: number; color?: string; mono?: boolean } = {}) {
  const size = opts.size ?? 64
  const font = `${opts.weight ?? 600} ${size}px ${opts.mono ? monoFont() : pageFont()}`
  const measure = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D
  measure.font = font
  const w = Math.ceil(measure.measureText(text).width + size)
  const h = Math.ceil(size * 1.6)
  const { ctx, texture } = makeCanvas(w, h)
  ctx.font = font
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = opts.color ?? '#f1f3f8'
  ctx.fillText(text, w / 2, h / 2)
  texture.needsUpdate = true
  return { texture, aspect: w / h }
}
