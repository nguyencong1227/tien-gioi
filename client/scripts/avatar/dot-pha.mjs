// ĐỘT PHÁ / thăng cảnh giới (#3115, thẻ NV-27 .. NV-29, người dùng duyệt ở mục 116): ngồi xuống vận khí, cả người nhấc khỏi mặt đất, khí bung ra tay dang áo tóc tung, rồi đáp xuống đứng dậy.
// Dùng khung chốt của `ra-chieu.mjs`. `dong-tac.mjs` nhập tệp này nên KHÔNG nhập ngược lại: bảng nấc tóc `nacToc` được truyền vào.
import { tuTheChieu } from "./ra-chieu.mjs";

const NGOI = { cR: [66, 10, 60], cL: [66, 10, 60] }; // xếp bằng (`chan`: khoá đất theo gối)
const AN = { L: [44, -16, 86], R: [44, -16, 86] }; // hai tay chụm ấn trước ngực
const DUNG = {};
// prettier-ignore
export const DOT_PHA = {
  ten: "Đột phá",
  khung: 16,
  ms: 110,
  lap: false,
  /** Khung ngồi xếp bằng: 2-5 trên đất, 6-8 giữa không trung. */
  chan: [2, 3, 4, 5, 6, 7, 8],
  /** Các đoạn để nối hiệu ứng: khí bung ở khung 9, chạm đất ở khung 13. */
  bung: 9,
  dap: 13,
  chot: [
    [0, { lean: 10, L: [14, 24, 20], R: [14, 24, 20], k: [4, 6], cR: [30, 60, 16], cL: [30, 60, 16] }],
    [1, { lean: 20, L: [10, 46, 14], R: [10, 46, 14], k: [4, 6], cR: [48, 100, 28], cL: [48, 100, 28], vat: [1, 1] }],
    // vận khí: hai tay vòng xuống chụm ấn, hít sâu, cúi đầu dồn khí
    [2, { ...NGOI, lean: 4, L: [30, 50, 40], R: [30, 50, 40], toc: [0, 1] }],
    [3, { ...NGOI, ...AN, lean: 0, tho: 0.8, toc: [1, -1], vat: [0, -1] }],
    [4, { ...NGOI, ...AN, lean: 8, dau: 1.4, tho: 1.4, toc: [1, 1], vat: [0, 1] }],
    [5, { ...NGOI, ...AN, lean: 14, dau: 1.8, tho: -0.8, toc: [2, -2], vat: [1, -2, 1] }],
    // nhấc khỏi mặt đất, vạt áo phồng dần
    [6, { ...NGOI, ...AN, lean: 4, cao: 6, nang: 2, tho: 0.4, toc: [2, 2], vat: [1, 2, 1] }],
    [7, { ...NGOI, ...AN, lean: 0, cao: 13, nang: 3, tho: 1, toc: [3, -2], vat: [2, -2, 2] }],
    [8, { ...NGOI, lean: 16, dau: 1.8, L: [42, -16, 88], R: [42, -16, 88], cao: 18, nang: 3, tho: -1, toc: [3, 3], vat: [2, 3, 2] }],
    // khí bung: ưỡn ngực, tay hất lên cao, chân duỗi thả, tóc và vạt tung
    [9, { lean: -18, dau: -1, L: [-20, 88, 0], R: [-20, 88, 0], k: [-6, 14], cR: [-14, 16, 14], cL: [6, 44, 14], cao: 26, tho: 1.6, toc: [6, 4], vat: [5, 2, 5] }],
    [10, { lean: -26, dau: -1.6, L: [-10, 134, 0], R: [-10, 134, 0], k: [-6, 14], cR: [-20, 22, 16], cL: [10, 54, 16], cao: 29, tho: 2, toc: [4, -4], vat: [6, -2, 7] }],
    [11, { lean: -24, dau: -1.4, L: [-10, 126, 0], R: [-10, 126, 0], k: [-6, 14], cR: [-18, 20, 14], cL: [8, 50, 14], cao: 27, tho: 1.8, toc: [6, 4], vat: [4, 2, 5] }],
    [12, { lean: -2, L: [0, 80, 6], R: [0, 80, 6], k: [0, 8], cR: [4, 20, 10], cL: [16, 40, 10], cao: 13, toc: [3, -2], vat: [2, -2, 3] }],
    // đáp xuống khuỵu gối, đứng dậy
    [13, { lean: 26, L: [-20, 54, 14], R: [-20, 54, 14], k: [-10, 8], cR: [54, 104, 18], cL: [46, 100, 18], toc: [2, 2], vat: [3, 2, 2] }],
    [14, { lean: 14, L: [-6, 34, 16], R: [-6, 34, 16], k: [-4, 8], cR: [34, 66, 14], cL: [30, 62, 14], toc: [1, -1], vat: [2, -1] }],
    [15, { lean: -3, tho: 1.2, L: [2, 16, 12], R: [2, 16, 12], k: [-10, 10], cR: [4, 8, 4], cL: [4, 8, 4], toc: [1, 1], vat: [1, 1] }],
    [16, DUNG],
  ],
};
/** Kiếm khi ngồi vận khí: gác ngang / khuất sau người như lúc đả tọa, không dựng che mặt. */
const KIEM_NGOI = {
  down: { ang: 0, z: "front" },
  right: { ang: 4, z: "back" },
  up: { ang: 4, z: "back" },
  down_right: { ang: 3, z: "front" },
  up_right: { ang: 4, z: "back" },
};

/** Nhìn ngang thì tay dang hai bên chồng lên mặt: tách một tay hất lên trước, tay kiếm hất ra sau lưng. */
const tayNgang = (L, R) => ({
  armL: { a: L, s: 20, e: 0 },
  armR: { a: R, s: 20, e: 0 },
});
const TAY_NGANG = {
  9: tayNgang(70, -50),
  10: tayNgang(128, -82),
  11: tayNgang(116, -74),
  12: tayNgang(50, -34),
};

/** Tư thế khung `f` nhìn từ `dir` (cùng dạng với `tuThe` của `dong-tac.mjs`, kèm `doi`, `can`). `nacToc` = bảng nấc tóc của `dong-tac.mjs`. */
export function tuTheDotPha(f, dir, nacToc) {
  const h = dir === "left" ? "right" : dir;
  const p = tuTheChieu("dot_pha", f, h, nacToc, DOT_PHA);
  // khuỵu xuống và chạm đất ở góc nhìn trước: kiếm buông thẳng sẽ chọc ra khỏi khung, nên chếch vào trong
  const thap = (f === 1 || f === DOT_PHA.dap) && h.startsWith("down");
  if (DOT_PHA.chan.includes(f) || thap) p.kiem = thap ? { ang: 1, z: "front" } : KIEM_NGOI[h];
  if (h === "right" && TAY_NGANG[f]) Object.assign(p, TAY_NGANG[f]);
  if (f === DOT_PHA.bung) p.mat = 1; // nhắm mắt tới lúc khí bung, khung sau mới mở
  return p;
}
