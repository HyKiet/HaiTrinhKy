// Đêm bão trong khung 3D cận cảnh (GDD 7 bảng màu Chương 2: đêm bão xanh navy, chớp; GDD 4 Chương 2B "giữa sấm chớp"):
// mưa xiên quanh chỗ máy quay đang nhìn, chớp làm trời và cảnh bừng sáng rồi tắt, sấm nổ chậm hơn chớp một chút.
// Không thêm pass hậu kỳ: chớp chỉ là đèn môi trường và màu nền đổi trong chốc lát.
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useSettings } from '../state/settingsStore'
import { sfx } from '../systems/sfx'

/** Màu trời đêm bão và màu lúc chớp lóe */
export const STORM_SKY = '#0a1120'
const FLASH_SKY = '#62749c'

/** Số hạt nạp sẵn theo chất lượng (chất lượng Thấp: ít hạt cho máy Intel UHD) */
const DROPS = { low: 260, medium: 700, high: 1000 } as const
/** Khối mưa quanh tâm nhìn (m) */
const SPREAD = 90
const HEIGHT = 45
/** Gió đông bắc thổi mưa xiên về tây nam (rad) */
const TILT = new THREE.Euler(0.32, 0, -0.22)

function seeded(i: number) {
  const x = Math.sin(i * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function Rain() {
  const quality = useSettings((s) => s.quality)
  const count = DROPS[quality] ?? DROPS.medium
  const ref = useRef<THREE.InstancedMesh>(null)
  const controls = useThree((s) => s.controls) as unknown as { target?: THREE.Vector3 } | null
  const drops = useMemo(
    () => Array.from({ length: count }, (_, i) => new THREE.Vector3(seeded(i) - 0.5, seeded(i + 999), seeded(i + 4242) - 0.5)),
    [count],
  )
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion().setFromEuler(TILT), p: new THREE.Vector3(), one: new THREE.Vector3(1, 1, 1) }), [])
  useFrame((_, dt) => {
    const mesh = ref.current
    if (!mesh) return
    const at = controls?.target
    const cx = at?.x ?? 0
    const cz = at?.z ?? 0
    const fall = Math.min(dt, 0.1) * 0.9
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i]
      d.y -= fall
      if (d.y < 0) d.y += 1
      // Mưa bay xiên theo gió: rơi tới đâu dạt sang tây nam tới đó
      tmp.p.set(cx + d.x * SPREAD - (1 - d.y) * 10, d.y * HEIGHT, cz + d.z * SPREAD + (1 - d.y) * 7)
      tmp.m.compose(tmp.p, tmp.q, tmp.one)
      mesh.setMatrixAt(i, tmp.m)
    }
    mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.04, 1.6, 0.04]} />
      <meshBasicMaterial color="#a9bddf" transparent opacity={0.32} depthWrite={false} />
    </instancedMesh>
  )
}

/** Chớp: trời và đèn môi trường bừng lên hai nhịp rồi tắt; sấm nổ sau 0,3–0,9 giây. */
function Lightning() {
  const amb = useRef<THREE.AmbientLight>(null)
  const scene = useThree((s) => s.scene)
  const sky = useMemo(() => ({ base: new THREE.Color(STORM_SKY), flash: new THREE.Color(FLASH_SKY) }), [])
  const st = useRef({ next: 2.5, at: -10, t: 0 })
  useFrame((_, dt) => {
    const s = st.current
    s.t += dt
    if (s.t > s.next) {
      s.at = s.t
      s.next = s.t + 5 + seeded(Math.floor(s.t * 7)) * 7
      setTimeout(() => sfx('thunder', { volume: 0.75 }), 300 + seeded(Math.floor(s.t * 13)) * 600)
    }
    const since = s.t - s.at
    // Hai nhịp lóe: sáng mạnh, tắt, lóe lại yếu hơn
    const k = since < 0.5 ? Math.max(0, 1 - since / 0.5) * (since < 0.08 || (since > 0.16 && since < 0.24) ? 1 : 0.25) : 0
    if (amb.current) amb.current.intensity = k * 3.2
    if (scene.background instanceof THREE.Color) scene.background.copy(sky.base).lerp(sky.flash, k)
  })
  return <ambientLight ref={amb} color="#c9d8ff" intensity={0} />
}

export function StormWeather() {
  return (
    <>
      <Rain />
      <Lightning />
    </>
  )
}
