// Tự sinh bởi scripts/import-models.mjs từ art/models/BinhPhong.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    Be001: THREE.Mesh
    Mu: THREE.Mesh
    Tuong001: THREE.Mesh
    OTronSau: THREE.Mesh
  }
  materials: {
    Mat_DaNen: THREE.MeshStandardMaterial
    Mat_Ngoi: THREE.MeshStandardMaterial
    Mat_Voi: THREE.MeshStandardMaterial
    Mat_CotDo: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function BinhPhong(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/BinhPhong.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="Be001" castShadow receiveShadow geometry={nodes.Be001.geometry} material={materials.Mat_DaNen} position={[0, 0.15, 0]} scale={[3, 0.3, 0.6]} userData={{ name: 'Be.001' }} />
      <mesh name="Mu" castShadow receiveShadow geometry={nodes.Mu.geometry} material={materials.Mat_Ngoi} position={[0, 2.08, 0]} scale={[2.9, 0.16, 0.5]} userData={{ name: 'Mu' }} />
      <mesh name="Tuong001" castShadow receiveShadow geometry={nodes.Tuong001.geometry} material={materials.Mat_Voi} position={[0, 1.15, 0]} scale={[2.6, 1.7, 0.32]} userData={{ name: 'Tuong.001' }} />
      <mesh name="OTronSau" castShadow receiveShadow geometry={nodes.OTronSau.geometry} material={materials.Mat_CotDo} position={[0, 1.15, -0.17]} rotation={[Math.PI / 2, 0, 0]} userData={{ name: 'OTronSau' }} />
    </group>
  )
}

useGLTF.preload('/models/BinhPhong.glb')
