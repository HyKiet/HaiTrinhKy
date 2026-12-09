// Chỗ nhấp được trong khoảnh khắc cận cảnh (GDD 6: nhấp chuột trực tiếp vào các vị trí phát sáng; vật tương tác sáng
// viền khi rê chuột). Hai phần, bấm phần nào cũng làm cùng một việc:
// - Vòng sáng trên mặt đất (3D): rê chuột thì sáng và to lên, con trỏ thành bàn tay
// - Nhãn giấy nổi phía trên (HTML): đọc được việc cần làm, bấm được, dùng được bằng Tab + Enter
// Ở bản thử góc thứ ba (GDD 14, ADR-0004) bấm thì nhân vật đi tới rồi mới làm (spotRegistry), nhãn chỉ hiện khi rê chuột.
import { Html, useCursor } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import * as THREE from 'three'
import { htmlLayer } from '../htmlLayer'
import { spotRegistry, type SpotEntry } from './spotRegistry'

interface Props {
  /** Chân vòng sáng (mặt đất) */
  position: readonly number[]
  label: string
  icon: string
  onClick: () => void
  /** Việc chính đang chờ: viền vàng, vòng sáng nhấp nháy */
  accent?: boolean
  /** Bán kính vòng sáng (m) */
  radius?: number
  /** Nhãn cao hơn mặt đất bao nhiêu (m) */
  lift?: number
  color?: string
  /** Ẩn nhãn (đang có bảng 2D mở); vòng sáng vẫn hiện */
  hideLabel?: boolean
}

export function ClickSpot({ position, label, icon, onClick, accent, radius = 1.6, lift = 3, color = '#ffd36b', hideLabel }: Props) {
  const ring = useRef<THREE.Mesh>(null)
  const [hover, setHover] = useState(false)
  useCursor(hover)
  const entry = useRef<SpotEntry>({ position, label, icon, radius, run: onClick })
  useEffect(() => {
    Object.assign(entry.current, { position, label, icon, radius, run: onClick })
  })
  useEffect(() => {
    const e = entry.current
    spotRegistry.add(e)
    return () => spotRegistry.remove(e)
  }, [])
  const walking = useSyncExternalStore(spotRegistry.subscribe, spotRegistry.hasWalker)
  const press = () => spotRegistry.press(entry.current)
  useFrame(({ clock }, dt) => {
    const r = ring.current
    if (!r) return
    const pulse = accent ? 1 + Math.sin(clock.elapsedTime * 3 + position[0]) * 0.08 : 1
    r.scale.setScalar(THREE.MathUtils.damp(r.scale.x, (hover ? 1.25 : 1) * pulse, 12, dt))
  })
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return
    e.stopPropagation()
    press()
  }
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHover(true)
  }
  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh ref={ring} position-y={0.15} rotation-x={-Math.PI / 2} onClick={click} onPointerOver={over} onPointerOut={() => setHover(false)}>
        <ringGeometry args={[radius * 0.7, radius, 40]} />
        <meshBasicMaterial color={color} transparent opacity={hover ? 1 : 0.85} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* Mặt tròn trong suốt bên trong vòng: dễ bấm trúng hơn */}
      <mesh position-y={0.13} rotation-x={-Math.PI / 2} onClick={click} onPointerOver={over} onPointerOut={() => setHover(false)}>
        <circleGeometry args={[radius * 0.7, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {!hideLabel && (!walking || hover) && (
        <Html position={[0, lift, 0]} center zIndexRange={[20, 0]} portal={htmlLayer}>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
            onClick={(e) => {
              e.stopPropagation()
              press()
            }}
            className={`paper pointer-events-auto flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-base font-semibold whitespace-nowrap text-muc shadow-lg transition ${
              hover ? 'scale-110' : ''
            } ${accent ? 'border-[#ffd36b] ring-2 ring-[#ffd36b]/50' : 'border-trien/50'}`}
          >
            <span aria-hidden>{icon}</span>
            {label}
          </button>
        </Html>
      )}
    </group>
  )
}
