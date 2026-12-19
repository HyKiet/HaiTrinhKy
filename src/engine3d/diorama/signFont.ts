// Font cho chữ 3D trên sa bàn (troika qua drei <Text>), lấy từ @fontsource có sẵn: không tải font từ CDN (máy phòng
// lab có thể offline). Troika 0.52 chỉ nhận MỘT tệp font cho mỗi chữ cộng một font mặc định, mà @fontsource tách Lora
// thành tệp con theo dải mã. Nên: tệp Latin cơ bản làm font mặc định (dò trước), tệp dấu tiếng Việt làm font của chữ.
// Chữ tiếng Việt dựng sẵn (NFC) chỉ cần hai dải này; chữ ngoài hai dải thì troika mới đi tải font dự phòng.
import { configureTextBuilder } from 'troika-three-text'
import loraLatin from '@fontsource/lora/files/lora-latin-600-normal.woff?url'
import loraViet from '@fontsource/lora/files/lora-vietnamese-600-normal.woff?url'

let configured = false

/** Gọi trước khi dựng chữ 3D đầu tiên: đặt Lora Latin làm font mặc định của troika (chỉ đặt được một lần) */
export function ensureSignFont() {
  if (configured) return
  configured = true
  configureTextBuilder({ defaultFontURL: new URL(loraLatin, location.href).href })
}

/** Font của chữ 3D (Lora 600, phần dấu tiếng Việt; phần Latin lấy từ font mặc định) */
export const SIGN_FONT = loraViet

/** Chuẩn hóa NFC để chữ có dấu nằm trọn trong tệp tiếng Việt (chữ ghép dấu rời sẽ rơi vào font dự phòng) */
export const nfc = (s: string) => s.normalize('NFC')
