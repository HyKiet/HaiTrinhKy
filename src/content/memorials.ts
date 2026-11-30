// Hai Trang Tưởng niệm (GDD 5): tùy chọn, luôn có nút bỏ qua, không tính điểm, không có âm thanh thưởng;
// nhạc nền nhỏ dần rồi chuyển sang bản tĩnh lặng. Nằm ngoài bộ 18 thẻ.
// BẢN NHÁP, chờ duyệt. Không gắn tên quốc gia (GDD 2). Bắt buộc có trong bản nộp (GDD 11), không được cắt.
import type { ActivityId } from '../contracts/ids'

export interface Memorial {
  activityId: ActivityId
  item: 'memorial-1974' | 'memorial-1988'
  title: string
  date: string
  text: string
}

export const MEMORIALS: Memorial[] = [
  {
    activityId: 'ch3.memorial1974',
    item: 'memorial-1974',
    title: 'Tưởng niệm Hoàng Sa 1974',
    date: '19/01/1974',
    text: 'Ngày 19/01/1974, 74 sĩ quan và binh sĩ đã ngã xuống khi bảo vệ quần đảo Hoàng Sa. Biển vẫn còn đó. Tên của họ còn đó.',
  },
  {
    activityId: 'ch4.memorial1988',
    item: 'memorial-1988',
    title: 'Tưởng niệm Gạc Ma 1988',
    date: '14/03/1988',
    text: 'Ngày 14/3/1988, 64 chiến sĩ đã hy sinh khi giữ đảo Gạc Ma, quần đảo Trường Sa. Họ đứng thành vòng tròn giữa biển, giữ lá cờ tới hơi thở cuối cùng.',
  },
]

export const memorialOf = (id: ActivityId) => MEMORIALS.find((m) => m.activityId === id)
