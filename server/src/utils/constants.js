// Cau hinh de thi A1 theo quy dinh hien hanh
export const EXAM_CONFIG = {
  QUESTION_COUNT: 25,     // so cau hoi moi de thi
  DURATION_MINUTES: 19,   // thoi gian lam bai (phut)
  PASS_SCORE: 21,         // so cau dung toi thieu de dat
  CRITICAL_COUNT: 1,      // so cau diem liet trong de
};

export const CATEGORIES = [
  { key: 'khai-niem-quy-tac', label: 'Khái niệm và quy tắc giao thông' },
  { key: 'van-hoa-dao-duc', label: 'Văn hóa và đạo đức lái xe' },
  { key: 'ky-thuat-lai-xe', label: 'Kỹ thuật lái xe' },
  { key: 'bien-bao', label: 'Biển báo đường bộ' },
  { key: 'sa-hinh', label: 'Sa hình' },
];

export const CATEGORY_KEYS = CATEGORIES.map((c) => c.key);
