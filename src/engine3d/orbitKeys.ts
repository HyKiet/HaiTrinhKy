// Bàn phím phụ cho máy quay quay quanh tâm (GDD 6): Q / E xoay, + / − phóng to thu nhỏ. Dùng chung cho sa bàn và
// khoảnh khắc cận cảnh. Không bắt phím khi đang gõ chữ.
import { useEffect, type RefObject } from 'react'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

/** Mỗi lần bấm xoay bao nhiêu (radian) và phóng to bao nhiêu (tỉ lệ khoảng cách) */
const ROTATE_STEP = 0.3
const ZOOM_STEP = 0.85

export function useOrbitKeys(controls: RefObject<OrbitControlsImpl | null>, onUse?: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const c = controls.current
      if (!c || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const cam = c.object
      const offset = cam.position.clone().sub(c.target)
      if (e.code === 'KeyQ' || e.code === 'KeyE') {
        offset.applyAxisAngle(cam.up, e.code === 'KeyQ' ? ROTATE_STEP : -ROTATE_STEP)
      } else if (e.code === 'Equal' || e.code === 'NumpadAdd' || e.code === 'Minus' || e.code === 'NumpadSubtract') {
        const zoomIn = e.code === 'Equal' || e.code === 'NumpadAdd'
        offset.setLength(Math.min(c.maxDistance, Math.max(c.minDistance, offset.length() * (zoomIn ? ZOOM_STEP : 1 / ZOOM_STEP))))
      } else return
      onUse?.()
      cam.position.copy(c.target).add(offset)
      // update() tự kẹp lại trong cung xoay cho phép
      c.update()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [controls, onUse])
}
