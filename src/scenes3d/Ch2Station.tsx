// Chương 2, hoạt động B "Đêm bão" (GDD 4 Chương 2B): cận cảnh 3/4 và mặt cắt nhà trạm 48860 trên đảo Hoàng Sa (Pattle)
// giữa đêm bão (GDD 3 "Khoảnh khắc cận cảnh & mặt cắt", GDD 7; ADR-0002).
//   1. Máy quay lướt sát đảo giữa mưa và chớp; mái nhà trạm (mesh `roof_…`) tự nhấc lên rồi mờ đi, lộ hai gian bên trong:
//      gian máy phát điện và gian điện đài (bàn máy phát tin, bảng mã khí tượng, đèn bàn, phong vũ biểu)
//   2. Kỹ thuật viên nói lời dẫn xong thì bảng máy phát + điện đài tự mở ở cạnh phải (chapters/ch2/Ch2Activities.tsx
//      Storm), máy quay lướt sát gian điện đài. Không có chỗ nhấp trong cảnh: mọi thao tác nằm trên bảng 2D
//   3. Điện máy phát thấy được trong cảnh: đèn trong trạm và cửa sổ sáng theo điện, chập chờn khi điện yếu, tắt phụt khi
//      phát hụt; bánh đà quay nhanh chậm theo điện
//   4. Mỗi bản tin phát đi: sóng vô tuyến tỏa ra từ cột ăng-ten, máy quay lùi ra xa nhìn trọn phía tây đảo, con tàu vừa
//      nhận tin bẻ lái vòng ngoài rạn vào chỗ khuất gió phía tây nam (vòng xanh nhấp nháy), đèn tàu hắt sáng xuống mặt
//      nước cho thấy được giữa đêm (GDD 2B "Kịp giờ: tàu ngoài khơi tìm được chỗ trú")
// Địa hình: dùng tạm địa hình đảo Hoàng Sa của 1B (MapHoangSa1836, chỉ mesh đất và cây cỏ) cho tới khi có map riêng
// MapDaoHoangSa (docs/MAP-DESIGN.md). Nhà trạm, hải đăng, tàu dựng bằng khối low-poly tạm. Khi artist có file nhà trạm
// (.glb) thì đặt tên node mái là `roof_…`: Cutaway tự nhận, không phải sửa code mặt cắt (GDD 8). Việc nối file đó vào
// cảnh (SmartGlbModel, giữ đồ trong nhà dựng bằng code vì chúng sáng / quay theo điện) làm khi có file.
import { useFrame, useLoader } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { BULLETINS } from '../content/ch2'
import { CloseupCamera, type CloseupPose } from '../engine3d/closeup/CloseupCamera'
import { Cutaway } from '../engine3d/closeup/Cutaway'
import { Heightmap } from '../engine3d/heightmap'
import { Ocean, type OceanLook } from '../engine3d/Ocean'
import { SUN_DIR } from '../engine3d/sky'
import type { Spawn } from '../engine3d/spawn'
import { Spawns } from '../engine3d/Spawns'
import { GheBau } from '../models/GheBau'
import { MapHoangSa1836 } from '../models/MapHoangSa1836'
import { MapHoangSa1836Spawns as SPAWNS } from '../models/MapHoangSa1836.spawns'
import { useCh2 } from '../state/ch2Store'
import { useCloseup } from '../state/closeupStore'

// ---------- Bố cục (1 đơn vị = 1 m, +z = nam) ----------

/** Tâm nhà trạm: chỗ đất bằng giữa đảo. Mặt tiền (hiên cột) quay về nam, phía máy quay. */
const STATION = { x: -2, z: -10 }
/** Hải đăng: phía tây bắc nhà trạm, nằm trong khung hình (nửa phải màn hình là bảng máy phát + điện đài) */
const LIGHTHOUSE = { x: -26, z: -24 }
/** Cột ăng-ten và vườn khí tượng, tọa độ trong nhà trạm */
const MAST = { x: 9.5, z: -2.5, h: 16 }
const ANEMOMETER = { x: -9.5, z: 2.5 }
const SCREEN_BOX = { x: -9.5, z: -1.5 }

/** Hướng nhìn chính: từ phía nam lệch đông, thấy hiên trước và hải đăng phía sau bên trái */
const AZIMUTH = 0.42
/** Nhìn dốc hơn cận cảnh 1B để thấy sâu vào trong nhà khi mái đã nhấc */
const POLAR = 0.8
/** Vector "sang phải" theo hướng nhìn chính: lệch tâm để nhà trạm nằm nửa trái, bảng điều khiển nửa phải */
const RIGHT = { x: Math.cos(AZIMUTH), z: -Math.sin(AZIMUTH) }

/**
 * Ba con tàu của ba bản tin (content/ch2.ts BULLETINS), cùng thứ tự. Gió bão từ bắc, đông bắc, đông thổi tới nên chỗ
 * trú là vùng khuất gió phía tây nam đảo. `kind`: ghe = thuyền buồm (model GheBau), steamer = tàu buôn chạy máy.
 * `route`: các điểm vòng ra ngoài vành rạn phía tây rồi tới chỗ trú (điểm cuối). Đã dò trên lưới độ cao của map:
 * cả đường đi sâu hơn 4 m, không cắt qua đảo hay rạn nông (thềm san hô phía tây ra tới x ≈ -112).
 */
const SHIPS: { start: [number, number]; route: [number, number][]; kind: 'ghe' | 'steamer'; scale: number }[] = [
  // Tàu đánh cá phía bắc đảo
  { start: [-85, -92], route: [[-124, -35], [-122, 24], [-78, 64]], kind: 'ghe', scale: 1.2 },
  // Tàu buôn hướng về Đà Nẵng (phía tây)
  { start: [-138, -40], route: [[-128, 18], [-98, 48]], kind: 'steamer', scale: 1 },
  // Ghe chài neo ở rạn ngoài (mép rạn tây bắc)
  { start: [-96, -64], route: [[-127, -12], [-116, 40], [-58, 80]], kind: 'ghe', scale: 1.6 },
]
const shelterOf = (i: number) => SHIPS[i].route[SHIPS[i].route.length - 1]
/** Máy quay lùi ra khi phát bản tin: thấy trọn phía tây đảo, đường vòng ngoài rạn và chỗ trú (bảng điều khiển ở nửa phải) */
const WIDE: CloseupPose = { target: [-72, 0, -6], dist: 215 }
/** Máy quay giữ ở xa bao lâu sau mỗi bản tin (ms) */
const WIDE_MS = 6000

const STORM_SEA: OceanLook = { shallow: '#2c6468', deep: '#0a2030', sky: '#2a3b5c', chop: 2.2, glint: 0.25, foam: '#7f93ad' }

/** Đồ năm 1836 của 1B (trại, miếu, thuyền) không có trên đảo năm 1938; chỉ giữ cây cỏ, đá */
const KEEP = /^(model:CayPhongBa|model:CayBangVuong|lib:kenney_nature-kit\/(tree_|plant_|grass|flower_|rock_|stone_))/
/** Dọn cây cỏ quanh công trình (m) */
const CLEAR: { x: number; z: number; r: number }[] = [
  { x: STATION.x, z: STATION.z + 1.2, r: 12 },
  { x: LIGHTHOUSE.x, z: LIGHTHOUSE.z, r: 5 },
  { x: STATION.x + MAST.x, z: STATION.z + MAST.z, r: 2.5 },
]
const ISLAND_SPAWNS = (SPAWNS as unknown as Spawn[]).filter(
  (s) => KEEP.test(s.src) && CLEAR.every((c) => Math.hypot(s.p[0] - c.x, s.p[2] - c.z) > c.r),
)

// ---------- Vật liệu ----------

const C = {
  voi: '#ece0bf',
  chan: '#c8b48c',
  daToi: '#8c8275',
  san: '#a07a50',
  hien: '#c9b79a',
  ngoi: '#a4432e',
  noc: '#7c3020',
  trang: '#f4f1e8',
  la: '#4f7a5a',
  go: '#8b6a45',
  goToi: '#5d432a',
  thep: '#7d8790',
  sat: '#2b2f33',
  may: '#3d5a48',
  dau: '#7a3b2a',
  giay: '#efe3c2',
  bia: '#8a2a20',
  dong: '#b08d3c',
  ao: '#2e3f63',
  da: '#c98d62',
}

const std = (color: string) => <meshStandardMaterial color={color} flatShading roughness={0.85} />

/** Khối hộp đặt đáy chạm y (không đổ bóng: quy tắc hiệu năng, vật mới không bật castShadow mặc định) */
function Box({ s, p = [0, 0, 0], c, name }: { s: [number, number, number]; p?: [number, number, number]; c: string; name?: string }) {
  return (
    <mesh name={name} position={[p[0], p[1] + s[1] / 2, p[2]]} receiveShadow>
      <boxGeometry args={s} />
      {std(c)}
    </mesh>
  )
}

/** Thanh tròn nối hai điểm (dây ăng-ten, chân đèn) */
function Rod({ from, to, r, c }: { from: [number, number, number]; to: [number, number, number]; r: number; c: string }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const d = b.clone().sub(a)
    return { pos: a.add(b).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), len: d.length() }
  }, [from, to])
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r, len, 5]} />
      {std(c)}
    </mesh>
  )
}

/**
 * Mái chữ "nhân" bốn mái (mái kiến trúc Đông Dương): đáy hình chữ nhật 2a × 2b, nóc dài 2(a − b) ở độ cao h.
 * Mỗi mặt là một tam giác hoặc hình thang riêng, đổ bóng phẳng.
 */
function hipRoof(a: number, b: number, h: number) {
  const r = Math.max(0, a - b)
  const v = {
    a: [-a, 0, -b],
    b: [a, 0, -b],
    c: [a, 0, b],
    d: [-a, 0, b],
    e: [-r, h, 0],
    f: [r, h, 0],
  } as const
  const faces = [
    [v.d, v.c, v.f, v.d, v.f, v.e], // trước (nam)
    [v.b, v.a, v.e, v.b, v.e, v.f], // sau
    [v.c, v.b, v.f], // phải
    [v.a, v.d, v.e], // trái
  ]
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(faces.flat(2), 3))
  g.computeVertexNormals()
  return g
}

// ---------- Nhà trạm 48860 ----------

/** Tường cao (m) từ mặt sàn; sàn cao 0,6 m trên bệ đá */
const FLOOR = 0.6
const WALL = 2.8
const T = 0.25
const TOP = FLOOR + WALL

/** Đèn trong trạm và cửa sổ: sáng theo điện máy phát, chập chờn khi điện yếu, tắt phụt khi phát hụt */
function usePowerGlow() {
  return (now: number) => {
    const { power, failAt } = useCh2.getState()
    let k = 0.25 + (0.75 * power) / 100
    if (power < 25) k *= 0.35 + 0.65 * Math.abs(Math.sin(now * 0.037) * Math.sin(now * 0.011))
    const since = now - failAt
    if (since < 700) k *= since % 140 < 70 ? 0.05 : 0.4
    return k
  }
}

function StationLights({ windows }: { windows: THREE.MeshStandardMaterial }) {
  const lamp = useRef<THREE.PointLight>(null)
  const bulb = useRef<THREE.MeshStandardMaterial>(null)
  const glow = usePowerGlow()
  useFrame(() => {
    const k = glow(performance.now())
    if (lamp.current) lamp.current.intensity = 16 * k
    if (bulb.current) bulb.current.emissiveIntensity = 3 * k
    windows.emissiveIntensity = 1.8 * k
  })
  return (
    <>
      {/* Đèn bàn gian điện đài: chụp xanh, bóng vàng */}
      <group position={[4.3, FLOOR + 0.8, -3.5]}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.14, 0.16, 0.06, 8]} />
          {std(C.sat)}
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.4, 5]} />
          {std(C.dong)}
        </mesh>
        <mesh position={[0, 0.5, 0.05]}>
          <coneGeometry args={[0.22, 0.2, 10, 1, true]} />
          <meshStandardMaterial color="#2f5d46" side={THREE.DoubleSide} flatShading />
        </mesh>
        <mesh position={[0, 0.44, 0.05]}>
          <sphereGeometry args={[0.07, 8, 6]} />
          <meshStandardMaterial ref={bulb} color="#fff2c4" emissive="#ffc977" emissiveIntensity={2} toneMapped={false} />
        </mesh>
      </group>
      <pointLight ref={lamp} position={[3.2, FLOOR + 2.1, -2.6]} color="#ffc977" intensity={12} distance={13} decay={1.8} />
    </>
  )
}

/** Máy phát điện: bánh đà quay theo điện, thân máy rung nhẹ */
function Generator() {
  const wheel = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  useFrame(({ clock }, dt) => {
    const p = useCh2.getState().power / 100
    if (wheel.current) wheel.current.rotation.x += dt * (1.5 + p * 14)
    if (body.current) body.current.position.x = Math.sin(clock.elapsedTime * 60) * 0.012 * p
  })
  return (
    <group position={[-4.6, FLOOR, -2.6]}>
      <Box s={[3, 0.2, 1.5]} c="#8a8a84" />
      <group ref={body}>
        <Box s={[2.2, 1, 1]} p={[-0.3, 0.2, 0]} c={C.may} />
        {[-0.9, -0.35, 0.2].map((x) => (
          <Box key={x} s={[0.38, 0.3, 0.6]} p={[x, 1.2, 0]} c="#2f463a" />
        ))}
        <mesh position={[-0.9, 2.3, 0.1]}>
          <cylinderGeometry args={[0.08, 0.08, 2.2, 6]} />
          {std(C.sat)}
        </mesh>
      </group>
      {/* Bánh đà và nan hoa: thấy rõ máy đang quay nhanh hay chậm */}
      <group ref={wheel} position={[1.15, 0.85, 0]}>
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.6, 0.6, 0.14, 14]} />
          {std(C.sat)}
        </mesh>
        <Box s={[0.16, 1.1, 0.12]} p={[0, -0.55, 0]} c={C.dong} />
        <mesh rotation-x={Math.PI / 2}>
          <boxGeometry args={[0.16, 1.1, 0.12]} />
          {std(C.dong)}
        </mesh>
      </group>
    </group>
  )
}

/** Bàn điện đài: máy phát tin, khóa điện báo, bảng mã khí tượng mở sẵn, ghế, kỹ thuật viên (quân cờ, GDD 10) */
function RadioDesk() {
  const dial = useRef<THREE.MeshStandardMaterial>(null)
  useFrame(() => {
    const { power, sentAt } = useCh2.getState()
    const since = performance.now() - sentAt
    const sending = since < 1400 && Math.floor(since / 120) % 2 === 0
    if (dial.current) dial.current.emissiveIntensity = sending ? 6 : 0.6 + (2 * power) / 100
  })
  const y = FLOOR + 0.78
  return (
    <group>
      {/* Bàn */}
      <Box s={[2.8, 0.08, 0.95]} p={[2.9, y - 0.08, -3.3]} c={C.go} />
      {[
        [1.6, -3.7],
        [4.2, -3.7],
        [1.6, -2.9],
        [4.2, -2.9],
      ].map(([x, z]) => (
        <Box key={`${x}${z}`} s={[0.08, 0.7, 0.08]} p={[x, FLOOR, z]} c={C.goToi} />
      ))}
      {/* Máy phát tin: hộp sắt, mặt đồng hồ sáng theo điện, nháy khi đang phát */}
      <Box s={[1.05, 0.75, 0.5]} p={[2.1, y, -3.55]} c="#3b4048" />
      {[1.85, 2.35].map((x) => (
        <mesh key={x} position={[x, y + 0.45, -3.29]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.11, 0.11, 0.03, 12]} />
          <meshStandardMaterial ref={x === 1.85 ? dial : undefined} color="#ffe9b0" emissive="#ffb347" emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      ))}
      <Box s={[0.2, 0.05, 0.12]} p={[3.0, y, -3.15]} c={C.dong} />
      {/* Bảng mã khí tượng mở trên bàn */}
      <group position={[3.6, y, -3.2]} rotation-y={-0.2}>
        <Box s={[0.62, 0.03, 0.42]} c={C.bia} />
        <Box s={[0.29, 0.02, 0.38]} p={[-0.15, 0.03, 0]} c={C.giay} />
        <Box s={[0.29, 0.02, 0.38]} p={[0.15, 0.03, 0]} c={C.giay} />
      </group>
      {/* Ghế */}
      <Box s={[0.5, 0.06, 0.5]} p={[2.9, FLOOR + 0.45, -2.35]} c={C.go} />
      <Box s={[0.5, 0.55, 0.06]} p={[2.9, FLOOR + 0.5, -2.1]} c={C.go} />
      {[
        [2.7, -2.55],
        [3.1, -2.55],
        [2.7, -2.15],
        [3.1, -2.15],
      ].map(([x, z]) => (
        <Box key={`${x}${z}`} s={[0.05, 0.45, 0.05]} p={[x, FLOOR, z]} c={C.goToi} />
      ))}
      {/* Kỹ thuật viên: tượng quân cờ, đứng cạnh bàn nhìn vào máy */}
      <group position={[1.15, FLOOR, -2.4]} rotation-y={Math.PI * 0.85}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.32, 0.36, 0.16, 12]} />
          {std(C.goToi)}
        </mesh>
        <mesh position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.2, 0.3, 1.2, 10]} />
          {std(C.ao)}
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <sphereGeometry args={[0.2, 10, 8]} />
          {std(C.da)}
        </mesh>
      </group>
      {/* Phong vũ biểu trên tường sau, bản đồ biển, kệ sổ trực */}
      <mesh position={[5.6, FLOOR + 1.9, -3.86]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.26, 0.26, 0.05, 14]} />
        {std(C.dong)}
      </mesh>
      <mesh position={[5.6, FLOOR + 1.9, -3.83]}>
        <circleGeometry args={[0.2, 14]} />
        {std(C.trang)}
      </mesh>
      <mesh position={[0.4, FLOOR + 1.8, -3.86]}>
        <planeGeometry args={[1.5, 1]} />
        {std('#d9c9a3')}
      </mesh>
      <Box s={[0.4, 1.8, 2]} p={[6.6, FLOOR, -1.2]} c={C.goToi} />
      {[0.5, 1.1].map((h) =>
        [-1.9, -1.55, -1.2, -0.85, -0.5].map((z, i) => (
          <Box key={`${h}${z}`} s={[0.3, 0.42, 0.22]} p={[6.55, FLOOR + h, z]} c={['#7a3b2a', '#2c3e5c', '#5b6b3a', '#8b6a45', '#6b3a5a'][i]} />
        )),
      )}
    </group>
  )
}

function Station({ roofOpen }: { roofOpen: boolean }) {
  // Một vật liệu cửa sổ dùng chung: sáng ấm theo đèn trong trạm (StationLights đổi độ sáng)
  const windows = useMemo(() => new THREE.MeshStandardMaterial({ color: '#22354d', emissive: '#ffb85c', emissiveIntensity: 1.2, flatShading: true }), [])
  useEffect(() => () => windows.dispose(), [windows])
  const roof = useMemo(() => hipRoof(7.8, 4.6, 2.6), [])
  useEffect(() => () => roof.dispose(), [roof])
  const columns = [-6.6, -3.96, -1.32, 1.32, 3.96, 6.6]
  return (
    <group>
      {/* Bệ đá cắm xuống đất (đất không phẳng hẳn), sàn gỗ trong nhà, sàn hiên, bậc thềm */}
      <Box s={[14.8, 1.6, 11.2]} p={[0, -1, 1.2]} c={C.daToi} />
      <Box s={[13.6, 0.04, 7.6]} p={[0, FLOOR, 0]} c={C.san} />
      <Box s={[14.6, 0.04, 2.6]} p={[0, FLOOR, 5.3]} c={C.hien} />
      <Box s={[3, 0.3, 0.9]} p={[0, 0, 7.1]} c={C.daToi} />

      {/* Tường: sau, hai hồi, vách ngăn hai gian (chừa cửa), mặt tiền chừa cửa chính */}
      <Box s={[14, WALL, T]} p={[0, FLOOR, -4 + T / 2]} c={C.voi} />
      <Box s={[T, WALL, 8]} p={[-7 + T / 2, FLOOR, 0]} c={C.voi} />
      <Box s={[T, WALL, 8]} p={[7 - T / 2, FLOOR, 0]} c={C.voi} />
      <Box s={[T, WALL, 2.3]} p={[-1.5, FLOOR, -2.75]} c={C.voi} />
      <Box s={[T, WALL, 3.7]} p={[-1.5, FLOOR, 2.05]} c={C.voi} />
      {[-3.9, 3.9].map((x) => (
        <Box key={x} s={[6.2, WALL, T]} p={[x, FLOOR, 4 - T / 2]} c={C.voi} />
      ))}
      <Box s={[1.6, 0.6, T]} p={[0, TOP - 0.6, 4 - T / 2]} c={C.voi} />
      {/* Chân tường sẫm màu quanh nhà */}
      <Box s={[14.1, 0.5, 8.1]} p={[0, FLOOR, 0]} c={C.chan} />

      {/* Cửa sổ sáng đèn và cửa chớp xanh */}
      {[-5.2, -2.4, 2.4, 5.2].map((x) => (
        <group key={x} position={[x, FLOOR + 1.1, 4.02]}>
          <mesh position={[0, 0.6, 0]} material={windows}>
            <boxGeometry args={[1.05, 1.2, 0.06]} />
          </mesh>
          {[-0.8, 0.8].map((dx) => (
            <Box key={dx} s={[0.5, 1.3, 0.06]} p={[dx, -0.05, 0.02]} c={C.la} />
          ))}
        </group>
      ))}
      {[-4.4, 4.4].map((z) => (
        <mesh key={z} position={[-7.02, FLOOR + 1.7, z * 0.4]} rotation-y={Math.PI / 2} material={windows}>
          <boxGeometry args={[1.05, 1.2, 0.06]} />
        </mesh>
      ))}

      {/* Hiên cột trắng */}
      {columns.map((x) => (
        <Box key={x} s={[0.34, WALL, 0.34]} p={[x, FLOOR, 6.3]} c={C.trang} />
      ))}

      <Generator />
      <RadioDesk />
      <StationLights windows={windows} />

      {/* Mái (mặt cắt): mái ngói bốn mái và mái hiên, tách riêng `roof_` để nhấc lên khi vào cận cảnh */}
      <Cutaway open={roofOpen} lift={6}>
        <group name="roof_mai" position={[0, TOP, 0]}>
          <mesh geometry={roof}>
            <meshStandardMaterial color={C.ngoi} flatShading roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
          <Box s={[2 * (7.8 - 4.6) + 0.3, 0.16, 0.2]} p={[0, 2.55, 0]} c={C.noc} />
          {/* Diềm mái: viền gỗ sẫm quanh chân mái */}
          <Box s={[15.7, 0.18, 0.12]} p={[0, -0.1, 4.6]} c={C.goToi} />
          <Box s={[15.7, 0.18, 0.12]} p={[0, -0.1, -4.6]} c={C.goToi} />
        </group>
        <group name="roof_hien" position={[0, TOP - 0.25, 5.55]} rotation-x={0.17}>
          <Box s={[15.6, 0.12, 3]} c={C.ngoi} />
        </group>
      </Cutaway>
    </group>
  )
}

/** Cột ăng-ten, dây trời nối vào nhà, đèn đỏ đỉnh cột; sóng vô tuyến tỏa ra mỗi khi phát bản tin */
function Mast() {
  const top: [number, number, number] = [MAST.x, MAST.h, MAST.z]
  const blink = useRef<THREE.MeshStandardMaterial>(null)
  useFrame(({ clock }) => {
    if (blink.current) blink.current.emissiveIntensity = Math.sin(clock.elapsedTime * 3) > 0 ? 4 : 0.3
  })
  return (
    <group>
      <Rod from={[MAST.x, 0, MAST.z]} to={top} r={0.13} c={C.thep} />
      <Rod from={[MAST.x - 1.2, MAST.h - 1, MAST.z]} to={[MAST.x + 1.2, MAST.h - 1, MAST.z]} r={0.05} c={C.thep} />
      <Rod from={top} to={[5.5, TOP + 1.2, -1]} r={0.03} c={C.sat} />
      <mesh position={[MAST.x, MAST.h + 0.2, MAST.z]}>
        <sphereGeometry args={[0.2, 8, 6]} />
        <meshStandardMaterial ref={blink} color="#ff5a3c" emissive="#ff3b1f" emissiveIntensity={2} toneMapped={false} />
      </mesh>
      <RadioWaves at={top} />
    </group>
  )
}

/** Ba vòng sóng nối nhau lan ra biển từ đỉnh cột ăng-ten, trong 2,6 giây sau mỗi lần phát */
function RadioWaves({ at }: { at: [number, number, number] }) {
  const rings = useRef<(THREE.Mesh | null)[]>([])
  useFrame(() => {
    const since = (performance.now() - useCh2.getState().sentAt) / 1000
    rings.current.forEach((m, i) => {
      if (!m) return
      const t = (since - i * 0.35) / 2.6
      m.visible = t > 0 && t < 1
      if (!m.visible) return
      m.scale.setScalar(2 + t * 140)
      ;(m.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.75
    })
  })
  return (
    <group position={at}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => void (rings.current[i] = m)} rotation-x={-Math.PI / 2} visible={false}>
          <ringGeometry args={[0.97, 1, 64]} />
          <meshBasicMaterial color="#ffd36b" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} fog={false} />
        </mesh>
      ))}
    </group>
  )
}

/** Vườn khí tượng: cột đo gió (chén quay tít trong bão) và lều khí tượng trắng */
function WeatherInstruments() {
  const cups = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (cups.current) cups.current.rotation.y += dt * 9
  })
  return (
    <group>
      <Rod from={[ANEMOMETER.x, 0, ANEMOMETER.z]} to={[ANEMOMETER.x, 6, ANEMOMETER.z]} r={0.06} c={C.thep} />
      <group ref={cups} position={[ANEMOMETER.x, 6.1, ANEMOMETER.z]}>
        {[0, 1, 2].map((i) => {
          const a = (i * Math.PI * 2) / 3
          return (
            <group key={i} rotation-y={a}>
              <Box s={[0.7, 0.04, 0.04]} p={[0.35, 0, 0]} c={C.thep} />
              <mesh position={[0.7, 0, 0.08]}>
                <sphereGeometry args={[0.12, 8, 6, 0, Math.PI]} />
                {std(C.trang)}
              </mesh>
            </group>
          )
        })}
      </group>
      {[
        [-0.3, -0.25],
        [0.3, -0.25],
        [-0.3, 0.25],
        [0.3, 0.25],
      ].map(([dx, dz]) => (
        <Box key={`${dx}${dz}`} s={[0.06, 1.1, 0.06]} p={[SCREEN_BOX.x + dx, 0, SCREEN_BOX.z + dz]} c={C.trang} />
      ))}
      <Box s={[0.9, 0.7, 0.7]} p={[SCREEN_BOX.x, 1.1, SCREEN_BOX.z]} c={C.trang} />
      <Box s={[1, 0.08, 0.8]} p={[SCREEN_BOX.x, 1.8, SCREEN_BOX.z]} c={C.trang} />
    </group>
  )
}

/** Hải đăng trắng, đèn quét hai tia trên biển đêm (GDD 12 Concept 2) */
function Lighthouse({ y }: { y: number }) {
  const beam = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (beam.current) beam.current.rotation.y += dt * 0.55
  })
  const H = 16
  return (
    <group position={[LIGHTHOUSE.x, y, LIGHTHOUSE.z]}>
      <Box s={[5, 1.2, 5]} p={[0, -0.6, 0]} c={C.daToi} />
      <mesh position={[0, H / 2, 0]}>
        <cylinderGeometry args={[1.3, 2, H, 10]} />
        {std(C.trang)}
      </mesh>
      <mesh position={[0, H * 0.55, 0]}>
        <cylinderGeometry args={[1.62, 1.68, 1.6, 10]} />
        {std('#b23a2b')}
      </mesh>
      <mesh position={[0, H + 0.15, 0]}>
        <cylinderGeometry args={[2, 2, 0.3, 10]} />
        {std(C.sat)}
      </mesh>
      <mesh position={[0, H + 1.1, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 1.6, 10]} />
        <meshStandardMaterial color="#fff6d0" emissive="#ffe08a" emissiveIntensity={3} toneMapped={false} />
      </mesh>
      <mesh position={[0, H + 2.4, 0]}>
        <coneGeometry args={[1.35, 1.1, 10]} />
        {std('#b23a2b')}
      </mesh>
      <group ref={beam} position={[0, H + 1.1, 0]}>
        {[0, Math.PI].map((r) => (
          <group key={r} rotation-y={r} rotation-z={-0.04}>
            <mesh rotation-z={Math.PI / 2} position={[70, 0, 0]}>
              <coneGeometry args={[9, 140, 18, 1, true]} />
              <meshBasicMaterial
                color="#fff1b8"
                transparent
                opacity={0.1}
                depthWrite={false}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                toneMapped={false}
                fog={false}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/** Tàu buôn chạy máy (đơn giản hóa): thân sẫm, ca-bin trắng, ống khói; mũi tàu hướng +x như model GheBau */
function Steamer() {
  return (
    <group>
      <Box s={[22, 2.4, 5]} p={[0, -1.4, 0]} c="#22303f" />
      <Box s={[3, 1.6, 4.2]} p={[9, -0.2, 0]} c="#22303f" />
      <Box s={[7, 2.2, 3.8]} p={[-1, 1, 0]} c={C.trang} />
      <mesh position={[-1.5, 4.4, 0]}>
        <cylinderGeometry args={[0.7, 0.75, 2.6, 8]} />
        {std('#1d1d1d')}
      </mesh>
      <Rod from={[6, 1, 0]} to={[6, 8, 0]} r={0.1} c={C.goToi} />
    </group>
  )
}

let glow: THREE.Texture | null = null
/** Vệt sáng tròn mờ dần ra mép (64 px, tạo một lần), dùng chung cho quầng đèn của ba con tàu */
function glowTexture() {
  if (glow) return glow
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.3, 'rgba(255,255,255,0.5)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  glow = new THREE.CanvasTexture(c)
  return glow
}

/**
 * Một con tàu ngoài khơi (thuyền buồm dùng model ghe bầu của 1B): chồng chành giữa sóng lớn tới khi nhận được bản tin
 * của nó, rồi bẻ lái theo các điểm vòng ngoài rạn vào chỗ khuất gió và thả neo (sóng êm hơn). Đèn đi biển vàng hắt
 * quầng sáng xuống mặt nước (thấy được giữa đêm khi máy quay ở xa); tới chỗ trú thì sáng xanh.
 */
function ShipAtSea({ index }: { index: number }) {
  const def = SHIPS[index]
  const ref = useRef<THREE.Group>(null)
  const lamp = useRef<THREE.MeshStandardMaterial>(null)
  const pool = useRef<THREE.MeshBasicMaterial>(null)
  const poolMap = useMemo(glowTexture, [])
  const first = def.route[0]
  const st = useRef({ pos: new THREE.Vector3(def.start[0], 0, def.start[1]), heading: Math.atan2(first[0] - def.start[0], first[1] - def.start[1]) + Math.PI * 0.6, leg: 0 })
  useFrame(({ clock }, dt) => {
    const g = ref.current
    if (!g) return
    const s = st.current
    const warned = useCh2.getState().sent > index
    const last = s.leg >= def.route.length - 1
    const wp = def.route[s.leg]
    const goal = new THREE.Vector3(wp[0], 0, wp[1])
    const dist = s.pos.distanceTo(goal)
    // Điểm vòng: tới gần thì nhắm điểm kế tiếp (không phải dừng lại); điểm cuối là chỗ thả neo
    if (warned && !last && dist < 10) s.leg++
    const moving = warned && (!last || dist > 2)
    if (moving) {
      const want = Math.atan2(goal.x - s.pos.x, goal.z - s.pos.z)
      const diff = Math.atan2(Math.sin(want - s.heading), Math.cos(want - s.heading))
      s.heading += diff * Math.min(1, dt * 1.2)
      const speed = last ? Math.min(14, dist * 0.5 + 4) : 14
      s.pos.x += Math.sin(s.heading) * speed * Math.min(dt, 0.1)
      s.pos.z += Math.cos(s.heading) * speed * Math.min(dt, 0.1)
    }
    const t = clock.elapsedTime + index * 1.7
    const rough = warned && !moving ? 0.35 : 1
    g.position.set(s.pos.x, Math.sin(t * 1.3) * 0.6 * rough, s.pos.z)
    // Mũi tàu (model) hướng +x: quay -90° so với hướng đi
    g.rotation.set(Math.sin(t * 0.9) * 0.09 * rough, s.heading - Math.PI / 2, Math.sin(t * 1.3 + 1) * 0.16 * rough)
    if (lamp.current) lamp.current.color.set(warned && !moving ? '#7dff9a' : '#ffb347')
    if (lamp.current) lamp.current.emissive.copy(lamp.current.color)
    if (pool.current) pool.current.color.copy(lamp.current?.color ?? pool.current.color)
  })
  return (
    <group ref={ref}>
      <group scale={def.scale}>{def.kind === 'steamer' ? <Steamer /> : <GheBau />}</group>
      <mesh position={[0, def.kind === 'steamer' ? 8.5 : 7, 0]}>
        <sphereGeometry args={[1.1, 10, 8]} />
        <meshStandardMaterial ref={lamp} color="#ffb347" emissive="#ffb347" emissiveIntensity={4} toneMapped={false} fog={false} />
      </mesh>
      {/* Quầng đèn hắt xuống mặt nước quanh mạn tàu */}
      <mesh position={[0, 0.6, 0]} rotation-x={-Math.PI / 2} renderOrder={2}>
        <planeGeometry args={[34, 34]} />
        <meshBasicMaterial ref={pool} map={poolMap} color="#ffb347" transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}

/** Chỗ trú của con tàu vừa nhận bản tin: vòng xanh nhấp nháy trên mặt nước tới khi tàu thả neo */
function ShelterMark({ index }: { index: number }) {
  const ring = useRef<THREE.Mesh>(null)
  const [x, z] = shelterOf(index)
  useFrame(({ clock }) => {
    const m = ring.current
    if (!m) return
    const since = (performance.now() - useCh2.getState().sentAt) / 1000
    m.visible = since < 14
    const k = 1 + Math.sin(clock.elapsedTime * 4) * 0.12
    m.scale.setScalar(k)
    ;(m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, Math.min(1, (14 - since) / 3)) * 0.85
  })
  return (
    <mesh ref={ring} position={[x, 0.8, z]} rotation-x={-Math.PI / 2} renderOrder={2}>
      <ringGeometry args={[9, 11, 40]} />
      <meshBasicMaterial color="#7dff9a" transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} fog={false} />
    </mesh>
  )
}

// ---------- Cảnh ----------

export function Ch2Station() {
  const raw = useLoader(THREE.FileLoader, '/maps/MapHoangSa1836.height.json') as string
  const heightmap = useMemo(() => new Heightmap(JSON.parse(raw)), [raw])
  const consoleOpen = useCh2((s) => s.consoleOpen)
  const sent = useCh2((s) => s.sent)
  const done = sent >= BULLETINS.length

  // Chân nhà trạm: cao độ trung bình dưới nền nhà (bệ đá cắm sâu 1 m che chỗ lồi lõm)
  const base = useMemo(() => {
    let sum = 0
    let n = 0
    for (let dx = -7; dx <= 7; dx += 1)
      for (let dz = -4; dz <= 6; dz += 1) {
        sum += heightmap.sample(STATION.x + dx, STATION.z + dz)
        n++
      }
    return sum / n
  }, [heightmap])
  const lighthouseY = useMemo(() => heightmap.sample(LIGHTHOUSE.x, LIGHTHOUSE.z), [heightmap])

  // Mặt cắt: máy quay lướt xuống xong thì mái tự nhấc; ba bản tin đã đi thì mái đặt lại, trạm yên trong bão
  const [roofOpen, setRoofOpen] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setRoofOpen(!done), done ? 2600 : 2000)
    return () => clearTimeout(t)
  }, [done])

  // Phát xong một bản tin: máy quay lùi ra xa vài giây để thấy con tàu bẻ lái vào chỗ trú
  const [wide, setWide] = useState(false)
  const seen = useRef(sent)
  useEffect(() => {
    if (sent <= seen.current) return
    seen.current = sent
    setWide(true)
    if (sent >= BULLETINS.length) return
    const t = setTimeout(() => setWide(false), WIDE_MS)
    return () => clearTimeout(t)
  }, [sent])

  // Không có chỗ nhấp trong cảnh: tắt sẵn bảng hướng dẫn "nhấp vào vòng sáng" của cận cảnh
  useEffect(() => useCloseup.getState().dismissHint(), [])

  const at = (x: number, z: number, lift = 0): [number, number, number] => [STATION.x + x, base + lift, STATION.z + z]
  const home = useMemo(() => ({ target: at(RIGHT.x * 7, RIGHT.z * 7 + 0.5, 1.5), dist: 46, azimuth: AZIMUTH }), [base]) // eslint-disable-line react-hooks/exhaustive-deps
  const focus = useMemo<CloseupPose | null>(() => {
    if (wide) return WIDE
    // Bảng máy phát + điện đài đã mở: sát gian điện đài, bàn máy ở nửa trái màn hình
    if (consoleOpen) return { target: at(1 + RIGHT.x * 5.5, -2.6 + RIGHT.z * 5.5, 1.2), dist: 27 }
    return null
  }, [wide, consoleOpen, base]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <MapHoangSa1836 />
      <Spawns spawns={ISLAND_SPAWNS} />
      <Ocean heightmap={heightmap} sunDir={SUN_DIR} look={STORM_SEA} />
      <group position={[STATION.x, base, STATION.z]}>
        <Station roofOpen={roofOpen} />
        <Mast />
        <WeatherInstruments />
      </group>
      <Lighthouse y={lighthouseY} />
      {SHIPS.map((_, i) => (
        <ShipAtSea key={i} index={i} />
      ))}
      {sent > 0 && <ShelterMark key={sent} index={Math.min(sent, SHIPS.length) - 1} />}
      <CloseupCamera home={home} focus={focus} polar={POLAR} azimuthRange={0.7} minDistance={14} maxDistance={260} />
    </>
  )
}
