'use client'

import { RoundedBox } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { WorldText } from './text'
import { hoverStore, projectStore, ringControl, spinStore } from './store'
import { gradient, makeCanvas, monoFont, pageFont, roundRect } from './textures'

export const RING_RADIUS = 6.6
const AUTO_SPEED = 0.16 // rad/s, roughly one project every three seconds
const PANEL_W = 1.7
const PANEL_H = 1.06

function panelTexture(text: WorldText, index: number) {
  const { companies } = text
  const p = text.projects[index]
  const { ctx, texture } = makeCanvas(680, 424)
  ctx.fillStyle = '#0d1019'
  ctx.fillRect(0, 0, 680, 424)
  ctx.fillStyle = gradient(ctx, 0, 0, 680, 0)
  ctx.fillRect(0, 0, 680, 8)
  ctx.font = `500 20px ${monoFont()}`
  ctx.fillStyle = '#8a90a2'
  ctx.fillText(`${String(index + 1).padStart(2, '0')} · ${companies[p.company]}`, 36, 62)
  ctx.font = `600 52px ${pageFont()}`
  ctx.fillStyle = '#f1f3f8'
  ctx.fillText(p.name, 36, 136)
  ctx.font = `400 24px ${pageFont()}`
  ctx.fillStyle = '#c3c8d4'
  ctx.fillText(p.tag, 36, 180)
  // kinds
  let x = 36
  ctx.font = `500 18px ${monoFont()}`
  for (const k of p.kinds) {
    const w = ctx.measureText(k.toUpperCase()).width + 28
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    roundRect(ctx, x, 214, w, 38, 19)
    ctx.fill()
    ctx.fillStyle = '#c3c8d4'
    ctx.fillText(k.toUpperCase(), x + 14, 240)
    x += w + 10
  }
  // year and role
  ctx.font = `600 44px ${pageFont()}`
  ctx.fillStyle = gradient(ctx, 36, 0, 380, 0)
  ctx.fillText(p.year, 36, 386)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#c3c8d4'
  ctx.font = `500 20px ${pageFont()}`
  ctx.fillText(text.roles[p.role], 644, 386)
  texture.needsUpdate = true
  return texture
}

export function ProjectRing({ position, animate, text }: { position: [number, number, number]; animate: boolean; text: WorldText }) {
  const { projects } = text
  const ring = useRef<THREE.Group>(null)
  const panels = useRef<(THREE.Group | null)[]>([])
  const faces = useRef<(THREE.Mesh | null)[]>([])
  const textures = useMemo(() => projects.map((_, i) => panelTexture(text, i)), [text, projects])
  const step = (Math.PI * 2) / projects.length
  const motion = useRef({ angle: 0, vel: 0, spin: 0 })
  const ray = useMemo(() => new THREE.Raycaster(), [])
  const ndc = useMemo(() => new THREE.Vector2(), [])
  const { invalidate } = useThree()

  useEffect(() => {
    ringControl.invalidate = invalidate
    return () => {
      ringControl.invalidate = () => {}
    }
  }, [invalidate])

  const pick = (x: number, y: number, camera: THREE.Camera) => {
    ndc.set(x, y)
    ray.setFromCamera(ndc, camera)
    const hits = ray.intersectObjects(faces.current.filter(Boolean) as THREE.Object3D[], false)
    return hits.length ? faces.current.indexOf(hits[0].object as THREE.Mesh) : -1
  }

  useFrame((state, delta) => {
    const g = ring.current
    if (!g) return
    const dt = Math.min(delta, 0.05)
    const m = motion.current
    const ctl = ringControl
    const n = projects.length

    // a click on the drag surface: bring the panel under it to the front
    if (ctl.click) {
      const i = pick(ctl.click.x, ctl.click.y, state.camera)
      ctl.click = null
      if (i >= 0) {
        ctl.goto = i
        ctl.holdUntil = performance.now() + 7000
      }
    }

    if (ctl.dragging) {
      m.angle += ctl.dragDelta
      ctl.dragDelta = 0
      m.vel = 0
      m.spin = 0
    } else if (ctl.release) {
      m.vel = ctl.release
      ctl.release = 0
    }

    const auto = animate && spinStore.get() && performance.now() > ctl.holdUntil
    if (ctl.goto !== null && !ctl.dragging) {
      // shortest turn to the chosen project
      const diff = Math.atan2(Math.sin(-ctl.goto * step - m.angle), Math.cos(-ctl.goto * step - m.angle))
      m.angle += diff * (1 - Math.exp(-dt * 4))
      m.vel = 0
      m.spin = 0
      if (Math.abs(diff) < 0.002) ctl.goto = null
    } else if (!ctl.dragging) {
      // momentum from a flick, then the slow continuous spin takes over again
      m.angle += m.vel * dt
      m.vel *= Math.exp(-dt * 1.4)
      m.spin += ((auto ? AUTO_SPEED : 0) - m.spin) * (1 - Math.exp(-dt * 1.2))
      m.angle -= m.spin * dt
      // when not spinning, settle on the nearest panel
      if (!auto && Math.abs(m.vel) < 0.25) {
        const snap = Math.round(m.angle / step) * step
        m.angle += (snap - m.angle) * (1 - Math.exp(-dt * 3))
      }
    }
    g.rotation.y = m.angle

    const front = (((Math.round(-m.angle / step) % n) + n) % n)
    if (ctl.goto === null) projectStore.set(front)

    // hover highlight for the pointer cursor
    const hover = ctl.pointer && !ctl.dragging ? pick(ctl.pointer.x, ctl.pointer.y, state.camera) : -1
    hoverStore.set(hover)

    const t = state.clock.elapsedTime
    panels.current.forEach((p, i) => {
      if (!p) return
      const s = i === front ? 1.12 : i === hover ? 1.0 : 0.92
      p.scale.setScalar(p.scale.x + (s - p.scale.x) * (1 - Math.exp(-dt * 6)))
      if (animate) p.position.y = Math.sin(t * 0.9 + i) * 0.06
      // panels on the far side of the ring sit behind the section text: dim them by depth
      const face = faces.current[i]
      if (face) {
        const c = Math.cos(i * step + m.angle)
        const k = THREE.MathUtils.smoothstep(c, -0.3, 0.85)
        ;(face.material as THREE.MeshBasicMaterial).color.setScalar(0.14 + 0.86 * k)
      }
    })

    // on-demand rendering (reduced motion): keep drawing while something still moves
    if (!animate && (ctl.dragging || ctl.goto !== null || Math.abs(m.vel) > 0.01)) invalidate()
  })

  return (
    <group position={position}>
      <group ref={ring}>
        {projects.map((p, i) => {
          const a = i * step
          return (
            <group key={p.id} rotation={[0, a, 0]}>
              <group position={[0, 0, RING_RADIUS]} ref={(el) => { panels.current[i] = el }}>
                <RoundedBox args={[PANEL_W + 0.06, PANEL_H + 0.06, 0.05]} radius={0.04} smoothness={3} position={[0, 0, -0.03]}>
                  <meshStandardMaterial color="#141826" metalness={0.5} roughness={0.35} />
                </RoundedBox>
                <mesh ref={(el) => { faces.current[i] = el }}>
                  <planeGeometry args={[PANEL_W, PANEL_H]} />
                  <meshBasicMaterial map={textures[i]} toneMapped={false} />
                </mesh>
              </group>
            </group>
          )
        })}
      </group>
      {/* glowing floor ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]}>
        <ringGeometry args={[RING_RADIUS - 0.04, RING_RADIUS + 0.04, 128]} />
        <meshBasicMaterial color="#8b5cf6" toneMapped={false} transparent opacity={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]}>
        <ringGeometry args={[1.2, 1.24, 96]} />
        <meshBasicMaterial color="#22d3ee" toneMapped={false} transparent opacity={0.7} />
      </mesh>
    </group>
  )
}
