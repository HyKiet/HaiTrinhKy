// Bộ nhớ tạm thay localStorage khi chạy test (Node không có localStorage).
const memory = new Map<string, string>()
export const memoryStorage = {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
  removeItem: (k: string) => void memory.delete(k),
}

/** localStorage của trình duyệt, hoặc bộ nhớ tạm khi chạy test (Node 26 có localStorage giả nhưng không dùng được). */
export const browserStorage = () => (typeof window !== 'undefined' && typeof localStorage !== 'undefined' ? localStorage : memoryStorage)
