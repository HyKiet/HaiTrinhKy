// Tự sinh bởi scripts/import-models.mjs từ art/models/BiaDa.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Be: THREE.Mesh
    Dau: THREE.Mesh
  }
  materials: {
    Mat_DaNen: THREE.MeshStandardMaterial
    Mat_Da: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function BiaDa(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/BiaDa.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Be" castShadow receiveShadow geometry={nodes.Be.geometry} material={materials.Mat_DaNen} position={[0, 0.2, 0]} scale={[1.3, 0.4, 0.6]} userData={{ name: 'Be' }} />
      <mesh name="Dau" castShadow receiveShadow geometry={nodes.Dau.geometry} material={materials.Mat_Da} position={[0, 1.7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.55]} userData={{ name: 'Dau' }} />
    </group>
  )
}

useGLTF.preload('/models/BiaDa.glb')
