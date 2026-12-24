// Thẻ AO-04..12 (chín áo bào theo trang bị còn lại, tiếp NV-03) ở trang duyệt, trên nhân vật lớp 40x52 (#2378).
// `node client/scripts/avatar/the-ao.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Hình CHỈ vào game sau khi người dùng tick.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { AO_TB2_MAU, hieuUngAo2, MA_AO_TB2 } from "./ao-trang-bi-2.mjs";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";

export const AO_NGAY = "2026-12-25";
const S = SIZES.S;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

/** Tên món (khớp `shared/src/items.ts`) và nét chính để người duyệt biết nhìn vào đâu. */
export const TA_AO = {
  suong_ho_bao: ["Sương Hồ Bào", "cổ lông, vạt tan thành sương, mặt cáo ở đai, đuôi cáo sau lưng; khói mỏng bay"],
  quy_giap_bao: ["Quy Giáp Bào", "phiến mai lục giác, yếm mai trước bụng, mai rùa viền vàng sau lưng; vòng hộ thuẫn loé"],
  giao_lan_bao: ["Giao Lân Bào", "vảy giọt nước ánh ngọc, gấu sóng, hàng vây trắng dọc sống lưng; bọt nước nổi"],
  han_lang_bao: ["Hàn Lang Bào", "cổ + gấu lông sói, khuy ngà cài ngang vạt, đầu sói sau lưng; tuyết rơi"],
  bao_huyet_nguyet: ["Bào Huyết Nguyệt", "trăng khuyết đỏ trước bụng, trăng tròn có bóng sói sau lưng, vòng răng sói; trăng đỏ + tàn lửa"],
  bao_lan_giao: ["Bào Lân Giao", "dải vảy lớn khâu bằng gân trắng bện, trân châu ở đai; sóng vỗ hai bên chân"],
  bao_sa_giap: ["Bào Sa Giáp", "đốt giáp bọ cạp chồng lớp, nang độc tím, càng vàng ở đai, con bọ cạp sau lưng; cát xoáy"],
  bao_khoi_giap: ["Bào Khôi Giáp", "phiến giáp đinh vàng, lệnh bài gỗ trước vạt, bánh răng sau lưng; vòng chuông ngân"],
  bao_hao_quang: ["Bào Hào Quang", "xích phong ấn bắt chéo, ấn vàng ở đai, tia vàng trên vạt, mặt trời sau lưng; tia sáng quanh người"],
}; // prettier-ignore

/** Một khung: tay không (kiếm che mất áo); sau lưng dùng tóc ngắn cho khỏi che hoạ tiết. */
export function khungAo2(id, gioi, dir, anim, f, fx) {
  const [main, sub] = AO_TB2_MAU[id].map(rampOf);
  const look = { ...LOOKS[gioi], ...(dir === "up" ? { toc: 12 } : {}), outfit: id, main, sub };
  const im = composeFrame(S, { ...look, kiem: null }, dir, anim, f);
  return fx === undefined ? im : im.blit(hieuUngAo2(S, id, fx), 0, 0);
}
const KICH = [
  ["nam", "down", "idle", 4],
  ["nam", "right", "walk", 6],
  ["nu", "down", "walk", 6],
  ["nu", "up", "idle", 4],
];
export const theAo = () =>
  MA_AO_TB2.map((id, i) => ({
    ma: `AO-${String(i + 4).padStart(2, "0")}`,
    doi_tuong: `Áo theo trang bị: ${TA_AO[id][0]}`,
    khung: KICH.flatMap(([g, d, a, n]) =>
      Array.from({ length: n }, (_, f) => khungAo2(id, g, d, a, f, f % 4)),
    ),
    chu_thich: `${TA_AO[id][1]}. Khung 40x52: đứng 4, đi phải 6, nữ đi xuống 6, sau lưng 4`,
  }));
export const writeAoTuLam = (dir) => ghiThe(dir, theAo(), AO_NGAY);

/** Tờ xem x4: mỗi áo bốn khung (nam trước, nam ngang, nữ trước, sau lưng), ba áo một hàng. */
export function writeAoAnh(dir) {
  const to = new Surface(12 * S.W, 3 * S.H).fill(0x6f8f5a);
  theAo().forEach((t, i) =>
    [0, 5, 12, 17].forEach((k, j) =>
      to.blit(t.khung[k], ((i % 3) * 4 + j) * S.W, Math.floor(i / 3) * S.H),
    ),
  );
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "AO-ao-trang-bi-2.png"), to.scale(4).toPNG());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeAoTuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeAoAnh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
