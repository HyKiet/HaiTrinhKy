// Chương 1 trên sa bàn: map Hoàng Sa dựng trong Blender (tools/blender/maps/build_map_ch1.py).
// Nhãn tên và đường đi biển đọc từ các điểm mốc Mark_* trong file Blender.
// Hoạt động 1A "Hải trình" (GDD 4) diễn ra trên sa bàn này: xong 1A thì ghe bầu chạy theo hải trình ra Hoàng Sa.
// TODO(3d): lái thuyền 3 chặng, thả dây dò né rạn, ghé đảo tiếp tế; 1C chấm điểm đo viền rạn Trường Sa.
import { Html, Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useGame } from '../state/gameStore'
import { GheBau } from '../models/GheBau'
import { MapCh1 } from '../models/MapCh1'
import { MapCh1Marks } from '../models/MapCh1.marks'
import { htmlLayer } from '../engine3d/htmlLayer'

type Mark = { position: readonly [number, number, number]; label?: string; order?: number }
const marks = Object.entries(MapCh1Marks) as [string, Mark][]

const labels = marks.filter(([name]) => name.startsWith('Mark_Label_'))
const route = marks
  .filter(([name]) => name.startsWith('Mark_Route_'))
  .sort(([, a], [, b]) => (a.order ?? 0) - (b.order ?? 0))
  .map(([, m]) => [m.position[0], m.position[1] + 0.12, m.position[2]] as [number, number, number])

const tmp = new THREE.Vector3()
/** Ghe bầu vượt biển bao lâu (ms) sau khi xong 1A */
const VOYAGE_MS = 9000

/** Điểm trên hải trình ở tỉ lệ t (0 = Cù Lao Ré, 1 = Hoàng Sa) và hướng đi tại đó. */
function useRoute() {
  return useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      route.map((p) => new THREE.Vector3(p[0], p[1] - 0.04, p[2])),
      false,
      'centripetal',
    )
    return (t: number, out: THREE.Vector3) => {
      curve.getPointAt(THREE.MathUtils.clamp(t, 0, 1), out)
      const d = curve.getTangentAt(THREE.MathUtils.clamp(t, 0.001, 0.999), tmp)
      return Math.atan2(-d.z, d.x)
    }
  }, [])
}

/** Ghe bầu tí hon trên sa bàn: đứng ở Cù Lao Ré, xong hoạt động 1A thì chạy ra Hoàng Sa. */
function VoyageBoat() {
  const ref = useRef<THREE.Group>(null)
  const at = useRoute()
  const pos = useMemo(() => new THREE.Vector3(), [])
  const sailed = useRef(useGame.getState().completedActivities.includes('ch1.voyage') ? 1 : 0)
  useFrame(({ clock }, dt) => {
    const g = ref.current
    if (!g) return
    const done = useGame.getState().completedActivities.includes('ch1.voyage')
    sailed.current = done ? Math.min(1, sailed.current + (dt * 1000) / VOYAGE_MS) : 0
    const t = THREE.MathUtils.smootherstep(sailed.current, 0, 1)
    const heading = at(t, pos)
    const time = clock.elapsedTime
    g.position.set(pos.x, pos.y + Math.sin(time * 3) * 0.008, pos.z)
    g.rotation.set(Math.sin(time * 5.3) * 0.04, heading, Math.sin(time * 4.1) * 0.024)
  })
  return (
    <group ref={ref}>
      <GheBau scale={0.026} />
    </group>
  )
}

export function Ch1Map() {
  return (
    <group>
      <MapCh1 />
      {/* Hải trình chặng 1: từ Cù Lao Ré ra Hoàng Sa */}
      <Line points={route} color="#b23a2b" lineWidth={2.5} dashed dashSize={0.12} gapSize={0.08} />
      <VoyageBoat />
      {labels.map(([name, m]) => (
        <Html key={name} position={m.position as [number, number, number]} center zIndexRange={[10, 0]} portal={htmlLayer}>
          <span className="paper pointer-events-none rounded-full px-2 py-0.5 font-serif text-sm font-semibold whitespace-nowrap text-muc shadow">
            {m.label}
          </span>
        </Html>
      ))}
    </group>
  )
}
