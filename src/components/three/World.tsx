'use client'

import { Grid } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { Desk } from './world/Desk'
import { Monoliths } from './world/Monoliths'
import { ProjectRing, RING_RADIUS } from './world/ProjectRing'
import { SkillSphere } from './world/SkillSphere'
import type { WorldText } from './world/text'

type Props = { animate: boolean; mobile: boolean }
type WorldProps = Props & { text: WorldText }

/* ---------------- world layout ---------------- */

const EXPERIENCE_AT: [number, number, number] = [0, -1.2, -14]
const WORK_AT: [number, number, number] = [17, 0.3, -6]
const SKILLS_AT: [number, number, number] = [-14, 0.4, -6]

type Station = { id: string; pos: [number, number, number]; target: [number, number, number]; shift: number }

// One camera stop per page section. `shift` pushes the subject to the right of the screen
// on desktop so the text column on the left stays readable.
const STATIONS: Station[] = [
  { id: 'hero', pos: [3.4, 2.5, 5.4], target: [0, 0.6, -0.2], shift: 1.9 },
  { id: 'about', pos: [-0.35, 1.0, 1.5], target: [-1.45, 0.45, -0.62], shift: 0.62 },
  { id: 'experience', pos: [1.1, 1.3, -6.4], target: [0.1, 0.35, -14.3], shift: 2.5 },
  { id: 'work', pos: [WORK_AT[0], 0.9, WORK_AT[2] + RING_RADIUS + 5.4], target: [WORK_AT[0], 0.3, WORK_AT[2] + RING_RADIUS], shift: 2.1 },
  { id: 'lab', pos: [0.6, 3.6, 4.6], target: [0, 0.5, -0.4], shift: 0 },
  { id: 'skills', pos: [-14, 1.4, 3.6], target: [-14, 0.4, -6], shift: 3.4 },
  { id: 'contact', pos: [0, 15, 17], target: [0, -1, -7], shift: 0 },
]

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function CameraRig({ mobile }: { mobile: boolean }) {
  const { camera } = useThree()
  const pointer = useRef({ x: 0, y: 0 })
  const look = useRef(new THREE.Vector3(...STATIONS[0].target))
  const tmp = useMemo(
    () => ({ pos: new THREE.Vector3(), target: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), dir: new THREE.Vector3(), right: new THREE.Vector3() }),
    [],
  )

  useEffect(() => {
    camera.position.set(...STATIONS[0].pos)
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [camera])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const vh = window.innerHeight
    const y = window.scrollY

    // scroll positions where each section takes over
    const anchors = STATIONS.map((s) => {
      const el = document.getElementById(s.id)
      return el ? Math.max(0, el.offsetTop - vh * 0.35) : 0
    })
    let i = 0
    while (i < anchors.length - 1 && y >= anchors[i + 1]) i++
    const j = Math.min(i + 1, STATIONS.length - 1)
    const span = Math.max(1, anchors[j] - anchors[i])
    // hold at the station while reading, fly to the next one as it approaches
    const k = i === j ? 0 : smoothstep(0.45, 1, (y - anchors[i]) / span)

    const A = STATIONS[i]
    const B = STATIONS[j]
    tmp.pos.lerpVectors(tmp.a.set(...A.pos), tmp.b.set(...B.pos), k)
    tmp.target.lerpVectors(tmp.a.set(...A.target), tmp.b.set(...B.target), k)
    const shift = mobile ? 0 : THREE.MathUtils.lerp(A.shift, B.shift, k)

    // arc upward mid-flight so long hops feel like flying
    tmp.pos.y += Math.sin(k * Math.PI) * Math.min(4, tmp.a.set(...A.pos).distanceTo(tmp.b.set(...B.pos)) * 0.18)

    // mouse parallax
    tmp.pos.x += pointer.current.x * 0.25
    tmp.pos.y += -pointer.current.y * 0.15

    // move the look point left of the subject so the subject sits on the right
    tmp.dir.subVectors(tmp.target, tmp.pos).normalize()
    tmp.right.crossVectors(tmp.dir, camera.up).normalize()
    tmp.target.addScaledVector(tmp.right, -shift)
    if (mobile) tmp.target.y -= 0.35

    const damp = 1 - Math.exp(-dt * 3)
    camera.position.lerp(tmp.pos, damp)
    look.current.lerp(tmp.target, damp)
    camera.lookAt(look.current)
  })
  return null
}

/* ---------------- proximity fade ---------------- */

const ORIGIN = new THREE.Vector3()

// Set pieces only show when the camera is near them, or pulled far back for the
// closing overview, so they never sit behind another section's text.
function Proximity({ at, near = 14, full = near - 5, children }: { at: [number, number, number]; near?: number; full?: number; children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const center = useMemo(() => new THREE.Vector3(...at), [at])
  const mats = useRef<{ m: THREE.Material; base: number }[] | null>(null)
  const last = useRef(-1)

  useFrame(({ camera }) => {
    const g = group.current
    if (!g) return
    if (!mats.current) {
      const list: { m: THREE.Material; base: number }[] = []
      g.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
        if (!m) return
        for (const x of Array.isArray(m) ? m : [m]) {
          x.transparent = true
          x.needsUpdate = true
          list.push({ m: x, base: x.opacity })
        }
      })
      mats.current = list
    }
    const f = Math.max(
      smoothstep(near, full, camera.position.distanceTo(center)),
      smoothstep(16, 22, camera.position.distanceTo(ORIGIN)),
    )
    if (Math.abs(f - last.current) < 0.005) return
    last.current = f
    g.visible = f > 0.01
    for (const { m, base } of mats.current) m.opacity = base * f
  })

  return <group ref={group}>{children}</group>
}

/* ---------------- stars ---------------- */

const starVertex = /* glsl */ `
uniform float uTime; uniform float uPixel;
attribute float aSeed;
varying float vAlpha; varying float vSeed;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = (1.0 + aSeed * 2.2) * uPixel * (14.0 / -mv.z);
  vAlpha = 0.3 + 0.7 * (0.5 + 0.5 * sin(uTime * (0.5 + aSeed) + aSeed * 40.0));
  vSeed = aSeed;
  gl_Position = projectionMatrix * mv;
}`

const starFragment = /* glsl */ `
varying float vAlpha; varying float vSeed;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vAlpha;
  vec3 col = mix(vec3(0.75, 0.65, 1.0), vec3(0.55, 0.92, 1.0), vSeed);
  gl_FragColor = vec4(col, a);
}`

function Stars({ animate, mobile }: Props) {
  const points = useRef<THREE.Points>(null)
  const count = mobile ? 1200 : 3000
  const { gl } = useThree()
  const [positions, seeds] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    let s = 11
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 70
      pos[i * 3 + 1] = rnd() * 26 - 4
      pos[i * 3 + 2] = (rnd() - 0.5) * 60 - 6
      seed[i] = rnd()
    }
    return [pos, seed]
  }, [count])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixel: { value: gl.getPixelRatio() } }), [gl])

  useFrame((state) => {
    const p = points.current
    if (p && animate) (p.material as THREE.ShaderMaterial).uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial vertexShader={starVertex} fragmentShader={starFragment} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

/* ---------------- scene ---------------- */

export default function World({ animate, mobile, text }: WorldProps) {
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 1.75]}
      camera={{ position: STATIONS[0].pos, fov: mobile ? 55 : 40, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
      frameloop={animate ? 'always' : 'demand'}
    >
      <color attach="background" args={['#07080d']} />
      <fog attach="fog" args={['#07080d', 14, 46]} />

      <ambientLight intensity={0.35} />
      <hemisphereLight args={['#c7d2fe', '#0b0d14', 0.5]} />
      <directionalLight position={[6, 10, 6]} intensity={1.4} color="#e0e7ff" />
      <pointLight position={[-4, 3, 2]} color="#8b5cf6" intensity={30} distance={14} />
      <pointLight position={[4, 2, -3]} color="#22d3ee" intensity={22} distance={14} />
      <pointLight position={[WORK_AT[0], 3, WORK_AT[2]]} color="#8b5cf6" intensity={40} distance={16} />
      <pointLight position={[SKILLS_AT[0], 3, SKILLS_AT[2] + 3]} color="#22d3ee" intensity={30} distance={14} />
      <pointLight position={[EXPERIENCE_AT[0], 3, EXPERIENCE_AT[2] + 3]} color="#a78bfa" intensity={30} distance={14} />

      <Suspense fallback={null}>
        <Desk animate={animate} />
      </Suspense>
      <Proximity at={EXPERIENCE_AT}>
        <Monoliths position={EXPERIENCE_AT} animate={animate} text={text} />
      </Proximity>
      <Proximity at={WORK_AT} near={15.5} full={13}>
        <ProjectRing position={WORK_AT} animate={animate} text={text} />
      </Proximity>
      <Proximity at={SKILLS_AT}>
        <SkillSphere position={SKILLS_AT} animate={animate} />
      </Proximity>
      <Stars animate={animate} mobile={mobile} />

      <Grid
        position={[0, -2.4, -6]}
        args={[80, 80]}
        cellSize={1}
        cellThickness={0.6}
        cellColor="#1e2235"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#4c3a8a"
        fadeDistance={42}
        fadeStrength={1.4}
        infiniteGrid
      />

      <CameraRig mobile={mobile} />

      {!mobile && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.72} luminanceSmoothing={0.2} intensity={0.6} />
          <Vignette offset={0.25} darkness={0.7} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
