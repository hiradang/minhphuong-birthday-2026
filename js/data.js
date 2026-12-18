/* =========================================================
 * DỮ LIỆU CÁC THỬ THÁCH (có thể chỉnh nếu muốn)
 * ========================================================= */

const GAME_DATA = {
  /* ---------- Thử thách 1: Captcha ---------- */
  captcha: {
    // Chữ trong captcha (thuật ngữ y khoa, không phân biệt hoa/thường)
    words: [
      "AORTA", "PLASMA", "NEPHRON", "SYSTOLE", "ALVEOLI", "STERNUM",
      "PLATELET", "BRONCHUS", "INSULIN", "NEURON", "SEPSIS", "DIASTOLE",
      "VENTRICLE", "PLEURA", "TRACHEA", "FEMUR",
    ],
    // Ô hình: chỉ ô "real" mới là tim thật
    realHeart: "🫀",
    decoys: ["❤️", "💖", "💗", "💔", "💘", "💓", "🫁", "🧠", "🩸", "🫶", "♥️", "💕"],
    realCount: 4,
    gridSize: 16,
    escapeQuips: [
      "Ối, trượt rồi 🙈",
      "Robot thì bấm nhanh lắm, thử lại đi 🤖",
      "Gần rồi! (không, xa lắm)",
    ],
  },

  /* ---------- Thử thách 2: Nonogram ----------
   * '#' = ô tô, '.' = ô trống. Đã kiểm tra: nghiệm duy nhất, giải được bằng logic.
   */
  nonogram: {
    title: "Trái tim đang đập",
    solution: [
      ".##....##.",
      "####..####",
      "####.#####",
      "###.#.####",
      "##.###.###",
      "..#####...",
      ".########.",
      "..######..",
      "...####...",
      "....##....",
    ],
    hintTeases: [
      "Gợi ý: hãy giải nó 🤓",
      "Gợi ý: ô nào cần tô thì tô, ô nào không thì đừng tô.",
      "Thôi được rồi, gợi ý thật đây 👇",
    ],
  },

  /* ---------- Thử thách 3: Nối thuật ngữ ---------- */
  matching: {
    // Hiệp 1: tiếng Anh ↔ tiếng Việt (trộn nhiều chuyên khoa)
    round1Count: 7,
    round1: [
      // Tim mạch
      { en: "Tachycardia", vi: "Nhịp tim nhanh", tag: "cardio" },
      { en: "Bradycardia", vi: "Nhịp tim chậm", tag: "cardio" },
      { en: "Myocardial infarction", vi: "Nhồi máu cơ tim", tag: "cardio" },
      { en: "Atrial fibrillation", vi: "Rung nhĩ", tag: "cardio" },
      { en: "Hypertension", vi: "Tăng huyết áp", tag: "cardio" },
      { en: "Angina pectoris", vi: "Cơn đau thắt ngực", tag: "cardio" },
      { en: "Endocarditis", vi: "Viêm nội tâm mạc", tag: "cardio" },
      { en: "Ischemia", vi: "Thiếu máu cục bộ", tag: "cardio" },
      // Huyết học
      { en: "Anemia", vi: "Thiếu máu", tag: "heme" },
      { en: "Thrombocytopenia", vi: "Giảm tiểu cầu", tag: "heme" },
      { en: "Leukocytosis", vi: "Tăng bạch cầu", tag: "heme" },
      { en: "Hemophilia", vi: "Bệnh máu khó đông", tag: "heme" },
      { en: "Erythrocyte", vi: "Hồng cầu", tag: "heme" },
      { en: "Coagulation", vi: "Sự đông máu", tag: "heme" },
      { en: "Leukemia", vi: "Bệnh bạch cầu (ung thư máu)", tag: "heme" },
      // Hô hấp
      { en: "Pneumonia", vi: "Viêm phổi", tag: "pulmo" },
      { en: "Pleural effusion", vi: "Tràn dịch màng phổi", tag: "pulmo" },
      { en: "Pneumothorax", vi: "Tràn khí màng phổi", tag: "pulmo" },
      { en: "Pulmonary embolism", vi: "Thuyên tắc phổi", tag: "pulmo" },
      { en: "Dyspnea", vi: "Khó thở", tag: "pulmo" },
      { en: "Hemoptysis", vi: "Ho ra máu", tag: "pulmo" },
      { en: "Atelectasis", vi: "Xẹp phổi", tag: "pulmo" },
      { en: "Alveolus", vi: "Phế nang", tag: "pulmo" },
      // Linh tinh để trộn
      { en: "Cyanosis", vi: "Tím tái", tag: "misc" },
      { en: "Edema", vi: "Phù", tag: "misc" },
      { en: "Syncope", vi: "Ngất", tag: "misc" },
    ],

    // Hiệp 2: viết tắt ↔ tên đầy đủ
    round2Count: 6,
    round2: [
      { en: "MI", vi: "Myocardial infarction" },
      { en: "AF", vi: "Atrial fibrillation" },
      { en: "DVT", vi: "Deep vein thrombosis" },
      { en: "PE", vi: "Pulmonary embolism" },
      { en: "COPD", vi: "Chronic obstructive pulmonary disease" },
      { en: "ARDS", vi: "Acute respiratory distress syndrome" },
      { en: "CBC", vi: "Complete blood count" },
      { en: "ECG", vi: "Electrocardiogram" },
      { en: "INR", vi: "International normalized ratio" },
      { en: "CHF", vi: "Congestive heart failure" },
      { en: "ABG", vi: "Arterial blood gas" },
      { en: "DIC", vi: "Disseminated intravascular coagulation" },
      { en: "CPR", vi: "Cardiopulmonary resuscitation" },
      { en: "RBC", vi: "Red blood cell" },
    ],

    wrongQuips: [
      "Sai rồi, thầy giải phẫu mà thấy là buồn lắm đó 😢",
      "Hmm… câu này mà vào đề thi là toang nha.",
      "Gần đúng! (không, sai hoàn toàn)",
      "Bình tĩnh, hít thở sâu… dùng phế nang ấy 🫁",
      "Câu này có trong slide tuần 3 đó 👀",
      "Sai tiếp là gọi người nhà lên nói chuyện nha 😤",
    ],
  },
};
