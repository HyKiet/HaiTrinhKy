import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/lora/600.css'
import './index.css'

import { useGLTF } from '@react-three/drei'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App'
import { SCENE_IDS, type SceneId } from './contracts/ids'
import { GalleryPage } from './dev/GalleryPage'
import { useCh1 } from './state/ch1Store'
import { useCh3 } from './state/ch3Store'
import { useCh4 } from './state/ch4Store'
import { useDialogue } from './state/dialogueStore'
import { useDiorama } from './state/dioramaStore'
import { useCloseup } from './state/closeupStore'
import { useGame } from './state/gameStore'
import { useProfile } from './state/profileStore'
import { useSettings } from './state/settingsStore'
import { SESSION } from './systems/session'
import { queue, startTelemetry } from './systems/telemetry'

// Giải nén model Draco bằng file trong public/draco, không phụ thuộc CDN.
useGLTF.setDecoderPath('/draco/')
startTelemetry(() => {
  const g = useGame.getState()
  return { isRelaxedMode: g.isRelaxedMode, isExperimentMode: g.isExperimentMode }
})

const params = new URLSearchParams(location.search)
// Mở thẳng một màn để test: ?scene=ch1 (intro, ch1…ch4, outro)
const scene = params.get('scene') as SceneId | null
if (scene && SCENE_IDS.includes(scene)) useGame.getState().goTo(scene)
// ?activity=ch1.markers: vào thẳng một hoạt động (bản dev)
const activity = params.get('activity')
if (activity && import.meta.env.DEV) {
  const [s] = activity.split('.') as [SceneId]
  if (SCENE_IDS.includes(s)) {
    useGame.getState().goTo(s)
    useGame.getState().startActivity(activity as `${SceneId}.${string}`)
  }
}
// Bản dev mở thẳng màn / hoạt động, hoặc ?notitle: bỏ qua màn hình vào game
if (import.meta.env.DEV && (params.has('notitle') || scene || activity || params.has('nodiary'))) useSettings.getState().setTitleOpen(false)
// ?nodiary (bản dev): bỏ qua trang nhật ký mở màn, để chụp ảnh / thử nhanh
if (params.has('nodiary') && import.meta.env.DEV) useGame.setState({ diarySeen: [...SCENE_IDS] })
// Bản dev: script thử tự động đọc và điều khiển trạng thái game
if (import.meta.env.DEV) Object.assign(window, { __htk: { game: useGame, closeup: useCloseup, dialogue: useDialogue, profile: useProfile, ch1: useCh1, ch3: useCh3, ch4: useCh4, diorama: useDiorama, session: SESSION, queue } })

// Trang xem thử kho 3D phụ: ?gallery
const gallery = params.has('gallery')

createRoot(document.getElementById('root')!).render(<StrictMode>{gallery ? <GalleryPage /> : <App />}</StrictMode>)
