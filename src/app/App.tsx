import { Leva } from 'leva'
import { useEffect } from 'react'
import { DevPanel } from '../dev/DevPanel'
import { useSettings } from '../state/settingsStore'
import { setMusicVolume } from '../systems/audio'
import { Hud } from '../ui/hud/Hud'
import { Notebook } from '../ui/notebook/Notebook'
import { ActivityHost } from './ActivityHost'

const debug = new URLSearchParams(location.search).has('debug')
const showDev = import.meta.env.DEV || debug

export default function App() {
  const musicVolume = useSettings((s) => s.musicVolume)
  const fontScale = useSettings((s) => s.fontScale)

  useEffect(() => setMusicVolume(musicVolume), [musicVolume])
  // GDD 6: chỉnh cỡ chữ trong Cài đặt (tối thiểu 16 px)
  useEffect(() => {
    document.documentElement.style.fontSize = `${16 * fontScale}px`
  }, [fontScale])
  // GDD 6: Tab mở Sổ Hải Trình
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Tab' || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      e.preventDefault()
      useSettings.getState().toggleNotebook()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#1c1814] font-sans">
      <ActivityHost />
      <Hud />
      {/* Lớp chứa nhãn và nút nổi trong cảnh 3D (xem engine3d/htmlLayer.ts). Luôn gắn, kể cả khi đang ở màn 2D. */}
      <div id="html-layer" className="pointer-events-none absolute inset-0 overflow-hidden" />
      <Notebook />
      {showDev && <DevPanel />}
      {/* Bảng chỉnh ?debug đặt dưới nút Sổ để không che HUD */}
      <div className="absolute top-20 right-4 w-80">
        <Leva hidden={!debug} fill collapsed />
      </div>
    </div>
  )
}
