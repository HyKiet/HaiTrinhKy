# Lồng tiếng AI cho NPC (ElevenLabs)

Giọng nói được **tạo trước** thành file mp3 rồi đi kèm game. Lúc chơi game không gọi mạng ra ngoài, không cần khóa
API. Câu nào chưa có file thì khung thoại im lặng như trước, nên thiếu giọng không làm hỏng game.

| Phần | File |
|---|---|
| Cấu hình giọng từng nhân vật, model, thẻ cảm xúc | `src/content/voices.ts` |
| Danh sách câu cần lồng tiếng | `src/content/voiceLines.ts` |
| Tên file của một câu (mã băm người nói + biểu cảm + chữ) | `src/systems/voiceKey.ts` |
| Phát giọng, hạ nhạc nền khi đang nói | `src/systems/voice.ts`, `src/systems/audio.ts` |
| Nối vào khung thoại | `src/ui/dialogue/DialogueBox.tsx` |
| Thanh "Giọng nói" trong Cài đặt (kéo về 0 là tắt) | `src/ui/settings/SettingsPanel.tsx` |
| Script tạo giọng | `scripts/voice-gen.mjs` |
| File sinh ra | `public/audio/voice/*.mp3`, `public/audio/voice/manifest.json` |

## Ai được lồng tiếng

Hiện chỉ Màn mở đầu và Chương 1 dẫn truyện bằng khung thoại (`NARRATED_SCENES`), nên chỉ cần 2 giọng:
**Sổ Hải Trình** (`narrator`) và **Cai thuyền** (`caiThuyen`). Các chương sau chuyển sang khung thoại thì tạo thêm
giọng cho Kỹ thuật viên, Chuyên viên văn khố, Khảo sát viên trẻ, Đại diện phản biện. Mô tả giọng đã có sẵn.

**Thực tập sinh không lồng tiếng** (`voiced: false`). Đó là nhân vật của người chơi, có 4 avatar tự chọn và không
rõ giới tính, nên một giọng cố định dễ lệch với avatar đã chọn. Muốn đổi thì nhóm quyết định rồi sửa `voices.ts`.

## Làm một lần: tạo tài khoản và giọng

Mỗi bước dưới đây do người trong nhóm tự làm trên trang ElevenLabs. Không gửi khóa API vào chat hay commit lên git.

1. Đăng ký tại elevenlabs.io. Gói Free có 10.000 credit mỗi tháng, đủ cho trọn bộ Màn mở đầu và Chương 1
   (khoảng 2.400 credit một lần tạo). Muốn dùng giọng trong sản phẩm công khai thì đọc điều khoản của gói:
   gói Free yêu cầu ghi nguồn ElevenLabs.
2. Tạo khóa API: Profile → API Keys → Create. Chỉ cần quyền Text to Speech.
3. Ở gốc repo, tạo file `.env` (đã nằm trong `.gitignore`) với một dòng:
   ```
   ELEVENLABS_API_KEY=sk_...
   ```
   **Không** đặt tên bắt đầu bằng `VITE_`: biến đó sẽ bị Vite đưa vào bản build gửi cho người chơi.
4. Tạo giọng: Voices → Add a new voice → **Voice Design**. Dán mô tả `design` của nhân vật trong
   `src/content/voices.ts`, chọn mẫu Preview tiếng Việt nghe tự nhiên nhất, rồi Save. Đặt tên giọng theo nhân vật.
   Muốn nghe thử bằng câu thật thì dán một câu thoại của nhân vật đó vào ô Preview text.
5. Bấm vào giọng vừa lưu → Copy voice ID → dán vào trường `voiceId` của nhân vật đó trong `voices.ts`.

## Mỗi lần sửa câu thoại: tạo lại giọng

```
node scripts/voice-gen.mjs --dry-run   # xem bao nhiêu câu, bao nhiêu credit; không gọi API
node scripts/voice-gen.mjs             # tạo các câu còn thiếu
```

Script chỉ tạo câu chưa có file. Tên file là mã băm của người nói + biểu cảm + chữ, nên sửa một chữ trong câu thì
câu đó tự thành câu mới cần tạo, còn file cũ được báo là "không còn dùng" (script không tự xóa).

Toàn bộ lời thoại hiện là **bản nháp `TODO(su)`**. Nên chờ duyệt văn phong xong mới tạo giọng cho bản thực nghiệm,
nếu không sẽ tốn credit tạo lại. Tạo thử vài câu để chọn giọng thì không sao.

Tùy chọn khác:

| Lệnh | Làm gì |
|---|---|
| `--only=caiThuyen` | Chỉ tạo câu của một người nói |
| `--force` | Tạo lại cả câu đã có (sau khi đổi giọng, đổi model) |
| `--no-tags` | Không chèn thẻ cảm xúc như `[worried]` trước câu |

Nghe lại file trong `public/audio/voice/` rồi chơi thử. Câu nào đọc sai dấu, sai nhịp: chạy lại riêng câu đó bằng
cách xóa file mp3 của nó rồi chạy script lần nữa (mỗi lần tạo cho kết quả hơi khác nhau).

## Model và chất lượng

- `eleven_v3` (mặc định): tự nhiên nhất, hỗ trợ tiếng Việt, hiểu thẻ cảm xúc trong ngoặc vuông. 1 credit mỗi ký tự.
  `stability` chỉ nhận 0 (biểu cảm nhiều), 0.5 hoặc 1 (đều đều).
- `eleven_flash_v2_5`: rẻ bằng nửa, nhanh, hỗ trợ tiếng Việt, kém tự nhiên hơn, không hiểu thẻ cảm xúc.
- Đổi model ở `VOICE_MODEL` trong `voices.ts` rồi chạy `--force`.
- Thẻ cảm xúc ghép theo biểu cảm chân dung (`EXPRESSION_TAGS`): `worried` → `[worried]`, `proud` → `[proudly]`.
  Nếu giọng tiếng Việt đọc thành tiếng chữ trong ngoặc, chạy lại với `--no-tags`.

## Lưu ý cho thực nghiệm

Giọng nói thêm một kênh tiếp nhận (nghe + đọc) so với bản chỉ có chữ. Nếu khóa luận so sánh với nhóm đối chứng
hoặc dùng số liệu của các buổi chơi trước khi có giọng, nhóm cần thống nhất: mọi người chơi đều có giọng, hay
tắt giọng ở link thực nghiệm. Hiện code để giọng chạy ở mọi chế độ; người chơi tự kéo thanh "Giọng nói" về 0
nếu muốn tắt.
