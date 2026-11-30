// Mã định danh dùng chung toàn game. Đổi ở đây là đổi hợp đồng giữa 3 luồng (3D, UI, State/Log):
// cần cả nhóm duyệt. Nguồn: GDD mục 3, 4, 5, 8 (design/gdd/hai-trinh-ky-gdd.md).

/** 6 màn theo GDD mục 3. Tên trùng với `currentScene` trong hợp đồng GameState (GDD mục 8). */
export const SCENE_IDS = ['intro', 'ch1', 'ch2', 'ch3', 'ch4', 'outro'] as const
export type SceneId = (typeof SCENE_IDS)[number]

export const CHAPTER_IDS = ['ch1', 'ch2', 'ch3', 'ch4'] as const
export type ChapterId = (typeof CHAPTER_IDS)[number]

/** Mã hoạt động: `<màn>.<tên>`, ví dụ `ch1.voyage`. Danh sách đầy đủ ở content/scenes.ts. */
export type ActivityId = `${SceneId}.${string}`

/** Ba con số khóa trên bìa Sổ Hải Trình (GDD mục 3, 5). Tên khóa trùng `unlockedNumbers` trong GameState. */
export type KeyNumberId = 'ten' | 'station48860' | 'year1838'
export const KEY_NUMBER_IDS: KeyNumberId[] = ['ten', 'station48860', 'year1838']

/** Thẻ Di Sản đánh số 1–18 (GDD mục 5). */
export type CardId = number
export const CARD_COUNT = 18

/** 5 huy hiệu (GDD mục 5). */
export const BADGE_IDS = ['nguoi-ve-hai-do', 'ky-su-hai-dang', 'nguoi-giu-ho-so', 'nguoi-xanh-hoa', 'nguoi-ghi-hai-trinh'] as const
export type BadgeId = (typeof BADGE_IDS)[number]

/** Mục tùy chọn ghi vào sự kiện `optional_opened` (GDD mục 8). */
export type OptionalItem = 'memorial-1974' | 'memorial-1988' | 'archive' | 'appraisal' | 'leaderboard' | 'share' | 'note'
