import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DialogueLine } from '../contracts/dialogue'
import { currentLine, dialogueOpen, useDialogue } from './dialogueStore'

const d = () => useDialogue.getState()
const line = (text: string): DialogueLine => ({ speaker: 'caiThuyen', text })

beforeEach(() => d().clear())

describe('hàng đợi khung thoại (ADR-0002)', () => {
  it('ban đầu đóng', () => {
    expect(dialogueOpen(d())).toBe(false)
    expect(currentLine(d())).toBeNull()
  })

  it('say rồi next đi qua từng lượt, hết lượt thì đóng và gọi onDone đúng một lần', () => {
    const done = vi.fn()
    d().say([line('một'), line('hai')], done)
    expect(dialogueOpen(d())).toBe(true)
    expect(currentLine(d())?.text).toBe('một')
    d().next()
    expect(currentLine(d())?.text).toBe('hai')
    expect(done).not.toHaveBeenCalled()
    d().next()
    expect(dialogueOpen(d())).toBe(false)
    expect(done).toHaveBeenCalledTimes(1)
    d().next()
    expect(done).toHaveBeenCalledTimes(1)
  })

  it('skip đóng khung và vẫn gọi onDone; clear thì không gọi', () => {
    const skipped = vi.fn()
    d().say([line('một'), line('hai')], skipped)
    d().skip()
    expect(dialogueOpen(d())).toBe(false)
    expect(skipped).toHaveBeenCalledTimes(1)

    const cleared = vi.fn()
    d().say(line('ba'), cleared)
    d().clear()
    expect(dialogueOpen(d())).toBe(false)
    expect(cleared).not.toHaveBeenCalled()
  })

  it('say lượt rỗng thì không mở khung, gọi onDone ngay', () => {
    const done = vi.fn()
    d().say([line('  ')], done)
    expect(dialogueOpen(d())).toBe(false)
    expect(done).toHaveBeenCalledTimes(1)
  })

  it('say mới thay hội thoại cũ, bắt đầu lại từ lượt đầu', () => {
    d().say([line('một'), line('hai')])
    d().next()
    d().say(line('mới'))
    expect(currentLine(d())?.text).toBe('mới')
  })
})
