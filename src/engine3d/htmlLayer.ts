import type { RefObject } from 'react'

// Lớp HTML cố định (div#html-layer trong App) chứa các nhãn và nút nổi trong cảnh 3D (drei <Html portal>).
// Mặc định drei gắn nhãn vào khung của canvas; khi chuyển sa bàn ↔ góc nhìn thứ nhất, canvas bị gỡ trước
// rồi nhãn mới gỡ, gây lỗi removeChild. Gắn vào lớp cố định thì không còn lỗi đó.
export const htmlLayer = {
  get current() {
    return document.getElementById('html-layer')
  },
} as RefObject<HTMLElement>
