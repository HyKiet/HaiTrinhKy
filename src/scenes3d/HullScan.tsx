// Khung kính lúp 3D quét laser mô hình vỏ tàu ĐNa 90152 (GDD 4 Chương 4D "mở khung kính lúp 3D xoay quét laser").
// Canvas nhỏ riêng, đặt trong bảng 2D của 4D (chapters/ch4 GreenIsland). Người chơi kéo chuột trên khung (hoặc bấm nút
// xoay ở bảng) để xoay vỏ tàu; giàn laser đỏ chạy dọc thân tàu nhưng chỉ ghi được điểm trên mặt đang quay về phía máy
// quét. Điểm đã ghi hiện thành đám mây điểm màu ngọc (bản số). Mặt đáy không bao giờ quay về máy quét nên không tính.
// Vỏ tàu dựng bằng code từ các mặt cắt ngang: khối tạm, không theo bản vẽ hay hiện trạng thật của con tàu.
import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'

/** Chiều dài vỏ tàu (đơn vị cảnh), mũi tàu hướng +x */
const LEN = 6
/** Một lượt giàn laser chạy hết thân tàu (giây) */
const SWEEP = 1.4
/** Mặt vỏ tàu quay về máy quét khi cos góc giữa pháp tuyến và hướng tới máy quét lớn hơn mức này */
const FACING = 0.25
/** Quét đủ tỉ lệ điểm này là xong */
export const SCAN_DONE = 0.9
/** Vị trí máy quay (cũng là máy quét) */
const EYE = new THREE.Vector3(0, 3.4, 10.5)

/** Điểm trên mặt vỏ tàu: t ∈ [0, 1] từ đuôi tới mũi, u ∈ [-π/2, π/2] từ mạn trái qua sống đáy tới mạn phải */
function hullPoint(t: number, u: number, out = new THREE.Vector3()) {
  // Đuôi vuông (còn rộng), mũi nhọn; giữa thân rộng và sâu nhất; mũi cong vểnh lên
  const half = 1.15 * Math.pow(Math.sin(Math.PI * (0.18 + 0.82 * t)), 0.7)
  const depth = 0.95 * (0.55 + 0.45 * Math.sin(Math.PI * t))
  const deck = 0.45 + 0.5 * Math.pow(t, 3)
  return out.set((t - 0.5) * LEN, deck - depth * Math.pow(Math.cos(u), 1.3), half * Math.sin(u))
}

/** Pháp tuyến hướng ra ngoài vỏ, tính bằng sai phân */
function hullNormal(t: number, u: number) {
  const e = 1e-3
  const p = hullPoint(t, u)
  const dt = hullPoint(Math.min(1, t + e), u).sub(hullPoint(Math.max(0, t - e), u))
  const du = hullPoint(t, u + e).sub(hullPoint(t, u - e))
  const n = new THREE.Vector3().crossVectors(dt, du).normalize()
  // Hướng ra ngoài: ngược phía trục giữa thân (điểm trên sống đáy thì hướng xuống)
  const center = new THREE.Vector3(p.x, hullPoint(t, 0).y + 0.5, 0)
  if (n.dot(p.clone().sub(center)) < 0) n.negate()
  return n
}

/** Lưới vỏ tàu, tô màu xen kẽ theo dải ván */
function hullGeometry() {
  const S = 24
  const K = 12
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  const a = new THREE.Color('#8a6038')
  const b = new THREE.Color('#a8794a')
  for (let i = 0; i <= S; i++)
    for (let k = 0; k <= K; k++) {
      const p = hullPoint(i / S, -Math.PI / 2 + (k / K) * Math.PI)
      pos.push(p.x, p.y, p.z)
      const c = k % 2 ? a : b
      col.push(c.r, c.g, c.b)
    }
  for (let i = 0; i < S; i++)
    for (let k = 0; k < K; k++) {
      const q = i * (K + 1) + k
      idx.push(q, q + K + 1, q + 1, q + 1, q + K + 1, q + K + 2)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/** Các điểm lấy mẫu trên vỏ (dày hơn lưới), bỏ điểm ở mặt đáy */
function samplePoints() {
  const pts: { p: THREE.Vector3; n: THREE.Vector3 }[] = []
  for (let i = 0; i <= 40; i++)
    for (let k = 0; k <= 18; k++) {
      const t = i / 40
      const u = -Math.PI / 2 + (k / 18) * Math.PI
      const n = hullNormal(t, u)
      if (n.y < -0.55) continue
      pts.push({ p: hullPoint(t, u), n })
    }
  return pts
}

/** Góc xoay vỏ tàu: đang ở `now`, đang hướng tới `want` (rad) */
interface Yaw {
  now: number
  want: number
}

function Hull({ yawRef, onProgress }: { yawRef: RefObject<Yaw>; onProgress: (p: number) => void }) {
  const group = useRef<THREE.Group>(null)
  const laser = useRef<THREE.Mesh>(null)
  const geometry = useMemo(() => hullGeometry(), [])
  const points = useMemo(() => samplePoints(), [])
  const scanned = useRef(new Uint8Array(points.length))
  const count = useRef(0)
  const reported = useRef(-1)
  const cloud = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points.length * 3), 3))
    g.setDrawRange(0, 0)
    return g
  }, [points])
  useEffect(
    () => () => {
      geometry.dispose()
      cloud.dispose()
    },
    [geometry, cloud],
  )

  const toEye = useMemo(() => new THREE.Vector3(), [])
  const n = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }, dt) => {
    const g = group.current
    if (!g) return
    const y = yawRef.current
    y.now = THREE.MathUtils.damp(y.now, y.want, 8, dt)
    g.rotation.y = y.now
    const lx = (((clock.elapsedTime % SWEEP) / SWEEP) * 1.1 - 0.55) * LEN
    if (laser.current) laser.current.position.x = lx
    const rot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), y.now)
    const attr = cloud.getAttribute('position') as THREE.BufferAttribute
    let added = false
    points.forEach((pt, i) => {
      if (scanned.current[i] || Math.abs(pt.p.x - lx) > 0.2) return
      n.copy(pt.n).applyQuaternion(rot)
      toEye.copy(EYE).sub(pt.p.clone().applyQuaternion(rot)).normalize()
      if (n.dot(toEye) < FACING) return
      scanned.current[i] = 1
      // Nhô khỏi vỏ một chút cho điểm không chìm vào mặt gỗ
      const q = pt.p.clone().addScaledVector(pt.n, 0.03)
      attr.setXYZ(count.current++, q.x, q.y, q.z)
      added = true
    })
    if (added) {
      attr.needsUpdate = true
      cloud.setDrawRange(0, count.current)
      const p = Math.round((count.current / points.length) * 100) / 100
      if (p !== reported.current) {
        reported.current = p
        onProgress(Math.min(1, p / SCAN_DONE))
      }
    }
  })
  return (
    <group ref={group}>
      <mesh geometry={geometry}>
        <meshStandardMaterial vertexColors flatShading roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      {/* Đám mây điểm đã quét (bản số) */}
      <points geometry={cloud}>
        <pointsMaterial color="#3fe0d0" size={0.07} sizeAttenuation toneMapped={false} />
      </points>
      {/* Giàn laser: lát đỏ mỏng chạy dọc thân tàu */}
      <mesh ref={laser} rotation-y={Math.PI / 2}>
        <planeGeometry args={[3, 2.6]} />
        <meshBasicMaterial color="#ff3b30" transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/**
 * Khung quét. `turn`: số lần bấm nút xoay từ bảng 2D (mỗi lần 45°; tăng là xoay phải, giảm là xoay trái).
 * `onProgress`: tiến độ 0 … 1 (1 = đã quét đủ SCAN_DONE số điểm).
 */
export function HullScan({ turn, onProgress }: { turn: number; onProgress: (p: number) => void }) {
  const yaw = useRef<Yaw>({ now: 0.35, want: 0.35 })
  const drag = useRef<number | null>(null)
  const lastTurn = useRef(turn)
  useEffect(() => {
    yaw.current.want += (turn - lastTurn.current) * (Math.PI / 4)
    lastTurn.current = turn
  }, [turn])
  return (
    <div
      className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = e.clientX
      }}
      onPointerMove={(e) => {
        if (drag.current === null) return
        const d = (e.clientX - drag.current) * 0.012
        drag.current = e.clientX
        yaw.current.want += d
        yaw.current.now += d
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      <Canvas dpr={1} camera={{ position: EYE.toArray(), fov: 38 }} onCreated={({ camera }) => camera.lookAt(0, 0.1, 0)}>
        <color attach="background" args={['#0e2a33']} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 5, 4]} intensity={1.8} />
        <Hull yawRef={yaw} onProgress={onProgress} />
        {/* Lưới sàn quét */}
        <gridHelper args={[9, 18, '#2c6b73', '#1b4750']} position-y={-0.75} />
      </Canvas>
    </div>
  )
}
