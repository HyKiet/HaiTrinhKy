// Kiểm tra nội dung khớp GDD: đổi dữ liệu mà lệch GDD thì test báo ngay.
import { describe, expect, it } from 'vitest'
import { SPEAKER_IDS } from '../contracts/dialogue'
import { CARD_COUNT, SCENE_IDS } from '../contracts/ids'
import { AVATARS, CHARACTERS, NARRATOR, characterDef } from './characters'
import { OPENING_SPEAKER, SCENE_GUIDE, failLine, openingLine } from './dialogues'
import { CARDS } from './cards'
import { SCENE_AMBIENCE } from './audio'
import { ACTIVITY_QUEST, PICK_QUEST, VOYAGE_QUEST } from './quests'
import { VITRINES } from './intro'
import { AFTER_OPENING, BEATS, BEFORE_OPENING, CAPTION_ONLY, NARRATED_SCENES, SCENE_ENTRY, activityBeat, isNarrated, legLine, reactor } from './narration'
import { FORUM_ROUNDS } from './ch4Forum'
import { MEMORIALS } from './memorials'
import { RANKS, rankOf } from './progression'
import { ALL_ACTIVITIES, SCENES, activityDef, plannedMinutes, sceneDef } from './scenes'

describe('nội dung theo GDD', () => {
  it('đủ 6 màn đúng thứ tự GDD 3', () => {
    expect(SCENES.map((s) => s.id)).toEqual([...SCENE_IDS])
  })

  it('mã hoạt động duy nhất, đúng màn, và mọi bước trong sequence đều là hoạt động có thật', () => {
    const ids = ALL_ACTIVITIES.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of SCENES) {
      for (const a of s.activities) expect(a.id.startsWith(`${s.id}.`)).toBe(true)
      const inSeq = s.sequence.flat()
      expect(new Set(inSeq)).toEqual(new Set(s.activities.map((a) => a.id)))
    }
  })

  it('đủ 18 thẻ; thẻ mở theo chương: 1–4, 5–10, 11–13, 14–18 (GDD 5)', () => {
    expect(CARDS).toHaveLength(CARD_COUNT)
    expect(sceneDef('ch1').cards).toEqual([1, 2, 3, 4])
    expect(sceneDef('ch2').cards).toEqual([5, 6, 7, 8, 9, 10])
    expect(sceneDef('ch3').cards).toEqual([11, 12, 13])
    expect(sceneDef('ch4').cards).toEqual([14, 15, 16, 17, 18])
    // Thẻ mở trong hoạt động phải thuộc đúng chương đó
    for (const s of SCENES) for (const a of s.activities) for (const c of a.cards ?? []) expect(s.cards).toContain(c)
  })

  it('ba con số sáng ở đúng chương (GDD 3)', () => {
    expect(sceneDef('ch1').numbers).toEqual(['ten', 'year1838'])
    expect(sceneDef('ch2').numbers).toEqual(['station48860'])
  })

  it('Chương 1 cho chọn B hoặc C sau A; Chương 4 cho chọn B hoặc D, Diễn đàn luôn cuối (GDD 4)', () => {
    expect(sceneDef('ch1').sequence).toEqual(['ch1.voyage', ['ch1.markers', 'ch1.reef'], 'ch1.map1838'])
    const ch4 = sceneDef('ch4').sequence
    expect(ch4.at(-1)).toBe('ch4.forum')
    expect(ch4).toContainEqual(['ch4.legalChart', 'ch4.greenIsland'])
  })

  it('4 khoảnh khắc cận cảnh 3/4, mỗi chương một (GDD 3)', () => {
    const fp = ALL_ACTIVITIES.filter((a) => a.stage === 'closeup').map((a) => a.id)
    expect(fp).toEqual(['ch1.markers', 'ch2.storm', 'ch3.stele1956', 'ch4.greenIsland'])
  })

  it('đo đạc chính xác chỉ ở 1C và 4B (GDD 5)', () => {
    expect(ALL_ACTIVITIES.filter((a) => a.measured).map((a) => a.id)).toEqual(['ch1.reef', 'ch4.legalChart'])
  })

  it('thời lượng kế hoạch khoảng 33 phút (GDD 1), mỗi hoạt động dưới 3 phút (GDD 4)', () => {
    expect(plannedMinutes()).toBeGreaterThanOrEqual(30)
    expect(plannedMinutes()).toBeLessThanOrEqual(35)
    for (const a of ALL_ACTIVITIES) expect(a.minutes).toBeLessThanOrEqual(3)
  })

  it('hai Trang Tưởng niệm là mục tùy chọn, có nội dung riêng (GDD 5, 11)', () => {
    for (const m of MEMORIALS) expect(activityDef(m.activityId)?.kind).toBe('optional')
    expect(MEMORIALS).toHaveLength(2)
  })

  it('Diễn đàn Luật Biển: 5 vòng, mỗi vòng 3 thẻ, đúng 1 thẻ đúng, thẻ sai có giải thích (GDD 4C, 10)', () => {
    expect(FORUM_ROUNDS).toHaveLength(5)
    for (const r of FORUM_ROUNDS) {
      expect(r.options).toHaveLength(3)
      expect(r.options.filter((o) => o.correct)).toHaveLength(1)
      for (const o of r.options) if (!o.correct) expect(o.why).toBeTruthy()
    }
  })

  it('xếp hạng S/A/B/C theo ngưỡng GDD 5', () => {
    expect(RANKS.map((r) => r.rank)).toEqual(['S', 'A', 'B', 'C'])
    expect(rankOf(2100)).toBe('S')
    expect(rankOf(2099)).toBe('A')
    expect(rankOf(1700)).toBe('A')
    expect(rankOf(1300)).toBe('B')
    expect(rankOf(1299)).toBe('C')
  })
})

// ---------- Văn phong GDD 4 "Quy chuẩn văn phong" ----------
import { BULLETINS, BOX_COLS, BOX_ITEMS, BOX_ROWS, RUMORS, STATION_PINS } from './ch2'
import { DOCS_1956_A, DOCS_1956_B, DOCS_1961_1973, RULES_1956, RULES_1961_1973, STELE_HINTS, isValid } from './ch3'
import { GREEN_HINTS, LEGAL_MILESTONES, ISLAND_TASKS } from './ch4'
import { LEGS, MAP_1838, OLD_MAP, SAFE_DEPTH, WESTERN_RECORDS } from './ch1Voyage'
import { NOTES, ORDER_LINES } from './ch1Island'
import { COMPASS } from './intro'
import { APPRAISAL } from './outro'

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
const sentences = (s: string) => s.split(/[.!?…]+/).filter((x) => x.trim().length > 0).length

describe('văn phong và độ dài chữ (GDD 4, 5)', () => {
  it('mỗi lời dẫn, câu báo sai, gợi ý, trang nhật ký tối đa 40 từ', () => {
    const lines = [
      ...SCENES.map((s) => s.diary.text),
      ...ALL_ACTIVITIES.flatMap((a) => [a.line, a.fail, ...a.hints]),
      ...ORDER_LINES,
      ...ISLAND_TASKS.map((t) => t.line),
      ...Object.values(STELE_HINTS).flat(),
      ...Object.values(GREEN_HINTS).flat(),
      ...RUMORS.flatMap((r) => [r.claim, r.reply]),
      ...LEGS.map((l) => l.line),
    ]
    for (const l of lines) expect(words(l), l).toBeLessThanOrEqual(40)
  })

  it('hoạt động có thao tác đều có lời dẫn, câu báo sai và 2 cấp gợi ý', () => {
    for (const a of ALL_ACTIVITIES.filter((x) => x.kind === 'play')) {
      expect(a.line, a.id).toBeTruthy()
      expect(a.fail, a.id).toBeTruthy()
      expect(a.hints.every(Boolean), a.id).toBe(true)
      expect(sentences(a.fail), a.id).toBeLessThanOrEqual(2)
    }
  })

  it('mỗi Thẻ Di Sản 50–80 chữ, có nguồn; thẻ hư cấu ghi rõ trong lời giải thích', () => {
    for (const c of CARDS) {
      expect(words(c.text), `thẻ ${c.id}`).toBeGreaterThanOrEqual(50)
      expect(words(c.text), `thẻ ${c.id}`).toBeLessThanOrEqual(80)
      expect(c.source).not.toMatch(/TODO/)
      if (c.fictionNote) expect(c.text, `thẻ ${c.id}`).toMatch(/hư cấu/)
    }
  })

  it('thẻ phản biện tối đa 40 từ, giải thích tối đa 2 câu', () => {
    for (const r of FORUM_ROUNDS)
      for (const o of r.options) {
        expect(words(o.text), o.id).toBeLessThanOrEqual(40)
        if (o.why) expect(sentences(o.why), o.id).toBeLessThanOrEqual(2)
      }
  })

  it('ghi chép trên đảo mở đúng thẻ của Chương 1', () => {
    for (const n of Object.values(NOTES)) if (n.card) expect(sceneDef('ch1').cards).toContain(n.card)
  })
})

describe('dữ liệu mini-game nhất quán', () => {
  it('mỗi bộ kéo-thả: ô nào cũng nhận một vật có thật, không hai ô chung một vật', () => {
    for (const set of [COMPASS, OLD_MAP, WESTERN_RECORDS, MAP_1838, STATION_PINS, LEGAL_MILESTONES]) {
      const ids = set.items.map((i) => i.id)
      for (const s of set.slots) expect(ids, set.id).toContain(s.accepts)
      expect(new Set(set.slots.map((s) => s.accepts)).size, set.id).toBe(set.slots.length)
    }
  })

  it('mỗi chặng hải trình có đúng một luồng an toàn', () => {
    for (const l of LEGS) expect(l.channels.filter((c) => c.depth >= SAFE_DEPTH), l.title).toHaveLength(1)
  })

  it('hộp chống nước xếp vừa đủ 4 giấy tờ cho 4 tin đồn', () => {
    const evidence = BOX_ITEMS.filter((i) => i.evidence)
    expect(RUMORS.map((r) => r.evidence).sort()).toEqual(evidence.map((e) => e.id).sort())
    expect(evidence.reduce((t, i) => t + i.w, 0)).toBeLessThanOrEqual(BOX_COLS * BOX_ROWS)
  })

  it('bản tin bão: đáp án nằm trong các lựa chọn', () => {
    for (const b of BULLETINS) expect(b.options).toContain(b.answer)
  })

  it('băng chuyền: giấy giả đúng là không hợp lệ, giấy thật hợp lệ; mỗi nhịp có giả lẫn thật', () => {
    for (const [docs, rules] of [
      [DOCS_1956_A, RULES_1956],
      [DOCS_1956_B, RULES_1956],
      [DOCS_1961_1973, RULES_1961_1973],
    ] as const) {
      for (const doc of docs) expect(isValid(doc, rules), doc.id).toBe(!doc.fake)
      expect(docs.some((x) => x.fake) && docs.some((x) => !x.fake)).toBe(true)
    }
  })

  it('Góc Giám Định có cả sự thật lẫn hư cấu', () => {
    expect(APPRAISAL.some((a) => a.fact) && APPRAISAL.some((a) => !a.fact)).toBe(true)
  })
})

describe('chân dung NPC 2D dẫn truyện (GDD 3 vòng lặp (4), GDD 7, GDD 10; ADR-0002)', () => {
  it('đủ 6 nhân vật GDD 10, mỗi người 2–3 biểu cảm, có calm, đều chú thích hư cấu', () => {
    expect(CHARACTERS.map((c) => c.id).sort()).toEqual(SPEAKER_IDS.filter((id) => id !== 'narrator').sort())
    for (const c of CHARACTERS) {
      expect(c.expressions.length, c.id).toBeGreaterThanOrEqual(2)
      expect(c.expressions.length, c.id).toBeLessThanOrEqual(3)
      expect(c.expressions, c.id).toContain('calm')
      expect(c.fictional, c.id).toBe(true)
    }
  })

  it('chỉ Đại diện phản biện có biểu cảm lúng túng và đứng bên phải (GDD 4C)', () => {
    for (const c of CHARACTERS) {
      expect(c.expressions.includes('flustered'), c.id).toBe(c.id === 'phanBien')
      expect(!!c.right, c.id).toBe(c.id === 'phanBien')
    }
  })

  it('mọi hoạt động có thao tác: lời dẫn và câu báo sai có người nói, biểu cảm người đó có tranh', () => {
    for (const a of ALL_ACTIVITIES.filter((x) => x.kind === 'play')) {
      for (const l of [openingLine(a), failLine(a)]) {
        expect(l, a.id).not.toBeNull()
        if (l!.speaker === 'narrator') continue
        expect(characterDef(l!.speaker)?.expressions, a.id).toContain(l!.expr)
      }
    }
  })

  it('NPC của 4 khoảnh khắc cận cảnh đúng GDD 4 (Cai thuyền 1B, Kỹ thuật viên 2B, Chuyên viên 3B, Khảo sát viên 4D)', () => {
    const who = (id: string) => openingLine(activityDef(id as never)!)?.speaker
    expect(who('ch1.markers')).toBe('caiThuyen')
    expect(who('ch2.storm')).toBe('kyThuatVien')
    expect(who('ch3.stele1956')).toBe('chuyenVien')
    expect(who('ch4.greenIsland')).toBe('khaoSatVien')
  })

  it('ngoại lệ người nói chỉ trỏ tới hoạt động có thật', () => {
    for (const id of Object.keys(OPENING_SPEAKER)) expect(activityDef(id as never), id).toBeTruthy()
  })
})

describe('màn hình vào game: avatar thực tập sinh (GDD 4 "Màn mở đầu"; ADR-0003)', () => {
  it('3 nhân vật (2 nam, 1 nữ; GDD 15), mã và kiểu không trùng nhau, màu áo dạng hex', () => {
    expect(AVATARS).toHaveLength(3)
    expect(AVATARS.filter((a) => a.gender === 'nam')).toHaveLength(2)
    expect(AVATARS.filter((a) => a.gender === 'nu')).toHaveLength(1)
    expect(new Set(AVATARS.map((a) => a.id)).size).toBe(3)
    expect(new Set(AVATARS.map((a) => a.look)).size).toBe(3)
    for (const a of AVATARS) expect(a.accent).toMatch(/^#[0-9a-f]{6}$/i)
  })
})

describe('dẫn truyện bằng khung thoại từ lúc vào game tới hết Chương 4 (content/narration.ts)', () => {
  const all = [
    ...Object.values(SCENE_ENTRY).flat(),
    ...Object.values(BEFORE_OPENING).flat(),
    ...Object.values(AFTER_OPENING).flat(),
    ...Object.values(BEATS).flatMap((b) => (Array.isArray(b) ? b : 'text' in b ? [b] : Object.values(b).flat())),
    ...LEGS.map((l) => legLine(l.line)),
  ]

  it('mỗi lượt tối đa 40 từ; người nói có tranh cho biểu cảm đó', () => {
    expect(all.length).toBeGreaterThan(10)
    for (const l of all) {
      expect(words(l.text), l.text).toBeLessThanOrEqual(40)
      if (l.speaker === 'narrator') continue
      expect(characterDef(l.speaker)?.expressions, l.text).toContain(l.expr ?? 'calm')
    }
  })

  it('Màn mở đầu và cả 4 chương dẫn truyện bằng khung thoại; người lo lắng khi sai có biểu cảm worried', () => {
    expect(NARRATED_SCENES).toEqual(['intro', 'ch1', 'ch2', 'ch3', 'ch4'])
    for (const id of NARRATED_SCENES)
      for (const a of sceneDef(id).activities) {
        expect(isNarrated(a.id), a.id).toBe(true)
        expect(characterDef(reactor(a.id)!)?.expressions, a.id).toContain('worried')
      }
    // Màn kết vẫn hiện chữ trong bảng (thanh trượt, Thẻ Căn Cước, lời cam kết)
    expect(isNarrated('outro.summary')).toBe(false)
  })

  it('mỗi chương mở đầu bằng Thực tập sinh rồi tới NPC dẫn chuyện của chương; NPC phản ứng khi sai đúng chương', () => {
    for (const id of ['ch1', 'ch2', 'ch3', 'ch4'] as const) {
      const entry = SCENE_ENTRY[id]!
      expect(entry.map((l) => l.speaker), id).toEqual(['intern', SCENE_GUIDE[id]])
      for (const a of sceneDef(id).activities) expect(reactor(a.id), a.id).toBe(SCENE_GUIDE[id])
    }
  })

  it('hoạt động có thao tác ở Chương 2–4 đều được NPC chỉ cách làm ngay sau lời dẫn', () => {
    for (const id of ['ch2', 'ch3', 'ch4'] as const)
      for (const a of sceneDef(id).activities.filter((x) => x.kind === 'play')) {
        const how = AFTER_OPENING[a.id]
        expect(how?.length, a.id).toBeGreaterThan(0)
        for (const l of how!) expect(l.speaker, a.id).toBe(SCENE_GUIDE[id])
      }
  })

  it('đoạn phim có phụ đề kể lại lời dẫn thì không đọc lời dẫn trước phim (khỏi nói hai lần)', () => {
    for (const id of CAPTION_ONLY) {
      const a = activityDef(id)!
      expect(a.stage, id).toBe('cutscene')
      expect(activityBeat(a, false).map((l) => l.text), id).not.toContain(a.line)
    }
    // Bản tin 4A vẫn có lời dẫn tả khung cảnh, đứng sau lời vào Chương 4
    const bulletin = activityBeat(activityDef('ch4.bulletin')!, true)
    expect(bulletin.map((l) => l.text)).toContain(activityDef('ch4.bulletin')!.line)
    expect(bulletin[0]).toEqual(SCENE_ENTRY.ch4![0])
  })

  it('Chương 4 cho chọn B hoặc D trước: Khảo sát viên hỏi người chơi', () => {
    expect(BEATS.pick.ch4?.[0].speaker).toBe('khaoSatVien')
  })

  it('lời dẫn của hoạt động: hoạt động đầu màn có lời vào màn đứng trước, lời dẫn của ActivityDef nằm trong đó', () => {
    const first = activityDef('intro.flashlight')!
    const beat = activityBeat(first, true)
    expect(beat[0]).toEqual(SCENE_ENTRY.intro![0])
    expect(beat.map((l) => l.text)).toContain(first.line)
    expect(activityBeat(first, false)[0].text).not.toBe(SCENE_ENTRY.intro![0].text)
    const voyage = activityBeat(activityDef('ch1.voyage')!, true)
    expect(voyage.slice(0, 2).map((l) => l.speaker)).toEqual(['intern', 'caiThuyen'])
  })

  it('mỗi tủ kính có một câu khi soi ra con số', () => {
    for (const v of VITRINES) expect(BEATS.flashlightFound[v.id], v.id).toBeTruthy()
  })

  it('Sổ Hải Trình có hình đại diện riêng, không phải nhân vật hư cấu', () => {
    expect(NARRATOR.id).toBe('narrator')
    expect(NARRATOR.fictional).toBe(false)
    expect(characterDef('narrator')).toBeUndefined()
  })
})

describe('dòng nhắc nhiệm vụ ghim ở góc trên (GDD 6) và âm thanh theo màn (GDD 7)', () => {
  it('mọi hoạt động có thao tác của các màn dẫn truyện bằng khung thoại đều có dòng nhắc việc cần làm', () => {
    // 1A đặt dòng nhắc theo từng bước, 1B là cảnh cận cảnh tự đặt dòng nhắc theo bước trên đảo
    const stepped = ['ch1.voyage', 'ch1.markers']
    for (const id of NARRATED_SCENES)
      for (const a of sceneDef(id).activities.filter((x) => x.kind === 'play'))
        if (!stepped.includes(a.id)) expect(ACTIVITY_QUEST[a.id], a.id).toBeTruthy()
    expect(PICK_QUEST.ch1).toBeTruthy()
    expect(PICK_QUEST.ch4).toBeTruthy()
    expect(VOYAGE_QUEST.sail(2, 3)).toContain('2/3')
  })

  it('dòng nhắc ngắn gọn: tối đa 14 từ', () => {
    const lines = [...Object.values(ACTIVITY_QUEST), ...Object.values(PICK_QUEST), VOYAGE_QUEST.map, VOYAGE_QUEST.records, VOYAGE_QUEST.resupply]
    for (const l of lines) expect(words(l!), l).toBeLessThanOrEqual(14)
  })

  it('màn nào cũng có nền âm; Màn mở đầu là phòng lưu trữ, Chương 1 là biển', () => {
    for (const id of SCENE_IDS) expect(SCENE_AMBIENCE[id], id).toBeTruthy()
    expect(SCENE_AMBIENCE.intro).toBe('archive')
    expect(SCENE_AMBIENCE.ch1).toBe('sea')
  })
})
