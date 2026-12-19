// Đặt hàng loạt cây, đá, đồ vật theo danh sách Spawn_* xuất từ Blender.
// Mỗi loại model chỉ tốn vài lệnh vẽ (InstancedMesh), dù có hàng trăm bản: chạy được trên máy yếu.
import { useGLTF } from '@react-three/drei'
import { Component, Suspense, useEffect, useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { markFadeable } from './materials/animeToon'
import { applyPalette } from './palette'
import { spawnUrl, type Spawn } from './spawn'

/** Một model tải lỗi (sai tên, thiếu file) thì bỏ qua model đó và báo trong console, không làm sập cả cảnh. */
class SkipOnError extends Component<{ name: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.warn(`[Spawns] bỏ qua ${this.props.name}:`, error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** Cây, bụi, cỏ, hoa: tan dần khi chắn máy quay góc thứ ba (animeToon markFadeable), không làm máy quay giật */
const FOLIAGE = /Cay|grass|flower|plant|bush|tree/i

function InstancedGroup({ src, items }: { src: string; items: Spawn[] }) {
  const { scene } = useGLTF(spawnUrl(src))
  const meshes = useMemo(() => {
    scene.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(scene)
    // Vật dẹt (lá bò sát đất) gần như không có chiều cao: lấy cả bề ngang để không bị phóng to quá mức
    const size = box.getSize(new THREE.Vector3())
    const height = Math.max(size.y, 0.35 * Math.max(size.x, size.z), 1e-4)
    const parts: THREE.InstancedMesh[] = []
    const tmp = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 1, 0)
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const material = Array.isArray(mesh.material) ? mesh.material.map((m) => m.clone()) : mesh.material.clone()
      if (FOLIAGE.test(src)) for (const m of Array.isArray(material) ? material : [material]) markFadeable(m)
      const inst = new THREE.InstancedMesh(mesh.geometry, material, items.length)
      if (src.startsWith('lib:')) applyPalette(inst)
      items.forEach((it, i) => {
        const scale = it.h ? it.h / height : it.s
        const lift = it.h ? -box.min.y * scale : 0
        q.setFromAxisAngle(up, it.ry)
        tmp.compose(new THREE.Vector3(it.p[0], it.p[1] + lift, it.p[2]), q, new THREE.Vector3(scale, scale, scale))
        inst.setMatrixAt(i, tmp.clone().multiply(mesh.matrixWorld))
      })
      inst.castShadow = true
      inst.receiveShadow = true
      inst.computeBoundingSphere()
      parts.push(inst)
    })
    return parts
  }, [scene, src, items])
  useEffect(() => () => meshes.forEach((m) => m.dispose()), [meshes])
  return (
    <>
      {meshes.map((m) => (
        <primitive key={m.uuid} object={m} />
      ))}
    </>
  )
}

export function Spawns({ spawns, exclude }: { spawns: Spawn[]; exclude?: (s: Spawn) => boolean }) {
  const groups = useMemo(() => {
    const map = new Map<string, Spawn[]>()
    for (const s of spawns) {
      if (exclude?.(s)) continue
      map.set(s.src, [...(map.get(s.src) ?? []), s])
    }
    return [...map]
  }, [spawns, exclude])
  return (
    <>
      {groups.map(([src, items]) => (
        <SkipOnError key={src} name={src}>
          <Suspense fallback={null}>
            <InstancedGroup src={src} items={items} />
          </Suspense>
        </SkipOnError>
      ))}
    </>
  )
}
