'use client'

import dynamic from 'next/dynamic'
import { useSyncExternalStore } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useScene } from './sceneMode'
import type { WorldText } from './world/text'

const World = dynamic(() => import('./World'), { ssr: false })

const QUERY = '(max-width: 860px)'
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

export function SceneBackground({ text }: { text: WorldText }) {
  const reducedMotion = useReducedMotion()
  const scene = useScene()
  const mobile = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
  // still background until we know the device can take the 3D world (and always on weak ones)
  const show3d = scene?.show3d ?? false
  return (
    <div className={`scene-bg${show3d ? '' : ' scene-lite'}`} aria-hidden>
      {show3d && <World key={mobile ? 'm' : 'd'} animate={!reducedMotion} mobile={mobile} text={text} />}
    </div>
  )
}
