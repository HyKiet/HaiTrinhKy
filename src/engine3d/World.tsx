// Khung 3D cho các khoảnh khắc cận cảnh 3/4 (ADR-0002): bầu trời nhiệt đới, nắng sớm, sương mờ chân trời,
// mây low-poly, đèn mặt trời có bóng đổ quanh chỗ máy quay đang nhìn.
// `mood="storm"` (2B đêm bão ở trạm 48860, GDD 7 bảng màu Chương 2): trời đêm xanh navy, trăng mờ sau mây, sương dày,
// mây thấp sẫm, mưa và chớp (StormWeather).
import { Sky } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { Suspense, lazy, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { useSettings } from '../state/settingsStore'
import { DoPaperScene } from './materials/DoPaperScene'
import { FOG_COLOR, SUN_DIR } from './sky'
import { STORM_SKY, StormWeather } from './StormWeather'

/** Không khí của cảnh cận cảnh: day = nắng sớm (1B, 3B, 4D), storm = đêm bão (2B) */
export type WorldMood = 'day' | 'storm'

/** Ánh sáng theo không khí */
const LOOK = {
  // Nắng sớm mai ấm (#FFF1D6), trời xanh nhạt phản xạ cát ấm (bảng màu Sa bàn giấy dó, docs/ART-MATERIALS.md)
  day: { sun: { color: '#fff1d6', intensity: 2.6 }, hemi: ['#cde4ee', '#e6d5b8', 1.1], fog: [FOG_COLOR, 80, 900], cloud: { color: '#ffffff', glow: '#dfeaf0', y: 110 } },
  storm: { sun: { color: '#9db3de', intensity: 0.5 }, hemi: ['#5470a3', '#10151f', 0.75], fog: ['#101a2b', 30, 320], cloud: { color: '#2b3547', glow: '#151c28', y: 55 } },
} as const

const Perf = lazy(() => import('r3f-perf').then((m) => ({ default: m.Perf })))
const debug = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug')

function Sun({ mood }: { mood: WorldMood }) {
  const light = useRef<THREE.DirectionalLight>(null)
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as unknown as { target?: THREE.Vector3 } | null
  useFrame(() => {
    const l = light.current
    if (!l) return
    // Bóng đổ chỉ tính quanh chỗ máy quay đang nhìn (tâm OrbitControls) để nét mà nhẹ
    const at = controls?.target ?? camera.position
    const cx = Math.round(at.x / 4) * 4
    const cz = Math.round(at.z / 4) * 4
    l.position.set(cx + SUN_DIR.x * 80, SUN_DIR.y * 80, cz + SUN_DIR.z * 80)
    l.target.position.set(cx, 0, cz)
    l.target.updateMatrixWorld()
  })
  return (
    <directionalLight
      ref={light}
      castShadow
      intensity={LOOK[mood].sun.intensity}
      color={LOOK[mood].sun.color}
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.04}
    >
      <orthographicCamera attach="shadow-camera" args={[-60, 60, 60, -60, 1, 220]} />
    </directionalLight>
  )
}

/** Mây low-poly: cụm khối tròn trắng lơ lửng xa ngoài khơi. */
function Clouds({ mood }: { mood: WorldMood }) {
  const look = LOOK[mood].cloud
  const clouds = useMemo(() => {
    const rnd = (i: number) => {
      const x = Math.sin(i * 12.9898) * 43758.5453
      return x - Math.floor(x)
    }
    return Array.from({ length: 16 }, (_, i) => {
      const a = rnd(i) * Math.PI * 2
      const d = 450 + rnd(i + 50) * 700
      return {
        position: [Math.cos(a) * d, rnd(i + 99) * 90, Math.sin(a) * d] as [number, number, number],
        puffs: Array.from({ length: 4 + Math.floor(rnd(i + 7) * 4) }, (_, j) => ({
          offset: [(rnd(i * 10 + j) - 0.5) * 70, rnd(i * 20 + j) * 12, (rnd(i * 30 + j) - 0.5) * 28] as [number, number, number],
          r: 14 + rnd(i * 40 + j) * 16,
        })),
      }
    })
  }, [])
  return (
    <group>
      {clouds.map((c, i) => (
        <group key={i} position={[c.position[0], c.position[1] + look.y, c.position[2]]}>
          {c.puffs.map((p, j) => (
            <mesh key={j} position={p.offset} scale={[1, 0.62, 1]}>
              <icosahedronGeometry args={[p.r, 1]} />
              <meshLambertMaterial color={look.color} emissive={look.glow} emissiveIntensity={0.35} flatShading fog={mood === 'storm'} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function Effects() {
  const quality = useSettings((s) => s.quality)
  if (quality === 'low') return null
  return (
    <EffectComposer multisampling={quality === 'high' ? 4 : 0}>
      <Bloom intensity={0.35} luminanceThreshold={0.92} mipmapBlur />
      <Vignette darkness={0.35} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  )
}

export function World({ children, mood = 'day' }: { children?: ReactNode; mood?: WorldMood }) {
  const quality = useSettings((s) => s.quality)
  const sun = SUN_DIR.clone().multiplyScalar(1000)
  const look = LOOK[mood]
  return (
    <Canvas
      // ?debug: mở renderer cho script đo số tam giác (production/qa)
      onCreated={debug ? ({ gl }) => Object.assign(window, { __htkGl: gl }) : undefined}
      shadows={quality === 'low' ? false : 'percentage'}
      dpr={quality === 'low' ? 0.75 : [1, 1.5]}
      camera={{ fov: 35, near: 0.5, far: 4000 }}
    >
      {mood === 'storm' ? (
        <color attach="background" args={[STORM_SKY]} />
      ) : (
        <Sky distance={4500} sunPosition={[sun.x, sun.y, sun.z]} turbidity={5} rayleigh={1.2} mieCoefficient={0.004} mieDirectionalG={0.85} />
      )}
      <fog attach="fog" args={[look.fog[0], look.fog[1], look.fog[2]]} />
      <hemisphereLight args={[look.hemi[0], look.hemi[1], look.hemi[2]]} />
      <Sun mood={mood} />
      <Clouds mood={mood} />
      {mood === 'storm' && <StormWeather />}
      <Suspense fallback={null}>{children}</Suspense>
      {/* Mọi vật trong cảnh: lì như giấy dó, vân màu nước (engine3d/materials) */}
      <DoPaperScene />
      <Effects />
      {debug && (
        <Suspense fallback={null}>
          <Perf position="bottom-right" />
        </Suspense>
      )}
    </Canvas>
  )
}
