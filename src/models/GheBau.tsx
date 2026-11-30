// Tự sinh bởi scripts/import-models.mjs từ art/models/GheBau.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    BanhLai: THREE.Mesh
  }
  materials: {
    PaletteMaterial001: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function GheBau(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/GheBau.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="BanhLai" castShadow receiveShadow geometry={nodes.BanhLai.geometry} material={materials.PaletteMaterial001} position={[-7, 0, 0]} scale={[0.6, 1.6, 0.12]} userData={{ name: 'BanhLai' }} />
    </group>
  )
}

useGLTF.preload('/models/GheBau.glb')
