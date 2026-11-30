import { describe, expect, it } from 'vitest'
import { sceneDef } from '../content/scenes'
import { ASSIST, hintLevelFor, shouldAutoResolve } from './assist'
import { availableActivities, isSceneComplete } from './flow'
import { clearSaves, normalizeCode, readSession, SAVE_PREFIX } from './session'
import { buildRow, QUEUE_KEY, TelemetryQueue } from './telemetry'

const mem = () => {
  const m = new Map<string, string>()
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    key: (i: number) => [...m.keys()][i] ?? null,
    get length() {
      return m.size
    },
    m,
  }
}

describe('thứ tự hoạt động (GDD 3, 4)', () => {
  const ch1 = sceneDef('ch1')
  it('Chương 1: A trước, rồi tự chọn B hoặc C, cuối cùng ghép Toàn đồ', () => {
    expect(availableActivities(ch1, [])).toEqual(['ch1.voyage'])
    expect(availableActivities(ch1, ['ch1.voyage'])).toEqual(['ch1.markers', 'ch1.reef'])
    expect(availableActivities(ch1, ['ch1.voyage', 'ch1.reef'])).toEqual(['ch1.markers'])
    expect(availableActivities(ch1, ['ch1.voyage', 'ch1.reef', 'ch1.markers'])).toEqual(['ch1.map1838'])
    expect(isSceneComplete(ch1, ['ch1.voyage', 'ch1.reef', 'ch1.markers', 'ch1.map1838'])).toBe(true)
  })
  it('Chương 2 đi thẳng một mạch', () => {
    expect(availableActivities(sceneDef('ch2'), ['ch2.station'])).toEqual(['ch2.storm'])
  })
})

describe('gợi ý và Auto-resolve (GDD 5)', () => {
  it('10 giây gợi ý cấp 1, 20 giây cấp 2', () => {
    expect(hintLevelFor(9_999)).toBe(0)
    expect(hintLevelFor(ASSIST.hintLevel1Ms)).toBe(1)
    expect(hintLevelFor(ASSIST.hintLevel2Ms)).toBe(2)
  })
  it('sai hoặc nhận gợi ý QUÁ 3 lần thì hải âu làm giúp', () => {
    expect(shouldAutoResolve(3, 0)).toBe(false)
    expect(shouldAutoResolve(4, 0)).toBe(true)
    expect(shouldAutoResolve(2, 2)).toBe(true)
  })
})

describe('phiên chơi và chế độ thực nghiệm (GDD 5, 8, 9)', () => {
  it('link ?code= bật thực nghiệm, mã chuẩn hóa, save riêng theo mã', () => {
    const s = readSession('?code=a123', { local: mem(), tab: mem() })
    expect(s).toMatchObject({ code: 'A123', isExperimentMode: true, saveKey: SAVE_PREFIX + 'A123', logCode: 'A123' })
  })
  it('tải lại trang trong cùng tab (mất ?code= trên URL) vẫn giữ mã thực nghiệm', () => {
    const tab = mem()
    readSession('?code=B7', { local: mem(), tab })
    expect(readSession('', { local: mem(), tab }).code).toBe('B7')
  })
  it('máy dùng chung: người sau mở link mã khác thì không dùng save của người trước', () => {
    const local = mem()
    const a = readSession('?code=A1', { local, tab: mem() })
    const b = readSession('?code=A2', { local, tab: mem() })
    expect(a.saveKey).not.toBe(b.saveKey)
  })
  it('chơi tự do: không phải thực nghiệm, mã log tự sinh và giữ ổn định', () => {
    const local = mem()
    const s1 = readSession('', { local, tab: mem() })
    const s2 = readSession('', { local, tab: mem() })
    expect(s1.isExperimentMode).toBe(false)
    expect(s1.code).toBeNull()
    expect(s1.logCode).toBe(s2.logCode)
  })
  it('mã sai định dạng bị bỏ qua; ?lab=reset dọn hết save nhưng giữ hàng đợi log', () => {
    expect(normalizeCode('a b')).toBeNull()
    const local = mem()
    local.setItem(SAVE_PREFIX + 'A1', '{}')
    local.setItem(QUEUE_KEY, '[1]')
    readSession('?lab=reset', { local, tab: mem() })
    expect(local.getItem(SAVE_PREFIX + 'A1')).toBeNull()
    expect(local.getItem(QUEUE_KEY)).toBe('[1]')
    clearSaves(local)
  })
})

describe('log thực nghiệm (GDD 8)', () => {
  it('một dòng log có đúng các cột của bảng telemetry_logs', () => {
    const row = buildRow('hint_shown', { level: 1 }, 'ch1.voyage', 'A123', 'sess', new Date('2026-12-01T00:00:00Z'))
    expect(Object.keys(row).sort()).toEqual(
      ['activity_id', 'client_timestamp', 'event_name', 'id', 'payload', 'session_code', 'session_id', 'synced'].sort(),
    )
    expect(row).toMatchObject({ session_code: 'A123', event_name: 'hint_shown', activity_id: 'ch1.voyage', synced: false })
    expect(row.id).toMatch(/^[0-9a-f-]{36}$/)
  })
  it('hàng đợi giữ log qua lần mở lại trang và chỉ bỏ những dòng đã gửi', () => {
    const store = mem()
    const q = new TelemetryQueue(store)
    const a = buildRow('activity_start', {}, 'ch1.voyage', 'A', 's')
    const b = buildRow('activity_start', {}, 'ch1.reef', 'A', 's')
    q.push(a)
    q.push(b)
    q.save()
    const reopened = new TelemetryQueue(store)
    expect(reopened.size).toBe(2)
    reopened.drop(new Set([a.id]))
    expect(new TelemetryQueue(store).peek().map((r) => r.id)).toEqual([b.id])
  })
})
