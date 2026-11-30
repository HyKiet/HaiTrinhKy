// Biểu tượng nổi trên vật tương tác được. Bấm (chuột hoặc ngón tay) là nhân vật tự đi tới rồi tương tác.
// Chỉ hiện khi ở trong tầm nhìn gần, để cảnh không rối.
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useFp } from '../state/fpStore'
import { htmlLayer } from './htmlLayer'

interface Props {
  id: string
  label: string
  icon: string
  /** Vị trí biểu tượng (đặt cao hơn vật một chút) */
  position: readonly number[]
  /** Người chơi dừng cách vật bao xa trước khi tương tác */
  stop?: number
  maxDistance?: number
  accent?: boolean
}

const tmp = new THREE.Vector3()

export function Hotspot({ id, label, icon, position, stop = 1.6, maxDistance = 40, accent }: Props) {
  const ref = useRef<HTMLButtonElement>(null)
  useFrame(({ camera }) => {
    if (!ref.current) return
    const d = camera.position.distanceTo(tmp.set(position[0], position[1], position[2]))
    ref.current.style.display = d < maxDistance ? 'flex' : 'none'
    ref.current.style.opacity = String(THREE.MathUtils.clamp((maxDistance - d) / 8, 0.25, 1))
  })
  return (
    <Html position={[position[0], position[1], position[2]]} center zIndexRange={[20, 0]} portal={htmlLayer}>
      <button
        ref={ref}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          useFp.getState().setGoal({ x: position[0], z: position[2], stop, id })
          useFp.getState().dismissHint()
        }}
        className={`paper pointer-events-auto flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-muc shadow-lg transition hover:scale-110 ${
          accent ? 'border-[#ffd36b]' : 'border-trien/60'
        }`}
      >
        <span aria-hidden>{icon}</span>
        {label}
      </button>
    </Html>
  )
}

/** Vòng nhỏ đánh dấu điểm đang tự đi tới. */
export function GoalMarker({ groundAt }: { groundAt: (x: number, z: number) => number }) {
  const goal = useFp((s) => s.goal)
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 5) * 0.12)
  })
  if (!goal || goal.id) return null
  return (
    <mesh ref={ref} position={[goal.x, groundAt(goal.x, goal.z) + 0.06, goal.z]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.28, 0.4, 28]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.85} toneMapped={false} />
    </mesh>
  )
}
