// Đoạt xá X6 (mục 119): chữ hiện hai chỉ số Thần thức / Đạo tâm ở bảng nhân vật. THUẦN (không DOM).
// Máy chủ chỉ gửi PHẦN CỘNG (`THAN_THUC_MSG`) và chỉ khi bật cờ `DOAT_XA`; tổng = nền theo cảnh giới + phần cộng.
import {
  DAO_TAM_MAX,
  THAN_THUC_MAX,
  totalDaoTam,
  totalThanThuc,
  type ThanThucSyncMsg,
} from "@tien-gioi/shared";

export const THAN_THUC_NOTE = "Dùng khi đấu đoạt xá trong thức hải, không đổi máu, công, tốc độ.";

/** `added` = `null` (chưa có tin / cờ off) → mảng rỗng (không hiện gì). */
export function thanThucLines(added: ThanThucSyncMsg | null, realm: number): string[] {
  if (added === null) return [];
  return [
    `Thần thức: ${Math.floor(totalThanThuc(realm, added.thanThuc))} / ${THAN_THUC_MAX}`,
    `Đạo tâm: ${Math.floor(totalDaoTam(added.daoTam))} / ${DAO_TAM_MAX}`,
    THAN_THUC_NOTE,
  ];
}
