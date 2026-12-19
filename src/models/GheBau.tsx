// Tự sinh bởi scripts/import-models.mjs từ art/models/GheBau.glb. Đừng sửa tay: chạy lại npm run models.

import * as THREE from 'three'
import type { ComponentProps } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

type GLTFResult = GLTF & {
  nodes: {
    BanhLai: THREE.Mesh
    BuomGiua: THREE.Mesh
    CanLai: THREE.Mesh
    Chum0: THREE.Mesh
    MiMat1: THREE.Mesh
    MuiLai: THREE.Mesh
  }
  materials: {
    Tx_GoGhe: THREE.MeshStandardMaterial
    Tx_Buom: THREE.MeshStandardMaterial
    Tx_Go: THREE.MeshStandardMaterial
    PaletteMaterial001: THREE.MeshStandardMaterial
    PaletteMaterial002: THREE.MeshStandardMaterial
    Tx_Cot: THREE.MeshStandardMaterial
  }
  animations: THREE.AnimationClip[]
}

export function GheBau(props: ComponentProps<'group'>) {
  const { nodes, materials } = useGLTF('/models/GheBau.glb') as unknown as GLTFResult
  return (
    <group {...props} dispose={null}>
      <mesh name="BanhLai" castShadow receiveShadow geometry={nodes.BanhLai.geometry} material={materials.Tx_GoGhe} position={[-7.65, 0.3, 0]} userData={{ name: 'BanhLai' }} />
      <mesh name="BuomGiua" castShadow receiveShadow geometry={nodes.BuomGiua.geometry} material={materials.Tx_Buom} position={[0.95, 0, 0]} userData={{ name: 'BuomGiua' }} />
      <mesh name="CanLai" castShadow receiveShadow geometry={nodes.CanLai.geometry} material={materials.Tx_Go} position={[-6.6, 2.55, 0]} rotation={[0, 0, -0.15]} userData={{ name: 'CanLai' }} />
      <mesh name="Chum0" castShadow receiveShadow geometry={nodes.Chum0.geometry} material={materials.PaletteMaterial001} position={[-1.6, 1.3, -0.8]} userData={{ name: 'Chum0' }} />
      <mesh name="MiMat1" castShadow receiveShadow geometry={nodes.MiMat1.geometry} material={materials.PaletteMaterial002} position={[6, 1.556, -0.91]} rotation={[Math.PI / 2, 0, 0]} userData={{ name: 'MiMat1' }} />
      <mesh name="MuiLai" castShadow receiveShadow geometry={nodes.MuiLai.geometry} material={materials.Tx_Cot} userData={{ name: 'MuiLai' }} />
    </group>
  )
}

useGLTF.preload('/models/GheBau.glb')
