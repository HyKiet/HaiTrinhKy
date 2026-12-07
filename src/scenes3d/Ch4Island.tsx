// Chương 4, hoạt động D "Đảo xanh và số hóa 2026" (GDD 4 Chương 4D): cận cảnh 3/4 đảo Trường Sa năm 2026 rực nắng
// (GDD 3 "Khoảnh khắc cận cảnh & mặt cắt", ADR-0002). Khảo sát viên trẻ dẫn chuyện qua khung thoại (chapters/ch4).
//   1. Nhấp vòng sáng để lắp vườn rau, dựng hai tuabin gió, trồng ba cây bàng vuông cùng đoàn kiều bào. Mỗi lần đặt,
//      cỏ, hoa, bụi cây quanh chỗ đó lan xanh dần (GDD 4D cột Phản hồi: "mảng xanh trên đảo lan dần"); công trình cùng
//      mọc trên sa bàn
//   2. Nhấp ống nhòm ở bờ tây nam: máy quay lùi ra thấy nhà giàn DK1 ngoài khơi (khoảng cách thu nhỏ như trên sa bàn)
//   3. Xong việc trên đảo thì tới bàn số hóa dưới mái bạt: bảng 2D cạnh phải mở khung kính lúp quét laser vỏ tàu
//      ĐNa 90152 (scenes3d/HullScan.tsx), rồi mở 7 cuộn sắc bằng
// Bảng 2D: chapters/ch4/Ch4Activities.tsx (GreenIsland); hai bên nói chuyện qua state/ch4Store.ts.
// Địa hình: dùng tạm đảo của 1B (borrowedIsland.ts) cho tới khi có map MapTruongSaLon (docs/MAP-DESIGN.md). Vườn rau,
// tuabin, nhà giàn, mái bạt, người dựng bằng khối low-poly tạm, mỗi vật gộp thành một lưới (ít lệnh vẽ cho máy yếu).
import { useFrame, useLoader } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { DECREE_COUNT, ISLAND_TASKS } from '../content/ch4'
import { ClickSpot } from '../engine3d/closeup/ClickSpot'
import { CloseupCamera, type CloseupPose } from '../engine3d/closeup/CloseupCamera'
import { PopIn } from '../engine3d/diorama/PopIn'
import { Heightmap } from '../engine3d/heightmap'
import { Ocean } from '../engine3d/Ocean'
import { SUN_DIR } from '../engine3d/sky'
import type { Spawn } from '../engine3d/spawn'
import { Spawns } from '../engine3d/Spawns'
import { MapHoangSa1836 } from '../models/MapHoangSa1836'
import { useCh4 } from '../state/ch4Store'
import { useCloseup } from '../state/closeupStore'
import { BORROWED_HEIGHT_URL, wildSpawns, type Clearing } from './borrowedIsland'

// ---------- Bố cục (1 đơn vị = 1 m, +z = nam) ----------

interface Spot {
  /** id công trình trên sa bàn (structures.tsx), cũng là id trong ch4Store.placed */
  id: string
  /** Việc trong content/ch4.ts ISLAND_TASKS */
  task: string
  x: number
  z: number
}

const GARDEN: Spot = { id: 'vuon-rau', task: 'vuon-rau', x: -14, z: 2 }
const TURBINES: Spot[] = [
  { id: 'tuabin', task: 'tuabin', x: 1, z: -14 },
  { id: 'tuabin-2', task: 'tuabin', x: 11, z: -10 },
]
const TREES: Spot[] = [
  { id: 'bang-vuong-1', task: 'bang-vuong', x: -2, z: 8 },
  { id: 'bang-vuong-2', task: 'bang-vuong', x: 4, z: 12 },
  { id: 'bang-vuong-3', task: 'bang-vuong', x: -8, z: 12 },
]
/** Mọi chỗ đặt vật trên đảo */
const SPOTS = [GARDEN, ...TURBINES, ...TREES]
/** Ống nhòm ở bờ tây nam, nhìn ra nhà giàn DK1 */
const LOOKOUT = { x: -12, z: 24 }
/**
 * Nhà giàn DK1 ngoài khơi phía tây, nước sâu hơn 4 m (thật ra cách đảo rất xa: thu nhỏ như sa bàn). Đặt về phía tây chứ
 * không xa về nam, để máy quay lùi ra vẫn ở trong vùng có lưới độ cao (ngoài vùng đó mặt biển đổi màu).
 */
const DK1_AT = { x: -92, z: 52 }
/** Bàn số hóa dưới mái bạt, cạnh sân trồng bàng vuông */
const DESK = { x: 9, z: 4 }
/** Đoàn kiều bào đứng cạnh chỗ làm việc, quay mặt về phía đó */
const VISITORS = [
  { x: -9.5, z: 5.5, shirt: '#2f6fb0', hat: '#f2efe6' },
  { x: 1.5, z: 5, shirt: '#e0a43a', hat: '#c9483a' },
  { x: 6.5, z: -9.5, shirt: '#3f8f5a', hat: '#f2efe6' },
  { x: -5.5, z: 15.5, shirt: '#c45a7a', hat: '#e8d7a8' },
]

/** Hướng nhìn chính: từ đông nam (thuận nắng), thấy cả vườn rau, sân bàng vuông, tuabin, bàn số hóa */
const AZIMUTH = 0.45
const RIGHT = { x: Math.cos(AZIMUTH), z: -Math.sin(AZIMUTH) }
/** Nhìn về nhà giàn: máy quay lùi ra thấy cả ống nhòm trên bờ lẫn nhà giàn (ms) */
const LOOK_MS = 7000
const LOOK: CloseupPose = {
  // Nhà giàn giữa màn hình, bờ đảo ở mép phải; máy quay vẫn ở trong vùng có lưới độ cao
  target: [DK1_AT.x + (LOOKOUT.x - DK1_AT.x) * 0.15, 8, DK1_AT.z + (LOOKOUT.z - DK1_AT.z) * 0.15],
  dist: 80,
}

/** Cỏ, hoa, bụi cây lan xanh tới bán kính này quanh chỗ vừa đặt (m): nửa bán kính ngay lúc đặt, đủ bán kính sau GROW_MS */
const GREEN_R = 14
const GROW_MS = 900

/** Khoảng đất dọn quanh công trình, người, bàn */
const CLEAR: Clearing[] = [
  { ...GARDEN, r: 6.5 },
  ...TURBINES.map((t) => ({ ...t, r: 3 })),
  ...TREES.map((t) => ({ ...t, r: 2.2 })),
  { ...LOOKOUT, r: 3 },
  { ...DESK, r: 4.5 },
  ...VISITORS.map((v) => ({ ...v, r: 1 })),
]
/** Cây cỏ của đảo 1B (bỏ đồ năm 1836) */
const WILD = wildSpawns(CLEAR)
const distTo = (s: Spawn, p: { x: number; z: number }) => Math.hypot(s.p[0] - p.x, s.p[2] - p.z)
const nearSpot = (s: Spawn) => SPOTS.some((p) => distTo(s, p) < GREEN_R)
/** Cỏ, hoa, bụi thấp: ẩn quanh chỗ làm việc lúc đầu, lan ra theo việc đã làm */
const LOW = /^lib:kenney_nature-kit\/(plant_|flower_|grass)/
/** Cây cao quanh chỗ làm việc thì bỏ, để sân trống thấy rõ vườn rau, cây bàng vuông non; đá thì giữ */
const TALL = /^(model:CayBangVuong|model:CayPhongBa|lib:kenney_nature-kit\/tree_)/
const ALWAYS = WILD.filter((s) => !nearSpot(s) || (!LOW.test(s.src) && !TALL.test(s.src)))
const WILD_GREEN = WILD.filter((s) => nearSpot(s) && LOW.test(s.src))

/** Cỏ, hoa, bụi trồng thêm quanh từng chỗ làm việc (rải đều theo góc vàng, không ngẫu nhiên) */
const COVER: [string, number][] = [
  ['grass_large', 0.7],
  ['flower_purpleA', 0.55],
  ['plant_bush', 1.1],
  ['grass_leafsLarge', 0.6],
  ['flower_purpleB', 0.5],
  ['plant_bushDetailed', 0.9],
  ['grass', 0.5],
  ['plant_flatShort', 0.45],
]
const COVER_PER_SPOT = 18
function coverSpawns(hm: Heightmap): Spawn[] {
  const out: Spawn[] = []
  SPOTS.forEach((spot, k) => {
    for (let i = 0; i < COVER_PER_SPOT; i++) {
      const a = i * 2.39996 + k * 0.7
      const r = 2 + (GREEN_R - 2.5) * Math.sqrt((i + 0.5) / COVER_PER_SPOT)
      const x = spot.x + Math.cos(a) * r
      const z = spot.z + Math.sin(a) * r
      if (CLEAR.some((c) => Math.hypot(x - c.x, z - c.z) < c.r)) continue
      const y = hm.sample(x, z)
      // Không mọc trên bãi cát ướt, dưới nước
      if (y < 0.9) continue
      const [name, h] = COVER[(i + k) % COVER.length]
      out.push({ src: `lib:kenney_nature-kit/${name}`, p: [x, y, z], ry: a * 3, s: 1, h: h * (0.85 + (i % 3) * 0.15) })
    }
  })
  return out
}

const spotOf = (id: string) => SPOTS.find((s) => s.id === id)
const labelOf = (task: string) => ISLAND_TASKS.find((t) => t.id === task)?.label ?? task

// ---------- Gộp khối ----------

/** Bảng màu Chương 4 (GDD 7): nắng, xanh lá, trắng, xanh biển */
const C = {
  dat: '#8a6a48',
  datToi: '#5f4630',
  rau: '#5fae4a',
  rauNhat: '#8fd06a',
  go: '#9a7650',
  trang: '#f2f1ec',
  thep: '#7c858c',
  thepToi: '#4d555b',
  do: '#c8322a',
  vang: '#f4d03f',
  bat: '#e9eef2',
  batXanh: '#3d7fb8',
  may: '#2b3036',
  da: '#c98d62',
  quan: '#3a3f4a',
}

type V3 = [number, number, number]
/** Một khối của vật: hình, màu, vị trí, góc xoay */
interface Part {
  g: THREE.BufferGeometry
  c: string
  p?: V3
  r?: V3
}
/** Hộp có đáy chạm y = p[1] */
const box = (s: V3, p: V3, c: string): Part => ({ g: new THREE.BoxGeometry(...s), c, p: [p[0], p[1] + s[1] / 2, p[2]] })

/** Gộp các khối thành một lưới tô màu theo đỉnh: một vật một lệnh vẽ */
function merge(parts: Part[]): THREE.BufferGeometry {
  const col = new THREE.Color()
  const list = parts.map(({ g, c, p = [0, 0, 0], r = [0, 0, 0] }) => {
    const flat = g.index ? g.toNonIndexed() : g
    if (flat !== g) g.dispose()
    flat.deleteAttribute('uv')
    flat.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(...p),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
        new THREE.Vector3(1, 1, 1),
      ),
    )
    col.set(c)
    const n = flat.getAttribute('position').count
    const colors = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) colors.set([col.r, col.g, col.b], i * 3)
    flat.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return flat
  })
  const out = mergeGeometries(list)
  list.forEach((g) => g.dispose())
  return out
}

/** Lưới gộp dựng một lần khi component gắn vào cảnh, hủy khi rời cảnh */
function useMerged(build: () => Part[]) {
  const [geo] = useState(() => merge(build()))
  useEffect(() => () => geo.dispose(), [geo])
  return geo
}

/** Vật liệu chung cho các khối gộp (không đổ bóng: quy tắc hiệu năng, vật mới không bật castShadow mặc định) */
function Painted({ geometry, double }: { geometry: THREE.BufferGeometry; double?: boolean }) {
  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial vertexColors flatShading roughness={0.85} side={double ? THREE.DoubleSide : THREE.FrontSide} />
    </mesh>
  )
}

// ---------- Công trình ----------

/** Vườn rau: khung đất chở từ đất liền, bốn luống rau, giàn lưới che nắng gió */
function Garden() {
  const geo = useMerged(() => [
    box([8.4, 0.75, 5.6], [0, -0.4, 0], C.go),
    box([8, 0.1, 5.2], [0, 0.3, 0], C.datToi),
    ...[-1.8, -0.6, 0.6, 1.8].flatMap((z, i) => [
      box([7.2, 0.18, 0.8], [0, 0.35, z], C.dat),
      box([7, 0.32, 0.55], [0, 0.5, z], i % 2 ? C.rau : C.rauNhat),
    ]),
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => box([0.12, 2.4, 0.12], [sx * 4, 0, sz * 2.7], C.go))),
  ])
  return (
    <group>
      <Painted geometry={geo} />
      <mesh position={[0, 2.45, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[8.2, 5.6]} />
        <meshStandardMaterial color="#4f8f5a" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Tuabin gió: cột trắng, ba cánh quay (mặt cánh quay về phía máy quay để thấy rõ) */
function Turbine() {
  const blades = useRef<THREE.Group>(null)
  const tower = useMerged(() => [
    { g: new THREE.CylinderGeometry(0.22, 0.4, 11, 8), c: C.trang, p: [0, 5.5, 0] },
    box([0.7, 0.7, 1.6], [0, 10.8, -0.2], C.trang),
  ])
  const rotor = useMerged(() => [
    { g: new THREE.ConeGeometry(0.3, 0.6, 8), c: C.trang, r: [Math.PI / 2, 0, 0] },
    ...[0, 1, 2].map((i): Part => {
      const a = (i * Math.PI * 2) / 3
      return { g: new THREE.BoxGeometry(0.32, 4.4, 0.08), c: C.trang, p: [-Math.sin(a) * 2.4, Math.cos(a) * 2.4, 0], r: [0, 0, a] }
    }),
  ])
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z += dt * 2.2
  })
  return (
    <group rotation-y={AZIMUTH}>
      <Painted geometry={tower} />
      <group ref={blades} position={[0, 11.15, 0.7]}>
        <Painted geometry={rotor} />
      </group>
    </group>
  )
}

/** Cây bàng vuông non vừa trồng (model Blender của 1B, nhỏ hơn cây lớn trên đảo) */
const TREE_SPAWN: Spawn[] = [{ src: 'model:CayBangVuong', p: [0, 0, 0], ry: 0.6, s: 0.55 }]

/** Ống nhòm trên trụ, chĩa ra khơi tây nam */
function Lookout() {
  const geo = useMerged(() => [
    box([0.16, 1.2, 0.16], [0, 0, 0], C.thepToi),
    ...[-0.1, 0.1].map((x): Part => ({
      g: new THREE.CylinderGeometry(0.08, 0.1, 0.45, 8),
      c: C.may,
      p: [x, 1.3, 0.1],
      r: [Math.PI / 2, 0, 0],
    })),
  ])
  return (
    <group rotation-y={Math.atan2(DK1_AT.x - LOOKOUT.x, DK1_AT.z - LOOKOUT.z)}>
      <Painted geometry={geo} />
    </group>
  )
}

/** Ngôi sao năm cánh (cờ trên nhà giàn) */
function starShape(r: number) {
  const s = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5
    const k = i % 2 ? r * 0.4 : r
    if (i === 0) s.moveTo(Math.cos(a) * k, Math.sin(a) * k)
    else s.lineTo(Math.cos(a) * k, Math.sin(a) * k)
  }
  return s
}

/** Nhà giàn: chân thép cắm xuống thềm lục địa, sàn thép, nhà trắng mái đỏ, cột cờ đỏ sao vàng */
function Dk1Platform() {
  const geo = useMerged(() => [
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => box([0.9, 20, 0.9], [sx * 5, -12, sz * 5], C.thepToi))),
    ...[-1, 1].map((s) => box([10.8, 0.4, 0.4], [0, 3, s * 5], C.thep)),
    box([14, 0.8, 14], [0, 8, 0], C.thep),
    box([9, 5, 7], [0, 8.8, -1], C.trang),
    box([9.8, 0.5, 7.8], [0, 13.8, -1], C.do),
    box([0.2, 7, 0.2], [5.5, 8.8, 5.5], C.thep),
    { g: new THREE.PlaneGeometry(3, 2), c: C.do, p: [7.1, 14.6, 5.5] },
    { g: new THREE.ShapeGeometry(starShape(0.55)), c: C.vang, p: [7.1, 14.6, 5.51] },
    { g: new THREE.ShapeGeometry(starShape(0.55)), c: C.vang, p: [7.1, 14.6, 5.49], r: [0, Math.PI, 0] },
  ])
  return (
    <group position={[DK1_AT.x, 0, DK1_AT.z]} rotation-y={0.4}>
      <Painted geometry={geo} double />
    </group>
  )
}

/** Mái bạt có bàn số hóa: máy tính và máy quét laser đặt trên bàn gỗ. Mái cao, lùi về phía sau bàn để máy quay thấy bàn */
function DigitDesk() {
  const geo = useMerged(() => [
    ...[-1, 1].flatMap((sx) => [-2.1, 0.5].map((z) => box([0.1, 3.2, 0.1], [sx * 2.2, 0, z], C.thep))),
    box([4.8, 0.12, 2.9], [0, 3.2, -0.8], C.batXanh),
    box([4.9, 0.3, 3], [0, 2.95, -0.8], C.bat),
    box([2.2, 0.08, 1], [0, 0.8, 0], C.go),
    ...[-1, 1].map((sx) => box([0.08, 0.8, 0.9], [sx, 0, 0], C.go)),
    box([0.6, 0.04, 0.42], [-0.4, 0.88, 0.1], C.may),
    box([0.05, 0.5, 0.05], [0.6, 0.88, 0], C.thepToi),
    box([0.3, 0.2, 0.2], [0.6, 1.38, 0], C.may),
  ])
  return (
    <group rotation-y={AZIMUTH}>
      <Painted geometry={geo} />
      {/* Màn hình máy tính và đèn đỏ máy quét: tự sáng */}
      <mesh position={[-0.4, 1.1, -0.1]} rotation-x={-0.25}>
        <boxGeometry args={[0.6, 0.4, 0.03]} />
        <meshStandardMaterial color="#5fe0ff" emissive="#5fe0ff" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0.6, 1.48, 0.11]}>
        <sphereGeometry args={[0.04, 8, 6]} />
        <meshBasicMaterial color="#ff3b30" toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Người trong đoàn kiều bào (khối tạm): áo màu, quần sẫm, mũ, đứng thở nhẹ */
function Visitor({ shirt, hat, ry }: { shirt: string; hat: string; ry: number }) {
  const body = useRef<THREE.Group>(null)
  const legs = useMerged(() => [-0.11, 0.11].map((x) => box([0.15, 0.85, 0.17], [x, 0, 0], C.quan)))
  const top = useMerged(() => [
    box([0.48, 0.66, 0.28], [0, 0, 0], shirt),
    ...[-1, 1].map((s) => box([0.12, 0.6, 0.13], [s * 0.3, 0.02, 0], shirt)),
    { g: new THREE.IcosahedronGeometry(0.15, 1), c: C.da, p: [0, 0.86, 0] },
    { g: new THREE.CylinderGeometry(0.3, 0.3, 0.03, 12), c: hat, p: [0, 1.0, 0] },
    { g: new THREE.CylinderGeometry(0.14, 0.16, 0.12, 10), c: hat, p: [0, 1.06, 0] },
  ])
  useFrame(({ clock }) => {
    if (body.current) body.current.position.y = 0.85 + Math.sin(clock.elapsedTime * 1.7 + ry * 3) * 0.015
  })
  return (
    <group rotation-y={ry}>
      <Painted geometry={legs} />
      <group ref={body} position-y={0.85}>
        <Painted geometry={top} />
      </group>
    </group>
  )
}

/** Vòng xanh tỏa ra từ chỗ vừa đặt: mảng xanh lan dần */
function GreenWave({ y }: { y: number }) {
  const ref = useRef<THREE.Mesh>(null)
  const t0 = useRef(0)
  useFrame(() => {
    const m = ref.current
    if (!m) return
    t0.current ||= performance.now()
    const k = Math.min(1, (performance.now() - t0.current) / 1400)
    m.scale.setScalar(1 + k * (GREEN_R - 1))
    ;(m.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.55
    m.visible = k < 1
  })
  return (
    <mesh ref={ref} position-y={y} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.8, 1, 48]} />
      <meshBasicMaterial color="#8fe36a" transparent opacity={0.55} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  )
}

// ---------- Cảnh ----------

export function Ch4Island() {
  const raw = useLoader(THREE.FileLoader, BORROWED_HEIGHT_URL) as string
  const heightmap = useMemo(() => new Heightmap(JSON.parse(raw)), [raw])
  const greenPool = useMemo(() => [...WILD_GREEN, ...coverSpawns(heightmap)], [heightmap])
  const { placed, lookAt, desk, scanned, decrees } = useCh4((s) => s.island)
  const groundY = (p: { x: number; z: number }) => heightmap.sample(p.x, p.z)
  const islandDone = SPOTS.every((s) => placed.includes(s.id)) && placed.includes('dk1')
  const allDone = islandDone && scanned && decrees.length >= DECREE_COUNT

  // Mảng xanh lan dần: nửa bán kính ngay lúc đặt, đủ bán kính sau GROW_MS
  const [grown, setGrown] = useState<string[]>([])
  useEffect(() => {
    const fresh = placed.filter((id) => spotOf(id) && !grown.includes(id))
    if (!fresh.length) return
    const t = setTimeout(() => setGrown((g) => [...g, ...fresh]), GROW_MS)
    return () => clearTimeout(t)
  }, [placed, grown])
  const green = useMemo(
    () =>
      greenPool.filter((s) =>
        placed.some((id) => {
          const p = spotOf(id)
          return p && distTo(s, p) <= (grown.includes(id) ? GREEN_R : GREEN_R / 2)
        }),
      ),
    [greenPool, placed, grown],
  )

  // Nhìn về nhà giàn: máy quay lùi ra một lúc rồi về
  const [looking, setLooking] = useState(false)
  useEffect(() => {
    if (!lookAt) return
    const t0 = setTimeout(() => setLooking(true), 0)
    const t1 = setTimeout(() => setLooking(false), LOOK_MS)
    return () => {
      clearTimeout(t0)
      clearTimeout(t1)
    }
  }, [lookAt])

  // Danh sách việc và nhiệm vụ trên HUD. Bàn số hóa mở (bảng 2D cạnh phải) thì ẩn danh sách việc (cùng chỗ)
  useEffect(() => {
    const { setTasks, setQuest } = useCloseup.getState()
    const count = (list: Spot[]) => list.filter((s) => placed.includes(s.id)).length
    setTasks(
      desk
        ? null
        : [
            { label: labelOf('dk1'), done: placed.includes('dk1') },
            { label: labelOf('vuon-rau'), done: placed.includes(GARDEN.id) },
            { label: labelOf('tuabin'), done: count(TURBINES) === TURBINES.length, progress: `${count(TURBINES)}/${TURBINES.length}` },
            { label: labelOf('bang-vuong'), done: count(TREES) === TREES.length, progress: `${count(TREES)}/${TREES.length}` },
            { label: labelOf('quet-tau'), done: scanned },
            { label: labelOf('sac-bang'), done: decrees.length >= DECREE_COUNT },
          ],
    )
    setQuest(
      allDone
        ? 'Đảo đã xanh thêm một mảng'
        : !islandDone
          ? 'Lắp vườn rau, dựng tuabin, trồng bàng vuông, nhìn ra nhà giàn DK1'
          : !desk
            ? 'Tới bàn số hóa để quét vỏ tàu và xem sắc bằng'
            : !scanned
              ? 'Xoay vỏ tàu cho tia laser quét đủ mọi mặt'
              : 'Mở đủ bảy cuộn sắc bằng',
    )
  }, [placed, desk, scanned, decrees, islandDone, allDone])
  useEffect(
    () => () => {
      useCloseup.getState().setTasks(null)
      useCloseup.getState().setQuest(null)
    },
    [],
  )

  const act = (id: string) => {
    useCloseup.getState().dismissHint()
    if (id === 'desk') return useCh4.getState().openDesk()
    useCh4.getState().place(id)
  }

  const deskY = groundY(DESK)
  const home = useMemo(() => ({ target: [2, 2, 1] as const, dist: 58, azimuth: AZIMUTH }), [])
  const focus = useMemo<CloseupPose | null>(() => {
    if (looking) return LOOK
    // Bàn số hóa mở: mái bạt ở nửa trái, bảng 2D ở nửa phải
    if (desk && !allDone) return { target: [DESK.x + RIGHT.x * 6, deskY + 1, DESK.z + RIGHT.z * 6], dist: 22 }
    return null
  }, [looking, desk, allDone, deskY])
  const busy = looking || desk
  // Ba cây bàng vuông đứng sát nhau: chỉ cây chưa trồng đầu tiên hiện nhãn, các vòng sáng còn lại vẫn bấm được
  const firstTree = TREES.find((t) => !placed.includes(t.id))?.id

  return (
    <>
      <MapHoangSa1836 />
      <Spawns spawns={ALWAYS} />
      {green.length > 0 && <Spawns spawns={green} />}
      <Ocean heightmap={heightmap} sunDir={SUN_DIR} />
      <Dk1Platform />
      <group position={[LOOKOUT.x, groundY(LOOKOUT), LOOKOUT.z]}>
        <Lookout />
      </group>
      <group position={[DESK.x, deskY, DESK.z]}>
        <DigitDesk />
      </group>
      {VISITORS.map((v, i) => {
        // Quay mặt về chỗ làm việc gần nhất
        const near = [...SPOTS, DESK].reduce((a, b) => (Math.hypot(b.x - v.x, b.z - v.z) < Math.hypot(a.x - v.x, a.z - v.z) ? b : a))
        return (
          <group key={i} position={[v.x, groundY(v), v.z]}>
            <Visitor shirt={v.shirt} hat={v.hat} ry={Math.atan2(near.x - v.x, near.z - v.z)} />
          </group>
        )
      })}

      <PopIn show={placed.includes(GARDEN.id)} at={[GARDEN.x, GARDEN.z]} y={groundY(GARDEN)} ripple={false}>
        <Garden />
      </PopIn>
      {TURBINES.map((t) => (
        <PopIn key={t.id} show={placed.includes(t.id)} at={[t.x, t.z]} y={groundY(t) - 0.2} ripple={false}>
          <Turbine />
        </PopIn>
      ))}
      {TREES.map((t) => (
        <PopIn key={t.id} show={placed.includes(t.id)} at={[t.x, t.z]} y={groundY(t) - 0.05} ripple={false}>
          <Spawns spawns={TREE_SPAWN} />
        </PopIn>
      ))}
      {placed
        .map((id) => spotOf(id))
        .filter((p) => !!p)
        .map((p) => (
          <group key={p.id} position={[p.x, 0, p.z]}>
            <GreenWave y={groundY(p) + 0.4} />
          </group>
        ))}

      {/* Chỗ nhấp: việc đang chờ có viền vàng nhấp nháy (GDD 6) */}
      {SPOTS.filter((s) => !placed.includes(s.id)).map((s) => (
        <ClickSpot
          key={s.id}
          position={[s.x, groundY(s), s.z]}
          icon={s.task === 'vuon-rau' ? '▦' : s.task === 'tuabin' ? '✣' : '♣'}
          label={labelOf(s.task)}
          onClick={() => act(s.id)}
          accent
          color={s.task === 'bang-vuong' ? '#8fdc7a' : '#ffd36b'}
          radius={s.task === 'vuon-rau' ? 3.4 : s.task === 'tuabin' ? 2 : 1.6}
          lift={s.task === 'tuabin' ? 4.5 : 3.6}
          hideLabel={busy || (s.task === 'bang-vuong' && s.id !== firstTree)}
        />
      ))}
      {!placed.includes('dk1') && (
        <ClickSpot
          position={[LOOKOUT.x, groundY(LOOKOUT), LOOKOUT.z]}
          icon="◉"
          label={labelOf('dk1')}
          onClick={() => act('dk1')}
          accent
          radius={1.6}
          lift={3.4}
          hideLabel={busy}
        />
      )}
      {islandDone && !desk && !allDone && (
        <ClickSpot
          position={[DESK.x, deskY, DESK.z]}
          icon="▣"
          label="Bàn số hóa"
          onClick={() => act('desk')}
          accent
          radius={3}
          lift={4.6}
          hideLabel={looking}
        />
      )}
      <CloseupCamera home={home} focus={focus} azimuthRange={0.8} minDistance={12} maxDistance={140} />
    </>
  )
}
