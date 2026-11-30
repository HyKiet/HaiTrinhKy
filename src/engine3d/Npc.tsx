// Nhân vật tạm dựng bằng khối cơ bản (áo dài vải, quần, nón lá), đứng thở nhẹ và quay mặt về người chơi.
// TẠM THỜI cho bản chơi thử: artist sẽ thay bằng nhân vật chung bộ xương (xem docs/MAP-DESIGN.md).
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

interface Props {
  position: readonly number[]
  /** Màu áo */
  coat?: string
  /** Quay mặt theo người chơi khi đứng gần */
  lookAtPlayer?: boolean
  rotationY?: number
}

const SKIN = '#c98d62'
const tmp = new THREE.Vector3()

export function Npc({ position, coat = '#2e3f63', lookAtPlayer = true, rotationY = 0 }: Props) {
  const root = useRef<THREE.Group>(null)
  const chest = useRef<THREE.Group>(null)
  useFrame(({ clock, camera }, dt) => {
    const t = clock.elapsedTime
    if (chest.current) chest.current.scale.y = 1 + Math.sin(t * 1.6) * 0.012
    const g = root.current
    if (!g || !lookAtPlayer) return
    tmp.set(camera.position.x - g.position.x, 0, camera.position.z - g.position.z)
    if (tmp.lengthSq() > 144) return
    const want = Math.atan2(tmp.x, tmp.z)
    const diff = Math.atan2(Math.sin(want - g.rotation.y), Math.cos(want - g.rotation.y))
    g.rotation.y += diff * Math.min(1, dt * 3)
  })
  const mat = (color: string) => <meshStandardMaterial color={color} roughness={0.9} flatShading />
  return (
    <group ref={root} position={[position[0], position[1], position[2]]} rotation-y={rotationY}>
      {/* Chân, quần vải nâu */}
      {[-0.11, 0.11].map((x) => (
        <mesh key={x} position={[x, 0.42, 0]} castShadow>
          <boxGeometry args={[0.15, 0.84, 0.17]} />
          {mat('#5b4634')}
        </mesh>
      ))}
      <group ref={chest} position={[0, 0.82, 0]}>
        {/* Áo dài vạt, thắt lưng đỏ */}
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.3, 0.72, 7]} />
          {mat(coat)}
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.265, 0.27, 0.07, 7]} />
          {mat('#b23a2b')}
        </mesh>
        {/* Tay */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.27, 0.62, 0]} rotation-z={s * 0.12}>
            <mesh position={[0, -0.27, 0]} castShadow>
              <boxGeometry args={[0.12, 0.56, 0.13]} />
              {mat(coat)}
            </mesh>
            <mesh position={[0, -0.6, 0.01]}>
              <boxGeometry args={[0.1, 0.12, 0.1]} />
              {mat(SKIN)}
            </mesh>
          </group>
        ))}
        {/* Đầu, nón lá */}
        <mesh position={[0, 0.86, 0]} castShadow>
          <icosahedronGeometry args={[0.15, 1]} />
          {mat(SKIN)}
        </mesh>
        <mesh position={[0, 1.04, 0]} castShadow>
          <coneGeometry args={[0.36, 0.24, 12]} />
          {mat('#d9c48e')}
        </mesh>
      </group>
    </group>
  )
}
