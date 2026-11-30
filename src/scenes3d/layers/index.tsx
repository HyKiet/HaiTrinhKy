// Lớp 3D riêng của từng hoạt động, gắn vào sa bàn khi hoạt động đang chơi (scenes3d/index.tsx → dioramaLayer).
// Lớp 3D chỉ vẽ và báo sự kiện qua dioramaStore; luật chơi, log, EXP nằm ở lớp 2D (chapters/).
import { Line } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef, type ComponentType } from 'react'
import * as THREE from 'three'
import type { ActivityId } from '../../contracts/ids'
import { BOARD, SEA_Y } from '../../content/archipelago'
import { LEGS, REEF_POINTS, SAFE_DEPTH } from '../../content/ch1Voyage'
import { reefTargets, voyagePath } from './geometry'
import { SmartGlbModel } from '../../engine3d/diorama/SmartGlbModel'
import { useDiorama } from '../../state/dioramaStore'
import { GheBau } from '../../models/GheBau'

// ---------- Bắt cú bấm lên mặt biển ----------

/** Mặt phẳng trong suốt trên mặt nước: báo tọa độ cú bấm (không tính khi người chơi kéo để xoay) */
function PickPlane() {
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return
    e.stopPropagation()
    useDiorama.getState().pick(e.point.x, e.point.z)
  }
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={SEA_Y + 0.02} onClick={onClick}>
      <planeGeometry args={[BOARD, BOARD]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

function Buoy({ x, z, color = '#ff8a3d' }: { x: number; z: number; color?: string }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = SEA_Y + 0.01 + Math.sin(clock.elapsedTime * 2.4 + x * 7) * 0.006
  })
  return (
    <group ref={ref} position={[x, SEA_Y, z]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.018, 0.024, 0.03, 8]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.008, 8, 6]} />
        <meshStandardMaterial color="#fff6d8" emissive="#ffd36b" emissiveIntensity={1.5} />
      </mesh>
    </group>
  )
}

// ---------- 1A Hải trình: thuyền gỗ 3 chặng ----------

function VoyageLayer() {
  const { stops, channel } = useMemo(() => voyagePath(), [])
  const voyage = useDiorama((s) => s.voyage)
  const boat = useRef<THREE.Group>(null)
  const anim = useRef({ t: 0, key: '' })
  const leg = Math.min(voyage.leg, 2)

  useFrame(({ clock }, dt) => {
    const g = boat.current
    if (!g) return
    const v = useDiorama.getState().voyage
    const key = `${v.leg}:${v.channel}:${v.phase}`
    if (key !== anim.current.key) {
      if (v.phase === 'sailing') anim.current.t = 0
      anim.current.key = key
    }
    let pos = stops[Math.min(v.leg, 3)].clone()
    let rock = 0.04
    if (v.phase === 'sailing' && v.channel !== null) {
      const safe = LEGS[v.leg].channels[v.channel].depth >= SAFE_DEPTH
      anim.current.t = Math.min(safe ? 1 : 0.55, anim.current.t + dt / 2.2)
      const t = anim.current.t
      const mid = channel(v.leg, v.channel)
      const curve = new THREE.QuadraticBezierCurve3(stops[v.leg], mid, stops[v.leg + 1])
      pos = curve.getPoint(t)
      const ahead = curve.getPoint(Math.min(1, t + 0.02))
      g.rotation.y = Math.atan2(-(ahead.z - pos.z), ahead.x - pos.x)
      if (!safe && t >= 0.55) useDiorama.getState().setVoyage({ phase: 'grounded' })
      if (safe && t >= 1) useDiorama.getState().setVoyage({ phase: 'arrived' })
    }
    if (v.phase === 'grounded') {
      pos = channel(v.leg, v.channel ?? 1)
      rock = 0.25
    }
    const time = clock.elapsedTime
    g.position.set(pos.x, SEA_Y + 0.01 + Math.sin(time * 3) * 0.006, pos.z)
    g.rotation.x = Math.sin(time * 5.3) * rock
    g.rotation.z = Math.sin(time * 4.1) * rock * 0.6
  })

  return (
    <group>
      <Line points={stops.map((p) => [p.x, SEA_Y + 0.03, p.z] as [number, number, number])} color="#b23a2b" lineWidth={2} dashed dashSize={0.06} gapSize={0.05} />
      {voyage.leg < 3 &&
        voyage.phase !== 'sailing' &&
        LEGS[leg].channels.map((_, i) => {
          const p = channel(leg, i)
          return <Buoy key={i} x={p.x} z={p.z} />
        })}
      <group ref={boat}>
        <SmartGlbModel name="thuyen_doi_hoang_sa" scale={0.004} fallback={<GheBau scale={0.022} />} />
      </group>
    </group>
  )
}

// ---------- 1C Đo rạn Trường Sa ----------

function ReefLayer() {
  const picks = useDiorama((s) => s.reefPicks)
  const showTargets = useDiorama((s) => s.showTargets)
  const hits = picks.filter((p) => p.hit)
  const missing = showTargets ? reefTargets().filter((t) => !hits.some((h) => h.x === t.x && h.z === t.z)) : []
  const outline = hits.length >= REEF_POINTS ? reefTargets().map((t) => [t.x, SEA_Y + 0.025, t.z] as [number, number, number]) : null
  return (
    <group>
      <PickPlane />
      {picks.map((p, i) => (p.hit ? <Buoy key={i} x={p.x} z={p.z} /> : <MissSplash key={i} x={p.x} z={p.z} />))}
      {outline && <Line points={[...outline, outline[0]]} color="#ffd36b" lineWidth={3} />}
      {missing.map((t, i) => (
        <mesh key={i} position={[t.x, SEA_Y + 0.02, t.z]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.035, 0.05, 24]} />
          <meshBasicMaterial color="#ffd36b" transparent opacity={0.85} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function MissSplash({ x, z }: { x: number; z: number }) {
  const ref = useRef<THREE.Mesh>(null)
  const t = useRef(0)
  useFrame((_, dt) => {
    t.current += dt
    if (!ref.current) return
    ref.current.scale.setScalar(0.02 + t.current * 0.12)
    ;(ref.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.7 - t.current)
  })
  return (
    <mesh ref={ref} position={[x, SEA_Y + 0.015, z]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.7, 1, 24]} />
      <meshBasicMaterial color="#b23a2b" transparent opacity={0.7} depthWrite={false} />
    </mesh>
  )
}

// ---------- 4B Hải đồ pháp lý: thả phao theo vùng biển ----------

function ZoneLayer() {
  const buoys = useDiorama((s) => s.zoneBuoys)
  return (
    <group>
      <PickPlane />
      {buoys.map((b, i) => (
        <Buoy key={i} x={b.x} z={b.z} color="#ffd36b" />
      ))}
    </group>
  )
}

export const DIORAMA_LAYERS: Partial<Record<ActivityId, ComponentType>> = {
  'ch1.voyage': VoyageLayer,
  'ch1.reef': ReefLayer,
  'ch4.legalChart': ZoneLayer,
}
