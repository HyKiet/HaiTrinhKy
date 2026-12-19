// Nhãn trên sa bàn dựng bằng vật 3D thật (thay nhãn HTML phẳng dán lên màn hình):
// - Tên quần đảo: bảng gỗ nhỏ khắc chữ, viền gỗ sẫm, cắm cố định trên hai cọc xuống mặt biển như bảng chú thích của mô
//   hình bảo tàng. Bảng đứng yên, quay mặt về hướng nhìn mặc định của sa bàn, chữ khắc cả hai mặt (xoay ra sau vẫn đọc
//   được). Ở Màn mở đầu bấm được (làm quen sa bàn).
// - Tên đảo và địa danh: chữ mực in nổi nhỏ, chỉ hiện khi phóng sát (đỡ rối khi nhìn toàn cảnh), mờ dần theo khoảng cách.
// Chữ dùng troika (drei <Text>) với font Lora tiếng Việt tải sẵn trong máy (signFont.ts).
import { Html, Text } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { GROUP_LABELS, ISLANDS, PLACE_LABELS, SEA_Y } from '../../content/archipelago'
import { useDiorama } from '../../state/dioramaStore'
import { htmlLayer } from '../htmlLayer'
import { ensureSignFont, nfc, SIGN_FONT } from './signFont'

ensureSignFont()

/** Núm chỉnh nhãn 3D (đơn vị sa bàn; khung sa bàn rộng ±4,38) */
const SIGN = {
  /** Cỡ chữ bảng tên quần đảo */
  groupSize: 0.09,
  /** Mép bảng gỗ cao hơn mặt biển */
  groupLift: 0.18,
  /** Hướng bảng (rad quanh trục đứng): mặt bảng nhìn về máy quay mặc định của sa bàn [7.5, 8.5, 9] */
  facing: Math.atan2(7.5, 9),
  /** Cỡ chữ tên đảo / địa danh */
  smallSize: 0.085,
  /** Tên đảo hiện rõ khi máy quay cách điểm nhìn dưới mức này, tắt hẳn khi trên mức far */
  near: 6.5,
  far: 8.5,
} as const

const WOOD = { board: '#ecd3a0', frame: '#6b3a20', post: '#5a3320', ink: '#3a2014', gold: '#ffd36b', seal: '#b8352a' }

/** Chiều rộng bảng theo số chữ (troika chưa đo xong lúc dựng khung nên ước lượng) */
const boardWidth = (name: string) => name.length * SIGN.groupSize * 0.52 + 0.2

/** Bảng gỗ tên quần đảo trên hai cọc, đứng cố định */
function GroupSign({ id, name, x, z, clickable, done }: { id: string; name: string; x: number; z: number; clickable: boolean; done: boolean }) {
  const frameMat = useRef<THREE.MeshStandardMaterial>(null)
  const [hover, setHover] = useState(false)
  const w = boardWidth(name)
  const h = SIGN.groupSize * 2.1
  const waiting = clickable && !done
  const board = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (board.current) {
      const bob = waiting ? Math.sin(clock.elapsedTime * 2.4) * 0.01 : 0
      board.current.position.y = SEA_Y + SIGN.groupLift + bob + (hover && clickable ? 0.015 : 0)
    }
    if (frameMat.current) {
      // việc đang chờ: viền ánh vàng nhịp nhàng (GDD 6: chỗ nhấp được có viền vàng)
      const k = waiting ? 0.35 + Math.sin(clock.elapsedTime * 3) * 0.25 : done ? 0.25 : 0
      frameMat.current.emissiveIntensity = k + (hover && clickable ? 0.3 : 0)
    }
  })
  const click = () => clickable && useDiorama.getState().clickLabel(id)
  return (
    <group position={[x, 0, z]} rotation-y={SIGN.facing}>
      {/* hai cọc cắm xuống mặt biển, có vòng sóng nhỏ ở chân */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (w / 2 - 0.08), SEA_Y + SIGN.groupLift / 2 - 0.02, 0]}>
            <cylinderGeometry args={[0.016, 0.019, SIGN.groupLift + 0.08, 6]} />
            <meshStandardMaterial color={WOOD.post} roughness={0.9} flatShading />
          </mesh>
          <mesh position={[s * (w / 2 - 0.08), SEA_Y + 0.004, 0]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.026, 0.045, 12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
      <group ref={board} position-y={SEA_Y + SIGN.groupLift}>
        <group
          rotation-x={-0.12}
          onClick={(e) => {
            e.stopPropagation()
            click()
          }}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHover(true)
            if (clickable) document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHover(false)
            document.body.style.cursor = ''
          }}
        >
          {/* khung gỗ sẫm, ánh vàng khi đang chờ bấm */}
          <mesh position-y={h / 2}>
            <boxGeometry args={[w + 0.05, h + 0.05, 0.035]} />
            <meshStandardMaterial ref={frameMat} color={done ? '#c9952f' : WOOD.frame} emissive={WOOD.gold} emissiveIntensity={0} roughness={0.7} flatShading />
          </mesh>
          {/* mặt bảng gỗ sáng, hai mặt */}
          <mesh position={[0, h / 2, 0.02]}>
            <boxGeometry args={[w, h, 0.01]} />
            <meshStandardMaterial color={WOOD.board} roughness={0.85} />
          </mesh>
          <mesh position={[0, h / 2, -0.02]}>
            <boxGeometry args={[w, h, 0.01]} />
            <meshStandardMaterial color={WOOD.board} roughness={0.85} />
          </mesh>
          {/* chữ khắc hai mặt */}
          {[1, -1].map((side) => (
            <Text
              key={side}
              font={SIGN_FONT}
              position={[0, h / 2, side * 0.027]}
              rotation-y={side > 0 ? 0 : Math.PI}
              fontSize={SIGN.groupSize}
              color={WOOD.ink}
              anchorX="center"
              anchorY="middle"
              letterSpacing={0.01}
            >
              {nfc(name)}
            </Text>
          ))}
          {/* triện son khi đã bấm */}
          {done && (
            <group position={[w / 2 - 0.01, h + 0.01, 0.04]} rotation-z={-0.2} scale={0.65}>
              <mesh rotation-x={Math.PI / 2}>
                <cylinderGeometry args={[0.07, 0.07, 0.02, 16]} />
                <meshStandardMaterial color={WOOD.seal} roughness={0.6} />
              </mesh>
              <mesh position={[-0.014, -0.006, 0.012]} rotation-z={-0.8}>
                <boxGeometry args={[0.012, 0.05, 0.004]} />
                <meshBasicMaterial color="#fff4dc" />
              </mesh>
              <mesh position={[0.014, 0.006, 0.012]} rotation-z={0.55}>
                <boxGeometry args={[0.012, 0.085, 0.004]} />
                <meshBasicMaterial color="#fff4dc" />
              </mesh>
            </group>
          )}
        </group>
      </group>
      {/* Nút ẩn cho bàn phím và trình đọc màn hình (bảng 3D không nhận Tab) */}
      {clickable && (
        <Html position={[0, SEA_Y, 0]} portal={htmlLayer} zIndexRange={[1, 0]}>
          <button className="sr-only pointer-events-auto" onClick={click} aria-pressed={done}>
            {nfc(name)}
          </button>
        </Html>
      )}
    </group>
  )
}

/** Chữ mực nhỏ đứng trên mặt sa bàn, quay về máy quay; mờ dần khi lùi xa */
function SmallName({ name, x, y, z, light }: { name: string; x: number; y: number; z: number; light?: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const text = useRef<THREE.Mesh & { fillOpacity: number; outlineOpacity: number }>(null)
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3 } | null
  useFrame(() => {
    const g = ref.current
    if (!g) return
    g.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z)
    const d = controls ? camera.position.distanceTo(controls.target) : camera.position.length()
    const a = THREE.MathUtils.clamp((SIGN.far - d) / (SIGN.far - SIGN.near), 0, 1)
    g.visible = a > 0.01
    if (text.current) {
      text.current.fillOpacity = a
      text.current.outlineOpacity = a
    }
  })
  return (
    <group ref={ref} position={[x, y, z]}>
      <Text
        ref={text}
        font={SIGN_FONT}
        fontSize={SIGN.smallSize}
        color={light ? '#fff7e6' : WOOD.ink}
        outlineWidth={0.008}
        outlineColor={light ? '#2a3a20' : '#fff4dc'}
        anchorX="center"
        anchorY="bottom"
      >
        {nfc(name)}
      </Text>
    </group>
  )
}

/** Nhãn tên quần đảo (bảng gỗ) và tên đảo, địa danh (chữ nhỏ khi phóng sát). Ở Màn mở đầu bảng quần đảo bấm được. */
export function SignLabels({ clickable }: { clickable: boolean }) {
  const clicked = useDiorama((s) => s.labelsClicked)
  return (
    <>
      {GROUP_LABELS.map((g) => (
        <GroupSign key={g.id} {...g} clickable={clickable} done={clicked.includes(g.id)} />
      ))}
      {ISLANDS.filter((i) => i.featured && i.name).map((i) => (
        <SmallName key={i.id} name={i.name!} x={i.x} y={SEA_Y + 0.2} z={i.z + i.r + 0.1} />
      ))}
      {PLACE_LABELS.map((p) => (
        <SmallName key={p.name} name={p.name} x={p.x - 0.7} y={SEA_Y + 0.3} z={p.z} light />
      ))}
    </>
  )
}
