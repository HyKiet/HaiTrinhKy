// Đặt một model từ kho 3D phụ (public/library) vào cảnh.
//   <LibraryModel src="kenney-nature/tree_palm" position={[1, 0.2, 0]} scale={0.3} />
// Mặc định tự đổi màu theo bảng màu chung; truyền palette={false} để giữ màu gốc.
import { useGLTF } from '@react-three/drei'
import { useMemo, type ComponentProps } from 'react'
import type * as THREE from 'three'
import { applyPalette } from './palette'

type Props = { src: string; palette?: boolean } & Omit<ComponentProps<'primitive'>, 'object'>

export function LibraryModel({ src, palette = true, ...props }: Props) {
  const { scene } = useGLTF(`/library/${src}.glb`)
  const object = useMemo(() => {
    const copy = scene.clone(true)
    copy.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh) {
        mesh.castShadow = true
        mesh.receiveShadow = true
        // Mỗi bản sao có vật liệu riêng, để đổi màu không ảnh hưởng chỗ khác dùng palette={false}.
        if (palette) mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => m.clone()) : mesh.material.clone()
      }
    })
    if (palette) applyPalette(copy)
    return copy
  }, [scene, palette])
  return <primitive object={object} {...props} />
}
