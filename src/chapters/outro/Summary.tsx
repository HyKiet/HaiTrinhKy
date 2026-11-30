// Màn kết (GDD 4 "Màn kết"): Tổng kết và Thẻ Căn Cước Hải Trình, rồi lời cam kết.
// Thực nghiệm (?code=): ẩn bảng xếp hạng và chia sẻ (GDD 9).
// TODO(ui): danh hiệu cá nhân hóa theo lối chơi, mã QR dẫn tới Kho Tư Liệu Thật, xuất ảnh thẻ.
import { useState } from 'react'
import { CARD_COUNT } from '../../contracts/ids'
import { PLEDGE_MAX, pledgeAllowed } from '../../content/pledge'
import { BADGES, rankOf } from '../../content/progression'
import { STAKES, useCh1 } from '../../state/ch1Store'
import { useGame } from '../../state/gameStore'
import type { ActivityProps } from '../../ui/activity/types'
import { ArchiveDesk, ArchiveHeader, StampButton } from '../../ui/kit/parts'

export function Summary({ def }: ActivityProps) {
  const g = useGame()
  const planted = useCh1((s) => s.planted.length)
  const rank = rankOf(g.exp)
  return (
    <ArchiveDesk>
      <ArchiveHeader kicker="Phòng Lưu trữ · 2026" title="Thẻ Căn Cước Hải Trình" />
      <div className="mx-auto max-w-2xl px-5 pb-10">
        <section className="paper rounded-2xl p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muc/60">Mã người chơi</p>
              <p className="font-serif text-xl font-semibold">{g.sessionCode ?? 'Chơi tự do'}</p>
            </div>
            <p className="font-serif text-6xl font-bold text-trien" aria-label={`Xếp hạng ${rank}`}>
              {rank}
            </p>
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg bg-muc/5 p-3">
              <dt className="text-sm text-muc/60">Cọc mốc</dt>
              <dd className="font-serif text-2xl font-semibold">
                {planted}/{STAKES}
              </dd>
            </div>
            <div className="rounded-lg bg-muc/5 p-3">
              <dt className="text-sm text-muc/60">Thẻ Di Sản</dt>
              <dd className="font-serif text-2xl font-semibold">
                {g.unlockedCards.length}/{CARD_COUNT}
              </dd>
            </div>
            <div className="rounded-lg bg-muc/5 p-3">
              <dt className="text-sm text-muc/60">EXP</dt>
              <dd className="font-serif text-2xl font-semibold">{g.exp}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-muc/60">Huy hiệu</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {g.badges.map((b) => (
              <li key={b} className="rounded-full bg-trien/10 px-3 py-1 text-sm font-semibold text-trien">
                {BADGES[b]}
              </li>
            ))}
            <li className="rounded-full bg-trien/10 px-3 py-1 text-sm font-semibold text-trien">{BADGES['nguoi-ghi-hai-trinh']}</li>
          </ul>
        </section>
        <div className="mt-5 flex justify-end gap-2">
          {!g.isExperimentMode && <span className="mr-auto self-center text-sm text-giay/60">Bảng xếp hạng, chia sẻ thẻ: TODO</span>}
          <StampButton onClick={() => g.completeActivity({ activityId: def.id })}>Tiếp tục</StampButton>
        </div>
      </div>
    </ArchiveDesk>
  )
}

/** GDD 4: lời cam kết tối đa 140 ký tự, có bộ lọc từ ngữ, mặc định riêng tư. */
export function Pledge({ def }: ActivityProps) {
  const [text, setText] = useState('')
  const ok = text.trim().length > 0 && pledgeAllowed(text)
  const experiment = useGame((s) => s.isExperimentMode)
  const stamp = () => {
    // Chữ tự do có thể chứa thông tin cá nhân: buổi thực nghiệm không lưu (GDD 9: không thu thập thông tin định danh)
    if (!experiment && typeof localStorage !== 'undefined') localStorage.setItem('htk-pledge', text.trim())
    useGame.getState().completeActivity({ activityId: def.id })
  }
  return (
    <ArchiveDesk>
      <ArchiveHeader kicker="Màn kết" title="Lời cam kết của bạn" />
      <div className="mx-auto max-w-2xl px-5">
        <section className="paper rounded-2xl p-6 shadow-2xl">
          <label htmlFor="pledge" className="font-serif text-lg font-semibold">
            Viết tiếp hải trình bằng một câu của chính bạn
          </label>
          <textarea
            id="pledge"
            maxLength={PLEDGE_MAX}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            className="mt-3 w-full rounded-lg border border-muc/30 bg-white/70 p-3 text-lg"
          />
          <p className="text-right text-sm text-muc/60">
            {text.length}/{PLEDGE_MAX}
          </p>
          <p className="mt-2 text-sm text-muc/70">
            {experiment ? 'Lời cam kết chỉ để bạn tự viết cho mình, game không lưu lại.' : 'Lời cam kết được lưu riêng tư trên máy này.'} Đừng ghi
            tên hay thông tin cá nhân.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => useGame.getState().completeActivity({ activityId: def.id })} className="px-4 text-sm underline">
              Bỏ qua
            </button>
            <StampButton disabled={!ok} onClick={stamp}>
              Đóng dấu cam kết
            </StampButton>
          </div>
        </section>
      </div>
    </ArchiveDesk>
  )
}
