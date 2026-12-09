// Phủ chất liệu "Sa bàn giấy dó" lên mọi vật trong khung 3D (doPaperMaterials.ts), kể cả vật nảy lên giữa chừng
// (công trình PopIn, cọc vừa đóng, cây vừa trồng) mà không phải nối tay từng component.
// Cứ nửa giây duyệt cảnh một lần, chỉ vá material chưa vá (mỗi material biên dịch lại đúng một lần).
// Bỏ qua: ShaderMaterial (mặt biển, bầu trời), MeshBasicMaterial (vòng sáng tương tác, mưa), material có shader riêng.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { doPaperize, warmPaperTextures } from './doPaperMaterials'

/** Khoảng thời gian giữa hai lần duyệt cảnh (giây) */
const SCAN_EVERY = 0.5

/**
 * Đặt một lần trong Canvas. `worldScale`: số ô texture trên một đơn vị cảnh so với trên một mét
 * (cận cảnh tính bằng mét: 1; sa bàn thu nhỏ: lớn hơn).
 */
export function DoPaperScene({ worldScale = 1 }: { worldScale?: number }) {
  const scene = useThree((s) => s.scene)
  const wait = useRef(0)
  useEffect(() => {
    warmPaperTextures()
    doPaperize(scene, { worldScale })
  }, [scene, worldScale])
  useFrame((_, dt) => {
    wait.current -= dt
    if (wait.current > 0) return
    wait.current = SCAN_EVERY
    doPaperize(scene, { worldScale })
  })
  return null
}
