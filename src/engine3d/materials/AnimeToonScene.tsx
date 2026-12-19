// Phủ phong cách anime (animeToon.ts) lên mọi vật trong khung 3D, kể cả vật nảy lên giữa chừng (cọc, cây, công trình).
// Đặt SAU DoPaperScene trong Canvas: lớp giấy dó vá trước, toon chồng lên sau. Rời cảnh thì gỡ sạch để cảnh khác
// (dùng chung material GLB) trở lại như cũ.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { animeize, OUTLINE_METERS, removeAllOutlines, removeAllToon, setOutlineScale, setToonSun, type OutlineScale } from './animeToon'

/** Khoảng thời gian giữa hai lần duyệt cảnh (giây) */
const SCAN_EVERY = 0.5

/**
 * `sun`: màu và cường độ đèn mặt trời của cảnh (để nhận ra vùng bóng đổ). `outlines`: có gắn viền mực không.
 * `scale`: độ dày viền theo tỉ lệ cảnh (mặc định cận cảnh tính bằng mét; sa bàn truyền tỉ lệ riêng).
 */
export function AnimeToonScene({ sun, outlines = true, scale = OUTLINE_METERS }: { sun: { color: string; intensity: number }; outlines?: boolean; scale?: OutlineScale }) {
  const scene = useThree((s) => s.scene)
  const wait = useRef(0)
  useEffect(() => {
    setToonSun(sun.color, sun.intensity)
  }, [sun.color, sun.intensity])
  useEffect(() => {
    setOutlineScale(scale)
    animeize(scene, outlines)
    return () => {
      removeAllOutlines()
      removeAllToon()
      setOutlineScale(OUTLINE_METERS)
    }
  }, [scene, outlines, scale])
  useFrame((_, dt) => {
    wait.current -= dt
    if (wait.current > 0) return
    wait.current = SCAN_EVERY
    animeize(scene, outlines)
  })
  return null
}
