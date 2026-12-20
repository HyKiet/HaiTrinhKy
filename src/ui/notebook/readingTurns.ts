/** Chia phần giải thích của thẻ theo câu. Ưu tiên ngắt ở dấu câu trước giới hạn 40 từ. */
export function readingTurns(text: string): string[] {
  const words = text.trim().split(/\s+/u)
  const turns: string[] = []
  let start = 0
  while (words.length - start > 40) {
    const part = words.slice(start, start + 40)
    const sentence = part.findLastIndex((w) => /[.!?…][”’)]?$/u.test(w))
    const end = sentence >= 0 ? sentence : part.findLastIndex((w) => /[,;:]$/u.test(w))
    const count = end < 0 ? 40 : end + 1
    turns.push(part.slice(0, count).join(' '))
    start += count
  }
  return [...turns, words.slice(start).join(' ')]
}
