/* global process */
// Dựng thẻ duyệt cho đạn quái thường theo họ (#3807): mỗi loài trong họ một cảnh "ra đòn -> đạn bay -> trúng người", đạn bay đúng tốc độ máy chủ. Nền cỏ là nền giả; chưa nối vào game nên chưa quay được trong game.
// Chạy: node client/scripts/ghep-dan-ho.mjs   -> docs/art/tu-lam/<mã>/U.png + mục trong manifest.json
import path from "node:path";
import { BUOC, W, H, DAT, dan, daiCanh, ghiThe, layNguoi } from "./ghep-don-me-hat.mjs";
import { bam } from "./hieu-ung/but.mjs";
import { QUAI_KHUNG } from "./quai-khung/gen-quai.mjs";
import { DAN_HO, veDanHo } from "./vat-the/dan-ho.mjs";

/** Tên, tốc độ đạn (`boltSpeed`, px / giây; test đối chiếu với `MONSTERS`) và chỗ đạn rời thân, tính từ giữa chân. */
export const CANH_LOAI = {
  doc_thiem: { ten: "Độc Thiềm", toc: 220, mieng: [14, -12] },
  doc_tuoc: { ten: "Độc Tước", toc: 240, mieng: [12, -14] },
  doc_giac_trung: { ten: "Độc Giác Trùng", toc: 240, mieng: [16, -24] },
  quy_dien_chu: { ten: "Quỷ Diện Chu", toc: 240, mieng: [18, -20] },
  xuong_rong_tinh: { ten: "Xương Rồng Tinh", toc: 240, mieng: [16, -28] },
  hu_cot_thuu: { ten: "Hủ Cốt Thứu", toc: 230, mieng: [24, -28] },
  phong_nha: { ten: "Phong Nha", toc: 300, mieng: [14, -18] },
  liet_khong_ung: { ten: "Liệt Không Ưng", toc: 340, mieng: [20, -34] },
  huyet_anh: { ten: "Huyết Ảnh", toc: 320, mieng: [12, -18] },
  huyet_mi: { ten: "Huyết Mị", toc: 240, mieng: [12, -18] },
  huyet_sat_chan_truyen: { ten: "Huyết Sát Chân Truyền", toc: 240, mieng: [14, -18] },
  hac_phong_lang: { ten: "Hắc Phong Lang", toc: 320, mieng: [18, -18] },
  tan_anh_lang: { ten: "Tàn Ảnh Lang", toc: 320, mieng: [18, -18] },
  hai_u_linh: { ten: "Hải U Linh", toc: 320, mieng: [16, -22] },
  han_son_quy: { ten: "Hàn Sơn Quỷ", toc: 320, mieng: [18, -28] },
  vien_linh: { ten: "Linh Viên", toc: 300, mieng: [12, -18] },
  thong_ty_vien: { ten: "Thông Tý Viên", toc: 300, mieng: [12, -18] },
  thinh_kinh_bach_vien: { ten: "Thính Kinh Bạch Viên", toc: 300, mieng: [14, -18] },
  kiem_linh: { ten: "Kiếm Linh", toc: 320, mieng: [12, -20] },
  hao_quang_linh: { ten: "Hào Quang Linh", toc: 260, mieng: [14, -20] },
  suong_ho: { ten: "Sương Hồ", toc: 280, mieng: [16, -16] },
};
const QUAI_X = 54;
const NGUOI_X = 206;
const MS_DANH = 75;
const RA = 3 * MS_DANH; // đạn rời thân ở khung thứ tư của động tác đánh

function nenCo() {
  const s = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const r = bam(x, y >> 1, 3);
      const c = r > 0.97 ? 0x7fa45c : r < 0.03 ? 0x527240 : bam(x >> 4, y >> 3, 5) > 0.6 ? 0x668a4c : 0x628648; // prettier-ignore
      s.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], (y * W + x) * 4);
    }
  return s;
}
/** Mọi khung cảnh của loài `loai` bắn bộ `bo`. */
function canh(bo, loai, nguoi) {
  const q = QUAI_KHUNG[loai];
  const { toc, mieng } = CANH_LOAI[loai];
  const he = bo.loai[loai];
  const [bay, trung] = bo.phan;
  const [x0, y0] = [QUAI_X + mieng[0], DAT + mieng[1]];
  const [x1, y1] = [NGUOI_X - 4, DAT - 16];
  const ms = (Math.hypot(x1 - x0, y1 - y0) / toc) * 1000;
  const het = RA + ms + trung.khung * trung.ms;
  const nen = nenCo();
  const ra = [];
  for (let t = 0; t < het + 50; t += BUOC) {
    const s = new Uint8ClampedArray(nen);
    const dat = (p, k, x, y) =>
      dan(s, veDanHo(p, k, he, bo.mau).data, p.w, p.h, x - p.neo[0], y - p.neo[1]);
    const kq = Math.floor(t / MS_DANH);
    const h = kq < 6 ? q.ve("danh", kq) : q.ve("tho", Math.floor((t - 450) / 220) % 4);
    dan(s, h.data, q.w, q.h, QUAI_X - q.w / 2, DAT - q.soDo.dat);
    const b = t - RA;
    const tr = b - ms;
    const n = nguoi(tr >= 0 && tr < 250 ? "me-hurt-down" : "me-idle-down");
    dan(s, n.a, n.w, n.h, NGUOI_X - n.w / 2 + (tr >= 0 && tr < 150 ? 2 : 0), DAT - n.h + 3);
    if (b >= 0 && tr < 0)
      dat(bay, Math.floor(b / bay.ms) % bay.khung, x0 + ((x1 - x0) * b) / ms, y0 + ((y1 - y0) * b) / ms); // prettier-ignore
    if (tr >= 0 && t < het) dat(trung, Math.floor(tr / trung.ms), NGUOI_X, DAT - 4);
    ra.push(s);
  }
  return ra;
}
/** Thẻ duyệt: `{ ma: { png, muc } }`; các loài của họ nối nhau thành một cảnh dài. */
export function dungThe() {
  const nguoi = layNguoi();
  return Object.fromEntries(
    Object.entries(DAN_HO).map(([ma, bo]) => {
      const loai = Object.keys(bo.loai);
      // trang duyệt nhận tối đa 64 khung: ghép hai loài, ưu tiên hai hệ màu khác nhau
      const khac = loai.find((l) => bo.loai[l] !== bo.loai[loai[0]]) ?? loai[1];
      const ds = [loai[0], khac].filter(Boolean).flatMap((l) => canh(bo, l, nguoi));
      const muc = {
        doi_tuong: `Đạn quái theo họ: ${bo.ten} (${loai.map((l) => CANH_LOAI[l].ten).join(", ")})`,
        nhom: "DQ",
        phuong_an: [
          {
            chu: "U",
            ten: "đạn riêng của họ",
            anh: `${ma}/U.png`,
            chu_thich: `cảnh ghép thử, chưa nối vào game: ${bo.chu_thich}`,
            co_goc: [W, H],
            so_khung: ds.length,
            dong_tac: [{ ten: bo.ten, khung: ds.length, ms: BUOC, lap: true }],
            ngay: "2027-01-02",
          },
        ],
      };
      return [ma, { png: daiCanh(ds).toPNG(), muc }];
    }),
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) ghiThe(dungThe());
