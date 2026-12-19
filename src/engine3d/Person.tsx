// Người low-poly kiểu anime dùng chung cho NPC và nhân vật người chơi TẠM (GDD 15: artist làm 3 nhân vật người chơi,
// NPC do nhóm code dựng). Tỉ lệ hơi "chibi" (đầu to, mắt to) cho hợp tranh truyện; trang phục dân binh thế kỷ XVII–XIX:
// áo vạt dài thắt lưng điều, quần vải sáng ống rộng, tóc búi, nón lá hoặc khăn chít đầu.
// Chỉ là khối cơ bản, không xương: Walker / Npc tự xoay tay chân qua các ref nhận về.
import type { ReactNode, Ref } from 'react'
import * as THREE from 'three'

/** Bảng màu và phụ kiện của một người */
export interface PersonLook {
  coat: string
  /** Vạt áo trong / cổ áo */
  collar?: string
  pants?: string
  belt?: string
  skin?: string
  hair?: string
  /** Đồ đội đầu */
  hat?: 'non' | 'khan' | 'none'
  /** Màu khăn chít đầu (hat = 'khan') */
  khan?: string
}

/** Các khớp để làm hoạt ảnh (đi, thở) */
export interface PersonRig {
  legs?: (el: THREE.Group | null, i: number) => void
  arms?: (el: THREE.Group | null, i: number) => void
  body?: Ref<THREE.Group>
}

const DEFAULTS = {
  collar: '#efe7d2',
  pants: '#e8e0ca',
  belt: '#b8352a',
  skin: '#e0a979',
  hair: '#1d1a22',
  hat: 'non',
  khan: '#7a2b25',
} as const

/** Chiều cao hông (m): gốc chân và gốc thân */
export const HIP = 0.8

const Mat = ({ color }: { color: string }) => <meshStandardMaterial color={color} roughness={0.85} flatShading />

/**
 * Một người đứng tại gốc toạ độ, mặt nhìn +Z, cao khoảng 1,7 m (kể cả nón).
 * `hand`: vật cầm ở tay phải (gốc vật = vai; bàn tay ở y = -0,53), quay theo cánh tay.
 */
export function Person({ look, rig, hand }: { look: PersonLook; rig?: PersonRig; hand?: ReactNode }) {
  const l = { ...DEFAULTS, ...look }
  return (
    <group>
      {/* Chân: ống quần rộng + bàn chân */}
      {[-0.1, 0.1].map((x, i) => (
        <group key={x} ref={(g) => rig?.legs?.(g, i)} position={[x, HIP, 0]}>
          <mesh position-y={-0.38}>
            <cylinderGeometry args={[0.085, 0.11, 0.74, 7]} />
            <Mat color={l.pants} />
          </mesh>
          <mesh position={[0, -0.77, 0.04]}>
            <boxGeometry args={[0.11, 0.07, 0.2]} />
            <Mat color="#3b2c22" />
          </mesh>
        </group>
      ))}
      <group ref={rig?.body} position-y={HIP}>
        {/* Áo vạt dài: thân trên + vạt xòe dưới thắt lưng */}
        <mesh position-y={0.33}>
          <cylinderGeometry args={[0.17, 0.25, 0.56, 8]} />
          <Mat color={l.coat} />
        </mesh>
        <mesh position-y={-0.04}>
          <cylinderGeometry args={[0.25, 0.31, 0.24, 8]} />
          <Mat color={l.coat} />
        </mesh>
        {/* Cổ áo sáng màu */}
        <mesh position-y={0.62}>
          <cylinderGeometry args={[0.1, 0.15, 0.06, 8]} />
          <Mat color={l.collar} />
        </mesh>
        {/* Thắt lưng điều, mối buộc buông bên hông */}
        <mesh position-y={0.1}>
          <cylinderGeometry args={[0.235, 0.245, 0.07, 8]} />
          <Mat color={l.belt} />
        </mesh>
        <mesh position={[0.17, -0.02, 0.15]} rotation-z={0.15}>
          <boxGeometry args={[0.06, 0.22, 0.03]} />
          <Mat color={l.belt} />
        </mesh>
        {/* Tay áo rộng + bàn tay */}
        {[-1, 1].map((s, i) => (
          <group key={s} ref={(g) => rig?.arms?.(g, i)} position={[s * 0.22, 0.56, 0]} rotation-z={s * 0.14}>
            <mesh position-y={-0.24}>
              <cylinderGeometry args={[0.065, 0.1, 0.5, 6]} />
              <Mat color={l.coat} />
            </mesh>
            <mesh position-y={-0.53}>
              <icosahedronGeometry args={[0.055, 0]} />
              <Mat color={l.skin} />
            </mesh>
            {/* tay phải của người nhìn +Z nằm ở phía -X */}
            {i === 0 && hand}
          </group>
        ))}
        {/* Đầu to kiểu chibi, tóc búi, mắt */}
        <group position-y={0.86}>
          <mesh>
            <icosahedronGeometry args={[0.19, 2]} />
            <Mat color={l.skin} />
          </mesh>
          <mesh position={[0, 0.045, -0.025]} scale={[1.04, 0.92, 1.04]}>
            <icosahedronGeometry args={[0.19, 1]} />
            <Mat color={l.hair} />
          </mesh>
          <mesh position={[0, 0.12, -0.17]}>
            <icosahedronGeometry args={[0.075, 1]} />
            <Mat color={l.hair} />
          </mesh>
          {/* Mắt: chấm đen dẹt + đốm sáng; không viền mực (quá nhỏ) */}
          <group userData={{ __htkNoOutline: true }}>
            {[-0.068, 0.068].map((x) => (
              <group key={x} position={[x, -0.01, 0.174]}>
                <mesh scale={[0.75, 1.15, 0.35]}>
                  <sphereGeometry args={[0.032, 10, 8]} />
                  <meshBasicMaterial color="#1b1726" />
                </mesh>
                <mesh position={[0.008, 0.014, 0.012]}>
                  <sphereGeometry args={[0.009, 6, 4]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            ))}
            {/* Má hồng */}
            {[-0.11, 0.11].map((x) => (
              <mesh key={x} position={[x, -0.06, 0.15]} scale={[1, 0.6, 0.3]}>
                <sphereGeometry args={[0.028, 8, 6]} />
                <meshBasicMaterial color="#e98f7f" transparent opacity={0.55} depthWrite={false} />
              </mesh>
            ))}
          </group>
          {l.hat === 'non' && (
            <group position-y={0.2}>
              <mesh>
                <coneGeometry args={[0.44, 0.27, 16]} />
                <Mat color="#e8d49a" />
              </mesh>
              {/* Vành nón lá: vòng tre mảnh */}
              <mesh position-y={-0.13} rotation-x={Math.PI / 2}>
                <torusGeometry args={[0.43, 0.012, 4, 24]} />
                <Mat color="#b9a066" />
              </mesh>
            </group>
          )}
          {l.hat === 'khan' && (
            <mesh position-y={0.08} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.185, 0.045, 6, 16]} />
              <Mat color={l.khan} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  )
}
