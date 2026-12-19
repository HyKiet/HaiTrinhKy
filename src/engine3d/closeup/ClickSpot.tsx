// Chỗ nhấp được trong khoảnh khắc cận cảnh (GDD 6: nhấp chuột trực tiếp vào các vị trí phát sáng; vật tương tác sáng
// viền khi rê chuột). Hai phần, bấm phần nào cũng làm cùng một việc:
// - Mũi tên 3D chỉ xuống chỗ cần làm, nhấp nhô và xoay chậm (thay vòng sáng trên mặt đất: vòng phẳng nổi lơ lửng trên
//   đất dốc, khó nhìn). Rê chuột thì sáng và to lên, con trỏ thành bàn tay; vùng bấm là một trụ vô hình quanh mũi tên
// - Nhãn giấy nổi phía trên (HTML): đọc được việc cần làm, bấm được, dùng được bằng Tab + Enter
// Ở góc thứ ba (GDD 14, ADR-0004) bấm thì nhân vật đi tới rồi mới làm (spotRegistry); nhãn chỉ hiện khi nhân vật ở gần
// hoặc khi rê chuột, chỗ ở xa chỉ còn vòng sáng (đỡ rối màn hình).
import { Html, useCursor } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import * as THREE from 'three'
import { htmlLayer } from '../htmlLayer'
import { LABEL_NEAR, spotRegistry, type SpotEntry } from './spotRegistry'

interface Props {
  /** Chân vòng sáng (mặt đất) */
  position: readonly number[]
  label: string
  icon: string
  onClick: () => void
  /** Việc chính đang chờ: viền vàng, vòng sáng nhấp nháy */
  accent?: boolean
  /** Bán kính vùng bấm và cỡ mũi tên (m) */
  radius?: number
  /** Nhãn cao hơn mặt đất bao nhiêu (m) */
  lift?: number
  color?: string
  /** Ẩn nhãn (đang có bảng 2D mở); vòng sáng vẫn hiện */
  hideLabel?: boolean
}

/** Mũi tên: thân dài bao nhiêu, mũi cao bao nhiêu (m, trước khi nhân cỡ) */
const ARROW = { shaft: 0.62, head: 0.62, headR: 0.42, shaftR: 0.15, bob: 0.22 } as const

export function ClickSpot({ position, label, icon, onClick, accent, radius = 1.6, lift = 3, color = '#ffd36b', hideLabel }: Props) {
  const arrow = useRef<THREE.Group>(null)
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
  const labelMode = useSyncExternalStore(spotRegistry.subscribe, spotRegistry.labelMode)
  const [near, setNear] = useState(false)
  const press = () => spotRegistry.press(entry.current)
  // Cỡ mũi tên theo vùng việc (cọc nhỏ, miếu to) và chỗ đặt: mũi nhọn ở dưới nhãn giấy một đoạn
  const size = THREE.MathUtils.clamp(Math.sqrt(radius / 1.6), 0.75, 1.35)
  const tall = (ARROW.shaft + ARROW.head) * size
  const tip = Math.max(0.6, lift - tall - 0.5)
  useFrame(({ clock }, dt) => {
    if (labelMode === 'near') {
      const n = spotRegistry.distanceToPlayer(position) < LABEL_NEAR + radius
      if (n !== near) setNear(n)
    }
    const a = arrow.current
    if (!a) return
    const t = clock.elapsedTime + position[0] * 0.37
    // Việc đang chờ nhún nhảy rõ hơn; rê chuột thì phóng to
    a.position.y = tip + (Math.sin(t * (accent ? 3.2 : 2)) * 0.5 + 0.5) * ARROW.bob * (accent ? 1.4 : 0.8)
    a.rotation.y += dt * 1.1
    a.scale.setScalar(THREE.MathUtils.damp(a.scale.x, size * (hover ? 1.25 : 1), 12, dt))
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
  const glow = hover ? 0.9 : accent ? 0.55 : 0.3
  return (
    <group position={[position[0], position[1], position[2]]}>
      {/* Mũi tên chỉ xuống: mũi nhọn ở gốc nhóm (y = 0), thân ở trên */}
      <group ref={arrow} position-y={tip} scale={size}>
        <mesh position-y={ARROW.head / 2} rotation-x={Math.PI}>
          <coneGeometry args={[ARROW.headR, ARROW.head, 4]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.5} flatShading />
        </mesh>
        <mesh position-y={ARROW.head + ARROW.shaft / 2 - 0.02}>
          <boxGeometry args={[ARROW.shaftR * 2, ARROW.shaft, ARROW.shaftR * 2]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.5} flatShading />
        </mesh>
      </group>
      {/* Vùng bấm vô hình: trụ từ mặt đất lên tới đỉnh mũi tên, dễ trúng hơn mũi tên nhỏ */}
      <mesh position-y={(tip + tall + ARROW.bob) / 2} onClick={click} onPointerOver={over} onPointerOut={() => setHover(false)} userData={{ __htkNoOutline: true }}>
        <cylinderGeometry args={[Math.max(0.7, radius * 0.75), Math.max(0.7, radius * 0.75), tip + tall + ARROW.bob, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {!hideLabel && (labelMode === 'always' || hover || (labelMode === 'near' && near)) && (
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
