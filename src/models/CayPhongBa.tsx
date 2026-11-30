// Tự sinh bởi scripts/import-models.mjs từ art/models/CayPhongBa.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Tan1: THREE.Mesh
    Than1: THREE.Mesh
  }
  materials: {
    Mat_LaPhongBa: THREE.MeshStandardMaterial
    Mat_ThanPhongBa: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function CayPhongBa(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/CayPhongBa.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Tan1" castShadow receiveShadow geometry={nodes.Tan1.geometry} material={materials.Mat_LaPhongBa} position={[0.3, 2.4, -0.2]} scale={[1, 0.72, 1]} userData={{ name: 'Tan1' }} />
      <mesh name="Than1" castShadow receiveShadow geometry={nodes.Than1.geometry} material={materials.Mat_ThanPhongBa} position={[0, 0.6, 0]} rotation={[0.249, -0.025, -0.097]} userData={{ name: 'Than1' }} />
    </group>
  )
}

useGLTF.preload('/models/CayPhongBa.glb')
