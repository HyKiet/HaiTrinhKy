// Mục Cài đặt (GDD 6): âm lượng nhạc, hiệu ứng và giọng nói NPC, chất lượng đồ họa, cỡ chữ, Chế độ Thư thả (ẩn khi thực nghiệm, GDD 5).
// Dùng chung cho Sổ Hải Trình và màn hình vào game.
import { useGame } from '../../state/gameStore'
import { useSettings, type FontScale, type Quality } from '../../state/settingsStore'
import { sfx } from '../../systems/sfx'

export function SettingsPanel({ relaxed = true }: { relaxed?: boolean }) {
  const g = useGame()
  const st = useSettings()
  return (
    <div className="archive-settings grid gap-3">
      <label className="flex items-center justify-between gap-2">
        Nhạc
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={st.musicVolume}
          onChange={(e) => st.setMusicVolume(Number(e.target.value))}
        />
      </label>
      <label className="flex items-center justify-between gap-2">
        Hiệu ứng
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={st.sfxVolume}
          onChange={(e) => st.setSfxVolume(Number(e.target.value))}
          onPointerUp={() => sfx('stamp')}
        />
      </label>
      <label className="flex items-center justify-between gap-2">
        Giọng nói
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={st.voiceVolume}
          onChange={(e) => st.setVoiceVolume(Number(e.target.value))}
          aria-label="Âm lượng giọng nói nhân vật (kéo về 0 để tắt)"
        />
      </label>
      <label className="flex items-center justify-between gap-2">
        Đồ họa
        <select
          value={st.quality}
          onChange={(e) => st.setQuality(e.target.value as Quality)}
          className="rounded border border-muc/30 bg-transparent px-1"
        >
          <option value="low">Thấp (máy yếu)</option>
          <option value="medium">Vừa</option>
          <option value="high">Cao</option>
        </select>
      </label>
      <label className="flex items-center justify-between gap-2">
        Cỡ chữ
        <select
          value={st.fontScale}
          onChange={(e) => st.setFontScale(Number(e.target.value) as FontScale)}
          className="rounded border border-muc/30 bg-transparent px-1"
        >
          <option value={1}>Vừa</option>
          <option value={1.125}>Lớn</option>
          <option value={1.25}>Rất lớn</option>
        </select>
      </label>
      {/* GDD 5: link thực nghiệm ẩn nút Chế độ Thư thả */}
      {relaxed && !g.isExperimentMode && (
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1" checked={g.isRelaxedMode} onChange={(e) => g.setRelaxedMode(e.target.checked)} />
          <span>Chế độ Thư thả: tắt đồng hồ đếm ngược, máy phát tự quay, băng chuyền chậm lại. Nội dung học giữ nguyên.</span>
        </label>
      )}
    </div>
  )
}
