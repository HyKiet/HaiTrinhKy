// Kiểu tối thiểu cho troika-three-text (gói đi kèm @react-three/drei, không có file kiểu riêng).
declare module 'troika-three-text' {
  /** Đặt cấu hình chung cho mọi chữ troika; phải gọi trước khi dựng chữ đầu tiên */
  export function configureTextBuilder(config: { defaultFontURL?: string | null; unicodeFontsURL?: string | null; sdfGlyphSize?: number; useWorker?: boolean }): void
}
