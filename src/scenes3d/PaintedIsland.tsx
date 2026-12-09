// Đảo Hoàng Sa của 1B (MapHoangSa1836) với nền đất low-poly kiểu "Sa bàn giấy dó": cát gợn sóng màu nước,
// cỏ loang trên sớ giấy (engine3d/terrain/paintedTerrain.ts + engine3d/materials/doPaperMaterials.ts).
// src/models/MapHoangSa1836.tsx là file tự sinh nên không sửa: vá material dùng chung của useGLTF ở đây.
// Dùng ở 1B và các cảnh mượn đảo này (2B, 3B, 4D).
import type { ComponentProps } from 'react'
import { useLayoutEffect } from 'react'
import type * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { MapHoangSa1836 } from '../models/MapHoangSa1836'
import { terrainPaperTexture } from '../engine3d/materials/doPaperMaterials'
import { paintTerrainMaterial } from '../engine3d/terrain/paintedTerrain'

const MAP_URL = '/models/MapHoangSa1836.glb'

interface MapMaterials {
  materials: { Mat_DiaHinh: THREE.MeshStandardMaterial }
}

/** Mesh đất đảo 1B, đã vẽ lại kiểu giấy dó màu nước. Nhận props của group như MapHoangSa1836. */
export function PaintedIsland(props: ComponentProps<'group'>) {
  const { materials } = useGLTF(MAP_URL) as unknown as MapMaterials
  useLayoutEffect(() => paintTerrainMaterial(materials.Mat_DiaHinh, terrainPaperTexture('sand'), terrainPaperTexture('paper')), [materials])
  return <MapHoangSa1836 {...props} />
}
