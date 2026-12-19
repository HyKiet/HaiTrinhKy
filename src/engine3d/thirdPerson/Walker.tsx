// Nhân vật người chơi TẠM cho góc thứ ba (GDD 14, GDD 15): người low-poly kiểu anime (engine3d/Person) vung tay chân
// theo tốc độ đi. Artist sẽ thay bằng 3 nhân vật có xương và hoạt ảnh.
// Cầm dụng cụ (closeupStore.tool) thì làm động tác tận tay:
// - Vồ gỗ (đóng cọc): hai tay giơ vồ qua đầu chờ sẵn; mỗi nhát (closeupStore.kick, đúng lúc cọc lún) nện xuống rồi giơ lại
// - Cuốc (trồng cây): mỗi nhát (closeupStore.swing) giơ cuốc lên, bổ xuống đất, cúi người theo
// Không bật castShadow (CLAUDE.md, hiệu năng): dưới chân có một vệt bóng mờ thay cho bóng thật.
import { useFrame } from '@react-three/fiber'
import { forwardRef, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { useCloseup, type Tool } from '../../state/closeupStore'
import { HIP, Person } from '../Person'

interface Props {
  /** Tốc độ đi hiện tại (m/s); 0 = đứng thở */
  speed: RefObject<number>
  coat?: string
}

/** Góc tay (rad, quay quanh trục x; âm = đưa ra trước rồi lên) cho từng tư thế dụng cụ */
const POSE = {
  /** Vồ: giơ qua đầu chờ nện, nện xuống trước mặt */
  voReady: -2.75,
  /** Đầu vồ lúc nện ở cao ~1,5 m, cách chân ~0,85 m: trúng đỉnh cọc mốc (CocGo nhô 1,28–1,88 m) */
  voStrike: -0.95,
  /** Cuốc: cầm ngang hông, giơ cao, bổ xuống */
  cuocRest: -0.55,
  cuocUp: -2.6,
  cuocDown: -0.35,
} as const

const ease = (t: number) => t * t * (3 - 2 * t)

/** Vồ gỗ: cán dài 0,7 m, đầu vồ khúc gỗ tròn. Gắn ở bàn tay, cán chĩa theo trục +z của cánh tay. */
function Mallet() {
  return (
    <group position={[0, -0.56, 0]}>
      <mesh position-z={0.32} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.025, 0.03, 0.72, 6]} />
        <meshStandardMaterial color="#8a5a32" roughness={0.8} flatShading />
      </mesh>
      <mesh position-z={0.7} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.12, 0.12, 0.34, 8]} />
        <meshStandardMaterial color="#6b4226" roughness={0.85} flatShading />
      </mesh>
    </group>
  )
}

/** Cán cuốc chúc xuống so với cánh tay (rad): nhát bổ (POSE.cuocDown) thì lưỡi chạm đất cách chân ~1 m */
const HOE_TILT = 1.1

/** Cuốc: cán tre dài, lưỡi sắt bản rộng vuông góc với cán */
function Hoe() {
  return (
    <group position={[0, -0.56, 0]} rotation-x={HOE_TILT}>
      <mesh position-z={0.42} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.022, 0.026, 1.0, 6]} />
        <meshStandardMaterial color="#c9a35a" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, -0.12, 0.9]}>
        <boxGeometry args={[0.2, 0.26, 0.03]} />
        <meshStandardMaterial color="#59606a" roughness={0.45} metalness={0.4} flatShading />
      </mesh>
    </group>
  )
}

export const Walker = forwardRef<THREE.Group, Props>(function Walker({ speed, coat = '#2f4f8f' }, ref) {
  const legs = useRef<(THREE.Group | null)[]>([])
  const arms = useRef<(THREE.Group | null)[]>([])
  const body = useRef<THREE.Group>(null)
  const phase = useRef(0)
  const tool = useCloseup((s) => s.tool)
  useFrame(({ clock }, dt) => {
    const v = speed.current ?? 0
    phase.current += dt * v * 1.9
    const swing = Math.min(1, v / 4) * 0.6
    const s = Math.sin(phase.current)
    legs.current.forEach((g, i) => g && (g.rotation.x = THREE.MathUtils.damp(g.rotation.x, (i ? -s : s) * swing, 14, dt)))
    const armTarget = toolPose(tool, v)
    let lean = 0
    arms.current.forEach((g, i) => {
      if (!g) return
      if (armTarget) {
        g.rotation.x = armTarget.angle
        // hai tay khép vào giữa để cùng nắm cán
        g.rotation.z = THREE.MathUtils.damp(g.rotation.z, (i ? -1 : 1) * 0.28, 12, dt)
        lean = armTarget.lean
      } else {
        g.rotation.x = THREE.MathUtils.damp(g.rotation.x, (i ? s : -s) * swing * 0.8, 14, dt)
        g.rotation.z = THREE.MathUtils.damp(g.rotation.z, (i ? 1 : -1) * 0.14, 12, dt)
      }
    })
    if (body.current) {
      body.current.position.y = HIP + (v > 0.1 ? Math.abs(Math.cos(phase.current)) * 0.05 : Math.sin(clock.elapsedTime * 1.6) * 0.008)
      body.current.rotation.x = THREE.MathUtils.damp(body.current.rotation.x, lean, 16, dt)
    }
  })
  return (
    <group ref={ref}>
      {/* Vệt bóng dưới chân */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.04} renderOrder={1}>
        <circleGeometry args={[0.45, 20]} />
        <meshBasicMaterial color="#1b2550" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <Person
        look={{ coat, hat: 'non' }}
        rig={{
          body,
          legs: (g, i) => void (legs.current[i] = g),
          arms: (g, i) => {
            arms.current[i] = g
          },
        }}
        hand={tool === 'vo' ? <Mallet /> : tool === 'cuoc' ? <Hoe /> : null}
      />
    </group>
  )
})

/** Góc tay và độ cúi người theo dụng cụ và thời điểm nhát vung gần nhất; null = tay đánh theo bước đi */
function toolPose(tool: Tool | null, v: number): { angle: number; lean: number } | null {
  if (!tool || v > 0.5) return null
  const now = performance.now()
  const ui = useCloseup.getState()
  if (tool === 'vo') {
    // Nện xuống trong 0,1 s sau cú kick (đúng lúc cọc lún), rồi giơ lại trong 0,45 s
    const t = (now - ui.kickAt) / 1000
    if (t < 0.1) return { angle: THREE.MathUtils.lerp(POSE.voReady, POSE.voStrike, ease(t / 0.1)), lean: 0.25 * (t / 0.1) }
    if (t < 0.55) {
      const k = ease((t - 0.1) / 0.45)
      return { angle: THREE.MathUtils.lerp(POSE.voStrike, POSE.voReady, k), lean: 0.25 * (1 - k) }
    }
    return { angle: POSE.voReady, lean: -0.05 }
  }
  // Cuốc: giơ lên 0,28 s, bổ xuống 0,1 s, giữ 0,15 s rồi về tư thế cầm
  const t = (now - ui.swingAt) / 1000
  if (t < 0.28) return { angle: THREE.MathUtils.lerp(POSE.cuocRest, POSE.cuocUp, ease(t / 0.28)), lean: -0.08 }
  if (t < 0.38) return { angle: THREE.MathUtils.lerp(POSE.cuocUp, POSE.cuocDown, ease((t - 0.28) / 0.1)), lean: 0.35 }
  if (t < 0.53) return { angle: POSE.cuocDown, lean: 0.35 }
  if (t < 0.8) {
    const k = ease((t - 0.53) / 0.27)
    return { angle: THREE.MathUtils.lerp(POSE.cuocDown, POSE.cuocRest, k), lean: 0.35 * (1 - k) }
  }
  return { angle: POSE.cuocRest, lean: 0 }
}
