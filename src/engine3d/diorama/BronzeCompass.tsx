// La bàn "Ký" bằng đồng trên bàn Phòng Lưu trữ (GDD 4, Màn mở đầu "Khôi phục la bàn"), dựng hoàn toàn 3D.
// Ba khe khắc ba hình (cọc gỗ, ngọn hải đăng, cuộn bản đồ); ba mảnh đồng khắc số nằm trên bàn trước la bàn.
// Bấm một mảnh (mảnh nhấc lên, khe sáng chờ) rồi bấm khe: đúng thì mảnh bay vào khớp kêu "cạch", sai thì bật ra.
// Đủ ba mảnh: kim quay tít, bánh răng và vành răng quay, la bàn bừng sáng rồi chìm vào mặt bàn; sau đó mặt bàn tách
// đôi và sa bàn dâng lên (Rise trong DioramaCanvas, cùng đồng hồ hoạt cảnh `clock`).
// Logic khớp nằm ở state/introStore; ở đây chỉ vẽ và nhận cú bấm. Nút ẩn (sr-only) cho bàn phím và trình đọc màn hình.
import { Html, Text } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { COMPASS } from '../../content/intro'
import { compassUnlocked, useIntro } from '../../state/introStore'
import { sfx } from '../../systems/sfx'
import { htmlLayer } from '../htmlLayer'
import { COMPASS_VIEW, DESK_Y, UNLOCK, UNLOCK_PRE } from './compassTiming'
import { SIGN_FONT, ensureSignFont } from './signFont'

ensureSignFont()

/** Kích thước la bàn (đơn vị sa bàn) */
const C = {
  /** Bán kính đế */
  r: 0.8,
  /** Bề dày đế */
  h: 0.12,
  /** Tâm khe cách tâm la bàn */
  slotR: 0.5,
  /** Bán kính khe và mảnh đồng */
  slot: 0.16,
  /** Mảnh đồng nằm trên bàn, trước la bàn (về phía máy quay) */
  pieceZ: 1.2,
  pieceGap: 0.48,
  /** Mảnh đang chọn nhấc lên bấy nhiêu */
  lift: 0.16,
} as const

/** Tư thế máy quay lúc chờ đặt mảnh: nhìn xuống la bàn từ phía trước (CameraRig dùng chung, la bàn xoay mặt về đây) */
const BRONZE = '#b07a3c'
const BRONZE_DARK = '#6e4720'
const BRONZE_LIGHT = '#d6a964'
const GLOW = '#ffcf7a'

/** Góc của khe trên mặt la bàn (rad, 0 = phía xa máy quay, theo chiều kim đồng hồ nhìn từ trên) */
const SLOT_ANGLE: Record<string, number> = { coc: 0, 'hai-dang': (-2 * Math.PI) / 3, 'ban-do': (2 * Math.PI) / 3 }
const slotPos = (id: string): [number, number, number] => {
  const a = SLOT_ANGLE[id] ?? 0
  return [Math.sin(a) * C.slotR, C.h, -Math.cos(a) * C.slotR]
}
const piecePos = (i: number): [number, number, number] => [(i - 1) * C.pieceGap, 0.025, C.pieceZ]

// ---------- Hình khắc (đắp nổi trong lòng khe) ----------

const extrude = (shape: THREE.Shape, depth = 0.012) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 6 })
  g.rotateX(-Math.PI / 2)
  return g
}

/** Cọc gỗ: thân vuông, đầu vạt, mũi nhọn */
function postShape() {
  const s = new THREE.Shape()
  s.moveTo(-0.03, -0.06)
  s.lineTo(0, -0.11)
  s.lineTo(0.03, -0.06)
  s.lineTo(0.03, 0.08)
  s.lineTo(0, 0.11)
  s.lineTo(-0.03, 0.08)
  s.closePath()
  return s
}

/** Ngọn hải đăng: thân thon, đèn, mái nhọn, hai tia sáng */
function lighthouseShapes() {
  const tower = new THREE.Shape()
  tower.moveTo(-0.05, -0.11)
  tower.lineTo(0.05, -0.11)
  tower.lineTo(0.03, 0.04)
  tower.lineTo(-0.03, 0.04)
  tower.closePath()
  const lamp = new THREE.Shape()
  lamp.moveTo(-0.035, 0.05)
  lamp.lineTo(0.035, 0.05)
  lamp.lineTo(0.035, 0.085)
  lamp.lineTo(0, 0.115)
  lamp.lineTo(-0.035, 0.085)
  lamp.closePath()
  const ray = (dir: number) => {
    const r = new THREE.Shape()
    r.moveTo(dir * 0.045, 0.072)
    r.lineTo(dir * 0.12, 0.1)
    r.lineTo(dir * 0.12, 0.05)
    r.closePath()
    return r
  }
  return [tower, lamp, ray(1), ray(-1)]
}

/** Cuộn bản đồ: tờ giấy giữa hai trục cuộn */
function scrollShapes() {
  const sheet = new THREE.Shape()
  sheet.moveTo(-0.075, -0.06)
  sheet.lineTo(0.075, -0.06)
  sheet.lineTo(0.075, 0.06)
  sheet.lineTo(-0.075, 0.06)
  sheet.closePath()
  // Đường hải trình khoét trên tờ giấy
  const path = new THREE.Path()
  path.moveTo(-0.05, -0.03)
  path.lineTo(-0.01, 0.01)
  path.lineTo(0.02, -0.01)
  path.lineTo(0.05, 0.03)
  path.lineTo(0.045, 0.036)
  path.lineTo(0.018, 0.0)
  path.lineTo(-0.012, 0.02)
  path.lineTo(-0.055, -0.024)
  path.closePath()
  sheet.holes.push(path)
  const roll = (y: number) => {
    const r = new THREE.Shape()
    r.moveTo(-0.1, y - 0.018)
    r.lineTo(0.1, y - 0.018)
    r.lineTo(0.1, y + 0.018)
    r.lineTo(-0.1, y + 0.018)
    r.closePath()
    return r
  }
  return [sheet, roll(-0.075), roll(0.075)]
}

function Emblem({ id }: { id: string }) {
  const geos = useMemo(() => {
    const shapes = id === 'coc' ? [postShape()] : id === 'hai-dang' ? lighthouseShapes() : scrollShapes()
    return shapes.map((s) => extrude(s))
  }, [id])
  return (
    <group position-y={0.004}>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color={BRONZE_LIGHT} metalness={0.35} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

// ---------- Bánh răng ----------

function gearGeometry(r: number, teeth: number, depth: number, hole = r * 0.3) {
  const s = new THREE.Shape()
  const inner = r * 0.82
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2
    const step = (Math.PI * 2) / teeth
    const pts = [
      [inner, a0],
      [r, a0 + step * 0.15],
      [r, a0 + step * 0.45],
      [inner, a0 + step * 0.6],
    ]
    pts.forEach(([rr, a], k) => {
      const x = Math.cos(a) * rr
      const y = Math.sin(a) * rr
      if (i === 0 && k === 0) s.moveTo(x, y)
      else s.lineTo(x, y)
    })
  }
  s.closePath()
  const h = new THREE.Path()
  h.absarc(0, 0, hole, 0, Math.PI * 2, true)
  s.holes.push(h)
  // Bốn lỗ khoét giữa vành và trục cho ra dáng bánh răng đồng
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4
    const p = new THREE.Path()
    p.absarc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.13, 0, Math.PI * 2, true)
    s.holes.push(p)
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 4 })
  g.rotateX(-Math.PI / 2)
  return g
}

// ---------- La bàn ----------

interface Clock {
  current: { t: number }
}

/**
 * La bàn và ba mảnh đồng. `clock.current.t`: đồng hồ hoạt cảnh của Rise, âm trong lúc mở khóa (-UNLOCK_PRE → 0).
 * `waiting`: còn chờ người chơi đặt mảnh (nhận cú bấm, mảnh nằm trên bàn).
 */
export function BronzeCompass({ clock, waiting }: { clock: Clock; waiting: boolean }) {
  const root = useRef<THREE.Group>(null)
  const needle = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Group>(null)
  const gears = useRef<(THREE.Group | null)[]>([])
  const glow = useRef<THREE.PointLight>(null)
  const faceMat = useRef<THREE.MeshStandardMaterial>(null)
  const slotMats = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const pieces = useRef<(THREE.Group | null)[]>([])
  const pieceMats = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const spin = useRef({ needle: 0, gear: 0, sank: false })
  const gearGeo = useMemo(() => gearGeometry(0.11, 10, 0.03), [])
  const ringGeo = useMemo(() => gearGeometry(C.r + 0.05, 48, 0.05, C.r - 0.02), [])

  // Vào thẳng bước sa bàn (tải lại giữa chừng): la bàn đã mở khóa từ trước, các mảnh nằm sẵn trong khe
  useEffect(() => {
    if (!waiting && !compassUnlocked(useIntro.getState())) useIntro.getState().solve()
  }, [waiting])
  const selected = useIntro((s) => s.selected)
  const placed = useIntro((s) => s.placed)
  const pieceSlot = (item: string) => Object.entries(placed).find(([, v]) => v === item)?.[0]

  useFrame(({ clock: c }, dt) => {
    const t = clock.current.t
    const now = c.elapsedTime
    const sp = spin.current
    const ui = useIntro.getState()
    // Mở khóa: 0 → 1 trong UNLOCK.gears, rồi chìm trong UNLOCK.sink
    const unlock = waiting ? 0 : THREE.MathUtils.clamp((t + UNLOCK_PRE) / UNLOCK.gears, 0, 1)
    const sink = waiting ? 0 : THREE.MathUtils.clamp((t + UNLOCK.sink) / UNLOCK.sink, 0, 1)
    if (!waiting && !sp.sank && sink > 0) {
      sp.sank = true
      sfx('thud', { rate: 0.7 })
    }
    if (root.current) {
      root.current.position.y = DESK_Y - sink * sink * (C.h + 0.25)
      root.current.visible = t < 0.15
    }
    // Kim: rung nhẹ khi chờ, quay tít khi mở khóa rồi dừng đúng hướng bắc
    sp.needle += dt * (unlock > 0 && unlock < 1 ? 14 * Math.sin(unlock * Math.PI) + 2 : 0)
    if (needle.current) needle.current.rotation.y = unlock >= 1 ? THREE.MathUtils.damp(needle.current.rotation.y, Math.round(sp.needle / (Math.PI * 2)) * Math.PI * 2, 4, dt) : sp.needle + Math.sin(now * 1.7) * 0.12 * (1 - unlock)
    sp.gear += dt * 3.2 * unlock
    gears.current.forEach((g, i) => g && (g.rotation.y = (i % 2 ? -1 : 1) * sp.gear * 1.6))
    if (ring.current) ring.current.rotation.y = -sp.gear * 0.35
    // Bừng sáng
    const bright = unlock * (1 - sink * 0.6)
    if (glow.current) glow.current.intensity = bright * 6
    if (faceMat.current) faceMat.current.emissiveIntensity = bright * 0.6
    // Khe: sáng chờ khi đang cầm một mảnh; khe đã khớp sáng dịu
    COMPASS.slots.forEach((s, i) => {
      const m = slotMats.current[i]
      if (!m) return
      const filled = !!ui.placed[s.id]
      const want = !filled && ui.selected ? 0.35 + 0.35 * Math.sin(now * 5) : filled ? 0.25 : 0
      m.emissiveIntensity = Math.max(want, bright)
    })
    // Mảnh đồng: nằm trên bàn / nhấc lên khi chọn / bay vào khe / bật ra khi sai
    COMPASS.items.forEach((it, i) => {
      const g = pieces.current[i]
      if (!g) return
      const slot = Object.entries(ui.placed).find(([, v]) => v === it.id)?.[0]
      const home = piecePos(i)
      let tx = home[0]
      let ty = home[1]
      let tz = home[2]
      if (slot) {
        ;[tx, ty, tz] = slotPos(slot)
        ty += 0.01
      } else if (ui.selected === it.id) {
        ty += C.lift + Math.sin(now * 3) * 0.02
      }
      const w = ui.wrong
      const since = w && w.item === it.id ? (performance.now() - w.at) / 1000 : 9
      if (since < 0.7) {
        // Bay nửa đường tới khe rồi bật ngược về chỗ cũ
        const k = Math.sin((since / 0.7) * Math.PI) * 0.55
        const s = slotPos(w!.slot)
        tx = THREE.MathUtils.lerp(home[0], s[0], k)
        tz = THREE.MathUtils.lerp(home[2], s[2], k)
        ty = home[1] + k * 0.5
      }
      const p = g.position
      const far = Math.hypot(tx - p.x, tz - p.z)
      p.x = THREE.MathUtils.damp(p.x, tx, 9, dt)
      p.z = THREE.MathUtils.damp(p.z, tz, 9, dt)
      // Bay theo đường vòng cung: càng xa đích càng nhấc cao
      p.y = THREE.MathUtils.damp(p.y, ty + Math.min(0.35, far * 0.4), 12, dt)
      g.rotation.z = since < 0.7 ? Math.sin(since * 40) * 0.2 * (1 - since / 0.7) : THREE.MathUtils.damp(g.rotation.z, 0, 10, dt)
      const m = pieceMats.current[i]
      if (m) m.emissiveIntensity = ui.selected === it.id ? 0.45 + 0.2 * Math.sin(now * 6) : slot ? bright * 0.8 : 0
    })
  })

  const hover = (on: boolean) => (e: ThreeEvent<PointerEvent>) => {
    if (on && !waiting) return
    e.stopPropagation()
    document.body.style.cursor = on ? 'pointer' : ''
  }
  const pick = (id: string) => (e?: ThreeEvent<MouseEvent>) => {
    e?.stopPropagation()
    if (!waiting || pieceSlot(id)) return
    sfx('click')
    useIntro.getState().select(id)
  }
  const drop = (slot: string) => (e?: ThreeEvent<MouseEvent>) => {
    e?.stopPropagation()
    if (!waiting) return
    const r = useIntro.getState().attempt(slot)
    if (r === 'ok') sfx('stamp')
    else if (r === 'wrong') sfx('bad')
  }

  return (
    <group ref={root} position={[0, DESK_Y, 0]} rotation-y={COMPASS_VIEW.theta}>
      {/* Đế đồng, vành nổi, mặt lõm */}
      <mesh position-y={C.h / 2}>
        <cylinderGeometry args={[C.r, C.r * 1.04, C.h, 48]} />
        <meshStandardMaterial color={BRONZE} metalness={0.4} roughness={0.42} />
      </mesh>
      <mesh position-y={C.h} rotation-x={Math.PI / 2}>
        <torusGeometry args={[C.r - 0.03, 0.035, 8, 48]} />
        <meshStandardMaterial color={BRONZE_LIGHT} metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position-y={C.h + 0.002}>
        <cylinderGeometry args={[C.r - 0.07, C.r - 0.07, 0.004, 48]} />
        <meshStandardMaterial ref={faceMat} color={BRONZE_DARK} metalness={0.3} roughness={0.55} emissive={GLOW} emissiveIntensity={0} />
      </mesh>
      {/* Vành răng quanh đế: quay khi mở khóa */}
      <group ref={ring} position-y={C.h * 0.25}>
        <mesh geometry={ringGeo}>
          <meshStandardMaterial color={BRONZE_DARK} metalness={0.45} roughness={0.4} />
        </mesh>
      </group>
      {/* Vòng chia độ và hoa gió 8 cánh */}
      <mesh position-y={C.h + 0.006} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.3, 0.012, 6, 40]} />
        <meshStandardMaterial color={BRONZE_LIGHT} metalness={0.35} roughness={0.4} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        const long = i % 2 === 0
        const len = long ? 0.27 : 0.16
        return (
          <mesh key={i} position={[Math.sin(a) * len * 0.5, C.h + 0.008, -Math.cos(a) * len * 0.5]} rotation-y={-a} scale={[long ? 0.05 : 0.035, 0.012, len * 0.5]}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={long ? BRONZE_LIGHT : BRONZE} metalness={0.4} roughness={0.38} />
          </mesh>
        )
      })}
      {/* Vạch chia quanh mép mặt */}
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2
        const r = C.r - 0.1
        return (
          <mesh key={i} position={[Math.sin(a) * r, C.h + 0.006, -Math.cos(a) * r]} rotation-y={-a}>
            <boxGeometry args={[0.008, 0.004, i % 3 === 0 ? 0.05 : 0.025]} />
            <meshStandardMaterial color={BRONZE_LIGHT} />
          </mesh>
        )
      })}
      {/* Kim la bàn: nửa đỏ chỉ bắc */}
      <group ref={needle} position-y={C.h + 0.04}>
        <mesh position-z={-0.1} scale={[0.025, 0.01, 0.12]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#b23a2b" metalness={0.2} roughness={0.5} />
        </mesh>
        <mesh position-z={0.1} scale={[0.025, 0.01, 0.12]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={BRONZE_LIGHT} metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.025, 0.03, 0.03, 12]} />
          <meshStandardMaterial color={BRONZE_DARK} metalness={0.4} roughness={0.4} />
        </mesh>
      </group>
      {/* Ba bánh răng lộ giữa các khe */}
      {[Math.PI / 3, Math.PI, -Math.PI / 3].map((a, i) => (
        <group key={i} ref={(g) => void (gears.current[i] = g)} position={[Math.sin(a) * 0.52, C.h - 0.012, -Math.cos(a) * 0.52]}>
          <mesh geometry={gearGeo}>
            <meshStandardMaterial color={BRONZE_LIGHT} metalness={0.45} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Ba khe khắc hình */}
      {COMPASS.slots.map((s, i) => {
        const [x, y, z] = slotPos(s.id)
        return (
          <group key={s.id} position={[x, y, z]}>
            <mesh position-y={-0.004} onClick={drop(s.id)} onPointerOver={hover(true)} onPointerOut={hover(false)}>
              <cylinderGeometry args={[C.slot, C.slot, 0.012, 28]} />
              <meshStandardMaterial ref={(m) => void (slotMats.current[i] = m)} color="#3a2410" roughness={0.7} emissive={GLOW} emissiveIntensity={0} />
            </mesh>
            <mesh rotation-x={Math.PI / 2} position-y={0.004}>
              <torusGeometry args={[C.slot + 0.012, 0.016, 6, 28]} />
              <meshStandardMaterial color={BRONZE_LIGHT} metalness={0.4} roughness={0.35} />
            </mesh>
            {/* Hình khắc đứng thẳng theo hướng nhìn của máy quay (không xoay theo góc khe) */}
            {!placed[s.id] && <Emblem id={s.id} />}
            {waiting && !placed[s.id] && (
              <Html position={[0, 0, 0]} portal={htmlLayer} zIndexRange={[1, 0]}>
                <button className="sr-only pointer-events-auto" onClick={() => drop(s.id)()}>
                  {s.label}
                </button>
              </Html>
            )}
          </group>
        )
      })}
      {/* Ba mảnh đồng khắc số */}
      {COMPASS.items.map((it, i) => (
        <group key={it.id} ref={(g) => void (pieces.current[i] = g)} position={piecePos(i)}>
          <mesh onClick={pick(it.id)} onPointerOver={hover(true)} onPointerOut={hover(false)}>
            <cylinderGeometry args={[C.slot - 0.01, C.slot, 0.05, 28]} />
            <meshStandardMaterial ref={(m) => void (pieceMats.current[i] = m)} color="#c08a45" metalness={0.4} roughness={0.38} emissive={GLOW} emissiveIntensity={0} />
          </mesh>
          <mesh position-y={0.026} rotation-x={Math.PI / 2}>
            <torusGeometry args={[C.slot - 0.03, 0.008, 4, 28]} />
            <meshStandardMaterial color={BRONZE_DARK} />
          </mesh>
          <Text
            font={SIGN_FONT}
            position={[0, 0.027, 0]}
            rotation-x={-Math.PI / 2}
            fontSize={it.label.length > 3 ? 0.075 : 0.1}
            color="#3a2410"
            anchorX="center"
            anchorY="middle"
          >
            {it.label}
          </Text>
          {waiting && !pieceSlot(it.id) && (
            <Html position={[0, 0, 0]} portal={htmlLayer} zIndexRange={[1, 0]}>
              <button className="sr-only pointer-events-auto" aria-pressed={selected === it.id} onClick={() => pick(it.id)()}>
                {it.label} {it.sub}
              </button>
            </Html>
          )}
        </group>
      ))}
      <pointLight ref={glow} position={[0, 0.9, 0]} color={GLOW} intensity={0} distance={4} decay={1.5} />
    </group>
  )
}
