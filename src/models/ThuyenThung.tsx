// Tự sinh bởi scripts/import-models.mjs từ art/models/ThuyenThung.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Long: THREE.Mesh
    MaiCheo: THREE.Mesh
  }
  materials: {
    Mat_Thung: THREE.MeshStandardMaterial
    Mat_Tre: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function ThuyenThung(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/ThuyenThung.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Long" castShadow receiveShadow geometry={nodes.Long.geometry} material={materials.Mat_Thung} userData={{ name: 'Long' }} />
      <mesh name="MaiCheo" castShadow receiveShadow geometry={nodes.MaiCheo.geometry} material={materials.Mat_Tre} position={[0.2, 0.32, -0.1]} rotation={[0, 0.6, -0.35]} scale={[1.9, 0.04, 0.08]} userData={{ name: 'MaiCheo' }} />
    </group>
  )
}

useGLTF.preload('/models/ThuyenThung.glb')
