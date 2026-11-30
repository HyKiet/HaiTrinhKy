// Game Juice (GDD 7, học từ Townscaper / Dorfromantik): công trình mọc lên bằng hiệu ứng nảy khối lò xo
// (tỉ lệ 0 → ~1,15 → 1) kèm một vòng sóng lan trên mặt nước.
// Dùng: <PopIn show={…} at={[x, z]} y={đáy}>…</PopIn>; vật bên trong dựng quanh gốc tọa độ (nảy quanh chân công trình).
import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { SEA_Y } from '../../content/archipelago'
import { sfx } from '../../systems/sfx'

/** Lò xo tắt dần: ζ ≈ 0,52 cho vọt lố khoảng 15% (GDD: 0 → 1,15 → 1) */
const K = 170
const C = 13.5

export function PopIn({
  show,
  at,
  y = SEA_Y,
  ry = 0,
  delay = 0,
  ripple = true,
  sound = true,
  children,
}: {
  show: boolean
  at: [number, number]
  /** Độ cao chân công trình */
  y?: number
  /** Xoay quanh trục đứng */
  ry?: number
  delay?: number
  ripple?: boolean
  sound?: boolean
  children: ReactNode
}) {
  const group = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const s = useRef({ x: show ? 1 : 0, v: 0, wait: delay, ringT: show ? 1 : 0, played: show })
  // Chỉ gắn vào cảnh từ lần đầu được hiện, để cảnh không phải dựng sẵn mọi công trình chưa mở
  const mounted = useRef(show)
  if (show) mounted.current = true

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30)
    const st = s.current
    const target = show ? 1 : 0
    if (show && st.wait > 0) {
      st.wait -= dt
      return
    }
    if (show && !st.played) {
      st.played = true
      st.ringT = 0
      if (sound) sfx('pop')
    }
    const a = -K * (st.x - target) - C * st.v
    st.v += a * dt
    st.x += st.v * dt
    if (!show && st.x < 0.01) st.x = 0
    if (group.current) {
      const k = Math.max(0, st.x)
      group.current.scale.setScalar(k)
      group.current.visible = k > 0.001
    }
    if (ring.current) {
      st.ringT = Math.min(1, st.ringT + dt / 1.2)
      const m = ring.current.material as THREE.MeshBasicMaterial
      ring.current.scale.setScalar(0.05 + st.ringT * 0.5)
      m.opacity = (1 - st.ringT) * 0.8
      ring.current.visible = st.ringT < 1
    }
  })

  if (!mounted.current) return null
  return (
    <>
      <group ref={group} position={[at[0], y, at[1]]} rotation-y={ry} scale={s.current.x}>
        {children}
      </group>
      {ripple && (
        <mesh ref={ring} position={[at[0], SEA_Y + 0.012, at[1]]} rotation-x={-Math.PI / 2} visible={false}>
          <ringGeometry args={[0.8, 1, 40]} />
          <meshBasicMaterial color="#f7f3e6" transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </>
  )
}
