// Tự sinh bởi scripts/import-models.mjs từ art/models/MieuHoangSa.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Bac1: THREE.Mesh
  }
  materials: {
    PaletteMaterial001: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function MieuHoangSa(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/MieuHoangSa.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Bac1" castShadow receiveShadow geometry={nodes.Bac1.geometry} material={materials.PaletteMaterial001} position={[0, 0.17, 3.15]} scale={[2.2, 0.34, 0.3]} userData={{ name: 'Bac1' }} />
    </group>
  )
}

useGLTF.preload('/models/MieuHoangSa.glb')
