// SmartGlbModel: mọi công trình trên sa bàn đi qua component này.
// - Chưa có file của artist: hiện khối dựng sẵn bằng code (fallback).
// - Artist thả public/models/<name>.glb (1 đơn vị = 1 mét, gốc ở giữa đáy, node click_/slot_/prop_; GDD 8):
//   game tự dùng file đó, không sửa code logic. Tên file cần có: xem MODEL_SLOTS trong structures.tsx và docs/ARTIST-MODELS.md.
// Kiểm tra file tồn tại bằng một yêu cầu HEAD (dev server trả index.html cho file thiếu: loại theo content-type).
import { useGLTF } from '@react-three/drei'
import { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { GlbInteractive } from '../interaction/GlbInteractive'

type Status = 'checking' | 'yes' | 'no'
const known = new Map<string, Status>()
const pending = new Map<string, Promise<Status>>()

export const artistModelUrl = (name: string) => `/models/${name}.glb`

async function probe(name: string): Promise<Status> {
  try {
    const res = await fetch(artistModelUrl(name), { method: 'HEAD' })
    const type = res.headers.get('content-type') ?? ''
    return res.ok && !type.includes('text/html') ? 'yes' : 'no'
  } catch {
    return 'no'
  }
}

/** Có file .glb của artist cho tên này chưa (kiểm tra một lần, nhớ kết quả) */
export function useArtistModel(name: string): Status {
  const [status, setStatus] = useState<Status>(() => known.get(name) ?? 'checking')
  useEffect(() => {
    if (known.has(name)) return
    let p = pending.get(name)
    if (!p) {
      p = probe(name).then((s) => {
        known.set(name, s)
        return s
      })
      pending.set(name, p)
    }
    let alive = true
    void p.then((s) => alive && setStatus(s))
    return () => {
      alive = false
    }
  }, [name])
  return known.get(name) ?? status
}

/** File của artist hỏng thì quay về khối dựng sẵn, không làm sập cả sa bàn */
class FallbackOnError extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e: unknown) {
    console.warn('[SmartGlbModel] file .glb lỗi, dùng khối dựng sẵn:', e)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function ArtistGlb({ name, scale, onClickNode }: { name: string; scale: number; onClickNode?: (key: string) => void }) {
  const { scene } = useGLTF(artistModelUrl(name))
  const object = useMemo(() => {
    const c = scene.clone(true)
    c.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true
    })
    return c
  }, [scene])
  return (
    <group scale={scale}>{onClickNode ? <GlbInteractive object={object} onClickNode={onClickNode} /> : <primitive object={object} />}</group>
  )
}

export function SmartGlbModel({
  name,
  fallback,
  scale = 1,
  onClickNode,
}: {
  /** Tên file artist (không có .glb), snake_case không dấu */
  name: string
  /** Khối dựng sẵn bằng code */
  fallback: ReactNode
  /** Tỉ lệ từ mét (file artist) sang đơn vị sa bàn */
  scale?: number
  onClickNode?: (key: string) => void
}) {
  const status = useArtistModel(name)
  if (status !== 'yes') return <>{fallback}</>
  return (
    <FallbackOnError fallback={fallback}>
      <Suspense fallback={fallback}>
        <ArtistGlb name={name} scale={scale} onClickNode={onClickNode} />
      </Suspense>
    </FallbackOnError>
  )
}
