/* =========================================================
 * FILE CẤU HÌNH — chỉ cần sửa file này.
 * Mọi chuỗi có {name}, {sender}, {age} sẽ được thay tự động.
 * ========================================================= */

const CONFIG = {
  // TODO: đổi thành tên thật
  RECIPIENT_NAME: "Minh Phương",
  // Người gửi (hiện ở cuối thư và ở trang nhận quà)
  SENDER_NAME: "Người chị bí ẩn",

  // Ngày sinh (YYYY-MM-DD)
  BIRTHDAY: "2007-12-18",

  // Nhịp tim trung bình dùng để ước tính số nhịp đã đập
  AVG_BPM: 80,

  // Tên tham số trên link nhận quà, ví dụ: ?gift=tai-nghe-earpods&name=Tai%20nghe%20EarPods
  GIFT_PARAM: "gift",
  GIFT_NAME_PARAM: "name",

  /* -------------------------------------------------------
   * 4 PHẦN QUÀ
   * - id:    mã ngắn, không dấu, không khoảng trắng (nằm trên link)
   * - name:  tên hiển thị
   * - image: đường dẫn ảnh (vd "assets/gifts/1.jpg" hoặc URL). Để "" sẽ hiện emoji.
   * - link:  link tham khảo sản phẩm (để "" nếu không có)
   * ----------------------------------------------------- */
  GIFTS: [
    {
      id: "giay-onitsuka",
      name: "Giày Onitsuka Tiger",
      description: "Chạy từ giảng đường qua bệnh viện cho kịp giờ, mà vẫn phải xinh.",
      emoji: "👟",
      image: "",
      link: "https://vn.shp.ee/uJDrH9GV",
    },
    {
      id: "lac-bac",
      name: "Lắc tay bạc",
      description: "Lấp lánh ở cổ tay, ngay chỗ bắt mạch quay.",
      emoji: "💍",
      image: "",
      link: "https://vn.shp.ee/HBDPASh5",
    },
    {
      id: "tai-nghe-earpods",
      name: "Tai nghe EarPods",
      description: "Tắt cả thế giới, chỉ còn bạn và bài vở (hoặc nhạc).",
      emoji: "🎧",
      image: "",
      link: "https://vn.shp.ee/hux2JeeK",
    },
    {
      id: "dep-birkenstock",
      name: "Dép Birkenstock",
      description: "Cho đôi chân được nghỉ ngơi sau những ngày đứng lâm sàng.",
      emoji: "🩴",
      image: "",
      link: "https://vn.shp.ee/8UujroHx",
    },
  ],

  /* -------------------------------------------------------
   * CÂU CHUYỆN MỞ ĐẦU
   * glyph: ký tự lớn minh hoạ; html được phép dùng thẻ <b>, <em>
   * Ô {heartbeats} sẽ là bộ đếm nhịp tim chạy trực tiếp.
   * ----------------------------------------------------- */
  STORY: [
    {
      glyph: "🌒",
      title: "Ngày 18 tháng 12 năm 2007",
      html:
        "Đó là những ngày cuối năm, khi nửa bắc Trái Đất đang đi qua những đêm dài nhất. " +
        "Chỉ vài ngày nữa là <b>Đông chí</b>, đêm dài nhất trong năm.<br><br>" +
        "Nhưng có một điều ít ai để ý: sau Đông chí, ngày nào mặt trời cũng ở lại lâu hơn một chút. " +
        "Ánh sáng luôn quay về.<br><br>" +
        "Và đúng vào mùa ấy, có một nguồn sáng nhỏ ra đời.",
    },
    {
      glyph: "חי",
      glyphClass: "glyph-text",
      title: "Con số 18",
      html:
        "Trong tiếng Do Thái, mỗi chữ cái cũng là một con số. Số 18 được viết thành chữ <b>“chai”</b> (חי), " +
        "nghĩa là <em>sự sống</em>.<br><br>" +
        "Người ta tặng nhau những món quà theo bội số của 18 để chúc nhau sống lâu, sống khoẻ.<br><br>" +
        "Có lẽ vì vậy mà {name} sinh ra đã mang theo con số của sự sống.",
    },
    {
      glyph: "♐︎",
      glyphClass: "glyph-text",
      title: "Dưới chòm Nhân Mã",
      html:
        "Nhân Mã là người cung thủ luôn giương cung về phía chân trời, được <b>Mộc tinh</b>, " +
        "hành tinh lớn nhất hệ Mặt Trời, che chở.<br><br>" +
        "Người ta bảo người tuổi Nhân Mã lạc quan, tò mò, ham học, và chẳng bao giờ chịu đứng yên một chỗ. " +
        "Mũi tên lúc nào cũng có hướng để bay tới.",
    },
    {
      glyph: "🕯️",
      title: "Năm Đinh Hợi",
      html:
        "Can <b>Đinh</b> thuộc Hoả, là ngọn lửa của ngọn nến, ngọn đèn: " +
        "không ồn ào nhưng đủ ấm để sưởi cho người ngồi cạnh.<br><br>" +
        "Mệnh <b>Ốc Thượng Thổ</b>, đất trên mái nhà, là thứ che mưa che nắng cho người khác.<br><br>" +
        "Nghe giống ai đó sau này sẽ khoác áo blouse trắng, đúng không?",
    },
    {
      glyph: "3",
      glyphClass: "glyph-text glyph-number",
      title: "Con số chủ đạo",
      html:
        "Cộng hết các chữ số của ngày sinh:<br>" +
        "<b>1 + 8 + 1 + 2 + 2 + 0 + 0 + 7 = 21 → 2 + 1 = 3</b><br><br>" +
        "Trong thần số học, số 3 là người mang tiếng cười, biết cách nói ra điều mình nghĩ, " +
        "và làm không khí xung quanh sáng hẳn lên.",
    },
    {
      glyph: "🫀",
      glyphClass: "glyph-beat",
      title: "{age} năm sau",
      html:
        "Nguồn sáng nhỏ ấy giờ đã {age} tuổi, là sinh viên Y năm hai. " +
        "Ngày ngày học cách nghe một trái tim, đọc một phim phổi, đếm từng tế bào máu, " +
        "tức là học cách giữ gìn chính <em>sự sống</em> mà con số 18 mang theo.<br><br>" +
        "Từ ngày chào đời tới giờ, trái tim của {name} đã đập khoảng<br>" +
        "{heartbeats}" +
        "<small>(tạm tính trung bình {bpm} nhịp/phút, sinh viên y đừng bắt bẻ nha 🙏)</small>",
    },
    {
      glyph: "🎁",
      title: "Và hôm nay…",
      html:
        "Hôm nay là sinh nhật lần thứ {age} của {name}.<br><br>" +
        "Có một hộp quà đã được chuẩn bị sẵn.<br>" +
        "Nhưng mà… quà đâu có dễ lấy vậy 😏",
    },
  ],

  /* -------------------------------------------------------
   * LỜI CHÚC Ở MỖI BƯỚC
   * ----------------------------------------------------- */
  WISHES: {
    // Sau thử thách 1 (giả vờ kết thúc lần 1)
    afterCaptcha:
      "Chúc mừng sinh nhật tuổi {age}! 🎂<br>" +
      "Chúc {name} luôn khoẻ mạnh, vì bác sĩ tương lai thì phải khoẻ trước đã. " +
      "Chúc thi đâu qua đó, giải phẫu nhớ hết, sinh lý hiểu hết, " +
      "còn hoá sinh thì… qua môn là được rồi.",

    // Sau thử thách 2 (giả vờ kết thúc lần 2)
    afterNonogram:
      "Chúc {name} tuổi mới lúc nào cũng có lý do để cười, có người để tin, " +
      "và có đủ 8 tiếng ngủ mỗi đêm (biết là khó với sinh viên y, nhưng cứ chúc).<br><br>" +
      "Giống cái nonogram vừa rồi: có lúc phải tô từng ô nhỏ, " +
      "nhưng rồi bức tranh lớn sẽ hiện ra.",

    // Sau thử thách 3, lời chúc thật
    final:
      "Lần này thì cuối thật rồi.<br><br>" +
      "Chúc {name} tuổi {age} giống con số 18: lúc nào cũng tràn đầy <em>sự sống</em>. " +
      "Giống mũi tên Nhân Mã: luôn có hướng để bay tới. " +
      "Giống ngọn lửa Đinh: đủ ấm cho mình và cho người bên cạnh.<br><br>" +
      "Mong {name} sẽ thành một bác sĩ giỏi, nhưng trước hết là một người thật hạnh phúc. " +
      "Những đêm dài rồi sẽ qua, và ánh sáng sẽ luôn quay về, như sau Đông chí vậy.<br><br>" +
      "Sinh nhật vui vẻ nhé! ❤️",
  },
};
