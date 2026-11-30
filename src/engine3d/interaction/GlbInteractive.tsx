// Gắn tương tác cho một cảnh .glb theo tiền tố tên node (glbNodes.ts): nhấp vào click_* gọi onClickNode,
// rê chuột đổi con trỏ. Dùng: <GlbInteractive object={gltf.scene} onClickNode={(key) => ...} />
// TODO(3d): sáng viền khi rê chuột (drei <Outlines> hoặc postprocessing Outline) sau khi đo FPS trên máy lab.
import type { ThreeEvent } from '@react-three/fiber'
import type { Object3D } from 'three'
import { clickTarget } from './glbNodes'

export function GlbInteractive({
  object,
  onClickNode,
  onHoverNode,
}: {
  object: Object3D
  onClickNode: (key: string) => void
  onHoverNode?: (key: string | null) => void
}) {
  const over = (e: ThreeEvent<PointerEvent>) => {
    const key = clickTarget(e.object)
    document.body.style.cursor = key ? 'pointer' : ''
    onHoverNode?.(key)
  }
  return (
    <primitive
      object={object}
      onPointerOver={over}
      onPointerOut={() => {
        document.body.style.cursor = ''
        onHoverNode?.(null)
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        const key = clickTarget(e.object)
        if (!key || e.delta > 6) return
        e.stopPropagation()
        onClickNode(key)
      }}
    />
  )
}
