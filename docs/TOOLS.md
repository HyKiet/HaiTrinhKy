# Công cụ dùng trong dự án Hải Trình Ký

Phiên bản ghi theo lúc dựng dự án (26/11/2026). Mọi thư viện đều miễn phí.

## Cần cài trên máy

| Công cụ | Ai dùng | Dùng để |
| --- | --- | --- |
| Node.js 24 trở lên (máy dựng dự án dùng 26) | Lập trình | Chạy dev server, build, script chuyển model |
| VS Code | Lập trình | Viết code. Mở dự án sẽ được gợi ý cài các extension trong `.vscode/extensions.json` |
| Git + GitHub | Cả nhóm | Quản lý mã nguồn, chia sẻ file `.blend` |
| Blender 4.2 trở lên (máy dựng dự án dùng 5.3) | Artist | Dựng model, nướng ánh sáng, xuất `.glb` |
| Chrome hoặc Edge | Cả nhóm | Chạy game, xem DevTools |

## Thư viện trong game

| Nhóm | Thư viện | Phiên bản | Dùng để |
| --- | --- | --- | --- |
| Nền tảng | React | 19.3 | Giao diện |
| | TypeScript | 7.0 | Kiểm tra kiểu, bắt lỗi sớm |
| | Vite | 8.4 | Dev server (tải lại tức thì), build |
| 3D | three.js | 0.187 | Engine 3D |
| | React Three Fiber | 9.8 | Viết cảnh 3D bằng component React |
| | drei | 10.7 | Điều khiển camera, tải model, bóng đổ, môi trường |
| | @react-three/postprocessing | 3.2 | Bloom, tilt-shift (hiệu ứng sa bàn), vignette |
| Giao diện | Tailwind CSS | 4.3 | Style giao diện giấy dó |
| | Motion | 14 | Hiệu ứng mở Sổ, lật thẻ, chuyển cảnh UI |
| | GSAP + @gsap/react | 3.15 | Timeline cho cutscene (1951, 1975) |
| | dnd-kit | 6.3 | Kéo thả: ghép bản đồ, xếp công văn, hộp hồ sơ |
| | Be Vietnam Pro, Lora | 5.3 | Font hỗ trợ đủ tiếng Việt, đóng gói kèm game |
| Dữ liệu | Zustand | 5.1 | Trạng thái game, tự lưu tiến độ |
| | Supabase JS | 2.119 | Gửi log thực nghiệm |
| | Howler.js | 2.2 | Nhạc nền, hiệu ứng âm thanh |

## Cầu nối Blender → game

| Công cụ | Dùng để |
| --- | --- |
| Add-on `tools/blender/hai_trinh_ky_export.py` | Nút "Xuất" trong Blender: mỗi collection thành một file `.glb`, đúng thiết lập (Y-up, áp modifier, giữ custom property) |
| gltfjsx 6.5 (`npm run models`) | Nén model (Draco, texture WebP, gộp mesh) và tự sinh component React có kiểu TypeScript |
| `npm run models:watch` | Artist xuất từ Blender là game trong trình duyệt cập nhật ngay |
| gltf-transform CLI 4.5 | Kiểm tra model: `npx gltf-transform inspect public/models/Ten.glb` |
| Draco decoder trong `public/draco` | Giải nén model không cần mạng |
| [gltf.report](https://gltf.report) | Artist kéo file `.glb` vào trình duyệt để xem và kiểm tra dung lượng |

## Công cụ debug

| Công cụ | Cách mở | Dùng để |
| --- | --- | --- |
| DevPanel | Tự hiện khi `npm run dev` | Nhảy màn, giả lập hoàn thành màn, xóa save |
| leva | Thêm `?debug` vào link | Thanh trượt chỉnh ánh sáng, độ mờ tilt-shift, bloom ngay trong game |
| r3f-perf | Thêm `?debug` vào link | Xem FPS, số draw call, bộ nhớ GPU |
| React DevTools | Extension trình duyệt | Xem state, component |

## Chất lượng mã

| Công cụ | Lệnh | Dùng để |
| --- | --- | --- |
| Vitest | `npm test` | Test logic (EXP, mở thẻ, sáng số) |
| oxlint | `npm run lint` | Bắt lỗi code, lỗi hook React |
| Prettier | `npm run format` | Định dạng code thống nhất |

## Dịch vụ online (gói miễn phí)

| Dịch vụ | Dùng để |
| --- | --- |
| Vercel | Đăng game, mỗi lần push có một link xem thử |
| Supabase | Lưu log thực nghiệm. Tạo bảng bằng `supabase/schema.sql` |

## Kho asset miễn phí (chỉ cho đồ 3D phụ)

| Nguồn | Có gì | Giấy phép |
| --- | --- | --- |
| [Kenney](https://kenney.nl/assets) | Model low-poly, âm thanh UI | CC0 |
| [Quaternius](https://quaternius.com) | Model low-poly: cây, đá, thuyền, nhân vật | CC0 |
| [Poly Pizza](https://poly.pizza) | Tìm model low-poly | Phần lớn CC0 hoặc CC-BY: kiểm tra từng model, CC-BY phải ghi tên tác giả |
| [Poly Haven](https://polyhaven.com) | Texture, HDRI | CC0 |
| [Mixamo](https://www.mixamo.com) | Gắn xương và hoạt ảnh nhân vật (đi, đứng, vẫy tay) | Miễn phí dùng trong game |
| [Freesound](https://freesound.org) | Hiệu ứng âm thanh | Lọc theo CC0 |
| [Pixabay Music](https://pixabay.com/music) | Nhạc nền | Pixabay License |

Ghi nguồn mọi asset tải về vào `art/CREDITS.md`.
