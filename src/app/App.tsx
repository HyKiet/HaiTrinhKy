import { Leva } from 'leva'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { SCENE_AMBIENCE, SCENE_MUSIC } from '../content/audio'
import { DevPanel } from '../dev/DevPanel'
import { useGame } from '../state/gameStore'
import { useSettings } from '../state/settingsStore'
import { setAmbience, setAmbienceVolume } from '../systems/ambience'
import { playMusic, setMusicVolume } from '../systems/audio'
import { DialogueBox } from '../ui/dialogue/DialogueBox'
import { Hud } from '../ui/hud/Hud'
import { Notebook } from '../ui/notebook/Notebook'
import { TitleScreen } from '../ui/title/TitleScreen'
import { ActivityHost } from './ActivityHost'

const debug = new URLSearchParams(location.search).has('debug')
const showDev = import.meta.env.DEV || debug

export default function App() {
  const musicVolume = useSettings((s) => s.musicVolume)
  const fontScale = useSettings((s) => s.fontScale)
  const titleOpen = useSettings((s) => s.titleOpen)
  const activity = useGame((s) => s.currentActivity)
  const scene = useGame((s) => s.currentScene)

  useEffect(() => {
    setMusicVolume(musicVolume)
    setAmbienceVolume(musicVolume)
  }, [musicVolume])
  // GDD 7: nền âm và nhạc theo màn (màn hình vào game là Phòng Lưu trữ). Trình duyệt chỉ cho phát sau cú bấm đầu tiên.
  useEffect(() => {
    const at = titleOpen ? 'intro' : scene
    setAmbience(SCENE_AMBIENCE[at])
    const music = SCENE_MUSIC[at]
    if (music) playMusic(music)
  }, [titleOpen, scene])
  // GDD 6: chỉnh cỡ chữ trong Cài đặt (tối thiểu 16 px)
  useEffect(() => {
    document.documentElement.style.fontSize = `${16 * fontScale}px`
  }, [fontScale])
  // GDD 6: Tab mở Sổ Hải Trình
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        useSettings.getState().titleOpen ||
        e.code !== 'Tab' ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return
      e.preventDefault()
      useSettings.getState().toggleNotebook()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      {/* La bàn dùng nguyên giao diện và tranh cũ. Đặt phạm vi ở gốc để cả hộp thoại đi đúng cảnh. */}
      <div
        className="fixed inset-0 overflow-hidden bg-[#1c1814] font-sans"
        data-art={titleOpen ? 'title' : activity === 'intro.compass' ? undefined : scene}
        data-large={fontScale > 1 || undefined}
        data-task={titleOpen ? undefined : activity}
      >
        {/* Màn hình vào game che hết: chưa gắn sa bàn / hoạt động để đồng hồ (nước dâng, băng chuyền…) chưa chạy */}
        {!titleOpen && (
          <>
            <ActivityHost />
            <Hud />
            {/* Khung thoại chân dung NPC 2D ở cạnh dưới (GDD 3 vòng lặp (4)) */}
            <DialogueBox />
          </>
        )}
        {/* Lớp chứa nhãn và nút nổi trong cảnh 3D (xem engine3d/htmlLayer.ts). Luôn gắn, kể cả khi đang ở màn 2D. */}
        <div id="html-layer" className="pointer-events-none absolute inset-0 overflow-hidden" />
        {!titleOpen && <Notebook />}
        <AnimatePresence>{titleOpen && <TitleScreen key="title" />}</AnimatePresence>
        {showDev && <DevPanel />}
        {/* Bảng chỉnh ?debug đặt dưới nút Sổ để không che HUD */}
        <div className="absolute top-20 right-4 w-80">
          <Leva hidden={!debug} fill collapsed />
        </div>
      </div>
    </MotionConfig>
  )
}
