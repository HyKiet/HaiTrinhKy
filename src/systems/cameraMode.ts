// Cờ bật bản thử góc thứ ba (GDD 14, ADR-0004). Mặc định tắt: cảnh cận cảnh dùng máy quay 3/4 như GDD 3 hiện hành.

/** Bản thử góc thứ ba có đang bật không (URL có ?camera=tpp) */
export const thirdPersonEnabled = () => typeof location !== 'undefined' && new URLSearchParams(location.search).get('camera') === 'tpp'
