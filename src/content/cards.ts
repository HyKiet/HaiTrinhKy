// 18 Thẻ Di Sản (GDD mục 5): tên tư liệu, mốc năm, giải thích 50–80 chữ, nguồn trích dẫn,
// dấu triện "Ghi chú Hải trình" nếu nội dung có lồng phần hư cấu. Test content.test.ts đếm chữ.
//
// TRẠNG THÁI: BẢN NHÁP (review: 'draft'). Dữ kiện lấy từ GDD và các văn bản được dẫn phổ biến; ngày tháng, số hiệu,
// tên người phải được thầy hướng dẫn / người duyệt sử liệu đối chiếu nguồn gốc trước buổi thực nghiệm.
// Duyệt xong thẻ nào thì đổi review của thẻ đó thành 'approved'.
import type { CardId, ChapterId } from '../contracts/ids'

export interface HeritageCard {
  id: CardId
  chapter: ChapterId
  title: string
  years: string
  /** 50–80 chữ */
  text: string
  source: string
  /** Dấu triện "Ghi chú Hải trình": thẻ có lồng phần hư cấu */
  fictionNote: boolean
  review: 'draft' | 'approved'
}

export const CARDS: HeritageCard[] = [
  {
    id: 1,
    chapter: 'ch1',
    title: 'Bản đồ cổ: Hồng Đức, Thiên Nam Tứ Chí Lộ Đồ Thư',
    years: '1490 · 1686',
    text: 'Bộ bản đồ Hồng Đức (khoảng năm 1490) được người đời sau chép lại và bổ sung nhiều lần. Trong Toản tập Thiên Nam Tứ Chí Lộ Đồ Thư do Đỗ Bá soạn năm 1686, lời chú ghi rõ: giữa biển, ngoài phủ Quảng Ngãi, có một dải cát dài gọi là Bãi Cát Vàng; họ Nguyễn mỗi năm sai thuyền ra đó thu nhặt hàng hóa.',
    source: 'Toản tập Thiên Nam Tứ Chí Lộ Đồ Thư, Đỗ Bá (1686), trong tập Hồng Đức bản đồ',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 2,
    chapter: 'ch1',
    title: 'Đội Hoàng Sa – Đội Bắc Hải',
    years: 'Thế kỷ XVII–XVIII',
    text: 'Theo Phủ Biên Tạp Lục của Lê Quý Đôn (1776), chúa Nguyễn lập Đội Hoàng Sa gồm 70 suất, lấy người xã An Vĩnh sung vào, luân phiên mỗi năm. Tháng Giêng nhận lệnh ra đi, tháng Tám trở về. Đội Bắc Hải được lập thêm, do Cai đội Hoàng Sa kiêm quản. Chuyến đi trong game là hư cấu, dựng theo đúng thông lệ này.',
    source: 'Phủ Biên Tạp Lục, Lê Quý Đôn (1776)',
    fictionNote: true,
    review: 'draft',
  },
  {
    id: 3,
    chapter: 'ch1',
    title: 'Chỉ dụ Minh Mạng và đo đạc Vạn Lý Trường Sa',
    years: '1833 · 1834',
    text: 'Năm 1833, vua Minh Mạng dụ Bộ Công: sang năm sai người ra Hoàng Sa dựng miếu, lập bia, trồng nhiều cây để thuyền bè nhận ra đảo, khỏi mắc cạn. Năm 1834, thủy quân được phái ra đo đạc, vẽ bản đồ. Năm 1835, miếu Hoàng Sa dựng xong, bên tả có bia đá, phía trước xây bình phong. Mỗi công trình là một dấu ấn quản lý.',
    source: 'Đại Nam Thực Lục Chính Biên, Đệ nhị kỷ (triều Minh Mạng)',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 4,
    chapter: 'ch1',
    title: 'Mười cọc gỗ và Đại Nam Nhất Thống Toàn Đồ',
    years: '1836 · 1838',
    text: 'Năm 1836, vua Minh Mạng chuẩn lời Bộ Công: hằng năm sai thủy quân ra Hoàng Sa đo đạc, mang theo 10 cọc gỗ khắc chữ để cắm mốc. Cọc ghi rõ năm Minh Mạng thứ 17, tên Chánh đội trưởng Phạm Hữu Nhật và việc vâng mệnh vua. Khoảng năm 1838, Đại Nam Nhất Thống Toàn Đồ vẽ Hoàng Sa và Vạn Lý Trường Sa trong cương vực Đại Nam.',
    source: 'Khâm định Đại Nam Hội điển sự lệ; Đại Nam Nhất Thống Toàn Đồ (khoảng 1838)',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 5,
    chapter: 'ch2',
    title: 'Hiệp ước Patenôtre, Công ước Pháp – Thanh',
    years: '1884 · 1887',
    text: 'Hiệp ước Patenôtre (6/6/1884) đặt Việt Nam dưới sự bảo hộ của Pháp; Pháp đại diện Việt Nam trong quan hệ đối ngoại, nên có trách nhiệm bảo vệ lãnh thổ Việt Nam, kể cả biển đảo. Công ước Pháp – Thanh (26/6/1887) chỉ phân định biên giới phía Bắc Kỳ, không đề cập Hoàng Sa hay Trường Sa. Hai quần đảo vẫn thuộc Việt Nam.',
    source: 'Hiệp ước Patenôtre (1884); Công ước Pháp – Thanh về hoạch định biên giới (1887)',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 6,
    chapter: 'ch2',
    title: 'Khảo sát của tàu De Lanessan',
    years: '1925 · 1927',
    text: 'Những năm 1920, Viện Hải dương học Đông Dương ở Nha Trang dùng tàu De Lanessan khảo sát vùng biển xa bờ. Năm 1925, đoàn khảo sát tới Hoàng Sa, đo độ sâu, lấy mẫu đá, san hô và sinh vật biển. Năm 1927, tàu tiếp tục tới vùng Trường Sa. Mẫu vật và hải đồ khảo sát là bằng chứng khoa học về hoạt động quản lý thực tế.',
    source: 'Tư liệu Viện Hải dương học Nha Trang',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 7,
    chapter: 'ch2',
    title: 'Trường Sa vào tỉnh Bà Rịa, Hoàng Sa vào tỉnh Thừa Thiên',
    years: '1933 · 1938',
    text: 'Ngày 21/12/1933, Thống đốc Nam Kỳ ký nghị định sáp nhập quần đảo Trường Sa vào tỉnh Bà Rịa. Năm 1938, quần đảo Hoàng Sa được đặt thuộc tỉnh Thừa Thiên. Từ đây, hai quần đảo có tên trong bộ máy hành chính, có tỉnh quản lý, có văn bản lưu trữ. Đưa vào địa giới hành chính là một cách thực thi chủ quyền rõ ràng nhất.',
    source: 'Nghị định của Thống đốc Nam Kỳ (21/12/1933); văn bản năm 1938 về Hoàng Sa thuộc tỉnh Thừa Thiên',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 8,
    chapter: 'ch2',
    title: 'Hải đăng và trạm khí tượng 48860',
    years: '1938',
    text: 'Năm 1938, hải đăng và trạm khí tượng được dựng trên đảo Hoàng Sa (đảo Pattle). Trạm mang mã số 48860 trong danh mục khí tượng quốc tế, đều đặn phát bản tin thời tiết giúp tàu thuyền tránh bão. Một trạm hoạt động thường xuyên là bằng chứng có người quản lý thật sự. Người kỹ thuật viên trong game là nhân vật hư cấu.',
    source: 'Hồ sơ trạm khí tượng Hoàng Sa (mã 48860)',
    fictionNote: true,
    review: 'draft',
  },
  {
    id: 9,
    chapter: 'ch2',
    title: 'Thế chiến II và khôi phục trạm',
    years: '1939–1947',
    text: 'Trong Chiến tranh thế giới thứ hai, quân Nhật chiếm đóng hai quần đảo, việc quản lý bị gián đoạn. Sau chiến tranh, năm 1946–1947, lực lượng Pháp trở lại Hoàng Sa, khôi phục trạm và tiếp tục quản lý theo danh nghĩa Việt Nam. Chuyện cất hồ sơ vào hộp chống nước là chi tiết hư cấu, giúp bạn thấy giá trị của từng tờ giấy.',
    source: 'Tư liệu lịch sử giai đoạn 1939–1947',
    fictionNote: true,
    review: 'draft',
  },
  {
    id: 10,
    chapter: 'ch2',
    title: 'Hội nghị San Francisco, Hiệp định Geneva',
    years: '1951 · 1954',
    text: 'Ngày 7/9/1951, tại Hội nghị San Francisco có đại diện 51 nước, Thủ tướng kiêm Ngoại trưởng Trần Văn Hữu tuyên bố khẳng định chủ quyền lâu đời của Việt Nam với Hoàng Sa và Trường Sa. Không đại biểu nào phản đối. Hiệp định Geneva năm 1954 đặt hai quần đảo ở phía nam vĩ tuyến 17, thuộc quyền quản lý của chính quyền Quốc gia Việt Nam (từ 10/1955 là Việt Nam Cộng hòa).',
    source: 'Biên bản Hội nghị San Francisco (1951); Hiệp định Geneva (1954)',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 11,
    chapter: 'ch3',
    title: 'Sắc lệnh 143/NV',
    years: '1956',
    text: 'Ngày 22/10/1956, Sắc lệnh 143/NV điều chỉnh địa giới các tỉnh phía Nam, đặt quần đảo Trường Sa thuộc tỉnh Phước Tuy. Cùng năm, hải quân ra Trường Sa dựng bia chủ quyền. Một tấm bia chỉ đứng vững khi giấy tờ phía sau nó đúng từng chữ: đúng tên tỉnh, đúng số hiệu, đúng ngày ký. Người chuyên viên văn khố trong game là hư cấu.',
    source: 'Sắc lệnh số 143/NV (22/10/1956)',
    fictionNote: true,
    review: 'draft',
  },
  {
    id: 12,
    chapter: 'ch3',
    title: 'Sắc lệnh 174/NV, Nghị định 420-BNV/HCĐP/26',
    years: '1961 · 1973',
    text: 'Ngày 13/7/1961, Sắc lệnh 174/NV đặt quần đảo Hoàng Sa thuộc tỉnh Quảng Nam, lập xã Định Hải thuộc quận Hòa Vang. Ngày 6/9/1973, Nghị định 420-BNV/HCĐP/26 sáp nhập quần đảo Trường Sa vào xã Phước Hải, quận Đất Đỏ, tỉnh Phước Tuy. Bản đồ hành chính mới chồng khít lên bản đồ 1838: cùng một vùng biển, quản lý không đứt quãng.',
    source: 'Sắc lệnh số 174/NV (13/7/1961); Nghị định số 420-BNV/HCĐP/26 (6/9/1973)',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 13,
    chapter: 'ch3',
    title: 'Tiếp quản các đảo Trường Sa',
    years: '4/1975',
    text: 'Tháng 4/1975, Hải quân nhân dân Việt Nam lần lượt tiếp quản các đảo Song Tử Tây (14/4), Sơn Ca (25/4), Nam Yết (27/4), Sinh Tồn (28/4) và Trường Sa (29/4). Lá cờ được kéo lên trên từng đảo, ngọn đèn được thắp lại. Từ đó đến nay, các đảo này luôn có người Việt Nam sinh sống, làm việc và bảo vệ.',
    source: 'Lịch sử Hải quân nhân dân Việt Nam',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 14,
    chapter: 'ch4',
    title: 'UNCLOS và thành lập hai huyện đảo',
    years: '1982 · 1994',
    text: 'Ngày 10/12/1982, Việt Nam ký Công ước Liên Hợp Quốc về Luật Biển (UNCLOS). Cũng tháng 12/1982, Nhà nước thành lập huyện đảo Hoàng Sa và huyện đảo Trường Sa. Ngày 23/6/1994, Quốc hội phê chuẩn UNCLOS, khẳng định chủ quyền với hai quần đảo và cam kết giải quyết tranh chấp bằng biện pháp hòa bình, theo luật pháp quốc tế.',
    source: 'UNCLOS (1982); Nghị quyết của Quốc hội phê chuẩn UNCLOS (23/6/1994)',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 15,
    chapter: 'ch4',
    title: 'Tuyên bố DOC, Luật Biển Việt Nam',
    years: '2002 · 2012',
    text: 'Ngày 4/11/2002, các nước ASEAN và đối tác ký Tuyên bố về ứng xử của các bên ở Biển Đông (DOC), cam kết giải quyết tranh chấp bằng biện pháp hòa bình, không dùng vũ lực hay đe dọa dùng vũ lực. Ngày 21/6/2012, Quốc hội thông qua Luật Biển Việt Nam, quy định rõ nội thủy, lãnh hải, vùng đặc quyền kinh tế và thềm lục địa.',
    source: 'Tuyên bố DOC (2002); Luật Biển Việt Nam (2012)',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 16,
    chapter: 'ch4',
    title: 'Phán quyết Tòa Trọng tài',
    years: '2016',
    text: 'Ngày 12/7/2016, Tòa Trọng tài thành lập theo Phụ lục VII của UNCLOS ra phán quyết: các yêu sách "quyền lịch sử" đối với tài nguyên vượt quá giới hạn của UNCLOS là không có cơ sở pháp lý. Phán quyết khẳng định một nguyên tắc dễ nhớ: vùng biển phải được xác định bằng luật quốc tế, không phải bằng lời kể.',
    source: 'Phán quyết của Tòa Trọng tài theo Phụ lục VII UNCLOS (12/7/2016)',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 17,
    chapter: 'ch4',
    title: 'Đệ trình thềm lục địa mở rộng lên CLCS',
    years: '07/2024',
    text: 'Tháng 7/2024, Việt Nam nộp lên Ủy ban Ranh giới Thềm lục địa của Liên Hợp Quốc (CLCS) hồ sơ xác định ranh giới ngoài thềm lục địa vượt quá 200 hải lý ở khu vực giữa Biển Đông. Đây là cách làm đúng luật: dùng dữ liệu khoa học về đáy biển, đi theo đúng quy trình mà UNCLOS đã đặt ra.',
    source: 'Hồ sơ đệ trình của Việt Nam lên CLCS (07/2024)',
    fictionNote: false,
    review: 'draft',
  },
  {
    id: 18,
    chapter: 'ch4',
    title: 'Xanh hóa Trường Sa và số hóa hiện vật',
    years: '2026',
    text: 'Trên các đảo Trường Sa ngày nay có vườn rau, pin mặt trời, tuabin gió và những hàng bàng vuông, phong ba chắn gió. Chuyến đi phủ xanh cùng kiều bào và việc quét 3D hiện vật năm 2026 trong game là phần hư cấu, lấy cảm hứng từ các chương trình thực tế, để kể tiếp câu chuyện giữ biển bằng đời sống hằng ngày.',
    source: 'Phần hư cấu của game, dựa trên các chương trình xanh hóa và số hóa hiện vật',
    fictionNote: true,
    review: 'draft',
  },
]

export const cardDef = (id: CardId) => CARDS.find((c) => c.id === id)!
