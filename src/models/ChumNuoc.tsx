// Tự sinh bởi scripts/import-models.mjs từ art/models/ChumNuoc.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Than004: THREE.Mesh
  }
  materials: {
    Mat_Gom: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function ChumNuoc(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/ChumNuoc.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Than004" castShadow receiveShadow geometry={nodes.Than004.geometry} material={materials.Mat_Gom} userData={{ name: 'Than.004' }} />
    </group>
  )
}

useGLTF.preload('/models/ChumNuoc.glb')
