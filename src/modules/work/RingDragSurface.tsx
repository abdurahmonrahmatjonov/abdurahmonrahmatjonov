'use client'

import { useRef, useState, type PointerEvent } from 'react'
import { holdSpin, ringControl, useHoverPanel } from '@/components/three/world/store'

const RAD_PER_PX = 0.0035

const toNdc = (e: PointerEvent) => ({ x: (e.clientX / window.innerWidth) * 2 - 1, y: -((e.clientY / window.innerHeight) * 2 - 1) })

// An invisible layer over the Work section: drag to spin the 3D ring, click a screen to open it.
// The canvas itself sits behind the page and never receives pointer events.
export function RingDragSurface() {
  const hover = useHoverPanel()
  const [grabbing, setGrabbing] = useState(false)
  const drag = useRef<{ x: number; moved: number; samples: { x: number; t: number }[] } | null>(null)

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    drag.current = { x: e.clientX, moved: 0, samples: [{ x: e.clientX, t: e.timeStamp }] }
  }

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    ringControl.pointer = toNdc(e)
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    d.x = e.clientX
    d.moved += Math.abs(dx)
    d.samples.push({ x: e.clientX, t: e.timeStamp })
    if (d.samples.length > 6) d.samples.shift()
    if (d.moved > 5) {
      if (!ringControl.dragging) {
        e.currentTarget.setPointerCapture(e.pointerId)
        ringControl.dragging = true
        ringControl.goto = null
        setGrabbing(true)
      }
      ringControl.dragDelta += dx * RAD_PER_PX
      holdSpin(3500)
    }
  }

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (ringControl.dragging) {
      // flick speed from the last few samples
      const a = d.samples[0]
      const b = d.samples[d.samples.length - 1]
      const dt = Math.max(16, b.t - a.t) / 1000
      ringControl.release = Math.max(-2.5, Math.min(2.5, ((b.x - a.x) * RAD_PER_PX) / dt))
      ringControl.dragging = false
      setGrabbing(false)
      holdSpin(3500)
    } else {
      ringControl.click = toNdc(e)
      ringControl.invalidate()
    }
  }

  return (
    <div
      className="ring-surface"
      aria-hidden
      style={{ cursor: grabbing ? 'grabbing' : hover >= 0 ? 'pointer' : 'grab' }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={() => {
        ringControl.pointer = null
      }}
    />
  )
}
