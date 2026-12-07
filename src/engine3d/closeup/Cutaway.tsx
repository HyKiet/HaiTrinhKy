// Mặt cắt (Cutaway) của khoảnh khắc cận cảnh 3/4 (GDD 3 "Khoảnh khắc cận cảnh & mặt cắt", GDD 7; ADR-0002):
// mọi vật con có tên bắt đầu bằng `roof_` (mái dựng bằng code hoặc node trong file .glb của artist) nhấc lên và mờ đi
// để lộ không gian bên trong; `open` tắt thì hạ xuống và hiện lại. Không cần sửa code khi artist thay mô hình:
// chỉ cần đặt tên node mái là roof_… (ví dụ roof_main, roof_hien).
import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import * as THREE from 'three'

/** Tiền tố tên các phần được nhấc / làm mờ */
export const CUTAWAY_PREFIX = 'roof_'

interface Part {
  y0: number
  materials: THREE.Material[]
}

const isRoof = (o: THREE.Object3D) => o.name.startsWith(CUTAWAY_PREFIX)
const ease = (x: number) => x * x * (3 - 2 * x)

/** Vật cần nhấc: tên roof_… và không nằm trong một roof_… khác (nhấc cả cụm theo vật ngoài cùng) */
export function roofParts(root: THREE.Object3D): THREE.Object3D[] {
  const out: THREE.Object3D[] = []
  const walk = (o: THREE.Object3D) => {
    if (o !== root && isRoof(o)) return void out.push(o)
    o.children.forEach(walk)
  }
  walk(root)
  return out
}

interface Props {
  /** Mở mặt cắt (nhấc mái) */
  open: boolean
  /** Nhấc cao bao nhiêu (m) */
  lift?: number
  /** Độ đục còn lại khi mở hẳn (0 = biến mất) */
  fade?: number
  children: ReactNode
}

export function Cutaway({ open, lift = 6, fade = 0.12, children }: Props) {
  const root = useRef<THREE.Group>(null)
  const parts = useRef(new Map<THREE.Object3D, Part>())
  const k = useRef(0)
  useFrame((_, dt) => {
    const g = root.current
    if (!g) return
    const want = open ? 1 : 0
    // Vật mới (file .glb của artist tải xong sau) được nhận vào lúc gặp; vật đã gỡ thì bỏ
    const found = roofParts(g)
    if (k.current === want && found.every((o) => parts.current.has(o))) return
    for (const o of found) {
      if (parts.current.has(o)) continue
      const materials: THREE.Material[] = []
      o.traverse((c) => {
        const mesh = c as THREE.Mesh
        if (!mesh.isMesh) return
        // Vật liệu riêng: làm mờ mái không làm mờ vật khác dùng chung vật liệu
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => m.clone()) : mesh.material.clone()
        materials.push(...(Array.isArray(mesh.material) ? mesh.material : [mesh.material]))
      })
      parts.current.set(o, { y0: o.position.y, materials })
    }
    for (const o of [...parts.current.keys()]) if (!found.includes(o)) parts.current.delete(o)

    k.current = Math.abs(k.current - want) < 0.002 ? want : THREE.MathUtils.damp(k.current, want, 2.4, dt)
    const e = ease(k.current)
    const opacity = 1 - (1 - fade) * e
    parts.current.forEach((p, o) => {
      o.position.y = p.y0 + lift * e
      o.visible = opacity > 0.02
      for (const m of p.materials) {
        const see = opacity < 0.999
        if (m.transparent !== see) {
          m.transparent = see
          m.needsUpdate = true
        }
        m.opacity = opacity
        m.depthWrite = !see
      }
    })
  })
  return <group ref={root}>{children}</group>
}
