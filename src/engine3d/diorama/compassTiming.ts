// Hằng số dùng chung giữa la bàn đồng (BronzeCompass) và hoạt cảnh mở sa bàn (DioramaCanvas: Rise, CameraRig).

/** Mặt trên của bàn gỗ (hai nửa mặt bàn của Rise dày 0,12 đặt ở FRAME_TOP + 0,06) */
export const DESK_Y = 0.06

const VIEW_THETA = 0.7
/** Điểm nhìn lệch về phía các mảnh đồng (đơn vị sa bàn, dọc hướng máy quay) để la bàn và mảnh cùng nằm trên bảng chữ */
const VIEW_SHIFT = 0.85
export const COMPASS_VIEW = {
  target: [Math.sin(VIEW_THETA) * VIEW_SHIFT, DESK_Y, Math.cos(VIEW_THETA) * VIEW_SHIFT] as const,
  dist: 4.9,
  phi: 0.6,
  theta: VIEW_THETA,
}

/** Nhịp mở khóa (giây, tính trên đồng hồ Rise: chạy từ -PRE tới 0 rồi mặt bàn mới tách) */
export const UNLOCK = {
  /** Kim quay, bánh răng quay, la bàn bừng sáng */
  gears: 1.5,
  /** La bàn chìm vào lòng bàn */
  sink: 0.7,
} as const
export const UNLOCK_PRE = UNLOCK.gears + UNLOCK.sink
