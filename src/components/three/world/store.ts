import { useSyncExternalStore } from 'react'

function createStore<T>(initial: T) {
  let value = initial
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: T) {
      if (Object.is(next, value)) return
      value = next
      listeners.forEach((l) => l())
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

// Which project is in front of the 3D ring; the Work list and the ring both read and write it.
export const projectStore = createStore(0)

export function useActiveProject() {
  return useSyncExternalStore(projectStore.subscribe, projectStore.get, () => 0)
}

/* ---------- ring motion: written by DOM controls, read every frame by the ring ---------- */

export const ringControl = {
  /** user drag in radians since last frame */
  dragDelta: 0,
  dragging: false,
  /** flick speed handed over on release, rad/s */
  release: 0,
  /** jump to this project (list click, arrows, panel click) */
  goto: null as number | null,
  /** pointer in normalised device coords while over the drag surface */
  pointer: null as { x: number; y: number } | null,
  /** a click to resolve against the panels on the next frame */
  click: null as { x: number; y: number } | null,
  /** pause auto-spin until this time (performance.now ms) */
  holdUntil: 0,
  /** wakes the render loop when the scene is on demand (reduced motion) */
  invalidate: () => {},
}

// Auto-spin can be switched off by the visitor.
export const spinStore = createStore(true)
export function useSpin() {
  return useSyncExternalStore(spinStore.subscribe, spinStore.get, () => true)
}

// Set by the ring each frame so the drag surface can show a pointer cursor over a panel.
export const hoverStore = createStore(-1)
export function useHoverPanel() {
  return useSyncExternalStore(hoverStore.subscribe, hoverStore.get, () => -1)
}

export function holdSpin(ms: number) {
  ringControl.holdUntil = Math.max(ringControl.holdUntil, performance.now() + ms)
  ringControl.invalidate()
}

export function gotoProject(i: number) {
  ringControl.goto = i
  ringControl.release = 0
  holdSpin(7000)
}
