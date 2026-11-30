// Trang xem thử kho 3D phụ: http://localhost:5173/?gallery
// Bày mọi model của một gói lên sa bàn (tự thu về cùng cỡ), kèm tên để chép vào code.
import { Html, useGLTF } from '@react-three/drei'
import { Suspense, useMemo } from 'react'
import * as THREE from 'three'
import { applyPalette } from '../engine3d/palette'
import type { LibraryItem } from './useLibrary'

const CELL = 0.95
const PER_ROW = 8

function Item({ item, x, z, palette }: { item: LibraryItem; x: number; z: number; palette: boolean }) {
  const { scene } = useGLTF(`/library/${item.src}.glb`)
  const { object, scale, lift } = useMemo(() => {
    const copy = scene.clone(true)
    copy.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh) mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => m.clone()) : mesh.material.clone()
    })
    if (palette) applyPalette(copy)
    const box = new THREE.Box3().setFromObject(copy)
    const size = box.getSize(new THREE.Vector3())
    const s = 0.7 / Math.max(size.x, size.y, size.z, 1e-6)
    return { object: copy, scale: s, lift: 0.16 - box.min.y * s }
  }, [scene, palette])
  return (
    <group position={[x, lift, z]}>
      <primitive object={object} scale={scale} />
      <Html position={[0, -lift + 0.18, 0.42]} center zIndexRange={[10, 0]}>
        <span className="pointer-events-none rounded bg-black/70 px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-white">
          {item.name}
        </span>
      </Html>
    </group>
  )
}

export function GalleryScene({ items, palette }: { items: LibraryItem[]; palette: boolean }) {
  const shown = items.slice(0, PER_ROW * PER_ROW)
  return (
    <group>
      {shown.map((item, i) => {
        const x = ((i % PER_ROW) - (PER_ROW - 1) / 2) * CELL
        const z = (Math.floor(i / PER_ROW) - (PER_ROW - 1) / 2) * CELL
        return (
          <Suspense key={item.src} fallback={null}>
            <Item item={item} x={x} z={z} palette={palette} />
          </Suspense>
        )
      })}
    </group>
  )
}
