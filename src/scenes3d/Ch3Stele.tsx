// Chương 3, hoạt động B "Dựng bia 1956" (GDD 4 Chương 3B): cận cảnh 3/4 đảo Trường Sa năm 1956 (GDD 3 "Khoảnh khắc
// cận cảnh & mặt cắt", ADR-0002). Dùng lại thao tác cắm mốc của Chương 1 (GDD 4 bảng chương).
//   1. Máy quay lướt từ sa bàn xuống sát đảo. Bệ đá xây sẵn giữa đảo; bia chủ quyền nằm trên thùng gỗ ở lối lên từ bãi,
//      con dấu xác nhận đặt trên ghế gỗ bên cạnh; con tàu đưa đoàn ra đảo thả neo ngoài thềm san hô
//   2. Kéo bia thả lên bệ. Cách khác dùng được bằng bàn phím: bấm nhãn "Bia chủ quyền" (bia nhấc lên) rồi bấm bệ đá.
//      Lọt giấy giả ở 3A mà chưa sửa: bia chao đảo rồi đổ về thùng, Chuyên viên Văn khố cảnh báo qua khung thoại, bảng 2D
//      hiện chỗ sửa giấy tờ; sửa xong thì dựng tiếp ngay tại chỗ (GDD 4 Chương 3B, cột Phản hồi)
//   3. Kéo con dấu thả lên bệ: con dấu nện xuống, in vết son đỏ trên mặt bệ
//   4. Nện ba nhát đúng nhịp trên bảng 2D (nhịp đóng cọc của Chương 1): mỗi nhát trúng bia lún xuống hốc bệ, máy quay rung
// Bảng 2D nằm ở chapters/ch3/Ch3Activities.tsx (Stele); hai bên nói chuyện qua state/ch3Store.ts (stele).
// Địa hình: dùng tạm đảo của 1B (borrowedIsland.ts) cho tới khi có map MapTruongSaLon (docs/MAP-DESIGN.md). Bia, bệ,
// thùng, con dấu, tàu dựng bằng khối low-poly tạm. Mặt bia chỉ có vạch khắc, không có chữ đọc được: văn bia là dữ kiện
// lịch sử, chưa có trong src/content (TODO(su)).
import { useCursor } from '@react-three/drei'
import { useFrame, useLoader, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { ClickSpot } from '../engine3d/closeup/ClickSpot'
import { CloseupCamera, type CloseupPose } from '../engine3d/closeup/CloseupCamera'
import { Heightmap } from '../engine3d/heightmap'
import { Ocean } from '../engine3d/Ocean'
import { SUN_DIR } from '../engine3d/sky'
import { Spawns } from '../engine3d/Spawns'
import { MapHoangSa1836 } from '../models/MapHoangSa1836'
import { STELE_HITS, useCh3 } from '../state/ch3Store'
import { useCloseup } from '../state/closeupStore'
import { BORROWED_HEIGHT_URL, wildSpawns } from './borrowedIsland'

// ---------- Bố cục (1 đơn vị = 1 m, +z = nam) ----------

/** Tâm bệ đá: khoảng đất bằng giữa đảo */
const BASE = { x: -6, z: -8 }
/** Thùng gỗ chở bia và ghế đặt con dấu: khoảng đất trống phía đông bệ, bên phải bệ theo hướng nhìn chính (kéo ngang màn hình) */
const SUPPLY = { x: 8, z: -13 }
const STOOL = { x: SUPPLY.x + 2.2, z: SUPPLY.z + 0.4 }
/** Con tàu thả neo ngoài thềm san hô phía tây bắc (nước sâu hơn 8 m), nằm sau đảo trong khung hình */
const SHIP = { x: -45, z: -100, ry: 0.5 }

/** Hướng nhìn chính: từ nam lệch đông (thuận nắng), bệ đá bên trái, thùng gỗ bên phải */
const AZIMUTH = 0.5
/** Vector "sang phải" theo hướng nhìn: lệch tâm để bệ nằm nửa trái khi bảng 2D mở ở cạnh phải */
const RIGHT = { x: Math.cos(AZIMUTH), z: -Math.sin(AZIMUTH) }

/** Bệ hai tầng: tầng dưới rộng (cắm sâu 0,5 m vào đất cho khỏi hở chân), tầng trên có hốc cắm bia */
const LOW = { w: 2.6, h: 0.45, d: 2 }
const HIGH = { w: 1.5, h: 0.5, d: 0.9, z: -0.35 }
const TOP = LOW.h + HIGH.h
/** Bia chưa nện còn nhô khỏi hốc bao nhiêu (m); mỗi nhát trúng lún một phần ba */
const SINK = 0.36
const BIA = { w: 1, h: 1.7, d: 0.22 }
/** Chỗ in vết son trên mặt tầng dưới, phía trước bia */
const MARK = { x: -0.55, z: 0.6 }
/** Chỗ con dấu nằm sau khi đóng (mặt tầng dưới, bên phải vết son) */
const SEAL_REST = { x: 0.75, z: 0.55 }
/** Con dấu phóng to cho thấy được từ máy quay (sa bàn cận cảnh, không theo tỉ lệ thật) */
const SEAL_SCALE = 1.8

const CRATE = { w: 1.4, h: 0.8, d: 2.3 }
const STOOL_H = 0.6
/** Thả cách tâm bệ trong bán kính này (m) là trúng bệ */
const DROP_R = 3.4
/** Kéo vật cao hơn mặt đất bao nhiêu (m) */
const LIFT = 1.4
/** Bia không đứng được: chao bao lâu rồi đổ về thùng (ms) */
const WOBBLE_MS = 1800
/** Con dấu nện xuống bệ bao lâu (ms) */
const STAMP_MS = 1000

/** Cây cỏ của đảo 1B, dọn quanh bệ, chỗ để thùng, lối kéo giữa hai chỗ và phía máy quay (cây không che lúc kéo thả) */
const ISLAND_SPAWNS = wildSpawns([
  { ...BASE, r: 6.5 },
  { ...SUPPLY, r: 6 },
  { ...STOOL, r: 2.5 },
  { x: (BASE.x + SUPPLY.x) / 2, z: (BASE.z + SUPPLY.z) / 2, r: 6 },
  { x: (BASE.x + SUPPLY.x) / 2 + 4, z: (BASE.z + SUPPLY.z) / 2 + 8, r: 5 },
])

// ---------- Vật liệu ----------

/** Bảng màu Chương 3 (GDD 7): xám giấy, xanh rêu, đỏ con dấu */
const C = {
  bia: '#d8d3c6',
  da: '#a9a396',
  daToi: '#857f72',
  khac: '#5f594e',
  hoc: '#3b3731',
  go: '#9a7650',
  goToi: '#5d432a',
  son: '#b3261e',
  thanTau: '#5e6a70',
  caBin: '#d7d9d3',
  khoi: '#3a3f42',
}

const std = (color: string) => <meshStandardMaterial color={color} flatShading roughness={0.9} />

/** Khối hộp đặt đáy chạm y (không đổ bóng: quy tắc hiệu năng, vật mới không bật castShadow mặc định) */
function Box({ s, p = [0, 0, 0], c }: { s: [number, number, number]; p?: [number, number, number]; c: string }) {
  return (
    <mesh position={[p[0], p[1] + s[1] / 2, p[2]]} receiveShadow>
      <boxGeometry args={s} />
      {std(c)}
    </mesh>
  )
}

let sealTex: THREE.Texture | null = null
/** Vết son con dấu (128 px, tạo một lần): khung vuông đỏ, hoa văn trong khung, không có chữ */
function sealTexture() {
  if (sealTex) return sealTex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  g.strokeStyle = g.fillStyle = '#c62a20'
  g.lineWidth = 10
  g.strokeRect(10, 10, 108, 108)
  g.lineWidth = 3
  g.strokeRect(24, 24, 80, 80)
  for (let i = 0; i < 4; i++) g.fillRect(34 + i * 17, 36, 8, 56)
  g.globalCompositeOperation = 'destination-out'
  // Mực không đều: lốm đốm như dấu đóng tay
  for (let i = 0; i < 60; i++) g.fillRect((i * 53) % 128, (i * 97) % 128, 3, 3)
  sealTex = new THREE.CanvasTexture(c)
  sealTex.colorSpace = THREE.SRGBColorSpace
  return sealTex
}

// ---------- Vật thể ----------

/** Bia chủ quyền: gốc ở chân bia (mép hốc), phần cắm hốc (SINK) nằm dưới gốc; mặt bia quay về +z */
function SteleMesh() {
  return (
    <group>
      <Box s={[BIA.w, BIA.h + SINK, BIA.d]} p={[0, -SINK, 0]} c={C.bia} />
      <Box s={[BIA.w + 0.14, 0.12, BIA.d + 0.1]} p={[0, BIA.h, 0]} c={C.da} />
      {/* Mái bia hình lăng trụ tam giác, đỉnh hướng lên */}
      <mesh position={[0, BIA.h + 0.12 + 0.085, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.17, 0.17, BIA.w + 0.14, 3, 1, false, Math.PI / 2]} />
        {std(C.da)}
      </mesh>
      {/* Vạch khắc trên mặt bia (không phải chữ thật) */}
      <Box s={[0.56, 0.09, 0.012]} p={[0, 1.42, BIA.d / 2]} c={C.khac} />
      {[0.76, 0.7, 0.76, 0.62, 0.46].map((w, i) => (
        <Box key={i} s={[w, 0.045, 0.012]} p={[0, 1.18 - i * 0.17, BIA.d / 2]} c={C.khac} />
      ))}
    </group>
  )
}

/** Con dấu: mặt dấu son đỏ, thân gỗ, chuôi tròn. Gốc ở mặt dấu. */
function SealMesh() {
  return (
    <group scale={SEAL_SCALE}>
      <Box s={[0.4, 0.08, 0.4]} c={C.son} />
      <Box s={[0.32, 0.24, 0.32]} p={[0, 0.08, 0]} c={C.goToi} />
      <mesh position={[0, 0.49, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.34, 8]} />
        {std(C.go)}
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        {std(C.go)}
      </mesh>
    </group>
  )
}

/** Bệ đá và vết son. Gốc ở mặt đất giữa bệ. */
function Plinth({ markRef }: { markRef: RefObject<THREE.MeshBasicMaterial | null> }) {
  const map = useMemo(() => sealTexture(), [])
  return (
    <group>
      <Box s={[LOW.w, LOW.h + 0.5, LOW.d]} p={[0, -0.5, 0]} c={C.daToi} />
      <Box s={[HIGH.w, HIGH.h, HIGH.d]} p={[0, LOW.h, HIGH.z]} c={C.da} />
      {/* Hốc cắm bia */}
      <Box s={[BIA.w + 0.04, 0.01, BIA.d + 0.04]} p={[0, TOP, HIGH.z]} c={C.hoc} />
      <mesh position={[MARK.x, LOW.h + 0.006, MARK.z]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.62, 0.62]} />
        <meshBasicMaterial ref={markRef} map={map} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Thùng gỗ chở bia và ghế gỗ đặt con dấu */
function Supply({ y, stoolY }: { y: number; stoolY: number }) {
  return (
    <>
      <group position={[SUPPLY.x, y, SUPPLY.z]}>
        <Box s={[CRATE.w, CRATE.h + 0.3, CRATE.d]} p={[0, -0.3, 0]} c={C.go} />
        {[-0.7, 0, 0.7].map((z) => (
          <Box key={z} s={[CRATE.w + 0.04, 0.08, 0.12]} p={[0, CRATE.h - 0.4, z]} c={C.goToi} />
        ))}
      </group>
      <group position={[STOOL.x, stoolY, STOOL.z]}>
        <Box s={[0.9, 0.08, 0.9]} p={[0, STOOL_H - 0.08, 0]} c={C.go} />
        {[-1, 1].flatMap((sx) =>
          [-1, 1].map((sz) => (
            <Box key={`${sx}${sz}`} s={[0.08, STOOL_H - 0.08 + 0.2, 0.08]} p={[sx * 0.36, -0.2, sz * 0.36]} c={C.goToi} />
          )),
        )}
      </group>
    </>
  )
}

/** Con tàu đưa đoàn ra đảo (đơn giản hóa): thân xám, ca-bin sáng, ống khói, cột; mũi tàu hướng +x, nhấp nhô nhẹ */
function Ship() {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const g = ref.current
    if (!g) return
    const t = clock.elapsedTime
    g.position.y = Math.sin(t * 0.8) * 0.25
    g.rotation.z = Math.sin(t * 0.7) * 0.02
  })
  return (
    <group position={[SHIP.x, 0, SHIP.z]} rotation-y={SHIP.ry}>
      <group ref={ref}>
        <Box s={[30, 3, 6]} p={[0, -1.6, 0]} c={C.thanTau} />
        <Box s={[4, 1.8, 5]} p={[13, -0.2, 0]} c={C.thanTau} />
        <Box s={[8, 2.6, 4.4]} p={[-2, 1.4, 0]} c={C.caBin} />
        <Box s={[4, 1.6, 3.6]} p={[-2, 4, 0]} c={C.caBin} />
        <mesh position={[-6.5, 4.6, 0]}>
          <cylinderGeometry args={[0.8, 0.9, 3, 8]} />
          {std(C.khoi)}
        </mesh>
        <Box s={[0.25, 9, 0.25]} p={[6, 1.4, 0]} c={C.khoi} />
      </group>
    </group>
  )
}

/** Vòng bụi tỏa ra ở chân bệ mỗi nhát nện trúng */
function Thump({ y }: { y: number }) {
  const ref = useRef<THREE.Mesh>(null)
  const t0 = useRef(0)
  useFrame(() => {
    const m = ref.current
    if (!m) return
    t0.current ||= performance.now()
    const k = Math.min(1, (performance.now() - t0.current) / 600)
    m.scale.setScalar(1 + k * 2.2)
    ;(m.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.7
    m.visible = k < 1
  })
  return (
    <mesh ref={ref} position={[0, y, HIGH.z]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.9, 1.25, 32]} />
      <meshBasicMaterial color="#e9dfc6" transparent opacity={0.7} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

// ---------- Kéo thả ----------

type Item = 'bia' | 'dau'

const nearBase = (p: THREE.Vector3) => Math.hypot(p.x - BASE.x, p.z - BASE.z) < DROP_R

/**
 * Kéo một vật bằng chuột trái (GDD 6: kéo thả): giữ con trỏ trên vật (pointer capture), tạm tắt xoay máy quay, chiếu
 * con trỏ xuống mặt phẳng ngang ở cao độ `plane`. Thả ra: gọi onRelease với điểm thả. Nhấp không kéo: onTap.
 */
function useDragItem({
  plane,
  enabled,
  onTap,
  onRelease,
}: {
  plane: number
  enabled: boolean
  onTap: () => void
  onRelease: (p: THREE.Vector3) => void
}) {
  const get = useThree((s) => s.get)
  /** Bật / tắt xoay máy quay (OrbitControls của CloseupCamera) trong lúc kéo */
  const orbit = (on: boolean) => {
    const c = get().controls as unknown as { enabled: boolean } | null
    if (c) c.enabled = on
  }
  const [hover, setHover] = useState(false)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const point = useRef(new THREE.Vector3())
  const ground = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -plane), [plane])
  useCursor(enabled && (hover || dragging), dragging ? 'grabbing' : 'grab')
  // Gỡ cảnh giữa chừng (xong hoạt động) thì trả lại xoay máy quay
  useEffect(() => () => orbit(true), []) // eslint-disable-line react-hooks/exhaustive-deps
  const end = () => {
    drag.current = null
    setDragging(false)
    orbit(true)
  }
  const handlers = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      setHover(true)
    },
    onPointerOut: () => setHover(false),
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      if (!enabled || e.button !== 0) return
      e.stopPropagation()
      ;(e.target as unknown as Element).setPointerCapture(e.pointerId)
      drag.current = { x: e.clientX, y: e.clientY, moved: false }
      orbit(false)
      useCloseup.getState().dismissHint()
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      const d = drag.current
      if (!d) return
      e.stopPropagation()
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) {
        d.moved = true
        setDragging(true)
      }
      if (d.moved) e.ray.intersectPlane(ground, point.current)
    },
    onPointerUp: (e: ThreeEvent<PointerEvent>) => {
      const d = drag.current
      if (!d) return
      e.stopPropagation()
      ;(e.target as unknown as Element).releasePointerCapture(e.pointerId)
      end()
      if (d.moved) onRelease(point.current.clone())
      else onTap()
    },
    onPointerCancel: end,
  }
  return { handlers, dragging, drag, point }
}

const damp3 = (v: THREE.Vector3, to: THREE.Vector3, k: number, dt: number) =>
  v.set(THREE.MathUtils.damp(v.x, to.x, k, dt), THREE.MathUtils.damp(v.y, to.y, k, dt), THREE.MathUtils.damp(v.z, to.z, k, dt))

interface ItemProps {
  held: boolean
  enabled: boolean
  plane: number
  onTap: () => void
  onDragChange: (dragging: boolean) => void
}

/**
 * Bia: nằm ngửa trên thùng → dựng đứng khi được kéo / bê → đứng trên hốc bệ, lún dần theo số nhát nện trúng.
 * Hồ sơ còn giấy giả: thả lên bệ thì chao đảo, nghiêng rồi về lại thùng.
 */
function SteleItem({ home, seat, ...p }: ItemProps & { home: THREE.Vector3; seat: THREE.Vector3 }) {
  const ref = useRef<THREE.Group>(null)
  const pose = useRef({ upright: 0, want: new THREE.Vector3() })
  const { handlers, dragging, drag, point } = useDragItem({
    plane: p.plane,
    enabled: p.enabled,
    onTap: p.onTap,
    onRelease: (at) => {
      if (nearBase(at)) useCh3.getState().placeStele()
    },
  })
  const { onDragChange } = p
  useEffect(() => onDragChange(dragging), [dragging, onDragChange])
  useFrame(({ clock }, dt) => {
    const g = ref.current
    if (!g) return
    const s = useCh3.getState().stele
    const since = Date.now() - s.refusedAt
    const wobbling = !s.placed && s.refusedAt > 0 && since < WOBBLE_MS
    const want = pose.current.want
    let up = 1
    let tilt = 0
    if (s.placed) want.copy(seat).setY(seat.y + SINK * (1 - s.hits / STELE_HITS))
    else if (wobbling) {
      // Chao mỗi lúc một mạnh, cuối cùng nghiêng hẳn rồi đổ về thùng
      const t = since / 1000
      want.copy(seat).setY(seat.y + SINK + 0.05)
      tilt = t < 1.1 ? Math.sin(t * 17) * 0.07 * (1 + t * 3) : 0.55
    } else if (drag.current?.moved) want.copy(point.current).setY(Math.max(point.current.y, p.plane) + LIFT)
    else if (p.held) want.copy(home).setY(home.y + 1.6 + Math.sin(clock.elapsedTime * 3) * 0.08)
    else {
      want.copy(home)
      up = 0
    }
    damp3(g.position, want, s.placed ? 14 : 10, dt)
    pose.current.upright = THREE.MathUtils.damp(pose.current.upright, up, 8, dt)
    g.rotation.x = (-Math.PI / 2) * (1 - pose.current.upright)
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, tilt, wobbling ? 20 : 8, dt)
  })
  return (
    <group ref={ref} position={home.toArray()} rotation-x={-Math.PI / 2}>
      <SteleMesh />
      {/* Vùng bấm rộng hơn bia cho dễ cầm */}
      <mesh position={[0, BIA.h / 2, 0]} {...handlers}>
        <boxGeometry args={[BIA.w + 0.8, BIA.h + 0.6, BIA.d + 0.9]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Con dấu: trên ghế → kéo / bê → nện xuống mặt bệ in vết son → nằm cạnh vết son */
function SealItem({ home, base, sealedAt, ...p }: ItemProps & { home: THREE.Vector3; base: THREE.Vector3; sealedAt: RefObject<number> }) {
  const ref = useRef<THREE.Group>(null)
  const want = useRef(new THREE.Vector3())
  const { handlers, dragging, drag, point } = useDragItem({
    plane: p.plane,
    enabled: p.enabled,
    onTap: p.onTap,
    onRelease: (at) => {
      if (nearBase(at)) useCh3.getState().sealStele()
    },
  })
  const { onDragChange } = p
  useEffect(() => onDragChange(dragging), [dragging, onDragChange])
  useFrame(({ clock }, dt) => {
    const g = ref.current
    if (!g) return
    const mark = new THREE.Vector3(base.x + MARK.x, base.y + LOW.h, base.z + MARK.z)
    let k = 10
    if (useCh3.getState().stele.sealed) {
      const t = performance.now() - sealedAt.current
      if (t < STAMP_MS * 0.35) want.current.copy(mark).setY(mark.y + 1.2)
      else if (t < STAMP_MS * 0.5) {
        want.current.copy(mark)
        k = 40
      } else if (t < STAMP_MS) want.current.copy(mark).setY(mark.y + 0.9)
      else want.current.set(base.x + SEAL_REST.x, base.y + LOW.h, base.z + SEAL_REST.z)
    } else if (drag.current?.moved) want.current.copy(point.current).setY(Math.max(point.current.y, p.plane) + LIFT)
    else if (p.held) want.current.copy(home).setY(home.y + 1.3 + Math.sin(clock.elapsedTime * 3) * 0.08)
    else want.current.copy(home)
    damp3(g.position, want.current, k, dt)
  })
  return (
    <group ref={ref} position={home.toArray()}>
      <SealMesh />
      <mesh position={[0, 0.7, 0]} {...handlers}>
        <boxGeometry args={[1.4, 1.6, 1.4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

// ---------- Cảnh ----------

export function Ch3Stele() {
  const raw = useLoader(THREE.FileLoader, BORROWED_HEIGHT_URL) as string
  const heightmap = useMemo(() => new Heightmap(JSON.parse(raw)), [raw])
  const stele = useCh3((s) => s.stele)
  const { placed, sealed, hits, blocked, refusedAt } = stele
  const done = hits >= STELE_HITS
  /** Bia không đứng được và giấy tờ chưa sửa: bảng 2D sửa giấy tờ đang mở, chưa kéo bia lại được */
  const locked = blocked && refusedAt > 0
  const [picked, setPicked] = useState<Item | null>(null)
  // Bia đã lên bệ hoặc bị từ chối, con dấu đã đóng: thôi bê
  const held = picked === 'bia' && (placed || locked) ? null : picked === 'dau' && sealed ? null : picked
  const [dragging, setDragging] = useState<Item | null>(null)
  const carrying = held ?? dragging

  // Cao độ chân bệ: trung bình mặt đất dưới bệ (tầng dưới cắm sâu 0,5 m che chỗ lồi lõm)
  const baseY = useMemo(() => {
    let sum = 0
    let n = 0
    for (let dx = -1.5; dx <= 1.5; dx += 0.5)
      for (let dz = -1; dz <= 1; dz += 0.5) {
        sum += heightmap.sample(BASE.x + dx, BASE.z + dz)
        n++
      }
    return sum / n
  }, [heightmap])
  const supplyY = useMemo(() => heightmap.sample(SUPPLY.x, SUPPLY.z), [heightmap])
  const stoolY = useMemo(() => heightmap.sample(STOOL.x, STOOL.z), [heightmap])
  const base = useMemo(() => new THREE.Vector3(BASE.x, baseY, BASE.z), [baseY])
  const seat = useMemo(() => new THREE.Vector3(BASE.x, baseY + TOP, BASE.z + HIGH.z), [baseY])
  // Bia nằm ngửa trên thùng, chân bia về phía nam (phía máy quay)
  const steleHome = useMemo(() => new THREE.Vector3(SUPPLY.x, supplyY + CRATE.h + BIA.d / 2, SUPPLY.z + 0.95), [supplyY])
  const sealHome = useMemo(() => new THREE.Vector3(STOOL.x, stoolY + STOOL_H, STOOL.z), [stoolY])

  // Vết son hiện ra lúc con dấu chạm mặt bệ
  const sealedAt = useRef(0)
  const markRef = useRef<THREE.MeshBasicMaterial>(null)
  useEffect(() => {
    if (sealed) sealedAt.current = performance.now()
  }, [sealed])
  useFrame((_, dt) => {
    const m = markRef.current
    if (!m) return
    const show = sealed && performance.now() - sealedAt.current > STAMP_MS * 0.4
    m.opacity = THREE.MathUtils.damp(m.opacity, show ? 0.95 : 0, 10, dt)
  })

  // Nện trúng: máy quay rung, bụi tỏa ở chân bệ
  useEffect(() => {
    if (hits > 0) useCloseup.getState().kick()
  }, [hits])

  // Danh sách việc và nhiệm vụ trên HUD. Bảng 2D mở ở cạnh phải thì ẩn danh sách việc (cùng chỗ)
  useEffect(() => {
    const { setTasks, setQuest } = useCloseup.getState()
    const panel = locked || sealed
    setTasks(
      panel
        ? null
        : [
            { label: 'Kéo bia chủ quyền lên bệ đá', done: placed },
            { label: 'Kéo con dấu xác nhận lên bệ', done: sealed },
            { label: 'Nện bia cho lún chắc', done, progress: `${hits}/${STELE_HITS}` },
          ],
    )
    setQuest(
      locked
        ? 'Sửa lại giấy tờ trên bảng bên phải rồi dựng bia tiếp'
        : !placed
          ? 'Kéo bia chủ quyền từ thùng gỗ thả lên bệ đá'
          : !sealed
            ? 'Kéo con dấu xác nhận thả lên bệ đá'
            : done
              ? 'Bia đã đứng vững'
              : 'Nện bia đúng nhịp ba lần cho bia đứng vững',
    )
  }, [locked, placed, sealed, hits, done])
  useEffect(
    () => () => {
      useCloseup.getState().setTasks(null)
      useCloseup.getState().setQuest(null)
    },
    [],
  )

  const tap = (item: Item) => {
    useCloseup.getState().dismissHint()
    setPicked(held === item ? null : item)
  }
  const dropOnBase = () => {
    useCloseup.getState().dismissHint()
    if (held === 'bia') useCh3.getState().placeStele()
    else if (held === 'dau') useCh3.getState().sealStele()
    else
      return useCloseup
        .getState()
        .showToast(placed ? 'Bấm nhãn Con dấu xác nhận trước, rồi bấm bệ đá.' : 'Bấm nhãn Bia chủ quyền trước, rồi bấm bệ đá.')
    setPicked(null)
  }

  // Máy quay: thấy cả thùng gỗ và bệ; bảng 2D mở thì lệch sang phải cho bệ nằm nửa trái; lúc nện thì sát bệ
  const home = useMemo(
    () => ({ target: [(BASE.x + SUPPLY.x) / 2, baseY + 1, (BASE.z + SUPPLY.z) / 2] as const, dist: 25, azimuth: AZIMUTH }),
    [baseY],
  )
  const focus = useMemo<CloseupPose | null>(() => {
    // Dựng xong: bia đứng giữa khung hình (bảng 2D ẩn đi khi Chuyên viên nói lời kết)
    if (done) return { target: [BASE.x, baseY + 1.3, BASE.z], dist: 15 }
    if (sealed) return { target: [BASE.x + RIGHT.x * 2.6, baseY + 1.3, BASE.z + RIGHT.z * 2.6], dist: 13 }
    if (locked) return { target: [BASE.x + RIGHT.x * 6, baseY + 1, BASE.z + RIGHT.z * 6 + 3], dist: 24 }
    return null
  }, [sealed, locked, done, baseY])

  const stage = !placed ? 'bia' : !sealed ? 'dau' : null
  const groundPlane = baseY + 0.2

  return (
    <>
      <MapHoangSa1836 />
      <Spawns spawns={ISLAND_SPAWNS} />
      <Ocean heightmap={heightmap} sunDir={SUN_DIR} />
      <Ship />
      <group position={base.toArray()}>
        <Plinth markRef={markRef} />
        {hits > 0 && <Thump key={hits} y={TOP + 0.02} />}
      </group>
      <Supply y={supplyY} stoolY={stoolY} />
      <SteleItem
        home={steleHome}
        seat={seat}
        held={held === 'bia'}
        enabled={stage === 'bia' && !locked}
        plane={groundPlane}
        onTap={() => tap('bia')}
        onDragChange={(d) => setDragging((x) => (d ? 'bia' : x === 'bia' ? null : x))}
      />
      <SealItem
        home={sealHome}
        base={base}
        sealedAt={sealedAt}
        held={held === 'dau'}
        enabled={stage === 'dau'}
        plane={groundPlane}
        onTap={() => tap('dau')}
        onDragChange={(d) => setDragging((x) => (d ? 'dau' : x === 'dau' ? null : x))}
      />

      {/* Chỗ bấm: nhãn giấy trên vật (bấm để nhấc lên) và trên bệ (bấm để đặt), dùng được bằng Tab + Enter */}
      {stage === 'bia' && !locked && (
        <ClickSpot
          position={[SUPPLY.x, supplyY, SUPPLY.z + CRATE.d / 2 + 0.6]}
          icon="▲"
          label={held === 'bia' ? 'Đang bê bia' : 'Bia chủ quyền'}
          onClick={() => tap('bia')}
          accent={!held}
          radius={1.3}
          lift={3.4}
          hideLabel={dragging === 'bia'}
        />
      )}
      {stage === 'dau' && (
        <ClickSpot
          position={[STOOL.x, stoolY, STOOL.z + 0.9]}
          icon="◆"
          label={held === 'dau' ? 'Đang cầm con dấu' : 'Con dấu xác nhận'}
          onClick={() => tap('dau')}
          accent={!held}
          color="#ff8a7a"
          radius={1}
          lift={3}
          hideLabel={dragging === 'dau'}
        />
      )}
      {stage && !locked && (
        <ClickSpot
          position={[BASE.x, baseY + LOW.h, BASE.z]}
          icon="▼"
          label={carrying === 'bia' ? 'Đặt bia lên bệ' : carrying === 'dau' ? 'Đóng dấu lên bệ' : 'Bệ đá'}
          onClick={dropOnBase}
          accent={!!carrying}
          color={carrying ? '#ffd36b' : '#f3ead6'}
          radius={2.1}
          lift={4.4}
        />
      )}
      <CloseupCamera home={home} focus={focus} azimuthRange={0.8} minDistance={9} maxDistance={120} />
    </>
  )
}
