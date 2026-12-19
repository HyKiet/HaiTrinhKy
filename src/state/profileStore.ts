// Hồ sơ thực tập sinh của lượt chơi (GDD 4 "Màn mở đầu": vai thực tập sinh số hóa Gen Z, có thể tự chọn avatar).
// Lưu theo mã người chơi như tiến độ (máy phòng lab dùng chung, người sau không thấy avatar người trước).
// Không ghi vào log: avatar không phục vụ phân tích và không phải thông tin định danh.
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { AVATARS, isAvatarId, type AvatarId } from '../content/characters'
import { SESSION } from '../systems/session'
import { browserStorage } from './memoryStorage'

interface ProfileState {
  avatar: AvatarId
  setAvatar: (a: AvatarId) => void
  reset: () => void
}

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      avatar: AVATARS[0].id,
      setAvatar: (avatar) => set({ avatar }),
      reset: () => set({ avatar: AVATARS[0].id }),
    }),
    {
      name: `${SESSION.saveKey}:profile`,
      // v2: 4 avatar → 3 (GDD 15); save cũ chọn avatar đã bỏ thì về avatar đầu
      version: 2,
      storage: createJSONStorage(browserStorage),
      migrate: (old) => {
        const avatar = (old as { avatar?: unknown } | null)?.avatar
        return { avatar: isAvatarId(avatar) ? avatar : AVATARS[0].id } as ProfileState
      },
    },
  ),
)
