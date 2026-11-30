// Tự sinh bởi scripts/import-models.mjs từ art/models/CayBangVuong.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Canh1: THREE.Mesh
    Tan1001: THREE.Mesh
  }
  materials: {
    Mat_ThanCay: THREE.MeshStandardMaterial
    Mat_LaBang: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function CayBangVuong(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/CayBangVuong.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Canh1" castShadow receiveShadow geometry={nodes.Canh1.geometry} material={materials.Mat_ThanCay} position={[0.669, 3.9, -0.207]} rotation={[0.9, 0, 0]} userData={{ name: 'Canh1' }} />
      <mesh name="Tan1001" castShadow receiveShadow geometry={nodes.Tan1001.geometry} material={materials.Mat_LaBang} position={[0, 5.6, 0]} scale={[1, 0.62, 1]} userData={{ name: 'Tan1.001' }} />
    </group>
  )
}

useGLTF.preload('/models/CayBangVuong.glb')
