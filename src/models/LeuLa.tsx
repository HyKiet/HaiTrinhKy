// Tự sinh bởi scripts/import-models.mjs từ art/models/LeuLa.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Cot1: THREE.Mesh
    Mai1: THREE.Mesh
  }
  materials: {
    Mat_Tre: THREE.MeshStandardMaterial
    Mat_LaDua: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function LeuLa(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/LeuLa.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Cot1" castShadow receiveShadow geometry={nodes.Cot1.geometry} material={materials.Mat_Tre} position={[-1.4, 0.9, 1.6]} userData={{ name: 'Cot1' }} />
      <mesh name="Mai1" castShadow receiveShadow geometry={nodes.Mai1.geometry} material={materials.Mat_LaDua} position={[0.85, 2.1, 0]} rotation={[0, 0, -0.62]} scale={[2.1, 0.12, 3.9]} userData={{ name: 'Mai1' }} />
    </group>
  )
}

useGLTF.preload('/models/LeuLa.glb')
