// Hiệu ứng tận tay của Chương 1B (GDD 1B): cát bắn khi nện vồ / bổ cuốc, ụ đất và cây con mọc lên có cọc tre chống.
// Chỉ đọc closeupStore (kickAt, swingAt): nhịp nện do bảng đóng cọc và Ch1Island phát ra.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Spawn } from '../engine3d/spawn'
import { Spawns } from '../engine3d/Spawns'
import { useCloseup } from '../state/closeupStore'

/** Thông số hiệu ứng, chỉnh ở đây */
const FX = {
  /** Số hạt cát mỗi nhát */
  grains: 14,
  /** Thời gian hạt cát bay (s) */
  life: 0.75,
  /** Cuốc chạm đất sau lúc bắt đầu vung (s), khớp toolPose trong Walker */
  hoeImpact: 0.38,
  /** Thời gian cây con mọc tới cỡ thật (s) */
  grow: 1.8,
  /** Cỡ cây bàng vuông vừa trồng: nhỏ hơn cây mọc sẵn trên đảo (0,85–1,15) một chút */
  treeScale: 0.85,
} as const

const UP = new THREE.Vector3(0, 1, 0)
const tmp = new THREE.Object3D()
const SAND = '#e6cf98'

/** Hạt cát văng ra quanh một điểm mỗi khi có nhát nện. source: 'kick' (vồ) hoặc 'swing' (cuốc). */
export function SandPuff({ at, source }: { at: readonly number[]; source: 'kick' | 'swing' }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  // Hướng văng cố định theo từng hạt (không ngẫu nhiên mỗi lần để test lặp lại được)
  const dirs = useMemo(
    () =>
      Array.from({ length: FX.grains }, (_, i) => {
        const a = (i / FX.grains) * Math.PI * 2 + (i % 3) * 0.4
        const out = 1.2 + ((i * 7) % 5) * 0.35
        return { x: Math.cos(a) * out, z: Math.sin(a) * out, up: 2.4 + ((i * 5) % 4) * 0.6, s: 0.06 + ((i * 3) % 4) * 0.02 }
      }),
    [],
  )
  useFrame(() => {
    const m = ref.current
    if (!m) return
    const ui = useCloseup.getState()
    const t0 = source === 'kick' ? ui.kickAt : ui.swingAt + FX.hoeImpact * 1000
    const age = (performance.now() - t0) / 1000
    const live = age >= 0 && age < FX.life && t0 > FX.hoeImpact * 1000
    m.visible = live
    if (!live) return
    const k = 1 - age / FX.life
    dirs.forEach((d, i) => {
      tmp.position.set(d.x * age, Math.max(0, d.up * age - 4.9 * age * age), d.z * age)
      tmp.scale.setScalar(d.s * (0.4 + k))
      tmp.rotation.set(age * 6 + i, age * 4, 0)
      tmp.updateMatrix()
      m.setMatrixAt(i, tmp.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, FX.grains]} position={[at[0], at[1] + 0.05, at[2]]} visible={false} frustumCulled={false} userData={{ __htkNoOutline: true }}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={SAND} roughness={1} flatShading />
    </instancedMesh>
  )
}

/** Ụ đất vun quanh gốc: phồng dần theo từng nhát cuốc rồi giữ nguyên */
function Mound({ scale }: { scale: number }) {
  return (
    <group scale={[scale, scale, scale]}>
      <mesh position-y={-0.05} scale={[1, 0.28, 1]}>
        <sphereGeometry args={[0.85, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#8a6a43" roughness={1} flatShading />
      </mesh>
      {/* Vành đất ẩm sẫm hơn để thấy rõ chỗ vừa xới trên cát */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} renderOrder={1}>
        <circleGeometry args={[1.25, 18]} />
        <meshBasicMaterial color="#6d5233" transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Ba cọc tre chụm vào thân cây con, buộc dây ở ngọn: cách chống cây non trước gió biển */
function BambooTripod() {
  const poles = [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2 + 0.5
    const bottom = new THREE.Vector3(Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75)
    const top = new THREE.Vector3(0, 1.75, 0)
    const dir = top.clone().sub(bottom)
    const len = dir.length()
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize())
    const mid = bottom.clone().add(top).multiplyScalar(0.5)
    return { mid, q, len }
  })
  return (
    <group>
      {poles.map((p, i) => (
        <group key={i} position={p.mid} quaternion={p.q}>
          <mesh>
            <cylinderGeometry args={[0.035, 0.045, p.len, 6]} />
            <meshStandardMaterial color="#c8b06a" roughness={0.8} flatShading />
          </mesh>
          {/* Đốt tre */}
          {[-0.3, 0.05, 0.4].map((f) => (
            <mesh key={f} position-y={f * p.len}>
              <cylinderGeometry args={[0.05, 0.05, 0.03, 6]} />
              <meshStandardMaterial color="#9c8546" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Dây buộc */}
      <mesh position-y={1.55}>
        <torusGeometry args={[0.1, 0.025, 4, 10]} />
        <meshStandardMaterial color="#7a5a32" roughness={1} />
      </mesh>
    </group>
  )
}

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)
/** Vượt nhẹ rồi về đúng cỡ, như cành lá bung ra */
const easeBack = (t: number) => {
  const x = Math.min(1, Math.max(0, t)) - 1
  return 1 + 2.2 * x * x * x + 1.2 * x * x
}

/**
 * Một chỗ trồng cây. digging: đang bổ cuốc (ụ đất phồng dần theo nhát). planted: đã trồng.
 * fresh: vừa trồng trong lượt này thì cây mọc từ cây con lên; tải lại game thì cây đứng sẵn.
 */
export function TreePlot({ at, n, digging, planted, fresh }: { at: readonly number[]; n: number; digging: boolean; planted: boolean; fresh: boolean }) {
  const tree = useRef<THREE.Group>(null)
  const mound = useRef<THREE.Group>(null)
  const born = useRef<number | null>(null)
  const dugAt = useRef<number | null>(null)
  const spawn = useMemo<Spawn[]>(() => [{ src: 'model:CayBangVuong', p: [0, 0, 0], ry: n, s: FX.treeScale, r: 0.4 }], [n])
  useFrame(() => {
    const now = performance.now()
    if (digging && dugAt.current === null) dugAt.current = now
    if (planted && born.current === null) born.current = fresh ? now : -1e9
    if (mound.current) {
      const k = planted ? 1 : dugAt.current === null ? 0 : ease((now - dugAt.current) / 1800)
      mound.current.scale.setScalar(Math.max(0.001, k))
    }
    if (tree.current && born.current !== null) {
      const t = (now - born.current) / 1000 / FX.grow
      const k = 0.12 + 0.88 * easeBack(t)
      tree.current.scale.set(k, 0.12 + 0.88 * ease(t * 1.15), k)
    }
  })
  if (!digging && !planted) return null
  return (
    <group position={[at[0], at[1], at[2]]}>
      <group ref={mound} scale={0.001}>
        <Mound scale={1} />
      </group>
      {planted && (
        <>
          <group ref={tree} scale={fresh ? 0.12 : 1}>
            <Spawns spawns={spawn} />
          </group>
          <BambooTripod />
        </>
      )}
      {digging && <SandPuff at={[0, 0, 0]} source="swing" />}
    </group>
  )
}
