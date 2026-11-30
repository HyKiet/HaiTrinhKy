// Tự sinh bởi scripts/import-models.mjs từ art/models/MapHoangSa1836.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    DiaHinh: THREE.Mesh
  }
  materials: {
    Mat_DiaHinh: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function MapHoangSa1836(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/MapHoangSa1836.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="DiaHinh" castShadow receiveShadow geometry={nodes.DiaHinh.geometry} material={materials.Mat_DiaHinh} userData={{ name: 'DiaHinh' }} />
    </group>
  )
}

useGLTF.preload('/models/MapHoangSa1836.glb')
