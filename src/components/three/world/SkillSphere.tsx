'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { skills } from '@/content/portfolio'
import { labelTexture } from './textures'

const RADIUS = 2.5
const COLORS = ['#d9dce6', '#b7a6f5', '#5fd3e6', '#e3bff0']

export function SkillSphere({ position, animate }: { position: [number, number, number]; animate: boolean }) {
  const group = useRef<THREE.Group>(null)
  const core = useRef<THREE.Mesh>(null)

  const labels = useMemo(() => {
    const items = skills.flatMap((g, gi) => g.items.map((item) => ({ item, gi })))
    const n = items.length
    return items.map(({ item, gi }, i) => {
      // even spread over the sphere (Fibonacci lattice)
      const y = 1 - (i / (n - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = i * Math.PI * (3 - Math.sqrt(5))
      const { texture, aspect } = labelTexture(item, { size: 56, weight: 500, color: COLORS[gi % COLORS.length] })
      return { key: item, texture, aspect, pos: new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(RADIUS) }
    })
  }, [])

  useFrame((_, delta) => {
    if (!animate) return
    const dt = Math.min(delta, 0.05)
    if (group.current) group.current.rotation.y += dt * 0.12
    if (core.current) {
      core.current.rotation.x += dt * 0.2
      core.current.rotation.y += dt * 0.15
    }
  })

  return (
    <group position={position}>
      <group ref={group}>
        {labels.map((l) => (
          <sprite key={l.key} position={l.pos} scale={[0.22 * l.aspect, 0.22, 1]}>
            <spriteMaterial map={l.texture} transparent depthWrite={false} toneMapped={false} />
          </sprite>
        ))}
      </group>
      <mesh ref={core}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial color="#8b5cf6" wireframe toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.62, 48, 48]} />
        <meshStandardMaterial color="#0d1019" emissive="#22d3ee" emissiveIntensity={0.35} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.9, 0]}>
        <ringGeometry args={[1.9, 1.95, 96]} />
        <meshBasicMaterial color="#f0abfc" toneMapped={false} transparent opacity={0.6} />
      </mesh>
    </group>
  )
}
