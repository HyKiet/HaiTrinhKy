// Lời cam kết ở màn kết (GDD 4): tối đa 140 ký tự, có bộ lọc từ ngữ, mặc định riêng tư.
export const PLEDGE_MAX = 140
// TODO(noi-dung): danh sách từ cần lọc do nhóm thống nhất.
const BLOCKED: string[] = []
export const pledgeAllowed = (text: string) => !BLOCKED.some((w) => text.toLowerCase().includes(w))
