// Ánh sáng và không khí theo chương (GDD 7 "Bảng màu theo chương"):
//   Mở đầu, màn kết: nâu tối, vàng đèn · Ch.1: nắng sớm vàng cát, sương khi dò đá ngầm ·
//   Ch.2: đêm bão xanh navy, chớp, tia hải đăng quét · Ch.3: đèn bàn làm việc · Ch.4: nắng trưa trong, xanh biếc
import type { ActivityId, SceneId } from '../../contracts/ids'

export interface Mood {
  /** Màu phòng tối phía sau sa bàn */
  background: string
  ambient: { color: string; intensity: number }
  hemi: { sky: string; ground: string; intensity: number }
  sun: { color: string; intensity: number; position: [number, number, number] }
  /** Đèn bàn / đèn pin rọi từ trên xuống */
  lamp?: { color: string; intensity: number; position: [number, number, number] }
  sea: { shallow: string; mid: string; deep: string }
  /** fogExp2 (GDD: sương khi dò đá ngầm, học từ DREDGE) */
  fog?: { color: string; density: number }
  /** Độ dập dềnh của sóng */
  chop: number
  storm?: boolean
}

const archive: Mood = {
  background: '#120d09',
  ambient: { color: '#6b4c32', intensity: 0.35 },
  hemi: { sky: '#e8c48f', ground: '#2a1a10', intensity: 0.35 },
  sun: { color: '#ffd7a0', intensity: 1.6, position: [3, 9, 4] },
  lamp: { color: '#ffc77a', intensity: 30, position: [0, 6, 0] },
  sea: { shallow: '#6fcfc0', mid: '#2f8fa0', deep: '#1d4f73' },
  chop: 0.8,
}

const MOODS = {
  archive,
  ch1: {
    background: '#1a120c',
    // Nắng sớm mai ấm, xiên thấp cho bóng mềm rõ khối trên mặt cát; trời xanh nhạt, cát ấm phản xạ lên
    ambient: { color: '#ffe8c8', intensity: 0.35 },
    hemi: { sky: '#cde4ee', ground: '#e6d5b8', intensity: 0.7 },
    sun: { color: '#fff1d6', intensity: 2.6, position: [-6, 5, -3] },
    // Xanh ngọc bích nhạt trên rạn cạn → xanh cổ vịt trầm ngoài khơi
    sea: { shallow: '#68c7bc', mid: '#2f8f9c', deep: '#1b5675' },
    chop: 1,
  },
  ch2: {
    background: '#070b14',
    ambient: { color: '#3a4f7a', intensity: 0.35 },
    hemi: { sky: '#4d6699', ground: '#0b0f18', intensity: 0.4 },
    sun: { color: '#9fb4e0', intensity: 0.7, position: [4, 7, -2] },
    sea: { shallow: '#3f8a8e', mid: '#1f4c66', deep: '#0d2440' },
    fog: { color: '#0d1626', density: 0.045 },
    chop: 2.4,
    storm: true,
  },
  ch3: {
    background: '#100c08',
    ambient: { color: '#5a4630', intensity: 0.3 },
    hemi: { sky: '#d9c49a', ground: '#21170e', intensity: 0.3 },
    sun: { color: '#ffe0aa', intensity: 0.9, position: [2, 8, 5] },
    lamp: { color: '#ffd08a', intensity: 40, position: [1.5, 5, 1.5] },
    sea: { shallow: '#78c4b1', mid: '#3a7f8c', deep: '#244864' },
    chop: 0.7,
  },
  ch4: {
    background: '#0f1418',
    ambient: { color: '#e6f6ff', intensity: 0.55 },
    hemi: { sky: '#bfe9ff', ground: '#4f6b4a', intensity: 0.7 },
    sun: { color: '#ffffff', intensity: 3, position: [1, 10, 2] },
    sea: { shallow: '#6ff0d8', mid: '#1fb0c4', deep: '#0f6aa6' },
    chop: 1,
  },
  outro: {
    ...archive,
    sun: { color: '#ffc58a', intensity: 2, position: [-5, 6, 4] },
    sea: { shallow: '#7fe0c8', mid: '#2fa3a8', deep: '#1c5f86' },
  },
} satisfies Record<string, Mood>

/** Sương mù khi lái thuyền dò rạn (1A) */
const VOYAGE_FOG = { color: '#aebdbb', density: 0.032 }

export function moodFor(scene: SceneId, activity: ActivityId | null): Mood {
  if (scene === 'intro') return MOODS.archive
  const m: Mood = MOODS[scene]
  if (activity === 'ch1.voyage') return { ...m, fog: VOYAGE_FOG }
  return m
}
