// Tự sinh bởi scripts/import-models.mjs từ art/models/CocGo.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Chu0: THREE.Mesh
    DayBuoc: THREE.Mesh
    OKhac001: THREE.Mesh
  }
  materials: {
    Mat_Den: THREE.MeshStandardMaterial
    Mat_DayThung: THREE.MeshStandardMaterial
    Tx_Go: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function CocGo(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/CocGo.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Chu0" castShadow receiveShadow geometry={nodes.Chu0.geometry} material={materials.Mat_Den} position={[0, 0.96, 0.098]} userData={{ name: 'Chu0' }} />
      <mesh name="DayBuoc" castShadow receiveShadow geometry={nodes.DayBuoc.geometry} material={materials.Mat_DayThung} position={[0, 1.07, 0]} userData={{ name: 'DayBuoc' }} />
      <mesh name="OKhac001" castShadow receiveShadow geometry={nodes.OKhac001.geometry} material={materials.Tx_Go} position={[0, 0.74, 0.092]} userData={{ name: 'OKhac.001' }} />
    </group>
  )
}

useGLTF.preload('/models/CocGo.glb')
