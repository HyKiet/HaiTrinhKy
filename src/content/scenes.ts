// 6 màn và mọi hoạt động của game, chép từ GDD mục 3–4 (design/gdd/hai-trinh-ky-gdd.md).
// Đây là dữ liệu, không có logic. Đổi thời lượng, thứ tự, thẻ mở ở đây; code đọc theo.
// Câu chữ "does"/"feedback" là tóm tắt từ GDD để dev và bản dựng tạm hiển thị, không phải lời thoại cuối.
import type { ActivityDef, ActivitySequence } from '../contracts/activity'
import type { ActivityId, BadgeId, CardId, KeyNumberId, SceneId } from '../contracts/ids'

export interface SceneDef {
  id: SceneId
  title: string
  role: string
  years: string
  /** Thời lượng mục tiêu theo GDD */
  minutes: number
  /** Thẻ Di Sản mở khi xong màn (GDD 5) */
  cards: CardId[]
  numbers: KeyNumberId[]
  badge?: BadgeId
  /** Trang Sổ Hải Trình sáng lên (1–4), chỉ các chương */
  page?: 1 | 2 | 3 | 4
  goal: string
  activities: ActivityDef[]
  sequence: ActivitySequence
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

export const SCENES: SceneDef[] = [
  {
    id: 'intro',
    title: 'Mất tín hiệu ở Phòng Lưu trữ',
    role: 'Thực tập sinh số hóa Gen Z',
    years: '2026',
    minutes: 3,
    cards: [],
    numbers: [],
    goal: 'Khôi phục chiếc la bàn đồng cổ và đánh thức Sổ Hải Trình',
    activities: [
      {
        id: 'intro.flashlight',
        key: '1',
        title: 'Soi đèn pin',
        minutes: 1,
        stage: 'sandtable',
        kind: 'play',
        does: 'Soi đèn vào 3 tủ kính để tìm 3 con số: số cọc gỗ (10), mã trạm khí tượng (48860), năm hoàn thành bản đồ (1838).',
        feedback: 'Mở khóa bàn nghiên cứu.',
      },
      {
        id: 'intro.compass',
        key: '2',
        title: 'Khôi phục la bàn',
        minutes: 1,
        stage: 'sandtable',
        kind: 'play',
        does: 'Kéo thả 3 hiện vật vào đúng 3 khe trên la bàn đồng.',
        feedback: 'Bánh răng vang lên, mặt bàn tách ra, sa bàn 3D dâng lên; Sổ Hải Trình mở với 3 ô "?" còn khóa.',
      },
      {
        id: 'intro.sandtable',
        key: '3',
        title: 'Làm quen sa bàn',
        minutes: 1,
        stage: 'sandtable',
        kind: 'play',
        does: 'Xoay, phóng to, thu nhỏ sa bàn để định vị Hoàng Sa và Trường Sa.',
        feedback: 'Làm quen xong thao tác cơ bản; nhận Sổ Hải Trình, La bàn "Ký", mở Chương 1.',
      },
    ],
    sequence: ['intro.flashlight', 'intro.compass', 'intro.sandtable'],
  },
  {
    id: 'ch1',
    title: 'Thủy thủ Đội Hoàng Sa',
    role: 'Thủy thủ học việc (nhân vật hư cấu)',
    years: '1490–1838',
    minutes: 7,
    cards: range(1, 4),
    numbers: ['ten', 'year1838'],
    badge: 'nguoi-ve-hai-do',
    page: 1,
    goal: 'Đi biển 3 chặng, dựng đủ 10 cọc mốc ở Hoàng Sa, đo xong viền rạn Trường Sa trước mùa bão',
    activities: [
      {
        id: 'ch1.voyage',
        key: 'A',
        title: 'Hải trình',
        minutes: 2.5,
        stage: 'sandtable',
        kind: 'play',
        does: 'Ghép mảnh bản đồ cổ đặt đúng "Bãi Cát Vàng"; lái thuyền gỗ qua 3 chặng, thả dây dò né rạn; phân loại 2 trang ghi chép phương Tây (Amphitrite 1701–1702, cắm cờ 1816).',
        feedback: 'Đặt sai mảnh bản đồ thì đường gợi ý lệch đi. Thanh lương thực – nước giảm dần, ghé đảo tiếp tế (hết lương không thua).',
        cards: [1],
      },
      {
        id: 'ch1.markers',
        key: 'B',
        title: 'Dựng mốc Hoàng Sa',
        minutes: 2.5,
        stage: 'firstPerson',
        kind: 'play',
        does: 'Đặt chân lên cồn cát Hoàng Sa (1836): nhận lệnh, ghép chữ khắc lên cọc (Phạm Hữu Nhật), hạ đủ 10 cọc mốc, ghi chép miếu và bia, trồng cây trước khi nước dâng.',
        feedback: 'Đủ cây và cọc: tàu buôn nhận ra đảo từ xa, tránh rạn. Bỏ trồng cây: tàu mắc cạn, làm bù ngay tại chỗ.',
        cards: [2, 3],
      },
      {
        id: 'ch1.reef',
        key: 'C',
        title: 'Đo rạn Trường Sa',
        minutes: 1,
        stage: 'sandtable',
        kind: 'play',
        measured: true,
        does: 'Dùng dây dò chấm các điểm đo rồi nối thành đường viền rạn Trường Sa cùng đoàn Trương Phúc Mẫn (1834).',
        feedback: 'Chấm càng chính xác càng nhiều EXP.',
      },
      {
        id: 'ch1.map1838',
        key: 'Kết',
        title: 'Đại Nam Nhất Thống Toàn Đồ',
        minutes: 1,
        stage: 'desk',
        kind: 'play',
        does: 'Ghép hoàn chỉnh Đại Nam Nhất Thống Toàn Đồ (1838) với hai nhãn Hoàng Sa và Vạn Lý Trường Sa.',
        feedback: 'Số 10 và 1838 sáng lên trên Sổ.',
        cards: [4],
      },
    ],
    sequence: ['ch1.voyage', ['ch1.markers', 'ch1.reef'], 'ch1.map1838'],
  },
  {
    id: 'ch2',
    title: 'Đêm bão ở Trạm 48860',
    role: 'Kỹ thuật viên khí tượng (nhân vật hư cấu)',
    years: '1884–1954',
    minutes: 7,
    cards: range(5, 10),
    numbers: ['station48860'],
    badge: 'ky-su-hai-dang',
    page: 2,
    goal: 'Giữ trạm hoạt động xuyên đêm bão, phát bản tin cảnh báo kịp giờ, bảo vệ tập hồ sơ',
    activities: [
      {
        id: 'ch2.station',
        key: 'A',
        title: 'Dựng trạm và khảo sát',
        minutes: 1.5,
        stage: 'sandtable',
        kind: 'play',
        does: 'Ghép hai mảnh giấy ủy nhiệm (1884, 1887); soi mẫu vật tàu De Lanessan (1925, 1927); ghim mốc sáp nhập 1933 (Trường Sa vào Bà Rịa) và 1938 (Hoàng Sa vào Thừa Thiên); đặt hải đăng, bia chủ quyền, trạm 48860.',
        feedback: 'Mỗi mốc ghim đúng thì công trình tương ứng mọc lên trên sa bàn.',
        cards: [5, 6, 7],
      },
      {
        id: 'ch2.storm',
        key: 'B',
        title: 'Đêm bão',
        minutes: 3,
        stage: 'firstPerson',
        kind: 'play',
        does: 'Bấm theo nhịp giữ máy phát điện, tra bảng mã khí tượng, phát đủ 3 bản tin cảnh báo cứu tàu trước khi hết giờ.',
        feedback: 'Kịp giờ: tàu ngoài khơi tìm được chỗ trú. Trễ: thử lại đoạn ngắn. Chế độ Thư thả: máy phát tự quay.',
        cards: [8],
      },
      {
        id: 'ch2.archiveBox',
        key: 'C',
        title: 'Hộp hồ sơ',
        minutes: 2.5,
        stage: 'desk',
        kind: 'play',
        does: 'Xếp hiện vật vào hộp chống nước lưới 6 ô (1939–1945); sửa 4 linh kiện trạm (1946–1947); dùng 4 chứng cứ giữ được để bác 4 tin đồn sai (1951).',
        feedback: 'Chứng cứ giữ được ở bước sắp hộp quyết định những gì có trong tay ở bước phản bác.',
        cards: [9],
      },
      {
        id: 'ch2.handover',
        key: 'Kết',
        title: 'San Francisco 1951 · Geneva 1954',
        minutes: 0.5,
        stage: 'cutscene',
        kind: 'watch',
        does: 'Cutscene 15 giây: Thủ tướng Trần Văn Hữu tuyên bố chủ quyền tại San Francisco; đóng dấu bàn giao hộp hồ sơ (Geneva 1954).',
        feedback: 'Số 48860 sáng lên trên Sổ.',
        cards: [10],
      },
    ],
    sequence: ['ch2.station', 'ch2.storm', 'ch2.archiveBox', 'ch2.handover'],
  },
  {
    id: 'ch3',
    title: 'Chuyên viên Văn khố',
    role: 'Chuyên viên thẩm định và số hóa văn khố (nhân vật hư cấu)',
    years: '1954–1975',
    minutes: 6,
    cards: range(11, 13),
    numbers: [],
    badge: 'nguoi-giu-ho-so',
    page: 3,
    goal: 'Phân loại công văn về đúng đơn vị hành chính, chuẩn bị hồ sơ cho chuyến tàu dựng bia',
    activities: [
      {
        id: 'ch3.conveyor',
        key: 'A',
        title: 'Đêm trước chuyến tàu (1956)',
        minutes: 2.5,
        stage: 'desk',
        kind: 'play',
        does: 'Bàn làm việc tốc độ cao: phân loại công văn trên băng chuyền (Sắc lệnh 143/NV 1956), đối chiếu Toàn đồ 1838, soi kính lúp loại giấy giả; nhịp 2 băng chuyền nhanh gấp đôi, dấu phải nạp mực.',
        feedback: 'Để giấy giả lọt qua thì bước dựng bia ở hoạt động B báo lỗi.',
        cards: [11],
      },
      {
        id: 'ch3.stele1956',
        key: 'B',
        title: 'Dựng bia 1956',
        minutes: 1.5,
        stage: 'firstPerson',
        kind: 'play',
        does: 'Dùng lại thao tác cắm mốc của Chương 1 để dựng bia chủ quyền tại Trường Sa năm 1956.',
        feedback: 'Hồ sơ thiếu hoặc sai: báo lỗi để sửa giấy tờ rồi dựng tiếp tại chỗ.',
      },
      {
        id: 'ch3.records',
        key: 'C',
        title: 'Hồ sơ 1961 và 1973',
        minutes: 1.5,
        stage: 'desk',
        kind: 'play',
        does: 'Phân loại nhanh hơn qua Sắc lệnh 174/NV (1961) và Nghị định 420-BNV-HĐP/26 (1973).',
        feedback: 'Bản đồ 1961 và 1973 tự ghép khít lên bản đồ 1838.',
        cards: [12],
      },
      {
        id: 'ch3.april1975',
        key: '4/1975',
        title: 'Tháng 4/1975',
        minutes: 0.5,
        stage: 'cutscene',
        kind: 'watch',
        does: 'Đoạn phim ngắn: 5 đảo lần lượt sáng đèn và cắm cờ.',
        feedback: 'Chỉ xem, không thao tác.',
        cards: [13],
      },
      {
        id: 'ch3.memorial1974',
        key: 'Tưởng niệm',
        title: 'Tưởng niệm 1974',
        minutes: 0.5,
        stage: 'cutscene',
        kind: 'optional',
        does: 'Không gian tĩnh tưởng nhớ 74 sĩ quan, binh sĩ hy sinh ngày 19/01/1974.',
        feedback: 'Không tính điểm, luôn có nút bỏ qua.',
      },
    ],
    sequence: ['ch3.conveyor', 'ch3.stele1956', 'ch3.records', 'ch3.april1975', 'ch3.memorial1974'],
  },
  {
    id: 'ch4',
    title: 'Khảo sát viên trẻ',
    role: 'Khảo sát viên kiêm đại diện pháp lý trẻ (nhân vật hư cấu)',
    years: '1975–2026',
    minutes: 7.5,
    cards: range(14, 18),
    numbers: [],
    badge: 'nguoi-xanh-hoa',
    page: 4,
    goal: 'Lập bản đồ các vùng biển theo luật quốc tế, bảo vệ lập luận tại Diễn đàn Luật Biển, cùng kiều bào phủ xanh đảo',
    activities: [
      {
        id: 'ch4.bulletin',
        key: 'A',
        title: 'Bản tin 1982–1994',
        minutes: 1,
        stage: 'cutscene',
        kind: 'watch',
        does: 'Theo dõi các mốc: ký UNCLOS 1982, lập huyện đảo Hoàng Sa và Trường Sa, phê chuẩn UNCLOS 1994.',
        feedback: 'Chỉ xem thông tin, không tính điểm.',
        cards: [14],
      },
      {
        id: 'ch4.memorial1988',
        key: 'Tưởng niệm',
        title: 'Tưởng niệm Gạc Ma 1988',
        minutes: 0.5,
        stage: 'cutscene',
        kind: 'optional',
        does: 'Trang Tưởng niệm Gạc Ma 1988 (tùy chọn).',
        feedback: 'Không tính điểm, luôn có nút bỏ qua.',
      },
      {
        id: 'ch4.legalChart',
        key: 'B',
        title: 'Hải đồ pháp lý',
        minutes: 2,
        stage: 'sandtable',
        kind: 'play',
        measured: true,
        does: 'Lái tàu thả phao đánh dấu nội thủy, lãnh hải, EEZ 200 hải lý, thềm lục địa; gắn 5 mốc pháp lý (UNCLOS, DOC 2002, Luật Biển 2012, PCA 2016, đệ trình CLCS 07/2024). Gặp giông lốc thì dẫn tàu cá vào âu.',
        feedback: 'Mỗi vùng đặt đúng được tô màu trực tiếp trên sa bàn.',
        cards: [15, 16, 17],
      },
      {
        id: 'ch4.greenIsland',
        key: 'D',
        title: 'Đảo xanh và số hóa 2026',
        minutes: 2,
        stage: 'firstPerson',
        kind: 'play',
        does: 'Đặt chân lên đảo Trường Sa 2026: thăm nhà giàn DK1, cùng kiều bào lắp vườn rau, dựng tuabin gió, trồng bàng vuông; quét laser 3D vỏ tàu ĐNa 90152, xem 7 sắc bằng thủy quân triều Nguyễn.',
        feedback: 'Mảng xanh trên đảo lan dần ra trên sa bàn.',
        cards: [18],
      },
      {
        id: 'ch4.forum',
        key: 'C',
        title: 'Diễn đàn Luật Biển',
        minutes: 2.5,
        stage: 'desk',
        kind: 'play',
        does: 'Đấu trí thẻ bài 5 vòng; mỗi vòng 30 giây chọn 1 trong 3 thẻ ("Căn cứ lịch sử" hoặc "Căn cứ pháp lý").',
        feedback: 'Đúng: sáng 1 vùng biển trên sa bàn. Sai: giải thích ngắn rồi chọn lại. Đứng yên quá 10 giây: hiện gợi ý.',
      },
    ],
    // GDD 4: tự chọn B hoặc D trước; Diễn đàn luôn đặt cuối. Trang Tưởng niệm 1988 đi kèm bản tin.
    sequence: ['ch4.bulletin', 'ch4.memorial1988', ['ch4.legalChart', 'ch4.greenIsland'], 'ch4.forum'],
  },
  {
    id: 'outro',
    title: 'Vòng tròn khép lại',
    role: 'Thực tập sinh số hóa Gen Z',
    years: '1490–2026',
    minutes: 3,
    cards: [],
    numbers: [],
    badge: 'nguoi-ghi-hai-trinh',
    goal: 'Nhìn lại 4 thời kỳ, nhận Thẻ Căn Cước Hải Trình, viết lời cam kết',
    activities: [
      {
        id: 'outro.timeline',
        key: '1',
        title: 'Thanh trượt thời gian',
        minutes: 1,
        stage: 'sandtable',
        kind: 'play',
        does: 'Kéo thanh trượt 1490–2026 để thấy quá trình thực thi chủ quyền liên tục qua 4 thời kỳ.',
        feedback: 'Sa bàn ghép đủ 4 lớp bản đồ; ba con số cùng sáng.',
      },
      {
        id: 'outro.summary',
        key: '2',
        title: 'Tổng kết và Thẻ Căn Cước Hải Trình',
        minutes: 1,
        stage: 'desk',
        kind: 'watch',
        does: 'Xem số cọc mốc, số thẻ, tổng EXP, xếp hạng S/A/B/C, danh hiệu; nhận huy hiệu Người Ghi Hải Trình.',
        feedback: 'Thẻ Căn Cước có mã QR dẫn tới Kho Tư Liệu Thật.',
      },
      {
        id: 'outro.pledge',
        key: '3',
        title: 'Lời cam kết',
        minutes: 1,
        stage: 'desk',
        kind: 'play',
        does: 'Viết lời cam kết tối đa 140 ký tự (có bộ lọc từ ngữ); mặc định riêng tư.',
        feedback: 'Chỉ công khai khi người chơi bấm chia sẻ.',
      },
    ],
    sequence: ['outro.timeline', 'outro.summary', 'outro.pledge'],
  },
]

export const sceneDef = (id: SceneId): SceneDef => SCENES.find((s) => s.id === id)!

export const ALL_ACTIVITIES: ActivityDef[] = SCENES.flatMap((s) => s.activities)

export const activityDef = (id: ActivityId): ActivityDef | undefined => ALL_ACTIVITIES.find((a) => a.id === id)

export const sceneOfActivity = (id: ActivityId): SceneId => id.split('.')[0] as SceneId

export const nextScene = (id: SceneId): SceneId | null => {
  const i = SCENES.findIndex((s) => s.id === id)
  return SCENES[i + 1]?.id ?? null
}

/** Tổng thời lượng mục tiêu (phút), không tính mục tùy chọn. GDD: khoảng 33 phút. */
export const plannedMinutes = (scene?: SceneId) =>
  SCENES.filter((s) => !scene || s.id === scene)
    .flatMap((s) => s.activities)
    .filter((a) => a.kind !== 'optional')
    .reduce((t, a) => t + a.minutes, 0)
