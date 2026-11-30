// Tự sinh bởi scripts/import-models.mjs từ art/models/CocGo.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    ChuKhac: THREE.Mesh
    Dau001: THREE.Mesh
  }
  materials: {
    Mat_ChuKhac: THREE.MeshStandardMaterial
    Mat_GoCoc: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function CocGo(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/CocGo.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="ChuKhac" castShadow receiveShadow geometry={nodes.ChuKhac.geometry} material={materials.Mat_ChuKhac} position={[0, 1.2, 0.072]} scale={[0.15, 0.75, 0.01]} userData={{ name: 'ChuKhac' }} />
      <mesh name="Dau001" castShadow receiveShadow geometry={nodes.Dau001.geometry} material={materials.Mat_GoCoc} position={[0, 1.78, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.64]} userData={{ name: 'Dau.001' }} />
    </group>
  )
}

useGLTF.preload('/models/CocGo.glb')
