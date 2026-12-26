// RA CHIÊU cử động CẢ NGƯỜI (QUYET_DINH_M3 mục 106 điểm 3, thay bộ niệm chú chỉ nhúc nhích tay): lấy đà, hạ trọng tâm, bước hoặc bật chân, xoay hông vai, tay vung hết tầm,
// dừng ở đỉnh đòn rồi thu. Năm nhóm chiêu năm dáng khác hẳn nhau, mỗi nhóm hai bậc: thường (thẻ NV-13 .. 17) và CAO (nhảy, xoay vòng, lơ lửng; thẻ NV-18 .. 22, mục 102.6).
// Mỗi động tác là vài KHUNG CHỐT, khung giữa nội suy. Ngoài tư thế, mỗi khung còn có:
// - `doi` {x, y, cao}: cả người dời bao nhiêu điểm trên màn hình so với chỗ đứng (x, y = trên mặt đất, `cao` = rời đất): bước tới và nhảy không bị khung 40x52 cắt;
// - `huong`: hướng NHÌN của khung đó khi xoay vòng (không có = hướng của người chơi);
// - `can`: dời hình trong khung cho lọt hai tay dang và lưỡi kiếm (đã trừ sẵn vào `doi`).
import { laCheo } from "./goc-cheo.mjs";
import { lerpPose, pose, SIZES, skeleton } from "./rig.mjs";

export const NIEM = ["cast_thrust", "cast_slam", "cast_sweep", "cast_raise", "cast_channel"];
export const caoCua = (a) => `${a}_cao`;
export const NIEM_CAO = NIEM.map(caoCua);
/** Tên động tác của bộ cũ (vệt, quầng sáng FX-02 .. FX-06 vẽ theo bộ cũ). */
export const gocCua = (a) => a.replace(/_cao$/, "");

/** Khung mới -> khung vệt cũ: khung 3 ra đòn, khung 4 đỉnh đòn. */
export const VET_NIEM = { 3: 1, 4: 2 };

/** Một khung chốt. `R` / `L` = tay phải (cầm kiếm) / trái [trước-sau, dang, gập]; `k` = kiếm [góc, dang]; `cR` / `cL` = chân [đùi trước-sau, gối gập, dang]. */
function chot({
  lean = 0,
  xoay = 0,
  nghieng = 0,
  R = [3, 9, 10],
  L = [3, 7, 8],
  k = [-14, 12],
  cR = [0, 0, 0],
  cL = [0, 0, 0],
  toi = 0, // bước tới trước (px)
  ngang = 0, // sang bên phải nhân vật (px)
  cao = 0, // rời đất (px)
  nang = 0, // phần của `cao` vẽ ngay trong khung (chừa chỗ cho kiếm chĩa xuống khi đang bay)
  tho = 0,
  dau = 0.4,
  toc = [0, 0], // đuôi tóc: [bay ra sau khi nhìn ngang, đưa sang bên phải nhân vật]
  vat = [0, 0], // vạt áo: như trên, số thứ ba (nếu có) = gấu phồng đều hai bên
}) {
  const chan = ([a, g, s]) => ({ a, k: g, s, s2: s * -0.15 });
  const tay = ([a, s, e]) => ({ a, s, e, s2: s * 0.7 });
  return {
    lean,
    twist: xoay,
    nghieng,
    back: 0,
    breath: tho,
    lift: (nang * 48) / SIZES.S.W,
    ngoi: 0,
    dau,
    hair: 0,
    mat: 0,
    armR: tay(R),
    armL: tay(L),
    wp: { a: k[0], s: k[1] },
    legR: chan(cR),
    legL: chan(cL),
    d: { toi, ngang, cao: cao - nang },
    t: { sau: toc[0], ben: toc[1] },
    v: { sau: vat[0], ben: vat[1], xoe: vat[2] ?? 0 },
  };
}

const DUNG = {};
/** Các khung chốt [khung, dáng]; khung thiếu thì nội suy giữa hai chốt kề. `quay` = {khung: số nấc 90 độ quay sang TRÁI nhân vật}. */
export const RA_CHIEU = {
  // Đâm: ngồi thụt về chân sau rút kiếm, rồi lao xoạc chân dài, tay trái vung thẳng ra sau.
  cast_thrust: {
    chot: [
      [
        0,
        {
          lean: 4,
          xoay: -14,
          R: [-14, 16, 60],
          L: [30, 14, 30],
          k: [60, 6],
          cR: [10, 26, 6],
          cL: [22, 30, 6],
          toi: -1,
        },
      ],
      [
        1,
        {
          lean: -14,
          xoay: -42,
          nghieng: 8,
          R: [-52, 24, 100],
          L: [82, 8, 4],
          k: [88, 6],
          cR: [-24, 44, 14],
          cL: [44, 34, 8],
          toi: -5,
          toc: [-2, -2],
          vat: [0, -2],
        },
      ],
      [
        2,
        {
          lean: 14,
          xoay: 4,
          R: [10, 14, 70],
          L: [40, 26, 20],
          k: [90, 0],
          cR: [44, 60, 8],
          cL: [-20, 14, 10],
          toi: 4,
          cao: 2,
          toc: [2, 0],
          vat: [2, 0],
        },
      ],
      [
        3,
        {
          lean: 24,
          xoay: 38,
          nghieng: -8,
          R: [20, 28, 70],
          L: [-60, 50, 0],
          k: [90, 0],
          cR: [62, 74, 8],
          cL: [-22, 0, 14],
          toi: 12,
          toc: [4, 2],
          vat: [4, 2],
        },
      ],
      [
        4,
        {
          lean: 28,
          xoay: 44,
          nghieng: -10,
          R: [24, 28, 66],
          L: [-64, 56, 0],
          k: [90, 0],
          cR: [64, 80, 8],
          cL: [-23, 0, 16],
          toi: 14,
          toc: [4, 3],
          vat: [4, 3],
        },
      ],
      [
        6,
        {
          lean: 22,
          xoay: 34,
          nghieng: -6,
          R: [2, 26, 88],
          L: [-50, 46, 10],
          k: [88, 2],
          cR: [58, 72, 8],
          cL: [-24, 4, 14],
          toi: 13,
          toc: [3, 1],
          vat: [3, 1],
        },
      ],
      [
        8,
        {
          lean: 8,
          xoay: 10,
          R: [34, 10, 34],
          L: [-14, 18, 20],
          k: [40, 10],
          cR: [30, 34, 6],
          cL: [-14, 12, 6],
          toi: 6,
          toc: [1, -1],
          vat: [1, -1],
        },
      ],
      [10, DUNG],
    ],
  },
  // Bổ xuống đất: nhón vươn hết người giơ kiếm quá đầu, rồi sụp một gối cắm kiếm.
  cast_slam: {
    chot: [
      [
        0,
        {
          lean: 14,
          R: [30, 10, 40],
          L: [34, 8, 40],
          k: [60, 0],
          cR: [34, 62, 10],
          cL: [30, 60, 10],
        },
      ],
      [
        1,
        {
          lean: -14,
          R: [128, 14, 26],
          L: [124, 14, 30],
          k: [205, 0],
          cR: [4, 0, 4],
          cL: [-14, 14, 4],
          cao: 5,
          toc: [-1, 0],
          vat: [-1, 0],
        },
      ],
      [
        2,
        {
          lean: -20,
          R: [150, 16, 30],
          L: [146, 16, 34],
          k: [225, 0],
          cR: [40, 70, 6],
          cL: [-26, 40, 6],
          toi: 5,
          cao: 11,
          toc: [-2, 0],
          vat: [0, 0],
        },
      ],
      [
        3,
        {
          lean: 34,
          R: [50, 0, -40],
          L: [54, 2, -34],
          k: [6, 0],
          cR: [78, 96, 22],
          cL: [10, 88, 20],
          toi: 9,
          toc: [4, 1],
          vat: [3, 2],
        },
      ],
      [
        4,
        {
          lean: 40,
          R: [52, 0, -46],
          L: [56, 2, -40],
          k: [6, 0],
          cR: [82, 104, 26],
          cL: [14, 98, 24],
          toi: 9,
          toc: [4, -1],
          vat: [3, -2],
        },
      ],
      [
        6,
        {
          lean: 36,
          R: [50, 0, -42],
          L: [54, 2, -36],
          k: [6, 0],
          cR: [80, 100, 24],
          cL: [-4, 88, 22],
          toi: 9,
          toc: [2, -1],
          vat: [2, -1],
        },
      ],
      [
        8,
        {
          lean: 14,
          xoay: 8,
          R: [30, 8, 14],
          L: [10, 14, 20],
          k: [30, 8],
          cR: [36, 48, 10],
          cL: [-6, 30, 8],
          toi: 5,
          toc: [1, 0],
          vat: [1, 0],
        },
      ],
      [10, DUNG],
    ],
  },
  // Quét ngang: mã bộ thấp, vặn hẳn người về bên kiếm rồi dồn trọng tâm quét sang bên kia.
  cast_sweep: {
    chot: [
      [
        0,
        {
          lean: 4,
          xoay: -26,
          nghieng: 6,
          R: [10, 34, 30],
          L: [44, 0, 50],
          k: [30, 50],
          cR: [8, 26, 20],
          cL: [10, 26, 14],
          ngang: 1,
        },
      ],
      [
        1,
        {
          lean: 0,
          xoay: -58,
          nghieng: 18,
          R: [-20, 62, 10],
          L: [60, -20, 60],
          k: [20, 80],
          cR: [10, 58, 44],
          cL: [6, 6, 34],
          ngang: 6,
          toc: [-1, 3],
          vat: [0, 3],
        },
      ],
      [
        2,
        {
          lean: 8,
          xoay: -20,
          nghieng: 6,
          R: [46, 40, 10],
          L: [30, 20, 40],
          k: [70, 40],
          cR: [14, 48, 38],
          cL: [12, 40, 38],
          ngang: 1,
          toi: 3,
          toc: [1, 3],
          vat: [1, 3],
        },
      ],
      [
        3,
        {
          lean: 14,
          xoay: 22,
          nghieng: -10,
          R: [66, 4, 24],
          L: [-30, 56, 10],
          k: [88, -8],
          cR: [12, 20, 40],
          cL: [22, 62, 44],
          ngang: -4,
          toi: 5,
          toc: [3, -1],
          vat: [3, -2],
        },
      ],
      [
        4,
        {
          lean: 12,
          xoay: 58,
          nghieng: -22,
          R: [70, -50, 0],
          L: [-50, 66, 0],
          k: [62, -74],
          cR: [6, 4, 40],
          cL: [18, 72, 50],
          ngang: -8,
          toi: 5,
          toc: [3, -2],
          vat: [3, -4],
        },
      ],
      [
        6,
        {
          lean: 10,
          xoay: 48,
          nghieng: -18,
          R: [64, -44, 6],
          L: [-40, 60, 6],
          k: [58, -70],
          cR: [6, 8, 38],
          cL: [16, 64, 46],
          ngang: -8,
          toi: 5,
          toc: [2, -2],
          vat: [2, -3],
        },
      ],
      [
        8,
        {
          lean: 6,
          xoay: 14,
          nghieng: -4,
          R: [24, 0, 20],
          L: [-10, 26, 16],
          k: [20, 6],
          cR: [8, 18, 16],
          cL: [8, 28, 18],
          ngang: -3,
          toi: 2,
          toc: [1, 1],
          vat: [1, 1],
        },
      ],
      [10, DUNG],
    ],
  },
  // Giơ tay phóng: hai tay vòng rộng gom khí, bật dậy giơ tay lên trời, rồi tấn dài đẩy chưởng ra trước.
  cast_raise: {
    chot: [
      [
        0,
        {
          lean: 10,
          xoay: 20,
          nghieng: -6,
          L: [-20, 40, 40],
          R: [-20, 34, 20],
          k: [-30, 30],
          cR: [28, 52, 12],
          cL: [20, 48, 12],
        },
      ],
      [
        1,
        {
          lean: 16,
          xoay: 40,
          nghieng: -12,
          L: [-46, 60, 50],
          R: [-34, 44, 16],
          k: [-44, 40],
          cR: [44, 80, 16],
          cL: [14, 66, 16],
          toi: -3,
          toc: [0, -2],
          vat: [1, -2],
        },
      ],
      [
        2,
        {
          lean: -6,
          xoay: 10,
          L: [110, 30, 20],
          R: [-30, 40, 14],
          k: [-44, 34],
          cR: [10, 20, 6],
          cL: [6, 16, 6],
          cao: 2,
          toc: [-1, 0],
          vat: [1, 0],
        },
      ],
      [
        3,
        {
          lean: -16,
          xoay: -18,
          nghieng: 8,
          L: [164, 26, 4],
          R: [-40, 46, 10],
          k: [-50, 40],
          cR: [-12, 0, 6],
          cL: [16, 34, 6],
          cao: 7,
          toc: [-2, 1],
          vat: [2, 1],
        },
      ],
      [
        4,
        {
          lean: 24,
          xoay: -46,
          nghieng: 6,
          L: [90, 26, 0],
          R: [-66, 54, 4],
          k: [-60, 40],
          cR: [-52, 0, 12],
          cL: [74, 74, 10],
          toi: 12,
          toc: [4, -2],
          vat: [4, -3],
        },
      ],
      [
        6,
        {
          lean: 20,
          xoay: -40,
          nghieng: 4,
          L: [88, 24, 4],
          R: [-56, 48, 8],
          k: [-54, 36],
          cR: [-46, 4, 12],
          cL: [68, 70, 10],
          toi: 12,
          toc: [2, -2],
          vat: [3, -2],
        },
      ],
      [
        8,
        {
          lean: 8,
          xoay: -12,
          L: [36, 12, 30],
          R: [-14, 20, 14],
          k: [-26, 20],
          cR: [-14, 12, 6],
          cL: [30, 36, 6],
          toi: 5,
          toc: [1, 1],
          vat: [1, 1],
        },
      ],
      [10, DUNG],
    ],
  },
  // Kết ấn: bước sang ngang xuống trung bình tấn, hai tay vẽ vòng lớn quá đầu rồi chụm ấn, dồn khí ép xuống.
  cast_channel: {
    chot: [
      [
        0,
        {
          lean: 6,
          L: [20, 40, 20],
          R: [20, 40, 20],
          k: [40, 40],
          cR: [14, 30, 20],
          cL: [14, 30, 20],
        },
      ],
      [
        1,
        {
          lean: -4,
          L: [30, 84, 0],
          R: [30, 84, 0],
          k: [176, 4],
          cR: [16, 34, 34],
          cL: [16, 34, 34],
          toc: [0, 2],
          vat: [0, 2],
        },
      ],
      [
        2,
        {
          lean: -10,
          L: [168, 26, 10],
          R: [168, 26, 10],
          k: [180, 10],
          cR: [10, 20, 32],
          cL: [10, 20, 32],
          cao: 6,
          tho: 0,
          toc: [-1, 1],
          vat: [1, 1],
        },
      ],
      [
        3,
        {
          lean: 4,
          L: [46, -16, 84],
          R: [46, -16, 84],
          k: [178, -6],
          cR: [38, 80, 52],
          cL: [38, 80, 52],
          toc: [2, -1],
          vat: [1, -2],
        },
      ],
      [
        4,
        {
          lean: 8,
          L: [50, -16, 78],
          R: [50, -16, 78],
          k: [180, -6],
          cR: [42, 92, 52],
          cL: [42, 92, 52],
          tho: -1,
          toc: [2, -2],
          vat: [2, -3],
        },
      ],
      [
        5,
        {
          lean: 4,
          L: [48, -16, 82],
          R: [48, -16, 82],
          k: [180, -6],
          cR: [38, 82, 52],
          cL: [38, 82, 52],
          toc: [3, 2],
          vat: [2, 3],
        },
      ],
      [
        6,
        {
          lean: 8,
          L: [50, -16, 78],
          R: [50, -16, 78],
          k: [180, -6],
          cR: [42, 92, 52],
          cL: [42, 92, 52],
          tho: -1,
          toc: [2, -2],
          vat: [2, -3],
        },
      ],
      [
        7,
        {
          lean: 0,
          L: [20, 70, 6],
          R: [20, 70, 6],
          k: [4, 6],
          cR: [18, 46, 40],
          cL: [18, 46, 40],
          toc: [1, 1],
          vat: [1, 2],
        },
      ],
      [10, DUNG],
    ],
  },
  // Đâm, bậc cao: bật khỏi đất lao người ngang như mũi tên, đáp xoạc chân thật xa.
  cast_thrust_cao: {
    chot: [
      [
        0,
        {
          lean: 26,
          xoay: -30,
          R: [-50, 20, 80],
          L: [50, 20, 30],
          k: [80, 6],
          cR: [50, 96, 12],
          cL: [44, 96, 12],
          toi: -4,
        },
      ],
      [
        1,
        {
          lean: 4,
          xoay: -44,
          nghieng: 6,
          R: [-56, 26, 96],
          L: [96, 10, 0],
          k: [90, 4],
          cR: [70, 100, 8],
          cL: [-20, 40, 8],
          toi: 0,
          cao: 12,
          toc: [-1, -2],
          vat: [0, -2],
        },
      ],
      [
        2,
        {
          lean: 34,
          xoay: 0,
          R: [-34, 22, 124],
          L: [50, 40, 10],
          k: [90, 0],
          cR: [10, 60, 6],
          cL: [-20, 60, 8],
          toi: 10,
          cao: 18,
          toc: [2, 0],
          vat: [3, 0],
        },
      ],
      [
        3,
        {
          nang: 6,
          lean: 38,
          xoay: 40,
          R: [14, 28, 76],
          L: [-60, 60, 0],
          k: [90, 0],
          cR: [56, 124, 8],
          cL: [4, 50, 12],
          toi: 17,
          cao: 14,
          dau: 0.2,
          toc: [4, 2],
          vat: [4, 2],
        },
      ],
      [
        4,
        {
          nang: 6,
          lean: 40,
          xoay: 46,
          R: [18, 28, 72],
          L: [-66, 64, 0],
          k: [90, 0],
          cR: [60, 130, 8],
          cL: [4, 54, 14],
          toi: 22,
          cao: 11,
          dau: 0.2,
          toc: [4, 3],
          vat: [4, 3],
        },
      ],
      [
        5,
        {
          lean: 32,
          xoay: 42,
          R: [14, 26, 76],
          L: [-56, 56, 0],
          k: [90, 0],
          cR: [58, 70, 8],
          cL: [-14, 26, 16],
          toi: 24,
          cao: 3,
          dau: 0.3,
          toc: [4, 2],
          vat: [4, 2],
        },
      ],
      [
        6,
        {
          lean: 26,
          xoay: 40,
          nghieng: -8,
          R: [4, 24, 86],
          L: [-50, 50, 0],
          k: [90, 0],
          cR: [72, 92, 10],
          cL: [-24, 0, 16],
          toi: 24,
          toc: [3, -2],
          vat: [4, -2],
        },
      ],
      [
        8,
        {
          lean: 14,
          xoay: 14,
          R: [40, 10, 30],
          L: [-20, 24, 20],
          k: [44, 10],
          cR: [44, 54, 8],
          cL: [-20, 14, 8],
          toi: 8,
          toc: [1, -1],
          vat: [1, -1],
        },
      ],
      [10, DUNG],
    ],
  },
  // Bổ, bậc cao: tung mình lên cao, gập gối ưỡn lưng, giáng thẳng xuống bằng cả hai gối.
  cast_slam_cao: {
    chot: [
      [
        0,
        {
          lean: 34,
          R: [10, 24, 40],
          L: [10, 24, 40],
          k: [10, 4],
          cR: [58, 112, 18],
          cL: [54, 112, 18],
        },
      ],
      [
        1,
        {
          lean: -10,
          R: [150, 18, 16],
          L: [146, 18, 20],
          k: [200, 0],
          cR: [10, 10, 4],
          cL: [-10, 20, 4],
          toi: 2,
          cao: 18,
          toc: [2, 1],
          vat: [-1, 1],
        },
      ],
      [
        2,
        {
          lean: -28,
          R: [160, 20, 34],
          L: [156, 20, 38],
          k: [235, 0],
          cR: [30, 110, 16],
          cL: [20, 116, 16],
          toi: 7,
          cao: 27,
          toc: [-2, 0],
          vat: [0, 0],
        },
      ],
      [
        3,
        {
          lean: 40,
          R: [74, 0, -40],
          L: [76, 2, -36],
          k: [6, 0],
          cR: [84, 112, 40],
          cL: [52, 124, 36],
          toi: 12,
          cao: 0,
          toc: [4, 1],
          vat: [4, 3],
        },
      ],
      [
        4,
        {
          lean: 44,
          R: [78, 0, -44],
          L: [80, 2, -40],
          k: [6, 0],
          cR: [84, 112, 44],
          cL: [50, 124, 40],
          toi: 12,
          toc: [4, -2],
          vat: [4, -4],
        },
      ],
      [
        6,
        {
          lean: 38,
          R: [72, 0, -38],
          L: [74, 2, -34],
          k: [6, 0],
          cR: [82, 108, 40],
          cL: [50, 120, 36],
          toi: 12,
          toc: [2, 1],
          vat: [2, 2],
        },
      ],
      [
        8,
        {
          lean: 18,
          xoay: 8,
          R: [34, 8, 10],
          L: [6, 20, 20],
          k: [30, 8],
          cR: [44, 62, 14],
          cL: [0, 42, 12],
          toi: 7,
          toc: [1, 0],
          vat: [1, 0],
        },
      ],
      [10, DUNG],
    ],
  },
  // Quét, bậc cao: quét xong quay trọn một vòng, kiếm và tay trái dang hết, vạt áo xoè.
  cast_sweep_cao: {
    quay: { 5: 1, 6: 2, 7: 3 },
    chot: [
      [
        0,
        {
          lean: 10,
          xoay: -30,
          nghieng: 8,
          R: [10, 40, 20],
          L: [50, -6, 60],
          k: [30, 50],
          cR: [20, 50, 24],
          cL: [18, 48, 18],
          ngang: 2,
        },
      ],
      [
        1,
        {
          lean: 4,
          xoay: -64,
          nghieng: 22,
          R: [-30, 72, 0],
          L: [64, -30, 60],
          k: [10, 84],
          cR: [14, 78, 50],
          cL: [4, 2, 42],
          ngang: 8,
          toc: [-1, 3],
          vat: [0, 4],
        },
      ],
      [
        2,
        {
          lean: 10,
          xoay: -20,
          nghieng: 6,
          R: [50, 40, 6],
          L: [20, 40, 30],
          k: [70, 40],
          cR: [16, 50, 40],
          cL: [14, 44, 40],
          ngang: 2,
          toi: 4,
          cao: 2,
          toc: [1, 3],
          vat: [2, 4],
        },
      ],
      [
        3,
        {
          lean: 16,
          xoay: 26,
          nghieng: -12,
          R: [68, 4, 20],
          L: [-34, 66, 4],
          k: [88, -8],
          cR: [12, 18, 42],
          cL: [24, 66, 48],
          ngang: -5,
          toi: 7,
          toc: [3, -1],
          vat: [4, -2],
        },
      ],
      [
        4,
        {
          lean: 12,
          xoay: 62,
          nghieng: -24,
          R: [70, -52, 0],
          L: [-54, 72, 0],
          k: [62, -74],
          cR: [6, 4, 42],
          cL: [18, 74, 52],
          ngang: -9,
          toi: 7,
          toc: [4, -2],
          vat: [4, -4],
        },
      ],
      [
        5,
        {
          lean: 2,
          R: [30, 80, 0],
          L: [56, -14, 80],
          k: [30, 86],
          cR: [30, 70, 20],
          cL: [-6, 20, 20],
          ngang: -5,
          toi: 6,
          cao: 6,
          toc: [4, 3],
          vat: [4, 4],
        },
      ],
      [
        6,
        {
          lean: 0,
          R: [10, 86, 0],
          L: [56, -14, 80],
          k: [10, 88],
          cR: [30, 80, 22],
          cL: [-10, 20, 22],
          ngang: -2,
          toi: 5,
          cao: 8,
          toc: [4, 3],
          vat: [4, 4],
        },
      ],
      [
        7,
        {
          lean: 4,
          R: [20, 78, 0],
          L: [56, -14, 80],
          k: [20, 84],
          cR: [26, 60, 24],
          cL: [0, 26, 24],
          ngang: 0,
          toi: 4,
          cao: 3,
          toc: [4, 2],
          vat: [4, 4],
        },
      ],
      [
        8,
        {
          lean: 10,
          xoay: 10,
          nghieng: -6,
          R: [10, 60, 6],
          L: [-10, 40, 40],
          k: [10, 60],
          cR: [22, 70, 40],
          cL: [22, 66, 40],
          toi: 3,
          toc: [2, 3],
          vat: [2, 4],
        },
      ],
      [10, DUNG],
    ],
  },
  // Giơ tay phóng, bậc cao: bay lên lơ lửng dang tay như cánh, dồn khí lên đỉnh đầu rồi phóng từ trên không.
  cast_raise_cao: {
    chot: [
      [
        0,
        {
          lean: 24,
          xoay: 10,
          L: [-30, 60, 20],
          R: [-30, 60, 20],
          k: [-10, 6],
          cR: [50, 100, 14],
          cL: [44, 98, 14],
        },
      ],
      [
        1,
        {
          lean: -4,
          L: [-10, 84, 0],
          R: [-10, 84, 0],
          k: [-6, 4],
          cR: [-6, 14, 6],
          cL: [10, 40, 6],
          cao: 12,
          toc: [1, 1],
          vat: [2, 1],
        },
      ],
      [
        2,
        {
          lean: -14,
          L: [120, 60, 0],
          R: [-20, 80, 0],
          k: [-10, 4],
          cR: [-14, 20, 6],
          cL: [30, 74, 8],
          cao: 20,
          toc: [-1, 1],
          vat: [2, 1],
        },
      ],
      [
        3,
        {
          lean: -22,
          xoay: -16,
          L: [172, 12, 0],
          R: [-40, 70, 0],
          k: [-50, 50],
          cR: [-20, 24, 6],
          cL: [44, 96, 8],
          cao: 24,
          toc: [-2, 1],
          vat: [3, 2],
        },
      ],
      [
        4,
        {
          lean: 30,
          xoay: -50,
          L: [84, 28, 0],
          R: [-80, 62, 0],
          k: [-70, 50],
          cR: [-44, 30, 10],
          cL: [-10, 60, 8],
          toi: 8,
          cao: 22,
          toc: [4, -2],
          vat: [4, -3],
        },
      ],
      [
        5,
        {
          lean: 34,
          xoay: -52,
          L: [84, 28, 0],
          R: [-86, 64, 0],
          k: [-72, 50],
          cR: [-46, 30, 10],
          cL: [-14, 60, 8],
          toi: 9,
          cao: 21,
          toc: [4, -3],
          vat: [4, -4],
        },
      ],
      [
        6,
        {
          lean: 26,
          xoay: -44,
          L: [86, 24, 4],
          R: [-70, 60, 4],
          k: [-64, 46],
          cR: [-36, 30, 10],
          cL: [0, 60, 8],
          toi: 8,
          cao: 17,
          toc: [3, 2],
          vat: [4, 2],
        },
      ],
      [
        8,
        {
          lean: 22,
          xoay: -10,
          L: [30, 40, 20],
          R: [-20, 40, 14],
          k: [-30, 34],
          cR: [40, 84, 14],
          cL: [40, 80, 14],
          toi: 5,
          toc: [1, 1],
          vat: [1, 1],
        },
      ],
      [10, DUNG],
    ],
  },
  // Kết ấn, bậc cao: hoá thế toạ thiền giữa không trung, tay dang vòng rộng rồi chụm ấn, tóc và vạt áo dựng bay.
  cast_channel_cao: {
    chot: [
      [
        0,
        {
          lean: 22,
          L: [10, 50, 10],
          R: [10, 50, 10],
          k: [4, 6],
          cR: [46, 94, 24],
          cL: [46, 94, 24],
        },
      ],
      [
        1,
        {
          lean: -4,
          L: [40, 86, 0],
          R: [40, 86, 0],
          k: [176, 4],
          cR: [40, 60, 40],
          cL: [40, 60, 40],
          cao: 10,
          toc: [1, 2],
          vat: [1, 2],
        },
      ],
      [
        2,
        {
          lean: -8,
          L: [160, 40, 0],
          R: [160, 40, 0],
          k: [180, 10],
          cR: [62, 30, 56],
          cL: [62, 30, 56],
          cao: 17,
          toc: [2, -1],
          vat: [1, -1],
        },
      ],
      [
        3,
        {
          nang: 3,
          lean: 0,
          L: [44, -16, 86],
          R: [44, -16, 86],
          k: [178, -6],
          cR: [66, 10, 60],
          cL: [66, 10, 60],
          cao: 21,
          toc: [3, 2],
          vat: [2, 2],
        },
      ],
      [
        4,
        {
          nang: 3,
          lean: 0,
          L: [46, -16, 84],
          R: [46, -16, 84],
          k: [180, -6],
          cR: [66, 10, 60],
          cL: [66, 10, 60],
          cao: 23,
          tho: -1,
          toc: [4, -2],
          vat: [2, -2],
        },
      ],
      [
        5,
        {
          nang: 3,
          lean: 0,
          L: [44, -16, 86],
          R: [44, -16, 86],
          k: [180, -6],
          cR: [66, 10, 60],
          cL: [66, 10, 60],
          cao: 22,
          toc: [4, 3],
          vat: [2, 3],
        },
      ],
      [
        6,
        {
          nang: 3,
          lean: 0,
          L: [46, -16, 84],
          R: [46, -16, 84],
          k: [180, -6],
          cR: [66, 10, 60],
          cL: [66, 10, 60],
          cao: 23,
          tho: -1,
          toc: [4, -2],
          vat: [2, -2],
        },
      ],
      [
        7,
        {
          lean: -6,
          L: [30, 86, 0],
          R: [30, 86, 0],
          k: [4, 6],
          cR: [50, 50, 40],
          cL: [50, 50, 40],
          cao: 14,
          toc: [2, 2],
          vat: [2, 2],
        },
      ],
      [
        8,
        {
          lean: 18,
          L: [10, 50, 10],
          R: [10, 50, 10],
          k: [4, 6],
          cR: [40, 84, 24],
          cL: [40, 84, 24],
          cao: 1,
          toc: [1, -1],
          vat: [1, -1],
        },
      ],
      [10, DUNG],
    ],
  },
};
export const SO_KHUNG = 10;
const KHUNG_CHAN = { cast_channel_cao: [3, 4, 5, 6] }; // ngồi xếp bằng giữa không trung: khoá theo gối, ống chân gập vào trong

/** Tư thế nội suy của khung `f` (chưa tính hướng nhìn). `B` = bảng khung chốt (mặc định của chiêu `anim`). */
export function dangChieu(anim, f, B = RA_CHIEU[anim]) {
  const K = B.chot;
  const i = K.findIndex(([n]) => n >= f);
  if (K[i][0] === f) return chot(K[i][1]);
  const [n0, a] = K[i - 1];
  const [n1, b] = K[i];
  return lerpPose(chot(a), chot(b), (f - n0) / (n1 - n0));
}

/** Quay sang trái nhân vật, mỗi nấc 90 độ. */
const VONG = ["down", "right", "up", "left"];
/** Vòng quay của hướng chéo đi qua bốn góc chéo. */
const VONG_CHEO = ["down_right", "up_right", "up_left", "down_left"];
const S = SIZES.S;
const MEP = 2;

/** Tư thế ra chiêu khung `f` nhìn từ `dir` (`down` / `right` / `up`): kèm `doi`, `huong`, `can`, tóc và vạt theo hướng nhìn. `nacToc` = bảng nấc tóc của `dong-tac.mjs`; `B` = bảng khung chốt riêng, `B.chan` = các khung ngồi xếp bằng (`dot-pha.mjs`). */
export function tuTheChieu(anim, f, dir, nacToc, B = RA_CHIEU[anim]) {
  const p = dangChieu(anim, f, B);
  const quay = B.quay?.[f] ?? 0;
  const cheo = laCheo(dir);
  const huong = cheo
    ? VONG_CHEO[(VONG_CHEO.indexOf(dir) + quay) % 4]
    : VONG[(VONG.indexOf(dir) + quay) % 4];
  const lat = huong.endsWith("left");
  const ve = lat ? huong.replace("left", "right") : huong;
  const { d, t, v } = p;
  delete p.d;
  delete p.t;
  delete p.v;
  p.huong = huong;
  p.hair = nacToc(ve === "right" || laCheo(ve) ? t.sau : t.ben * (ve === "down" ? -1 : 1));
  p.vat = { sau: v.sau, lac: v.ben, xoe: v.xoe };
  p.nep = v.ben * 0.04;
  if ((B.chan ?? KHUNG_CHAN[anim])?.includes(f)) {
    p.ngoi = 1;
    p.legR.s2 = p.legL.s2 = -74;
    p.mat = 1;
  }
  p.phu = !p.ngoi;
  p.goi = 1;
  p.gau = 2;
  p.can = 0;
  if (cheo && quay === 0) {
    // đâm / vung ra trước ở góc chéo: kiếm chỉ chéo theo hướng mặt, không nằm ngang
    const { ang, z } = skeleton(S, "nam", ve, anim, f, p).weapon;
    // quét chéo lên: đỉnh đòn kiếm dựng bên đầu thay vì khuất sau lưng
    if (ve === "up_right" && gocCua(anim) === "cast_sweep" && f >= 4 && f <= 6)
      p.kiem = { ang: 6, z: "back" };
    if (ang === 0 && gocCua(anim) === "cast_thrust")
      p.kiem = { ang: ve === "down_right" ? 1 : 7, z };
  }
  // phi thân đâm nhìn lưng: đỉnh đầu, mũ sát mép trên ô nên không nâng trong khung, chuyển hết sang độ dời `doi.cao` (tổng độ cao giữ nguyên)
  let nang = 0;
  if (gocCua(anim) === "cast_thrust" && ve.startsWith("up")) {
    nang = (p.lift * S.W) / 48;
    p.lift = 0;
  }
  // căn cho mọi khớp (kèm bề dày) lọt khung, rồi mới tới mũi kiếm
  const J = skeleton(S, "nam", ve, anim, f, p);
  const than = [J.head.x - 7, J.head.x + 7];
  for (const A of [J.armR, J.armL])
    than.push(A.hand.x - 4, A.hand.x + 4, A.elbow.x - 4, A.elbow.x + 4);
  for (const G of [J.legR, J.legL])
    than.push(G.ankle.x - 4, G.toe.x + 3, G.knee.x - 4, G.knee.x + 4);
  const [lo, hi] = [Math.min(...than), Math.max(...than)];
  const mui = J.weapon.x + (S.blade + 3) * Math.cos((J.weapon.ang * Math.PI) / 4);
  const [a, b] = [MEP - lo, S.W - MEP - hi]; // khoảng dời cho phép của thân
  const muon = Math.min(mui, lo) < 0 ? -Math.min(mui, lo) : Math.min(0, S.W - Math.max(mui, hi));
  p.can = Math.round(a > b ? (a + b) / 2 : Math.max(a, Math.min(b, muon)));
  const [n7, t7] = [d.ngang * 0.71, d.toi * 0.71];
  const goc = cheo
    ? dir === "down_right"
      ? [t7 - n7, t7 + n7 * 0.6]
      : [t7 + n7, n7 * 0.6 - t7]
    : dir === "down"
      ? [-d.ngang, d.toi]
      : dir === "up"
        ? [d.ngang, -d.toi]
        : [d.toi, d.ngang * 0.6];
  p.doi = {
    x: Math.round(goc[0]) - (lat ? -p.can : p.can),
    y: Math.round(goc[1]),
    cao: Math.round(d.cao + nang),
  };
  return p;
}

/**
 * Khung có vệt (FX-02 .. FX-06, vẽ theo tư thế CŨ): cột vệt `cu` và độ lệch (px, trong khung) phải cộng vào ô vệt để vẫn bám mũi kiếm / bàn tay của tư thế mới. Khung không vệt: `null`.
 * `khop` = kiếm mới chĩa cùng ô với kiếm cũ (vệt bám kiếm bắt buộc phải khớp).
 */
export function lechVet(anim, f, dir, nacToc) {
  const cu = VET_NIEM[f];
  if (cu === undefined) return null;
  const goc = gocCua(anim);
  const a = skeleton(S, "nam", dir, goc, cu, pose(goc, cu));
  const b = skeleton(S, "nam", dir, anim, f, tuTheChieu(anim, f, dir, nacToc));
  const tam = (J) => {
    const [L, R] = [J.armL.hand, J.armR.hand];
    if (goc === "cast_raise") return L;
    if (goc === "cast_channel") return { x: (L.x + R.x) / 2, y: (L.y + R.y) / 2 };
    return J.weapon;
  };
  const [p, q] = [tam(a), tam(b)];
  // sóng chấn nằm trên MẶT ĐẤT: chỉ theo kiếm chiều ngang và chiều sâu, không chìm xuống dưới chân
  const y = Math.round(q.y - p.y);
  return {
    cu,
    x: Math.round(q.x - p.x),
    y: goc === "cast_slam" ? Math.min(0, y) : y,
    khop: a.weapon.ang === b.weapon.ang,
  };
}
