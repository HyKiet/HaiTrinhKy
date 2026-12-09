// Nhân vật người chơi TẠM cho bản thử góc thứ ba (GDD 14, ADR-0004): dựng bằng khối cơ bản giống Npc (áo vải chàm,
// thắt lưng đỏ, nón lá), vung tay chân theo tốc độ đi. Artist sẽ thay bằng nhân vật low-poly có xương và hoạt ảnh.
// Không bật castShadow (CLAUDE.md, hiệu năng): dưới chân có một vệt bóng mờ thay cho bóng thật.
import { useFrame } from '@react-three/fiber'
import { forwardRef, useRef, type RefObject } from 'react'
import * as THREE from 'three'

const SKIN = '#c98d62'

interface Props {
  /** Tốc độ đi hiện tại (m/s); 0 = đứng thở */
  speed: RefObject<number>
  coat?: string
}

export const Walker = forwardRef<THREE.Group, Props>(function Walker({ speed, coat = '#2c3d66' }, ref) {
  const legs = useRef<(THREE.Group | null)[]>([])
  const arms = useRef<(THREE.Group | null)[]>([])
  const body = useRef<THREE.Group>(null)
  const phase = useRef(0)
  useFrame(({ clock }, dt) => {
    const v = speed.current ?? 0
    phase.current += dt * v * 1.9
    const swing = Math.min(1, v / 4) * 0.6
    const s = Math.sin(phase.current)
    legs.current.forEach((g, i) => g && (g.rotation.x = THREE.MathUtils.damp(g.rotation.x, (i ? -s : s) * swing, 14, dt)))
    arms.current.forEach((g, i) => g && (g.rotation.x = THREE.MathUtils.damp(g.rotation.x, (i ? s : -s) * swing * 0.8, 14, dt)))
    if (body.current) body.current.position.y = 0.82 + (v > 0.1 ? Math.abs(Math.cos(phase.current)) * 0.05 : Math.sin(clock.elapsedTime * 1.6) * 0.008)
  })
  const mat = (color: string) => <meshStandardMaterial color={color} roughness={0.9} flatShading />
  return (
    <group ref={ref}>
      {/* Vệt bóng dưới chân */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.04} renderOrder={1}>
        <circleGeometry args={[0.45, 20]} />
        <meshBasicMaterial color="#000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      {[-0.11, 0.11].map((x, i) => (
        <group key={x} ref={(g) => void (legs.current[i] = g)} position={[x, 0.84, 0]}>
          <mesh position-y={-0.42}>
            <boxGeometry args={[0.15, 0.84, 0.17]} />
            {mat('#3a3f4f')}
          </mesh>
        </group>
      ))}
      <group ref={body} position-y={0.82}>
        <mesh position-y={0.34}>
          <cylinderGeometry args={[0.2, 0.3, 0.72, 7]} />
          {mat(coat)}
        </mesh>
        <mesh position-y={0.12}>
          <cylinderGeometry args={[0.265, 0.27, 0.07, 7]} />
          {mat('#a8352a')}
        </mesh>
        {[-1, 1].map((s, i) => (
          <group key={s} ref={(g) => void (arms.current[i] = g)} position={[s * 0.27, 0.62, 0]} rotation-z={s * 0.1}>
            <mesh position-y={-0.27}>
              <boxGeometry args={[0.12, 0.56, 0.13]} />
              {mat(coat)}
            </mesh>
            <mesh position={[0, -0.6, 0.01]}>
              <boxGeometry args={[0.1, 0.12, 0.1]} />
              {mat(SKIN)}
            </mesh>
          </group>
        ))}
        <mesh position-y={0.86}>
          <icosahedronGeometry args={[0.15, 1]} />
          {mat(SKIN)}
        </mesh>
        {/* Nón lá: to hơn nón của Npc một chút để nhận ra người chơi từ sau lưng */}
        <mesh position-y={1.05}>
          <coneGeometry args={[0.42, 0.28, 14]} />
          {mat('#e0cd96')}
        </mesh>
      </group>
    </group>
  )
})
