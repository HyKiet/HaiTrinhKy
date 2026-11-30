// Phiên chơi và chế độ thực nghiệm (GDD 5 "Chế độ Thư thả", GDD 8 "Dữ liệu game tự ghi", GDD 9).
//
// - Link thực nghiệm ?code=A123: isExperimentMode = true. Game khóa độ khó tiêu chuẩn, ẩn Chế độ Thư thả,
//   tắt bảng xếp hạng và chia sẻ. Không phụ thuộc server, nên phòng lab mất mạng vẫn đúng.
// - Tiến độ lưu theo từng mã (htk-save:<mã>): máy phòng lab dùng chung, người sau mở link với mã mới
//   sẽ bắt đầu từ đầu, không chơi tiếp save của người trước.
// - Mã thực nghiệm giữ trong sessionStorage của tab: tải lại trang vẫn đúng mã, đóng tab là hết.
// - ?lab=reset: người điều phối dọn hết save trên máy giữa các lượt (log chưa gửi vẫn giữ lại để gửi).

export interface SessionContext {
  /** Mã ẩn danh. null khi chơi tự do chưa có mã. */
  code: string | null
  isExperimentMode: boolean
  /** Khóa localStorage của tiến độ */
  saveKey: string
  /** Mã ghi vào cột session_code của log: mã thật, hoặc mã tự sinh khi chơi tự do */
  logCode: string
}

const CODE_RE = /^[A-Z0-9-]{2,32}$/
export const SAVE_PREFIX = 'htk-save:'
const TAB_CODE_KEY = 'htk-experiment-code'
const ANON_KEY = 'htk-anon-id'

export const normalizeCode = (raw: string | null | undefined): string | null => {
  const c = (raw ?? '').trim().toUpperCase()
  return CODE_RE.test(c) ? c : null
}

interface Stores {
  local: Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'> | null
  tab: Pick<Storage, 'getItem' | 'setItem'> | null
}

const randomId = () => 'AN' + Math.random().toString(36).slice(2, 8).toUpperCase()

/** Đọc phiên từ URL và bộ nhớ trình duyệt. Tách khỏi `window` để test được. */
export function readSession(search: string, stores: Stores): SessionContext {
  const params = new URLSearchParams(search)
  if (params.get('lab') === 'reset' && stores.local) clearSaves(stores.local)

  const fromUrl = normalizeCode(params.get('code'))
  if (fromUrl) stores.tab?.setItem(TAB_CODE_KEY, fromUrl)
  const code = fromUrl ?? normalizeCode(stores.tab?.getItem(TAB_CODE_KEY))

  if (code) return { code, isExperimentMode: true, saveKey: SAVE_PREFIX + code, logCode: code }

  let anon = stores.local?.getItem(ANON_KEY) ?? null
  if (!anon) {
    anon = randomId()
    stores.local?.setItem(ANON_KEY, anon)
  }
  return { code: null, isExperimentMode: false, saveKey: SAVE_PREFIX + 'free', logCode: anon }
}

export function clearSaves(local: NonNullable<Stores['local']>) {
  const keys: string[] = []
  for (let i = 0; i < local.length; i++) {
    const k = local.key(i)
    if (k?.startsWith(SAVE_PREFIX)) keys.push(k)
  }
  for (const k of keys) local.removeItem(k)
}

const hasWindow = typeof window !== 'undefined' && typeof localStorage !== 'undefined'

/** Phiên của lần mở game này. Trong test (không có window) là phiên tự do. */
export const SESSION: SessionContext = hasWindow
  ? readSession(location.search, { local: localStorage, tab: sessionStorage })
  : { code: null, isExperimentMode: false, saveKey: SAVE_PREFIX + 'test', logCode: 'TEST' }
