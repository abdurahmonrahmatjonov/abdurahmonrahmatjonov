'use client'

import { useSyncExternalStore } from 'react'

/**
 * Whether the page shows the full 3D world or a still background.
 * 'auto' picks still on slow or data-saving devices; the footer switch stores 'on' or 'off'.
 */
export type SceneChoice = 'auto' | 'on' | 'off'

const KEY = 'scene'
const listeners = new Set<() => void>()

const read = (): SceneChoice => {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'on' || v === 'off' ? v : 'auto'
  } catch {
    return 'auto'
  }
}

export function setSceneChoice(choice: SceneChoice) {
  try {
    if (choice === 'auto') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, choice)
  } catch {}
  listeners.forEach((l) => l())
}

type NavigatorHints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }

let weakCache: boolean | null = null
/** Slow CPU, little memory, data saver, slow network, reduced motion or no WebGL. */
function isWeakDevice() {
  if (weakCache !== null) return weakCache
  const n = navigator as NavigatorHints
  const slowNet = n.connection?.saveData || /(^|-)2g$/.test(n.connection?.effectiveType ?? '')
  const lowEnd = (n.hardwareConcurrency ?? 8) <= 2 || (n.deviceMemory ?? 8) <= 2
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let webgl = false
  try {
    webgl = !!document.createElement('canvas').getContext('webgl2')
  } catch {}
  weakCache = Boolean(slowNet || lowEnd || reduced || !webgl)
  return weakCache
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  window.addEventListener('storage', cb)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', cb)
  }
}

/** null on the server and before hydration, so nothing heavy is decided too early. */
export function useScene(): { choice: SceneChoice; show3d: boolean } | null {
  const choice = useSyncExternalStore(subscribe, read, () => null)
  if (choice === null) return null
  return { choice, show3d: choice === 'on' || (choice === 'auto' && !isWeakDevice()) }
}
