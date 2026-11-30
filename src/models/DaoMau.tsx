// Tự sinh bởi scripts/import-models.mjs từ art/models/DaoMau.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Dao: THREE.Mesh
    HaiDang: THREE.Mesh
    MaiHaiDang: THREE.Mesh
  }
  materials: {
    Cat: THREE.MeshStandardMaterial
    Trang: THREE.MeshStandardMaterial
    DoMai: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function DaoMau(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/DaoMau.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Dao" castShadow receiveShadow geometry={nodes.Dao.geometry} material={materials.Cat} position={[0, 0.15, 0]} userData={{ name: 'Dao' }} />
      <mesh name="HaiDang" castShadow receiveShadow geometry={nodes.HaiDang.geometry} material={materials.Trang} position={[0.3, 0.8, -0.2]} userData={{ name: 'HaiDang', interactive: true }} />
      <mesh name="MaiHaiDang" castShadow receiveShadow geometry={nodes.MaiHaiDang.geometry} material={materials.DoMai} position={[0.3, 1.42, -0.2]} userData={{ name: 'MaiHaiDang' }} />
    </group>
  )
}

useGLTF.preload('/models/DaoMau.glb')
