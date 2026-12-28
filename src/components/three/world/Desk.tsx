'use client'

import { RoundedBox, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { gradient, makeCanvas, monoFont, pageFont, roundRect } from './textures'

/* ---------------- screen painters ---------------- */

const CODE = [
  ['k', 'export async function '], ['f', 'submitOrder'], ['p', '(order: Order) {'], ['\n'],
  ['p', '  const '], ['v', 'limit '], ['p', '= '], ['k', 'await '], ['f', 'getCreditLimit'], ['p', '(order.dealerId)'], ['\n'],
  ['p', '  const '], ['v', 'total '], ['p', '= '], ['f', 'sum'], ['p', '(order.lines, (l) => l.qty * l.price)'], ['\n'],
  ['\n'],
  ['k', '  if '], ['p', '(total > limit.available) {'], ['\n'],
  ['k', '    throw new '], ['f', 'LimitError'], ['p', '('], ['s', "'Order is over the credit limit'"], ['p', ')'], ['\n'],
  ['p', '  }'], ['\n'],
  ['\n'],
  ['c', '  // push to SAP Business One via the Service Layer'], ['\n'],
  ['k', '  return '], ['f', 'sap'], ['p', '.post('], ['s', "'/Orders'"], ['p', ', {'], ['\n'],
  ['p', '    CardCode: order.dealerId,'], ['\n'],
  ['p', '    DocumentLines: order.lines.'], ['f', 'map'], ['p', '(toSapLine),'], ['\n'],
  ['p', '  })'], ['\n'],
  ['p', '}'],
] as const

const SYNTAX: Record<string, string> = { k: '#c084fc', f: '#67e8f9', v: '#f0abfc', s: '#86efac', c: '#6b7280', p: '#e5e7eb' }

function useCodeScreen() {
  const screen = useMemo(() => makeCanvas(1024, 600), [])
  const total = useMemo(() => CODE.reduce((n, [, t]) => n + (t ? t.length : 1), 0), [])
  const typed = useRef(0)
  const acc = useRef(0)

  const paint = (chars: number, caretOn: boolean) => {
    const { ctx, texture } = screen
    const W = 1024
    const H = 600
    ctx.fillStyle = '#0b0d14'
    ctx.fillRect(0, 0, W, H)
    // title bar
    ctx.fillStyle = '#11141e'
    ctx.fillRect(0, 0, W, 44)
    ;['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(26 + i * 22, 22, 7, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.font = `500 18px ${monoFont()}`
    ctx.fillStyle = '#9ca3af'
    ctx.fillText('orders/submit-order.ts — d-diller', 110, 28)
    // sidebar
    ctx.fillStyle = '#0e1119'
    ctx.fillRect(0, 44, 210, H - 44)
    const files = ['app/', '  orders/', '    page.tsx', '    submit-order.ts', '  dealers/', '  limits/', 'modules/', '  sap/', 'CLAUDE.md']
    ctx.font = `400 16px ${monoFont()}`
    files.forEach((f, i) => {
      const active = f.includes('submit')
      if (active) {
        ctx.fillStyle = 'rgba(139,92,246,0.22)'
        ctx.fillRect(0, 62 + i * 30, 210, 28)
      }
      ctx.fillStyle = active ? '#fff' : '#8a90a2'
      ctx.fillText(f, 16, 82 + i * 30)
    })
    // code
    ctx.font = `400 19px ${monoFont()}`
    let x = 270
    let y = 90
    let line = 1
    let left = chars
    ctx.fillStyle = '#3f4452'
    ctx.fillText(String(line), 230, y)
    for (const [kind, text] of CODE) {
      if (left <= 0) break
      if (kind === '\n') {
        left -= 1
        line += 1
        x = 270
        y += 30
        ctx.fillStyle = '#3f4452'
        ctx.fillText(String(line), 230 - (line > 9 ? 10 : 0), y)
        continue
      }
      const part = (text as string).slice(0, left)
      left -= part.length
      ctx.fillStyle = SYNTAX[kind]
      ctx.fillText(part, x, y)
      x += ctx.measureText(part).width
    }
    if (caretOn) {
      ctx.fillStyle = '#a78bfa'
      ctx.fillRect(x + 2, y - 18, 3, 22)
    }
    // status bar
    const g = gradient(ctx, 0, 0, W, 0)
    ctx.fillStyle = g
    ctx.fillRect(0, H - 30, W, 30)
    ctx.fillStyle = '#07080d'
    ctx.font = `600 15px ${monoFont()}`
    ctx.fillText('main  ✓ tsc   ✓ 0 errors          Claude Code · reviewing', 16, H - 10)
    texture.needsUpdate = true
  }

  useEffect(() => paint(0, true), []) // eslint-disable-line react-hooks/exhaustive-deps

  const tick = (dt: number, t: number, animate: boolean) => {
    acc.current += dt
    if (acc.current < 0.045) return
    acc.current = 0
    if (!animate) {
      typed.current = total
    } else {
      typed.current += 2
      if (typed.current > total + 90) typed.current = 0 // pause at the end, then retype
    }
    paint(Math.min(typed.current, total), Math.floor(t * 2) % 2 === 0)
  }
  return { texture: screen.texture, tick }
}

function useDashboardScreen() {
  const screen = useMemo(() => makeCanvas(900, 560), [])
  const acc = useRef(1)
  const bars = useRef(Array.from({ length: 12 }, (_, i) => 0.35 + 0.5 * Math.abs(Math.sin(i * 1.7))))

  const paint = () => {
    const { ctx, texture } = screen
    ctx.fillStyle = '#0b0d14'
    ctx.fillRect(0, 0, 900, 560)
    ctx.fillStyle = '#f1f3f8'
    ctx.font = `600 30px ${pageFont()}`
    ctx.fillText('Sales overview', 36, 58)
    ctx.font = `400 17px ${monoFont()}`
    ctx.fillStyle = '#8a90a2'
    ctx.fillText('5 brands · this month', 36, 86)
    const kpis = [
      ['Revenue', '4.8B'],
      ['Orders', '1,284'],
      ['Dealers', '312'],
    ]
    kpis.forEach(([k, v], i) => {
      const x = 36 + i * 280
      ctx.fillStyle = '#141826'
      roundRect(ctx, x, 110, 260, 110, 18)
      ctx.fill()
      ctx.fillStyle = '#8a90a2'
      ctx.font = `400 17px ${pageFont()}`
      ctx.fillText(k, x + 20, 146)
      ctx.fillStyle = i === 0 ? gradient(ctx, x, 0, x + 260, 0) : '#f1f3f8'
      ctx.font = `600 40px ${pageFont()}`
      ctx.fillText(v, x + 20, 196)
    })
    ctx.fillStyle = '#141826'
    roundRect(ctx, 36, 240, 828, 290, 18)
    ctx.fill()
    bars.current.forEach((b, i) => {
      const h = 220 * b
      const x = 70 + i * 66
      ctx.fillStyle = gradient(ctx, 0, 500 - h, 0, 500)
      roundRect(ctx, x, 500 - h, 40, h, 8)
      ctx.fill()
    })
    texture.needsUpdate = true
  }

  const tick = (dt: number, t: number, animate: boolean) => {
    acc.current += dt
    if (acc.current < 0.12) return
    acc.current = 0
    if (animate) bars.current = bars.current.map((_, i) => 0.35 + 0.5 * Math.abs(Math.sin(i * 1.7 + t * 0.6)))
    paint()
  }
  return { texture: screen.texture, tick }
}

function usePhoneScreen() {
  return useMemo(() => {
    const { ctx, texture } = makeCanvas(400, 840)
    ctx.fillStyle = '#0b0d14'
    ctx.fillRect(0, 0, 400, 840)
    ctx.fillStyle = '#f1f3f8'
    ctx.font = `600 22px ${pageFont()}`
    ctx.fillText('9:41', 34, 50)
    ctx.font = `400 20px ${pageFont()}`
    ctx.fillStyle = '#8a90a2'
    ctx.fillText('Dealer · Chilonzor', 28, 120)
    ctx.fillStyle = '#f1f3f8'
    ctx.font = `600 40px ${pageFont()}`
    ctx.fillText('Catalog', 28, 166)
    const card = ctx.createLinearGradient(0, 190, 400, 330)
    card.addColorStop(0, '#6d28d9')
    card.addColorStop(0.6, '#2563eb')
    card.addColorStop(1, '#0891b2')
    ctx.fillStyle = card
    roundRect(ctx, 20, 190, 360, 150, 26)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.8)'
    ctx.font = `400 18px ${pageFont()}`
    ctx.fillText('Credit limit available', 42, 232)
    ctx.fillStyle = '#fff'
    ctx.font = `600 36px ${pageFont()}`
    ctx.fillText('18 500 000', 42, 280)
    ctx.fillStyle = 'rgba(255,255,255,0.25)'
    roundRect(ctx, 42, 304, 316, 10, 5)
    ctx.fill()
    ctx.fillStyle = '#fff'
    roundRect(ctx, 42, 304, 220, 10, 5)
    ctx.fill()
    const items = [
      ['LED panel 600×600', '185 000', '#4a3a12'],
      ['LED tube T8 18W', '32 000', '#3d3416'],
      ['Air conditioner 12k', '4 350 000', '#173246'],
      ['Washing machine 7kg', '3 980 000', '#163a35'],
      ['TV 43" Smart', '3 290 000', '#2c2c50'],
    ]
    items.forEach(([name, price, tint], i) => {
      const y = 362 + i * 92
      ctx.fillStyle = '#141826'
      roundRect(ctx, 20, y, 360, 80, 18)
      ctx.fill()
      ctx.fillStyle = tint
      roundRect(ctx, 34, y + 14, 52, 52, 12)
      ctx.fill()
      ctx.fillStyle = '#f1f3f8'
      ctx.font = `500 19px ${pageFont()}`
      ctx.fillText(name, 100, y + 36)
      ctx.fillStyle = '#8a90a2'
      ctx.font = `400 16px ${monoFont()}`
      ctx.fillText(price, 100, y + 60)
      ctx.fillStyle = '#fff'
      roundRect(ctx, 326, y + 22, 38, 38, 10)
      ctx.fill()
      ctx.fillStyle = '#07080d'
      ctx.font = `500 26px ${pageFont()}`
      ctx.fillText('+', 336, y + 50)
    })
    texture.needsUpdate = true
    return texture
  }, [])
}

/* ---------------- desk objects ---------------- */

const DARK = '#151824'
const METAL = '#2a2f3d'

function Keyboard() {
  const keys = useRef<THREE.InstancedMesh>(null)
  const COLS = 14
  const ROWS = 4
  useEffect(() => {
    const m = keys.current
    if (!m) return
    const d = new THREE.Object3D()
    let i = 0
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        d.position.set(-0.585 + c * 0.09, 0.035, -0.135 + r * 0.09)
        d.updateMatrix()
        m.setMatrixAt(i++, d.matrix)
      }
    m.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group position={[0.1, 0.05, 0.5]}>
      <RoundedBox args={[1.34, 0.04, 0.42]} radius={0.02} smoothness={3}>
        <meshStandardMaterial color={METAL} roughness={0.5} metalness={0.4} />
      </RoundedBox>
      <instancedMesh ref={keys} args={[undefined, undefined, COLS * ROWS]}>
        <boxGeometry args={[0.075, 0.025, 0.075]} />
        <meshStandardMaterial color="#1b1f2c" roughness={0.6} />
      </instancedMesh>
      {/* glow strip under the keys */}
      <mesh position={[0, 0.022, 0.2]}>
        <boxGeometry args={[1.3, 0.004, 0.01]} />
        <meshBasicMaterial color="#a78bfa" toneMapped={false} />
      </mesh>
    </group>
  )
}

function PhotoFrame() {
  const photo = useTexture('/photo.jpg')
  photo.colorSpace = THREE.SRGBColorSpace
  return (
    <group position={[-1.45, 0.05, -0.62]} rotation={[0, 0.45, 0]}>
      <group rotation={[-0.12, 0, 0]}>
        <RoundedBox args={[0.56, 0.7, 0.04]} radius={0.02} smoothness={3} position={[0, 0.36, 0]}>
          <meshStandardMaterial color="#e7e9ee" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0.4, 0.021]}>
          <planeGeometry args={[0.46, 0.5]} />
          <meshBasicMaterial map={photo} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Lamp() {
  return (
    <group position={[-2.0, 0.05, -0.72]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.16, 0.18, 0.04, 32]} />
        <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0.08, 0.42, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.015, 0.015, 0.84, 12]} />
        <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.35} />
      </mesh>
      <group position={[0.26, 0.82, 0]} rotation={[0, 0, -2.1]}>
        <mesh>
          <coneGeometry args={[0.13, 0.22, 32, 1, true]} />
          <meshStandardMaterial color="#1b1f2c" side={THREE.DoubleSide} metalness={0.4} />
        </mesh>
        <mesh position={[0, -0.06, 0]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color="#fde68a" toneMapped={false} />
        </mesh>
      </group>
      <pointLight position={[0.35, 0.6, 0]} color="#fcd9a0" intensity={1.1} distance={2.6} decay={2} />
    </group>
  )
}

function Plant() {
  const leaves = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        pos: [Math.cos(i * 0.9) * 0.09, 0.32 + (i % 3) * 0.08, Math.sin(i * 0.9) * 0.09] as [number, number, number],
        rot: [Math.sin(i) * 0.6, i * 0.9, 0.4 + (i % 2) * 0.4] as [number, number, number],
      })),
    [],
  )
  return (
    <group position={[1.85, 0.05, -0.55]}>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.15, 0.12, 0.26, 32]} />
        <meshStandardMaterial color="#e7e9ee" roughness={0.5} />
      </mesh>
      {leaves.map((l, i) => (
        <mesh key={i} position={l.pos} rotation={l.rot}>
          <sphereGeometry args={[0.1, 16, 12]} />
          <meshStandardMaterial color={i % 2 ? '#14b8a6' : '#0d9488'} roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

function Mug() {
  return (
    <group position={[1.0, 0.05, 0.62]}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.1, 0.09, 0.24, 32]} />
        <meshStandardMaterial color="#8b5cf6" roughness={0.4} />
      </mesh>
      <mesh position={[0.11, 0.13, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.055, 0.015, 12, 24]} />
        <meshStandardMaterial color="#8b5cf6" roughness={0.4} />
      </mesh>
    </group>
  )
}

export function Desk({ animate }: { animate: boolean }) {
  const code = useCodeScreen()
  const dash = useDashboardScreen()
  const phone = usePhoneScreen()
  const phoneRef = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    code.tick(dt, t, animate)
    dash.tick(dt, t, animate)
    if (phoneRef.current && animate) phoneRef.current.position.y = 0.05 + Math.sin(t * 1.4) * 0.015
  })

  return (
    <group>
      {/* desk */}
      <RoundedBox args={[4.4, 0.1, 2.1]} radius={0.04} smoothness={3} position={[0, 0, 0]}>
        <meshStandardMaterial color={DARK} roughness={0.55} metalness={0.15} />
      </RoundedBox>
      {/* glowing edge */}
      <mesh position={[0, -0.01, 1.052]}>
        <boxGeometry args={[4.3, 0.012, 0.006]} />
        <meshBasicMaterial color="#22d3ee" toneMapped={false} />
      </mesh>
      {[
        [-2.05, -0.9],
        [2.05, -0.9],
        [-2.05, 0.9],
        [2.05, 0.9],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, -1.22, z]}>
          <boxGeometry args={[0.08, 2.35, 0.08]} />
          <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.35} />
        </mesh>
      ))}

      {/* monitor */}
      <group position={[0, 0.05, -0.6]}>
        <mesh position={[0, 0.015, 0.05]}>
          <boxGeometry args={[0.6, 0.03, 0.34]} />
          <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.33, 0]}>
          <boxGeometry args={[0.08, 0.62, 0.05]} />
          <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.3} />
        </mesh>
        <RoundedBox args={[2.2, 1.3, 0.07]} radius={0.04} smoothness={3} position={[0, 1.0, 0.04]}>
          <meshStandardMaterial color="#0d0f16" metalness={0.5} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 1.0, 0.077]}>
          <planeGeometry args={[2.08, 1.2]} />
          <meshBasicMaterial map={code.texture} toneMapped={false} />
        </mesh>
      </group>

      {/* laptop */}
      <group position={[-1.3, 0.05, 0.25]} rotation={[0, 0.38, 0]}>
        <RoundedBox args={[1.1, 0.04, 0.74]} radius={0.02} smoothness={3} position={[0, 0.02, 0]}>
          <meshStandardMaterial color="#b9bfcc" metalness={0.7} roughness={0.3} />
        </RoundedBox>
        <group position={[0, 0.04, -0.36]} rotation={[-0.28, 0, 0]}>
          <RoundedBox args={[1.1, 0.72, 0.03]} radius={0.02} smoothness={3} position={[0, 0.36, 0]}>
            <meshStandardMaterial color="#b9bfcc" metalness={0.7} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0.37, 0.017]}>
            <planeGeometry args={[1.02, 0.64]} />
            <meshBasicMaterial map={dash.texture} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* phone on a stand */}
      <group ref={phoneRef} position={[1.5, 0.05, 0.15]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 0.03, 0.05]}>
          <boxGeometry args={[0.36, 0.06, 0.26]} />
          <meshStandardMaterial color={METAL} metalness={0.5} roughness={0.35} />
        </mesh>
        <group position={[0, 0.06, 0]} rotation={[-0.22, 0, 0]}>
          <RoundedBox args={[0.44, 0.88, 0.045]} radius={0.05} smoothness={4} position={[0, 0.44, 0]}>
            <meshStandardMaterial color="#05060a" metalness={0.6} roughness={0.25} />
          </RoundedBox>
          <mesh position={[0, 0.44, 0.024]}>
            <planeGeometry args={[0.4, 0.84]} />
            <meshBasicMaterial map={phone} toneMapped={false} />
          </mesh>
        </group>
      </group>

      <Keyboard />
      <PhotoFrame />
      <Lamp />
      <Plant />
      <Mug />
    </group>
  )
}
