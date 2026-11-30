// Công trình trên sa bàn (GDD 7 "Game Juice": miếu, bia đá, 10 cọc gỗ, hàng cây, trạm 48860, hải đăng, nhà giàn DK1,
// tuabin gió…). Mỗi công trình: khối low-poly dựng bằng code, bọc trong SmartGlbModel để artist thay bằng file .glb,
// mọc lên bằng PopIn khi hoạt động mở ra nó hoàn thành (hoặc giữa chừng qua dioramaStore.build), và theo năm ở màn kết.
import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { ActivityId } from '../../contracts/ids'
import { DK1, ISLANDS, SEA_Y } from '../../content/archipelago'
import { APRIL_1975 } from '../../content/ch3'
import { useGame } from '../../state/gameStore'
import { useDiorama } from '../../state/dioramaStore'
import { PopIn } from './PopIn'
import { SmartGlbModel } from './SmartGlbModel'
import { TIER } from './terrain'

// ---------- Khối dựng sẵn (low-poly, màu theo bảng màu Sa bàn giấy dó) ----------

const M = {
  go: '#8b6a45',
  goToi: '#5d432a',
  da: '#b7ab97',
  daToi: '#8c8275',
  voi: '#ece0bf',
  ngoi: '#a4432e',
  la: '#3f7d3c',
  laNhat: '#6f9f4a',
  trang: '#f4f1e8',
  do: '#b23a2b',
  vang: '#ffd36b',
  thep: '#7d8790',
  xanhNavy: '#2c3e5c',
}

const mat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => (
  <meshStandardMaterial color={color} flatShading roughness={0.85} {...extra} />
)

function Box({ s, p = [0, 0, 0], c }: { s: [number, number, number]; p?: [number, number, number]; c: string }) {
  return (
    <mesh position={[p[0], p[1] + s[1] / 2, p[2]]} castShadow receiveShadow>
      <boxGeometry args={s} />
      {mat(c)}
    </mesh>
  )
}

const Mieu = () => (
  <group>
    <Box s={[0.06, 0.012, 0.05]} c={M.daToi} />
    <Box s={[0.045, 0.028, 0.036]} p={[0, 0.012, 0]} c={M.voi} />
    <mesh position={[0, 0.052, 0]} rotation-y={Math.PI / 4} castShadow>
      <coneGeometry args={[0.04, 0.028, 4]} />
      {mat(M.ngoi)}
    </mesh>
    <Box s={[0.05, 0.016, 0.006]} p={[0, 0, 0.034]} c={M.voi} />
  </group>
)

const Stele = ({ c = M.da }: { c?: string }) => (
  <group>
    <Box s={[0.022, 0.006, 0.014]} c={M.daToi} />
    <Box s={[0.014, 0.03, 0.006]} p={[0, 0.006, 0]} c={c} />
  </group>
)

const Stake = () => <Box s={[0.006, 0.03, 0.006]} c={M.go} />

const Tree = ({ s = 1 }: { s?: number }) => (
  <group scale={s}>
    <Box s={[0.005, 0.018, 0.005]} c={M.goToi} />
    <mesh position={[0, 0.03, 0]} castShadow>
      <icosahedronGeometry args={[0.018, 0]} />
      {mat(M.la)}
    </mesh>
  </group>
)

const Lighthouse = () => (
  <group>
    <mesh position={[0, 0.06, 0]} castShadow>
      <cylinderGeometry args={[0.012, 0.018, 0.12, 8]} />
      {mat(M.trang)}
    </mesh>
    <mesh position={[0, 0.125, 0]} castShadow>
      <cylinderGeometry args={[0.014, 0.014, 0.012, 8]} />
      {mat(M.vang, { emissive: M.vang, emissiveIntensity: 1.6 })}
    </mesh>
    <mesh position={[0, 0.14, 0]} castShadow>
      <coneGeometry args={[0.016, 0.02, 8]} />
      {mat(M.do)}
    </mesh>
  </group>
)

/** Nhà trạm kiến trúc Đông Dương: tường kem, mái ngói đỏ, hiên cột */
const Station = () => (
  <group>
    <Box s={[0.08, 0.008, 0.055]} c={M.daToi} />
    <Box s={[0.07, 0.032, 0.045]} p={[0, 0.008, 0]} c={M.voi} />
    <mesh position={[0, 0.052, 0]} rotation-y={Math.PI / 4} scale={[1.25, 1, 0.85]} castShadow>
      <coneGeometry args={[0.052, 0.026, 4]} />
      {mat(M.ngoi)}
    </mesh>
    {[-0.026, 0, 0.026].map((x) => (
      <Box key={x} s={[0.004, 0.03, 0.004]} p={[x, 0.008, 0.026]} c={M.trang} />
    ))}
    <Box s={[0.002, 0.07, 0.002]} p={[0.03, 0.04, -0.015]} c={M.thep} />
  </group>
)

const Flag = () => (
  <group>
    <Box s={[0.002, 0.05, 0.002]} c={M.thep} />
    <Box s={[0.024, 0.016, 0.001]} p={[0.012, 0.032, 0]} c={M.do} />
  </group>
)

/** Nhà giàn: bệ thép trên chân cột cắm xuống thềm lục địa */
const Dk1 = () => (
  <group>
    {[
      [-0.03, -0.03],
      [0.03, -0.03],
      [-0.03, 0.03],
      [0.03, 0.03],
    ].map(([x, z]) => (
      <Box key={`${x}${z}`} s={[0.006, 0.07, 0.006]} p={[x, -0.02, z]} c={M.thep} />
    ))}
    <Box s={[0.08, 0.01, 0.08]} p={[0, 0.05, 0]} c={M.thep} />
    <Box s={[0.05, 0.03, 0.045]} p={[0, 0.06, 0]} c={M.trang} />
    <Box s={[0.054, 0.006, 0.05]} p={[0, 0.09, 0]} c={M.do} />
    <Flag />
  </group>
)

function Turbine() {
  const blades = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z += dt * 3
  })
  return (
    <group>
      <mesh position={[0, 0.045, 0]} castShadow>
        <cylinderGeometry args={[0.002, 0.004, 0.09, 6]} />
        {mat(M.trang)}
      </mesh>
      <group ref={blades} position={[0, 0.09, 0.004]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation-z={(i * Math.PI * 2) / 3} position={[0, 0, 0]}>
            <boxGeometry args={[0.004, 0.05, 0.001]} />
            {mat(M.trang)}
          </mesh>
        ))}
      </group>
    </group>
  )
}

const Garden = () => (
  <group>
    {[-0.018, 0, 0.018].map((x) => (
      <Box key={x} s={[0.012, 0.006, 0.04]} p={[x, 0, 0]} c={M.laNhat} />
    ))}
  </group>
)

const Ship = () => (
  <group>
    <Box s={[0.09, 0.016, 0.026]} p={[0, -0.006, 0]} c={M.xanhNavy} />
    <Box s={[0.03, 0.018, 0.018]} p={[-0.01, 0.01, 0]} c={M.trang} />
    <Box s={[0.004, 0.03, 0.004]} p={[0.015, 0.01, 0]} c={M.goToi} />
  </group>
)

// ---------- Danh sách công trình ----------

export interface StructureDef {
  id: string
  /** Tên file artist (public/models/<model>.glb) */
  model: string
  x: number
  z: number
  y: number
  ry?: number
  /** Năm công trình xuất hiện (thanh trượt thời gian ở màn kết) */
  year: number
  /** Hoạt động mà khi hoàn thành thì công trình mọc lên */
  unlock: ActivityId
  /** Tỉ lệ từ mét (file artist) sang đơn vị sa bàn */
  artistScale: number
  el: ReactNode
}

const island = (id: string) => ISLANDS.find((i) => i.id === id)!
const HS = island('hoang-sa')
const TS = island('truong-sa-lon')

const around = (cx: number, cz: number, r: number, a: number) => ({ x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r })

export const STRUCTURES: StructureDef[] = [
  // 1835–1836: miếu, bia, 10 cọc, cây trên đảo Hoàng Sa (Chương 1B)
  { id: 'mieu', model: 'mieu_hoang_sa', x: HS.x - 0.03, z: HS.z - 0.02, y: TIER.grass, year: 1835, unlock: 'ch1.markers', artistScale: 0.012, el: <Mieu /> },
  { id: 'bia-mieu', model: 'bia_da', x: HS.x - 0.08, z: HS.z, y: TIER.grass, year: 1835, unlock: 'ch1.markers', artistScale: 0.012, el: <Stele /> },
  ...Array.from({ length: 10 }, (_, i) => {
    const p = around(HS.x, HS.z, HS.r * 0.86, -0.9 + (i / 9) * 1.8)
    return { id: `coc-${i + 1}`, model: 'coc_go', ...p, y: TIER.sand, year: 1836, unlock: 'ch1.markers' as const, artistScale: 0.016, el: <Stake /> }
  }),
  ...Array.from({ length: 4 }, (_, i) => {
    const p = around(HS.x - 0.03, HS.z - 0.02, 0.07, 0.6 + (i / 4) * Math.PI * 2)
    return { id: `cay-${i + 1}`, model: 'cay_bang_vuong', ...p, y: TIER.grass, year: 1836, unlock: 'ch1.markers' as const, artistScale: 0.008, el: <Tree /> }
  }),
  // 1925–1938: tàu De Lanessan, bia chủ quyền, trạm 48860, hải đăng (Chương 2A)
  { id: 'tau-de-lanessan', model: 'tau_de_lanessan', x: HS.x + 0.4, z: HS.z - 0.25, y: SEA_Y + 0.008, ry: 0.4, year: 1925, unlock: 'ch2.station', artistScale: 0.004, el: <Ship /> },
  { id: 'bia-truong-sa', model: 'bia_chu_quyen', x: TS.x + 0.08, z: TS.z + 0.04, y: TIER.grass, year: 1933, unlock: 'ch2.station', artistScale: 0.012, el: <Stele c={M.voi} /> },
  { id: 'bia-hoang-sa', model: 'bia_chu_quyen', x: HS.x + 0.08, z: HS.z + 0.06, y: TIER.grass, year: 1938, unlock: 'ch2.station', artistScale: 0.012, el: <Stele c={M.voi} /> },
  { id: 'tram-48860', model: 'tram_48860', x: HS.x + 0.05, z: HS.z - 0.07, y: TIER.grass, ry: 0.3, year: 1938, unlock: 'ch2.station', artistScale: 0.006, el: <Station /> },
  { id: 'hai-dang', model: 'hai_dang', x: HS.x - 0.1, z: HS.z - 0.1, y: TIER.grass, year: 1938, unlock: 'ch2.station', artistScale: 0.008, el: <Lighthouse /> },
  // 1956: bia chủ quyền trên đảo Trường Sa (Chương 3B)
  { id: 'bia-1956', model: 'bia_1956', x: TS.x - 0.06, z: TS.z - 0.04, y: TIER.grass, year: 1956, unlock: 'ch3.stele1956', artistScale: 0.012, el: <Stele c={M.trang} /> },
  // 4/1975: 5 đảo sáng đèn, cắm cờ (Chương 3, đoạn phim)
  ...APRIL_1975.map((a) => {
    const i = island(a.island)
    return { id: `co-${a.island}`, model: 'co', x: i.x, z: i.z, y: TIER.grass, year: 1975, unlock: 'ch3.april1975' as const, artistScale: 0.01, el: <Flag /> }
  }),
  // 1989 – 2026: nhà giàn DK1, đảo xanh (Chương 4D)
  { id: 'dk1', model: 'nha_gian_dk1', x: DK1.x, z: DK1.z, y: SEA_Y, year: 1989, unlock: 'ch4.greenIsland', artistScale: 0.005, el: <Dk1 /> },
  { id: 'vuon-rau', model: 'vuon_rau', x: TS.x + 0.02, z: TS.z + 0.08, y: TIER.grass, year: 2026, unlock: 'ch4.greenIsland', artistScale: 0.01, el: <Garden /> },
  { id: 'tuabin', model: 'tuabin_gio', x: TS.x + 0.1, z: TS.z - 0.08, y: TIER.grass, year: 2026, unlock: 'ch4.greenIsland', artistScale: 0.005, el: <Turbine /> },
  { id: 'tuabin-2', model: 'tuabin_gio', x: TS.x + 0.13, z: TS.z - 0.01, y: TIER.grass, year: 2026, unlock: 'ch4.greenIsland', artistScale: 0.005, el: <Turbine /> },
  ...Array.from({ length: 3 }, (_, i) => {
    const p = around(TS.x, TS.z, 0.09, 2.3 + i * 0.7)
    return { id: `bang-vuong-${i + 1}`, model: 'cay_bang_vuong', ...p, y: TIER.grass, year: 2026, unlock: 'ch4.greenIsland' as const, artistScale: 0.008, el: <Tree s={1.2} /> }
  }),
]

/** Tên file .glb artist cần làm (cho docs/ARTIST-MODELS.md và test) */
export const MODEL_SLOTS = [...new Set(STRUCTURES.map((s) => s.model))]

/** Công trình nào thuộc nhóm nào khi dựng giữa chừng (id nhóm dùng trong content/, ví dụ 'tram-48860' kéo theo hải đăng) */
export const BUILD_GROUPS: Record<string, string[]> = {
  'tram-48860': ['tram-48860', 'hai-dang', 'bia-hoang-sa'],
  'bang-vuong': ['bang-vuong-1', 'bang-vuong-2', 'bang-vuong-3'],
  tuabin: ['tuabin', 'tuabin-2'],
}
export const expandBuild = (id: string) => BUILD_GROUPS[id] ?? [id]

/** Mọi công trình trên sa bàn, hiện theo tiến độ (hoặc theo năm trên thanh trượt ở màn kết) */
export function Structures() {
  const completed = useGame((s) => s.completedActivities)
  const built = useDiorama((s) => s.built)
  const year = useDiorama((s) => s.timelineYear)
  return (
    <>
      {STRUCTURES.map((s, i) => {
        const show = year !== null ? s.year <= year : completed.includes(s.unlock) || built.includes(s.id)
        return (
          <PopIn key={s.id} show={show} at={[s.x, s.z]} y={s.y} ry={s.ry ?? 0} delay={(i % 10) * 0.06} sound={i % 3 === 0}>
            <SmartGlbModel name={s.model} scale={s.artistScale} fallback={s.el} />
          </PopIn>
        )
      })}
    </>
  )
}
