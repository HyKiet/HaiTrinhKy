import { describe, expect, it } from 'vitest'
import { qualityForRenderer } from './settingsStore'

describe('qualityForRenderer (GDD 8, 15)', () => {
  it('card tích hợp, vẽ bằng CPU → thấp', () => {
    expect(qualityForRenderer('ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe('low')
    expect(qualityForRenderer('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)')).toBe('low')
  })
  it('card rời NVIDIA / AMD → cao', () => {
    expect(qualityForRenderer('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002560) Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe('high')
    expect(qualityForRenderer('ANGLE (AMD, AMD Radeon RX 6600 Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe('high')
  })
  it('không rõ → vừa', () => {
    expect(qualityForRenderer('')).toBe('medium')
    expect(qualityForRenderer('ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe('medium')
    expect(qualityForRenderer('Apple M2')).toBe('medium')
  })
})
