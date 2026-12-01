// Chơi lại từ đầu (màn hình vào game, chỉ ở chế độ chơi tự do): xóa tiến độ chung và trạng thái riêng của từng chương.
// Buổi thực nghiệm không có nút này: chơi lại giữa chừng sẽ làm sai lệch log của người tham gia (GDD 9).
import { useCh1 } from './ch1Store'
import { useCh3 } from './ch3Store'
import { useGame } from './gameStore'
import { useProfile } from './profileStore'

export function resetProgress() {
  useGame.getState().reset()
  useCh1.getState().reset()
  useCh3.getState().reset()
  useProfile.getState().reset()
}
