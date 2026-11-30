# Hải Trình Ký

Game giáo dục 3D + 2D chạy trên trình duyệt về chủ quyền Hoàng Sa – Trường Sa. Khóa luận tốt nghiệp.

- Thiết kế: `design/gdd/hai-trinh-ky-gdd.md` (bản sao GDD trên Google Docs) và `design/gdd/systems-index.md` (hệ thống nào nằm ở file nào, đã làm tới đâu).
- Repo dùng bộ agent và skill [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) trong `.claude/`. Mở Claude Code **tại thư mục này** (thư mục có `CLAUDE.md`) để hook và quy tắc được nạp. Hook cần Git Bash và Python 3 (`python` trên PATH).

## Bắt đầu

```bash
npm install          # cài thư viện, tự chép Draco decoder vào public/draco
npm run dev          # mở http://localhost:5173
```

| Link | Mở gì |
| --- | --- |
| `http://localhost:5173/?scene=ch1` | Vào thẳng một màn (`intro`, `ch1`…`ch4`, `outro`) |
| `http://localhost:5173/?activity=ch1.markers` | Vào thẳng một hoạt động (chỉ bản dev). Mã hoạt động ở `src/content/scenes.ts` |
| `?code=A123` | Link thực nghiệm: gán mã người chơi, khóa Chế độ Thư thả, tắt bảng xếp hạng và chia sẻ, tiến độ lưu riêng theo mã |
| `?lab=reset` | Người điều phối dọn hết tiến độ trên máy giữa hai lượt (log chưa gửi vẫn giữ để gửi) |
| `?cinematic`, `?cam=x,z,hướng,ngẩng` | Ẩn thẻ hướng dẫn, đặt camera tùy ý (chụp ảnh, quay video) |
| `http://localhost:5173/?gallery` | Xem kho 3D phụ |
| `?debug` | Thêm vào bất kỳ link nào: thanh chỉnh ánh sáng, đồng hồ FPS |

## Điều khiển khoảnh khắc đặt chân (góc nhìn thứ nhất)

Kéo chuột (hoặc kéo ngón tay) để nhìn, bấm mặt đất để đi tới đó, bấm biểu tượng nổi để đi tới và tương tác. Người quen bàn phím: **W A S D** đi, **Shift** chạy, **E** tương tác. **Tab** mở Sổ Hải Trình.

## Lệnh

| Lệnh | Làm gì |
| --- | --- |
| `npm run dev` | Chạy game, tự tải lại khi sửa code. Máy khác cùng mạng mở được qua IP |
| `npm run maps` | Dựng lại map từ code Blender (`tools/blender/maps/`) và đưa vào game. `npm run maps ch1` chỉ dựng một map |
| `npm run models` | Chuyển mọi file `art/models/*.glb` thành model nén + component React |
| `npm run models:watch` | Như trên, tự chạy lại mỗi khi Blender xuất file mới |
| `npm run library` | Nhập kho 3D phụ từ `art/library/` (xem bên dưới) |
| `npm test` | Chạy test |
| `npm run test:play` | Chơi thử tự động trọn game bằng Chrome qua link thực nghiệm: cố tình sai, bỏ qua và xem Trang Tưởng niệm, kiểm tra log và máy dùng chung (cần `npm run dev` đang chạy; đặt `SHOTS=thư-mục` để chụp ảnh từng bước) |
| `npm run lint` | Kiểm tra lỗi code |
| `npm run build` | Build bản đăng web vào `dist/` |

## Thêm model miễn phí từ mạng

1. Tải gói (ví dụ [Kenney Nature Kit](https://kenney.nl/assets/nature-kit), [Kenney Pirate Kit](https://kenney.nl/assets/pirate-kit): bấm Download, chọn "Continue without donating").
2. Giải nén vào `art/library/<ten-goi>/`, ví dụ `art/library/kenney-nature/`. Để nguyên cấu trúc thư mục của gói.
3. Chạy `npm run library`. Model FBX/OBJ được Blender tự đổi sang GLB, rồi nén. Chạy lại chỉ xử lý file mới.
4. Mở `?gallery` để xem, đối chiếu màu khi bật/tắt "Đổi màu theo bảng màu", rồi dùng: `<LibraryModel src="kenney-nature/tree_palm" />`.
5. Ghi nguồn vào `art/CREDITS.md`.

Gói gốc trong `art/library/` không đưa lên Git (nặng). Bản đã nén trong `public/library/` thì có.

## Thư mục

```
.claude/              Claude Code Game Studios: agent, skill, hook, quy tắc
project.yaml          cấu hình CCGS cho dự án (engine Web, nhịp sprint, FPS mục tiêu)
design/gdd/           bản sao GDD + systems-index.md
art/
  blender/            file .blend (map dựng bằng code + của artist)
  models/             .glb xuất từ Blender (đầu vào của npm run models)
  library/            gói 3D tải về, chưa xử lý (không lên Git)
docs/
  TOOLS.md            danh sách công cụ, thư viện, nguồn asset
  BLENDER-PIPELINE.md hướng dẫn artist xuất model
  MAP-DESIGN.md       bố cục map từng chương, quy ước tên
  architecture/       quyết định kiến trúc (ADR)
  archive/            tài liệu cũ (vòng chơi prototype Chương 1)
public/
  models/             model đã nén, game tải ở đây (tự sinh)
  library/            kho 3D phụ đã nén + manifest.json (tự sinh)
  draco/              bộ giải nén Draco (tự sinh)
  audio/music, sfx    nhạc và hiệu ứng (.webm và .mp3)
scripts/              chuyển model, dựng map, nhập kho, chơi thử tự động
src/
  app/                App, ActivityHost (chọn sa bàn / góc nhìn thứ nhất / bàn 2D theo hoạt động)
  contracts/          hợp đồng chung: mã định danh, GameState, sự kiện log (GDD mục 8)
  content/            nội dung GDD dạng dữ liệu: 6 màn, hoạt động, 18 thẻ, EXP, nội dung từng chương
  chapters/           mini-game thật của từng hoạt động; registry.tsx liệt kê hoạt động đã làm xong
  engine3d/           sa bàn, góc nhìn thứ nhất, mặt nước, hậu kỳ, bảng màu; interaction/ (click_, slot_, prop_)
  scenes3d/           cảnh 3D từng màn
  models/             component model + điểm mốc map (tự sinh, đừng sửa tay)
  ui/                 kit giấy dó, HUD, Sổ Hải Trình, mini-game dùng chung, bản dựng tạm ActivityStub
  state/              gameStore (GameState), cài đặt, store riêng từng chương
  systems/            phiên chơi và chế độ thực nghiệm, thứ tự hoạt động, gợi ý, log, âm thanh
  dev/                DevPanel, trang xem kho 3D
supabase/schema.sql   bảng telemetry_logs
tools/blender/        add-on xuất model, script chuyển định dạng, script dựng map
```

Hoạt động chưa có mini-game thật hiện **bản dựng tạm** đúng mô tả GDD (nút "Làm đúng", "Thử làm sai"), để cả game chơi
xuyên suốt được và log, gợi ý, Auto-resolve chạy thật. Làm xong mini-game nào thì thêm vào `src/chapters/registry.tsx`.

## Log thực nghiệm

1. Tạo project Supabase miễn phí, chạy `supabase/schema.sql` trong SQL Editor (bảng `telemetry_logs` theo GDD mục 8).
2. Chép `.env.example` thành `.env.local`, điền URL và anon key.
3. Không có `.env.local` thì game vẫn chạy, log chỉ nằm trong máy.
