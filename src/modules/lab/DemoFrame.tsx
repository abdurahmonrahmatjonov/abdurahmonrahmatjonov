'use client'

import dynamic from 'next/dynamic'
import { useState, type ComponentType, type ReactNode } from 'react'
import type { DemoId } from './ids'
import './apps.css'

// Demos are client-only: they use the clock, timers and the scale simulation.
const loading = () => <div className="demo-loading mono">…</div>
const COMPONENTS: Record<DemoId, ComponentType> = {
  baraka: dynamic(() => import('./baraka/BarakaDemo').then((m) => m.BarakaDemo), { ssr: false, loading }),
  glass: dynamic(() => import('./glass/GlassDemo').then((m) => m.GlassDemo), { ssr: false, loading }),
  kometa: dynamic(() => import('./kometa/KometaDemo').then((m) => m.KometaDemo), { ssr: false, loading }),
  mac: dynamic(() => import('./mac/MacDemo').then((m) => m.MacDemo), { ssr: false, loading }),
  grey: dynamic(() => import('./grey/GreyDemo').then((m) => m.GreyDemo), { ssr: false, loading }),
  munis: dynamic(() => import('./munis/MunisDemo').then((m) => m.MunisDemo), { ssr: false, loading }),
  elmas: dynamic(() => import('./elmas/ElmasDemo').then((m) => m.ElmasDemo), { ssr: false, loading }),
  ventum: dynamic(() => import('./ventum/VentumDemo').then((m) => m.VentumDemo), { ssr: false, loading }),
}

// Address shown in the fake browser bar of each demo.
export const DEMO_URL: Record<DemoId, string> = {
  baraka: 'asl-baraka · order-picking',
  glass: 'silver-glass · sales-order',
  kometa: 'kometa · incoming',
  mac: 'macintosh · instalment',
  grey: 'greymix · weighbridge',
  munis: 'munis · collectors',
  elmas: 'elmas · sales-order',
  ventum: 'ventum · warehouse-ops',
}

type Props = {
  id: DemoId
  demoData: string
  /** absolute link to this demo, copied by the link button */
  shareUrl?: string
  copyLabel?: string
  copiedLabel?: string
  panelProps?: Record<string, string>
  extra?: ReactNode
}

export function DemoFrame({ id, demoData, shareUrl, copyLabel, copiedLabel, panelProps, extra }: Props) {
  const Component = COMPONENTS[id]
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    if (!shareUrl) return
    const url = new URL(shareUrl, window.location.origin).toString()
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      window.prompt(copyLabel, url)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="demo" {...panelProps}>
      <div className="demo-bar">
        <span className="dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="mono">{DEMO_URL[id]}</span>
        <span className="demo-bar-end">
          {extra}
          {shareUrl ? (
            <button type="button" className="demo-link mono" onClick={copy} aria-live="polite">
              {copied ? `✓ ${copiedLabel}` : copyLabel}
            </button>
          ) : (
            <span className="mono">{demoData}</span>
          )}
        </span>
      </div>
      <div className="demo-body">
        <Component />
      </div>
    </div>
  )
}
