'use client'

import { setSceneChoice, useScene } from '@/components/three/sceneMode'

type Props = { label: string; on: string; off: string }

/** Footer switch between the 3D world and the still background. */
export function SceneSwitch({ label, on, off }: Props) {
  const scene = useScene()
  if (!scene) return <span className="scene-switch" aria-hidden />
  return (
    <button
      type="button"
      className="scene-switch"
      role="switch"
      aria-checked={scene.show3d}
      onClick={() => setSceneChoice(scene.show3d ? 'off' : 'on')}
    >
      <span>{label}</span>
      <b>{scene.show3d ? on : off}</b>
    </button>
  )
}
