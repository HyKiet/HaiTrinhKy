// Trang xem thử kho 3D phụ: http://localhost:5173/?gallery
import { Leva } from 'leva'
import { GalleryScene } from '../scenes3d/Gallery'
import { useLibrary } from '../scenes3d/useLibrary'
import { SandTable } from '../engine3d/SandTable'

export function GalleryPage() {
  const { packs, pack, setPack, palette, setPalette, items } = useLibrary()
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#1c1814] font-sans">
      <SandTable>
        <GalleryScene key={pack + palette} items={items} palette={palette} />
      </SandTable>
      <Leva hidden={!new URLSearchParams(location.search).has('debug')} collapsed />
      <div className="paper absolute top-4 left-4 max-w-sm rounded-lg p-4 text-muc shadow-lg">
        <h1 className="font-serif text-lg font-semibold">Kho 3D phụ</h1>
        {packs.length === 0 ? (
          <p className="mt-1 text-sm">
            Kho trống. Giải nén gói tải về vào <code>art/library/&lt;ten-goi&gt;/</code> rồi chạy <code>npm run library</code>.
          </p>
        ) : (
          <>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
              <select
                value={pack}
                onChange={(e) => setPack(e.target.value)}
                className="rounded border border-muc/30 bg-transparent px-1 py-0.5"
              >
                {packs.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={palette} onChange={(e) => setPalette(e.target.checked)} /> Đổi màu theo bảng màu
              </label>
            </div>
            <p className="mt-2 text-sm">
              {items.length} model{items.length > 64 ? ' (hiện 64 cái đầu)' : ''}. Dùng trong code:
            </p>
            <code className="mt-1 block rounded bg-muc/10 px-2 py-1 text-xs">&lt;LibraryModel src="{pack}/ten_model" /&gt;</code>
          </>
        )}
      </div>
    </div>
  )
}
