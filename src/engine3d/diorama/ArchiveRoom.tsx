// Phòng Lưu trữ quanh sa bàn (GDD 7 "Sa bàn giấy dó", GDD 15 phong cách anime): bàn gỗ, đồ vật của người đi biển
// bày quanh khung sa bàn, đèn lồng treo, tủ sách xa xa, bụi sáng lơ lửng; trên sa bàn có mây bông và hải âu bay.
// Toàn bộ dựng bằng khối low-poly (không texture ngoài); toon + viền mực tự phủ qua AnimeToonScene, vân giấy qua
// DoPaperScene. Không bật castShadow (quy tắc hiệu năng); sách trên kệ dùng instancing.
// Tọa độ sa bàn: khung ngoài ±4,38; mặt bàn ở TABLE_Y; máy quay mặc định nhìn từ đông nam (+x, +z).
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { SEA_Y } from '../../content/archipelago'
import { useSettings } from '../../state/settingsStore'
import { skipOutline } from '../materials/animeToon'

/** Mặt bàn gỗ của Phòng Lưu trữ (khớp Frame trong Landscape.tsx) */
export const TABLE_Y = SEA_Y - 0.16 - 0.5 + 0.09

/** Núm chỉnh phòng */
const ROOM = {
  /** Mặt bàn (rộng × sâu) */
  table: [20, 16] as const,
  /** Sàn nhà cách mặt bàn */
  floorDrop: 3.2,
  /** Tường và tủ sách: cách tâm (đủ xa để máy quay lùi tối đa 15 không chui vào tường) */
  wall: 19,
  wallHeight: 13,
  lanternGlow: '#ffb15c',
  dust: 140,
} as const

const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/** Bảng màu sách: đỏ son, chàm, lục, nghệ, nâu, kem */
const BOOK_COLORS = ['#b8432f', '#2f4f8f', '#3f7a52', '#d9a23a', '#7a4a2a', '#efe1c2', '#8c3a5a', '#2f6f7a'].map((c) => new THREE.Color(c))

function Mat({ color, name, rough = 0.85 }: { color: string; name?: string; rough?: number }) {
  return <meshStandardMaterial name={name} color={color} roughness={rough} flatShading />
}

/** Chồng sách cổ, gáy màu, hơi xô lệch */
function BookStack({ position, rotY = 0 }: { position: [number, number, number]; rotY?: number }) {
  const books = [
    { w: 1.25, h: 0.16, d: 0.9, c: '#7a4a2a', r: 0 },
    { w: 1.1, h: 0.14, d: 0.82, c: '#2f4f8f', r: 0.12 },
    { w: 1.0, h: 0.18, d: 0.74, c: '#b8432f', r: -0.08 },
    { w: 0.86, h: 0.12, d: 0.66, c: '#3f7a52', r: 0.2 },
  ]
  let y = 0
  return (
    <group position={position} rotation-y={rotY}>
      {books.map((b, i) => {
        const at = y + b.h / 2
        y += b.h
        return (
          <group key={i} position-y={at} rotation-y={b.r}>
            <mesh>
              <boxGeometry args={[b.w, b.h, b.d]} />
              <Mat color={b.c} name="Mat_Bia" />
            </mesh>
            {/* mép giấy kem lộ ra ba cạnh */}
            <mesh position={[0.03, 0, 0]}>
              <boxGeometry args={[b.w - 0.04, b.h * 0.7, b.d + 0.01]} />
              <Mat color="#f3e6c8" />
            </mesh>
          </group>
        )
      })}
      {/* Cuốn sổ mở trên cùng */}
      <group position={[0.05, y + 0.03, 0]} rotation-y={0.4}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.3, 0, 0]} rotation-z={s * -0.12}>
            <boxGeometry args={[0.6, 0.04, 0.78]} />
            <Mat color="#fbf1da" />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** Đèn dầu đồng, bầu kính sáng ấm (tự phát sáng, lóa nhẹ qua Bloom) */
function OilLamp({ position, light }: { position: [number, number, number]; light: boolean }) {
  const flame = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (flame.current) flame.current.scale.y = 1 + Math.sin(clock.elapsedTime * 9) * 0.08 + Math.sin(clock.elapsedTime * 23) * 0.05
  })
  return (
    <group position={position}>
      <mesh position-y={0.08}>
        <cylinderGeometry args={[0.36, 0.42, 0.16, 8]} />
        <Mat color="#b8893f" name="Mat_NepDong" rough={0.6} />
      </mesh>
      <mesh position-y={0.32}>
        <cylinderGeometry args={[0.14, 0.3, 0.32, 8]} />
        <Mat color="#c99a4a" name="Mat_NepDong" rough={0.6} />
      </mesh>
      {/* ống kính thông phong, ánh lửa hắt vàng */}
      <mesh position-y={0.78} ref={(m) => m && skipOutline(m)}>
        <cylinderGeometry args={[0.15, 0.2, 0.6, 10, 1, true]} />
        <meshBasicMaterial color="#fff0c8" transparent opacity={0.3} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={flame} position-y={0.72}>
        <coneGeometry args={[0.07, 0.26, 6]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </mesh>
      <mesh position-y={1.12}>
        <cylinderGeometry args={[0.12, 0.18, 0.12, 8]} />
        <Mat color="#8a6a35" name="Mat_NepDong" />
      </mesh>
      {light && <pointLight position-y={0.8} color={ROOM.lanternGlow} intensity={6} distance={6} decay={1.6} />}
    </group>
  )
}

/** Mấy cuộn bản đồ giấy cột dây đỏ */
function Scrolls({ position, rotY = 0 }: { position: [number, number, number]; rotY?: number }) {
  const rolls = [
    { p: [0, 0.16, 0], l: 1.6, r: 0.16, a: 0 },
    { p: [0.1, 0.16, 0.36], l: 1.4, r: 0.15, a: 0.15 },
    { p: [0.05, 0.45, 0.18], l: 1.5, r: 0.14, a: -0.1 },
  ] as const
  return (
    <group position={position} rotation-y={rotY}>
      {rolls.map((s, i) => (
        <group key={i} position={[s.p[0], s.p[1], s.p[2]]} rotation={[0, s.a, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[s.r, s.r, s.l, 10]} />
            <Mat color={i === 1 ? '#f1dcae' : '#f6e8c8'} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[s.r + 0.012, s.r + 0.012, 0.08, 10]} />
            <Mat color="#b8352a" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** La bàn đồng của Đội Hoàng Sa: hộp tròn, mặt kem, kim đỏ (kim chậm rãi tìm hướng bắc) */
function Compass({ position }: { position: [number, number, number] }) {
  const needle = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (needle.current) needle.current.rotation.y = Math.PI + Math.sin(clock.elapsedTime * 0.6) * 0.12
  })
  return (
    <group position={position}>
      <mesh position-y={0.09}>
        <cylinderGeometry args={[0.55, 0.6, 0.18, 16]} />
        <Mat color="#b8893f" name="Mat_NepDong" rough={0.6} />
      </mesh>
      <mesh position-y={0.185}>
        <cylinderGeometry args={[0.46, 0.46, 0.02, 16]} />
        <Mat color="#f6ead0" />
      </mesh>
      <group ref={needle} position-y={0.21}>
        <mesh position-z={-0.17} rotation-x={-Math.PI / 2}>
          <coneGeometry args={[0.06, 0.36, 4]} />
          <Mat color="#c23a2a" />
        </mesh>
        <mesh position-z={0.17} rotation-x={Math.PI / 2}>
          <coneGeometry args={[0.06, 0.36, 4]} />
          <Mat color="#2a3550" />
        </mesh>
      </group>
    </group>
  )
}

/** Mô hình ghe bầu buồm vàng (gợi ảnh tham chiếu phong cách anime) trên giá gỗ */
function ModelBoat({ position, rotY = 0 }: { position: [number, number, number]; rotY?: number }) {
  const hull = useMemo(() => {
    // thân ghe: hình thoi kéo dài, đáy hẹp
    const s = new THREE.Shape()
    s.moveTo(-1.1, 0)
    s.quadraticCurveTo(-0.6, 0.34, 0, 0.36)
    s.quadraticCurveTo(0.7, 0.34, 1.15, 0.05)
    s.quadraticCurveTo(0.7, -0.34, 0, -0.36)
    s.quadraticCurveTo(-0.6, -0.34, -1.1, 0)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: false, curveSegments: 6 })
    g.rotateX(Math.PI / 2)
    g.translate(0, 0.28, 0)
    return g
  }, [])
  const sail = useMemo(() => {
    // buồm cánh dơi: mép trên cong, nan tre ngang
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.lineTo(0.9, 0.05)
    s.quadraticCurveTo(1.0, 0.7, 0.75, 1.35)
    s.quadraticCurveTo(0.3, 1.5, 0, 1.4)
    s.lineTo(0, 0)
    return new THREE.ShapeGeometry(s, 6)
  }, [])
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.035
  })
  return (
    <group position={position} rotation-y={rotY}>
      {/* giá đỡ */}
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.12, 0]}>
          <boxGeometry args={[0.12, 0.24, 0.6]} />
          <Mat color="#5a3a24" name="Mat_GoKhung" />
        </mesh>
      ))}
      <group ref={ref} position-y={0.2}>
        <mesh geometry={hull}>
          <Mat color="#6b4128" name="Mat_GoKhung" />
        </mesh>
        {/* dải sơn mũi ghe: đỏ, có "mắt thuyền" */}
        <mesh position={[0.75, 0.24, 0]}>
          <boxGeometry args={[0.5, 0.06, 0.62]} />
          <Mat color="#b8352a" />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.025, 0.035, 1.6, 5]} />
          <Mat color="#4a3020" />
        </mesh>
        <mesh geometry={sail} position={[-0.45, 0.4, 0.02]}>
          <meshStandardMaterial name="Mat_Buom" color="#f2c14a" roughness={0.9} side={THREE.DoubleSide} flatShading />
        </mesh>
        {[0.45, 0.85, 1.2].map((y) => (
          <mesh key={y} position={[0.0, 0.4 + y, 0.03]}>
            <boxGeometry args={[0.95, 0.025, 0.025]} />
            <Mat color="#8a5a30" />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** Nghiên mực, thỏi mực và bút lông gác trên giá */
function InkSet({ position, rotY = 0 }: { position: [number, number, number]; rotY?: number }) {
  return (
    <group position={position} rotation-y={rotY}>
      <mesh position-y={0.07}>
        <boxGeometry args={[0.9, 0.14, 0.6]} />
        <Mat color="#3a3640" name="Mat_Da" />
      </mesh>
      <mesh position={[-0.12, 0.145, 0]}>
        <boxGeometry args={[0.5, 0.02, 0.4]} />
        <Mat color="#15121a" />
      </mesh>
      <mesh position={[0.3, 0.2, -0.1]} rotation-z={0.3}>
        <boxGeometry args={[0.1, 0.3, 0.12]} />
        <Mat color="#24202a" />
      </mesh>
      {/* giá bút và hai cây bút lông */}
      <mesh position={[0, 0.1, 0.58]}>
        <boxGeometry args={[0.9, 0.2, 0.12]} />
        <Mat color="#6b4128" name="Mat_GoKhung" />
      </mesh>
      {[-0.12, 0.14].map((z, i) => (
        <group key={z} position={[0.05 * i, 0.24, 0.52 + z * 0.4]} rotation={[0, 0.1 * i, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.03, 0.03, 0.9, 6]} />
            <Mat color="#c9a46a" />
          </mesh>
          <mesh position-y={-0.5}>
            <coneGeometry args={[0.045, 0.16, 6]} />
            <Mat color="#1d1a20" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Ấm trà và hai chén men lam */
function TeaSet({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position-y={0.04}>
        <cylinderGeometry args={[0.7, 0.72, 0.08, 14]} />
        <Mat color="#7a4a2a" name="Mat_GoKhung" />
      </mesh>
      <group position={[-0.1, 0.08, 0]}>
        <mesh position-y={0.22} scale={[1, 0.82, 1]}>
          <sphereGeometry args={[0.27, 10, 8]} />
          <Mat color="#e9eef6" />
        </mesh>
        <mesh position-y={0.24} scale={[1.02, 0.25, 1.02]}>
          <sphereGeometry args={[0.27, 10, 8]} />
          <Mat color="#2f5fa8" />
        </mesh>
        <mesh position={[0.3, 0.26, 0]} rotation-z={-0.9}>
          <cylinderGeometry args={[0.03, 0.05, 0.24, 6]} />
          <Mat color="#e9eef6" />
        </mesh>
        <mesh position-y={0.46}>
          <sphereGeometry args={[0.06, 6, 5]} />
          <Mat color="#2f5fa8" />
        </mesh>
      </group>
      {[
        [0.38, 0.28],
        [0.36, -0.3],
      ].map(([x, z]) => (
        <mesh key={z} position={[x, 0.15, z]}>
          <cylinderGeometry args={[0.1, 0.07, 0.13, 10]} />
          <Mat color="#e9eef6" />
        </mesh>
      ))}
    </group>
  )
}

/** Chậu cây lan / trúc nhỏ */
function PottedPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const leaves = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * Math.PI * 2 + rnd(i) * 0.4, tilt: 0.35 + rnd(i + 9) * 0.45, h: 0.7 + rnd(i + 3) * 0.6 })), [])
  return (
    <group position={position} scale={scale}>
      <mesh position-y={0.25}>
        <cylinderGeometry args={[0.38, 0.28, 0.5, 10]} />
        <Mat color="#2f5fa8" />
      </mesh>
      <mesh position-y={0.36}>
        <cylinderGeometry args={[0.4, 0.4, 0.07, 10]} />
        <Mat color="#e9eef6" />
      </mesh>
      {leaves.map((l, i) => (
        <mesh key={i} position-y={0.5} rotation={[Math.sin(l.a) * l.tilt, 0, Math.cos(l.a) * l.tilt]}>
          <coneGeometry args={[0.06, l.h * 1.6, 4]} />
          <Mat color={i % 2 ? '#4f9a4a' : '#6dbb57'} name="Mat_LaCay" />
        </mesh>
      ))}
    </group>
  )
}

/** Đèn lồng đỏ treo trần, đung đưa nhẹ, tự phát sáng */
function Lantern({ position, phase, color = '#d9442f' }: { position: [number, number, number]; phase: number; color?: string }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.8 + phase) * 0.05
  })
  return (
    <group ref={ref} position={position}>
      <mesh position-y={2} ref={(m) => m && skipOutline(m)}>
        <cylinderGeometry args={[0.012, 0.012, 4, 3]} />
        <meshBasicMaterial color="#2a1a10" />
      </mesh>
      <mesh scale={[1, 1.15, 1]}>
        <sphereGeometry args={[0.55, 12, 8]} />
        <meshStandardMaterial name="Mat_DenLong" color={color} emissive={color} emissiveIntensity={0.9} roughness={0.9} flatShading />
      </mesh>
      {[-0.62, 0.62].map((y) => (
        <mesh key={y} position-y={y}>
          <cylinderGeometry args={[0.28, 0.28, 0.1, 10]} />
          <Mat color="#d9a23a" name="Mat_NepDong" />
        </mesh>
      ))}
      <mesh position-y={-0.95}>
        <coneGeometry args={[0.1, 0.5, 6]} />
        <Mat color="#d9a23a" />
      </mesh>
    </group>
  )
}

/** Tủ sách quanh tường xa: khung gỗ, sách xếp instancing với màu ngẫu nhiên */
function Bookshelves() {
  const books = useRef<THREE.InstancedMesh>(null)
  const { units, list } = useMemo(() => {
    const units: { x: number; z: number; ry: number }[] = []
    const W = ROOM.wall
    // Mỗi bức tường 5 tủ, chừa khoảng giữa tường bắc cho cửa sổ và một khoang bên phải cho cửa ra vào
    for (let side = 0; side < 4; side++) {
      for (let k = -2; k <= 2; k++) {
        if (side === 0 && (k === 0 || k === DOOR_SLOT)) continue
        const t = k * 5.2
        const [x, z, ry] = side === 0 ? [t, -W, 0] : side === 1 ? [W, t, -Math.PI / 2] : side === 2 ? [-t, W, Math.PI] : [-W, -t, Math.PI / 2]
        units.push({ x, z, ry })
      }
    }
    const list: { m: THREE.Matrix4; c: THREE.Color }[] = []
    const o = new THREE.Object3D()
    units.forEach((u, ui) => {
      for (let shelf = 0; shelf < 4; shelf++) {
        let x = -2.1
        let j = 0
        while (x < 2.0) {
          const i = ui * 400 + shelf * 60 + j++
          const w = 0.14 + rnd(i) * 0.16
          const h = 0.9 + rnd(i + 1) * 0.45
          if (rnd(i + 2) < 0.08) {
            x += w * 2 // chỗ trống
            continue
          }
          const lean = rnd(i + 3) < 0.07 ? 0.18 : 0
          o.position.set(x + w / 2, TABLE_Y - ROOM.floorDrop + 0.4 + shelf * 1.7 + h / 2, 0.05)
          o.rotation.set(0, 0, lean)
          o.scale.set(w, h, 0.62 + rnd(i + 4) * 0.12)
          o.updateMatrix()
          // về tọa độ phòng
          const unit = new THREE.Matrix4().compose(new THREE.Vector3(u.x, 0, u.z), new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, u.ry), new THREE.Vector3(1, 1, 1))
          list.push({ m: unit.multiply(o.matrix.clone()), c: BOOK_COLORS[Math.floor(rnd(i + 5) * BOOK_COLORS.length)] })
          x += w + 0.015
        }
      }
    })
    return { units, list }
  }, [])
  useLayoutEffect(() => {
    const b = books.current
    if (!b) return
    list.forEach((it, i) => {
      b.setMatrixAt(i, it.m)
      b.setColorAt(i, it.c)
    })
    b.instanceMatrix.needsUpdate = true
    if (b.instanceColor) b.instanceColor.needsUpdate = true
    b.computeBoundingSphere()
  }, [list])
  const floor = TABLE_Y - ROOM.floorDrop
  return (
    <group>
      {units.map((u, i) => (
        <group key={i} position={[u.x, floor, u.z]} rotation-y={u.ry}>
          {/* lưng tủ và hai vách */}
          <mesh position={[0, 3.6, -0.4]}>
            <boxGeometry args={[4.8, 7.2, 0.12]} />
            <Mat color="#4a2f1d" name="Mat_GoKhung" />
          </mesh>
          {[-2.35, 2.35].map((x) => (
            <mesh key={x} position={[x, 3.6, 0]}>
              <boxGeometry args={[0.16, 7.2, 0.95]} />
              <Mat color="#5c3b25" name="Mat_GoKhung" />
            </mesh>
          ))}
          {[0, 1, 2, 3, 4].map((s) => (
            <mesh key={s} position={[0, 0.35 + s * 1.7, 0]}>
              <boxGeometry args={[4.6, 0.1, 0.9]} />
              <Mat color="#6b4428" name="Mat_GoKhung" />
            </mesh>
          ))}
        </group>
      ))}
      <instancedMesh ref={books} args={[undefined, undefined, list.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial name="Mat_Bia" roughness={0.85} flatShading />
      </instancedMesh>
    </group>
  )
}

/** Khoang tủ trên tường bắc nhường chỗ cho cửa ra vào (bên phải cửa sổ, thấy ở góc nhìn mặc định) */
const DOOR_SLOT = 1

/**
 * Cửa ra vào kiểu cửa bức bàn hai cánh: gỗ lim sẫm, mỗi cánh ba ô (song tiện trên, ô hộc giữa, bản đặc dưới),
 * khung có ngưỡng và lanh tô, vòng nắm đồng, hoành phi sơn son trên cửa. Khe dưới cánh hắt chút ánh ngoài hành lang.
 */
function Door() {
  const floor = TABLE_Y - ROOM.floorDrop
  const W = 3.9
  const H = 6.3
  const leaf = W / 2 - 0.06
  return (
    <group position={[DOOR_SLOT * 5.2, floor, -ROOM.wall - 0.2]}>
      {/* hốc tường tối sau cánh cửa */}
      <mesh position={[0, H / 2, -0.25]} ref={(m) => m && skipOutline(m)}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial color="#1a0f08" />
      </mesh>
      {/* khung: hai trụ, lanh tô, ngưỡng */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * (W / 2 + 0.17), H / 2 + 0.2, 0]}>
          <boxGeometry args={[0.34, H + 0.4, 0.5]} />
          <Mat color="#3a2014" name="Mat_GoKhung" />
        </mesh>
      ))}
      <mesh position={[0, H + 0.32, 0]}>
        <boxGeometry args={[W + 0.9, 0.36, 0.56]} />
        <Mat color="#3a2014" name="Mat_GoKhung" />
      </mesh>
      <mesh position={[0, 0.06, 0.05]}>
        <boxGeometry args={[W + 0.3, 0.12, 0.6]} />
        <Mat color="#2c180e" name="Mat_GoKhung" />
      </mesh>
      {/* hai cánh, hé mở một chút */}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * (W / 2), 0.14, -0.05]} rotation-y={sx * -0.12}>
          <group position={[-sx * (leaf / 2), 0, 0]}>
            {/* bản cánh */}
            <mesh position-y={(H - 0.14) / 2}>
              <boxGeometry args={[leaf, H - 0.14, 0.14]} />
              <Mat color="#5a2f1c" name="Mat_GoCua" />
            </mesh>
            {/* nẹp ngang chia ba ô */}
            {[0.25, 2.25, 4.15, H - 0.38].map((y) => (
              <mesh key={y} position={[0, y, 0.09]}>
                <boxGeometry args={[leaf, 0.16, 0.06]} />
                <Mat color="#43220f" name="Mat_GoKhung" />
              </mesh>
            ))}
            {[-1, 1].map((e) => (
              <mesh key={e} position={[e * (leaf / 2 - 0.08), (H - 0.14) / 2, 0.09]}>
                <boxGeometry args={[0.16, H - 0.14, 0.06]} />
                <Mat color="#43220f" name="Mat_GoKhung" />
              </mesh>
            ))}
            {/* ô trên: song tiện dọc */}
            {Array.from({ length: 5 }, (_, i) => (
              <mesh key={i} position={[-leaf / 2 + 0.22 + (i * (leaf - 0.44)) / 4, 5.12, 0.1]}>
                <cylinderGeometry args={[0.045, 0.045, 1.7, 6]} />
                <Mat color="#7a4426" name="Mat_GoCua" />
              </mesh>
            ))}
            {/* ô giữa: hộc chạm nổi hình chữ nhật bo góc, đường viền vàng đất */}
            <mesh position={[0, 3.2, 0.1]}>
              <boxGeometry args={[leaf - 0.5, 1.4, 0.05]} />
              <Mat color="#6b3a20" name="Mat_GoCua" />
            </mesh>
            <mesh position={[0, 3.2, 0.13]}>
              <torusGeometry args={[0.32, 0.035, 6, 20]} />
              <Mat color="#b8863a" rough={0.5} />
            </mesh>
            {/* ô dưới: bản đặc có gờ */}
            <mesh position={[0, 1.25, 0.1]}>
              <boxGeometry args={[leaf - 0.5, 1.7, 0.05]} />
              <Mat color="#6b3a20" name="Mat_GoCua" />
            </mesh>
            {/* vòng nắm đồng ở mép giữa */}
            <mesh position={[sx * (leaf / 2 - 0.25), 3.0, 0.16]}>
              <torusGeometry args={[0.13, 0.03, 6, 14]} />
              <meshStandardMaterial color="#d9a23a" metalness={0.6} roughness={0.35} />
            </mesh>
          </group>
        </group>
      ))}
      {/* ánh hành lang lọt qua khe giữa và khe dưới */}
      <mesh position={[0, H / 2, -0.15]} ref={(m) => m && skipOutline(m)}>
        <planeGeometry args={[0.45, H - 0.3]} />
        <meshBasicMaterial color="#ffcf8a" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.2, 0.35]} rotation-x={-Math.PI / 2} ref={(m) => m && skipOutline(m)}>
        <planeGeometry args={[W * 0.8, 1.4]} />
        <meshBasicMaterial color="#ffcf8a" transparent opacity={0.12} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* hoành phi sơn son, viền vàng */}
      <group position={[0, H + 1.05, 0.12]}>
        <mesh>
          <boxGeometry args={[2.7, 0.8, 0.12]} />
          <Mat color="#9a2b1f" />
        </mesh>
        <mesh position-z={-0.01}>
          <boxGeometry args={[2.95, 1.02, 0.1]} />
          <Mat color="#c99a3a" rough={0.5} />
        </mesh>
        {/* chữ nho cách điệu: ba khối vàng (không viết chữ thật để khỏi sai nghĩa) */}
        {[-0.75, 0, 0.75].map((x) => (
          <mesh key={x} position={[x, 0, 0.07]}>
            <boxGeometry args={[0.36, 0.44, 0.02]} />
            <Mat color="#e3b850" rough={0.45} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** Cửa sổ song gỗ trên tường bắc: trời xanh anime và vệt nắng chéo rọi vào phòng */
function Window() {
  const floor = TABLE_Y - ROOM.floorDrop
  return (
    <group position={[0, floor, -ROOM.wall - 0.2]}>
      <mesh position-y={4.6} ref={(m) => m && skipOutline(m)}>
        <planeGeometry args={[4, 4.4]} />
        <meshBasicMaterial color="#7cc4f2" toneMapped={false} />
      </mesh>
      {/* mây trong khung cửa */}
      {[
        [-0.8, 5.4, 0.9],
        [0.6, 5.0, 0.7],
        [1.1, 3.4, 0.5],
      ].map(([x, y, r], i) => (
        <mesh key={i} position={[x, y, 0.05]} scale={[1.6, 0.8, 0.2]} ref={(m) => m && skipOutline(m)}>
          <sphereGeometry args={[r, 10, 6]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      ))}
      {/* khung và song cửa */}
      {[-2.1, 2.1].map((x) => (
        <mesh key={x} position={[x, 4.6, 0.15]}>
          <boxGeometry args={[0.25, 4.9, 0.3]} />
          <Mat color="#5c3b25" name="Mat_GoKhung" />
        </mesh>
      ))}
      {[2.3, 6.9].map((y) => (
        <mesh key={y} position={[0, y, 0.15]}>
          <boxGeometry args={[4.45, 0.25, 0.3]} />
          <Mat color="#5c3b25" name="Mat_GoKhung" />
        </mesh>
      ))}
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 4.6, 0.12]}>
          <boxGeometry args={[0.08, 4.4, 0.1]} />
          <Mat color="#5c3b25" name="Mat_GoKhung" />
        </mesh>
      ))}
      {/* vệt nắng chéo (mặt phẳng mờ cộng sáng) */}
      <mesh position={[0, 3.2, 4.2]} rotation={[-0.62, 0, 0]} ref={(m) => m && skipOutline(m)}>
        <planeGeometry args={[3.6, 10]} />
        <meshBasicMaterial color="#fff1c8" transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Bụi sáng lơ lửng trong phòng (đốm vàng nhạt trôi chậm) */
function Dust({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null)
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => ({ a: rnd(i) * Math.PI * 2, r: 3 + rnd(i + 1) * 9, y: TABLE_Y + 0.4 + rnd(i + 2) * 5, s: 0.03 + rnd(i + 3) * 0.06 })), [count])
  const pos = useMemo(() => new Float32Array(count * 3), [count])
  useFrame(({ clock }) => {
    const p = points.current?.geometry.attributes.position
    if (!p) return
    const t = clock.elapsedTime
    const arr = p.array as Float32Array
    seeds.forEach((d, i) => {
      const a = d.a + t * d.s * 0.3
      arr[i * 3] = Math.cos(a) * d.r
      arr[i * 3 + 1] = d.y + Math.sin(t * d.s * 6 + i) * 0.25
      arr[i * 3 + 2] = Math.sin(a) * d.r
    })
    p.needsUpdate = true
  })
  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffe6a8" size={0.06} sizeAttenuation transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  )
}

/** Phòng Lưu trữ: bàn, sàn, tường, tủ sách, cửa sổ, cửa ra vào, đèn lồng, đồ vật bày quanh khung sa bàn, bụi sáng */
export function ArchiveRoom() {
  const quality = useSettings((s) => s.quality)
  const floor = TABLE_Y - ROOM.floorDrop
  const W = ROOM.wall
  return (
    <group>
      {/* Mặt bàn gỗ: nâu ấm, có mép viền */}
      <mesh position={[0, TABLE_Y - 0.06, 0]} receiveShadow>
        <boxGeometry args={[ROOM.table[0], 0.12, ROOM.table[1]]} />
        <Mat color="#6b4a30" name="Mat_GoBan" />
      </mesh>
      <mesh position={[0, TABLE_Y - 0.3, 0]}>
        <boxGeometry args={[ROOM.table[0] + 0.3, 0.36, ROOM.table[1] + 0.3]} />
        <Mat color="#4a2f1d" name="Mat_GoKhung" />
      </mesh>
      {/* Tấm khăn lót đỏ son dưới khung sa bàn */}
      <mesh position={[0, TABLE_Y + 0.005, 0]} receiveShadow>
        <boxGeometry args={[11.2, 0.01, 11.2]} />
        <Mat color="#8f2f25" />
      </mesh>
      {/* Sàn gỗ và thảm */}
      <mesh position={[0, floor, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[W * 2 + 2, W * 2 + 2]} />
        <Mat color="#3b2517" name="Mat_GoBan" />
      </mesh>
      <mesh position={[0, floor + 0.02, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[13, 24]} />
        <Mat color="#7a2e2a" />
      </mesh>
      {/* Tường vôi vàng nhạt, chỉ thấy từ phía trong (máy quay không bao giờ ra ngoài) */}
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} position={[Math.sin((k * Math.PI) / 2) * (W + 0.6), floor + ROOM.wallHeight / 2, -Math.cos((k * Math.PI) / 2) * (W + 0.6)]} rotation-y={(-k * Math.PI) / 2}>
          <planeGeometry args={[W * 2 + 2, ROOM.wallHeight]} />
          <meshStandardMaterial name="Mat_Tuong" color="#c9a874" roughness={0.95} />
        </mesh>
      ))}
      <Bookshelves />
      <Window />
      <Door />

      {/* Đồ vật bày quanh khung sa bàn (phía xa và hai bên, không che sa bàn ở góc nhìn mặc định) */}
      <BookStack position={[-6.3, TABLE_Y, -2.6]} rotY={0.3} />
      <OilLamp position={[-6.1, TABLE_Y, 1.6]} light={quality !== 'low'} />
      <Scrolls position={[6.3, TABLE_Y, -3.1]} rotY={-0.4} />
      <Compass position={[5.9, TABLE_Y, 1.0]} />
      <ModelBoat position={[-2.4, TABLE_Y, -6.1]} rotY={0.12} />
      <InkSet position={[2.8, TABLE_Y, -5.9]} rotY={-0.2} />
      <TeaSet position={[6.6, TABLE_Y, 4.9]} />
      <PottedPlant position={[-7.6, TABLE_Y, -5.6]} scale={1.3} />
      <PottedPlant position={[8.4, TABLE_Y, -6.2]} scale={1.0} />

      {/* Đèn lồng treo quanh sa bàn */}
      <Lantern position={[-6.8, 5.4, -5.8]} phase={0} />
      <Lantern position={[6.9, 6.0, -5.4]} phase={1.7} color="#e0a03a" />
      <Lantern position={[-7.4, 6.4, 5.6]} phase={3.1} color="#e0a03a" />
      <Lantern position={[7.6, 5.6, 6.2]} phase={4.4} />
      <Dust count={quality === 'low' ? 60 : ROOM.dust} />
    </group>
  )
}

/** Mây bông nhỏ trôi chậm trên sa bàn (chỗ biển trống, không che đảo) và đàn hải âu lượn quanh Hoàng Sa */
export function BoardSky() {
  const clouds = useMemo(
    () =>
      [
        { p: [-1.6, 1.15, 1.9], s: 1.0 },
        { p: [3.3, 1.35, -0.9], s: 0.85 },
        { p: [-0.9, 1.45, -1.4], s: 0.7 },
        { p: [3.4, 1.1, 3.7], s: 0.8 },
        { p: [-3.3, 1.5, 3.4], s: 0.9 },
      ].map((c, i) => ({
        ...c,
        puffs: Array.from({ length: 5 }, (_, j) => {
          const t = j / 4 - 0.5
          const r = (0.16 + rnd(i * 9 + j) * 0.1) * (1 - Math.abs(t) * 0.7)
          return { p: [t * 0.75, r * 0.4 + rnd(i * 5 + j) * 0.06, (rnd(i * 3 + j) - 0.5) * 0.18] as [number, number, number], r }
        }),
      })),
    [],
  )
  const drift = useRef<THREE.Group>(null)
  const gulls = useRef<THREE.Group>(null)
  const wing = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.012, 0, 0, 0.012, 0.075, 0, 0.004], 3))
    g.computeVertexNormals()
    return g
  }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    drift.current?.children.forEach((c, i) => {
      c.position.x = clouds[i].p[0] + Math.sin(t * 0.05 + i) * 0.35
      c.position.y = clouds[i].p[1] + Math.sin(t * 0.3 + i * 2) * 0.03
    })
    gulls.current?.children.forEach((b, i) => {
      const a = t * (0.35 + i * 0.05) + i * 2.1
      const r = 0.55 + i * 0.18
      b.position.set(Math.cos(a) * r, 0.55 + i * 0.08 + Math.sin(t + i) * 0.03, Math.sin(a) * r)
      b.rotation.y = -a
      const f = Math.sin(t * 7 + i) * 0.6
      b.children[0].rotation.z = f
      b.children[1].rotation.z = Math.PI - f
    })
  })
  return (
    <group>
      <group ref={drift}>
        {clouds.map((c, i) => (
          <group key={i} position={c.p as [number, number, number]} scale={c.s}>
            {c.puffs.map((p, j) => (
              <mesh key={j} position={p.p} scale={[1, 0.75, 1]}>
                <icosahedronGeometry args={[p.r, 1]} />
                <meshStandardMaterial name="Mat_May" color="#ffffff" roughness={1} flatShading />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <group ref={gulls} position={[0.7, SEA_Y, -2.6]}>
        {[0, 1, 2].map((i) => (
          <group key={i} ref={(g) => g && skipOutline(g)}>
            {[0, 1].map((k) => (
              <mesh key={k} geometry={wing}>
                <meshBasicMaterial color="#fbfbff" side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  )
}
