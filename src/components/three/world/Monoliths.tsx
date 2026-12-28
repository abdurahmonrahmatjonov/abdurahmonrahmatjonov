'use client'

import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { WorldText } from './text'
import { gradient, makeCanvas, monoFont, pageFont, roundRect } from './textures'

const W = 1.5
const H = 3.2

function faceTexture(text: WorldText, i: number) {
  const job = text.jobs[i]
  const current = i === 0
  const { ctx, texture } = makeCanvas(480, 1024)
  ctx.fillStyle = '#0d1019'
  ctx.fillRect(0, 0, 480, 1024)
  const glow = ctx.createLinearGradient(0, 0, 0, 520)
  glow.addColorStop(0, current ? 'rgba(139,92,246,0.55)' : 'rgba(34,211,238,0.35)')
  glow.addColorStop(1, 'rgba(13,16,25,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 480, 520)
  ctx.fillStyle = gradient(ctx, 0, 0, 480, 0)
  ctx.fillRect(0, 0, 480, 10)
  ctx.font = `500 24px ${monoFont()}`
  ctx.fillStyle = '#c3c8d4'
  ctx.fillText(job.period.toUpperCase(), 40, 84)
  if (current) {
    ctx.fillStyle = 'rgba(52,211,153,0.16)'
    roundRect(ctx, 40, 112, 150, 44, 22)
    ctx.fill()
    ctx.fillStyle = '#34d399'
    ctx.font = `600 22px ${monoFont()}`
    ctx.fillText(`● ${text.current.toUpperCase()}`, 58, 142)
  }
  ctx.fillStyle = '#f1f3f8'
  ctx.font = `600 60px ${pageFont()}`
  const words = job.company.split(' ')
  let line = ''
  let y = 300
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > 400 && line) {
      ctx.fillText(line, 40, y)
      line = w
      y += 70
    } else line = test
  }
  ctx.fillText(line, 40, y)
  ctx.font = `500 28px ${pageFont()}`
  ctx.fillStyle = '#c3c8d4'
  ctx.fillText(job.role, 40, y + 60)
  ctx.fillText(job.place, 40, y + 100)
  // big year
  ctx.font = `700 150px ${pageFont()}`
  ctx.fillStyle = gradient(ctx, 40, 0, 440, 0)
  ctx.fillText(job.period.match(/\d{4}/)?.[0] ?? '', 40, 930)
  texture.needsUpdate = true
  return texture
}

export function Monoliths({ position, animate, text }: { position: [number, number, number]; animate: boolean; text: WorldText }) {
  const textures = useMemo(() => text.jobs.slice(0, 2).map((_, i) => faceTexture(text, i)), [text])
  const blocks = useRef<(THREE.Group | null)[]>([])

  useFrame((state) => {
    if (!animate) return
    const t = state.clock.elapsedTime
    blocks.current.forEach((b, i) => {
      if (!b) return
      b.position.y = H / 2 - 0.9 + Math.sin(t * 0.7 + i * 1.6) * 0.08
      b.rotation.y = (i === 0 ? 0.22 : -0.22) + Math.sin(t * 0.4 + i) * 0.04
    })
  })

  return (
    <group position={position}>
      {textures.map((tex, i) => (
        <group key={i} position={[i === 0 ? -1.05 : 1.15, 0, i === 0 ? 0 : -0.7]}>
          <group ref={(el) => { blocks.current[i] = el }} position={[0, H / 2 - 0.9, 0]} rotation={[0, i === 0 ? 0.22 : -0.22, 0]}>
            <RoundedBox args={[W, H, 0.3]} radius={0.06} smoothness={4}>
              <meshStandardMaterial color="#121522" metalness={0.6} roughness={0.25} />
            </RoundedBox>
            <mesh position={[0, 0, 0.152]}>
              <planeGeometry args={[W - 0.1, H - 0.1]} />
              <meshBasicMaterial map={tex} toneMapped={false} />
            </mesh>
            {/* glowing edges */}
            <mesh position={[-W / 2 - 0.005, 0, 0.1]}>
              <boxGeometry args={[0.012, H - 0.1, 0.012]} />
              <meshBasicMaterial color={i === 0 ? '#a78bfa' : '#22d3ee'} toneMapped={false} />
            </mesh>
            <mesh position={[W / 2 + 0.005, 0, 0.1]}>
              <boxGeometry args={[0.012, H - 0.1, 0.012]} />
              <meshBasicMaterial color={i === 0 ? '#a78bfa' : '#22d3ee'} toneMapped={false} />
            </mesh>
          </group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]}>
            <ringGeometry args={[0.95, 1.0, 96]} />
            <meshBasicMaterial color={i === 0 ? '#a78bfa' : '#22d3ee'} toneMapped={false} transparent opacity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
