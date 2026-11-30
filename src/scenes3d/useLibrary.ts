import { useEffect, useState } from 'react'

export interface LibraryItem {
  pack: string
  name: string
  src: string
  kb: number
}

/** Tải danh sách kho 3D phụ (public/library/manifest.json) và giữ gói đang chọn. */
export function useLibrary() {
  const [all, setAll] = useState<LibraryItem[]>([])
  const [pack, setPack] = useState('')
  const [palette, setPalette] = useState(true)
  useEffect(() => {
    fetch('/library/manifest.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((items: LibraryItem[]) => {
        setAll(items)
        if (items.length) setPack(items[0].pack)
      })
      .catch(() => setAll([]))
  }, [])
  const packs = [...new Set(all.map((i) => i.pack))]
  // ?gallery&q=palm : chỉ hiện model có tên chứa "palm"
  const q = new URLSearchParams(location.search).get('q')?.toLowerCase()
  const items = all.filter((i) => i.pack === pack && (!q || i.name.includes(q)))
  return { packs, pack, setPack, palette, setPalette, items }
}
