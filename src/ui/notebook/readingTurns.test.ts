import { it, expect } from 'vitest'
import { CARDS } from '../../content/cards'
import { readingTurns } from './readingTurns'

it.each(CARDS)('Thẻ $id giữ nguyên văn và giới hạn 40 từ mỗi lượt đọc', ({ text }) => {
  const turns = readingTurns(text)
  expect(turns.join(' ')).toBe(text)
  for (const part of turns) expect(part.split(/\s+/u).length).toBeLessThanOrEqual(40)
})

it('ưu tiên dấu chấm và vẫn tách được câu dài không có dấu', () => {
  const long = Array(41).fill('biển').join(' ')
  expect(readingTurns('Đọc tiếp. ' + long).map((p) => p.split(' ').length)).toEqual([2, 40, 1])
})
