import { describe, expect, it } from 'vitest'
import { cameraParam, thirdPersonEnabled, thirdPersonFor } from './cameraMode'

describe('cameraMode (GDD 14, 15)', () => {
  it('đọc cờ ?camera=', () => {
    expect(cameraParam('?camera=tpp')).toBe('tpp')
    expect(cameraParam('?camera=34')).toBe('34')
    expect(cameraParam('?camera=xyz')).toBeNull()
    expect(cameraParam('')).toBeNull()
  })
  it('không có cờ thì theo mặc định của cảnh', () => {
    expect(thirdPersonEnabled(false, '')).toBe(false)
    expect(thirdPersonEnabled(true, '')).toBe(true)
  })
  it('cờ URL thắng mặc định của cảnh', () => {
    expect(thirdPersonEnabled(true, '?camera=34')).toBe(false)
    expect(thirdPersonEnabled(false, '?camera=tpp')).toBe(true)
  })
  it('cảnh mẫu 1B mặc định góc thứ ba, cảnh khác giữ 3/4', () => {
    expect(thirdPersonFor('ch1.markers', '')).toBe(true)
    expect(thirdPersonFor('ch2.storm', '')).toBe(false)
    expect(thirdPersonFor(null, '')).toBe(false)
    expect(thirdPersonFor('ch1.markers', '?camera=34')).toBe(false)
  })
})
