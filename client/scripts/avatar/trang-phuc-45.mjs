// Trang phục đợt bốn mươi lăm (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 195-198, mũ 139-141, áo choàng 91-92. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-44.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { hinhVat } from "./trang-phuc-15.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { GOLD, GRIP, MAIN, SUB, WHITE } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

// lỗ pho mát trước / sau (MU-140), ngấn cà rốt [cột, hàng tính từ vành lá, bề rộng] (MU-141)
const LO = [".........", "...kk....", "...kk.w..", "......w..", ".kk...k..", ".kk......"];
const LO_SAU = [".........", ".....kk..", "..w..kk..", "..w......", "...k.....", "......kk."];
// độ dẹt của cầu vồng (MU-139): thấp hơn nửa vòng tròn để không chạm mép trên ô đầu
const DET = 1.3;
const NGAN = [
  [-4, 3, 3],
  [0, 5, 3],
  [-2, 7, 2],
];

export const OUTFITS_TP45 = {
  // máy kẹo viên: nắp và đế màu phụ, bầu kính trắng đầy kẹo nhiều màu, khe nhả kẹo sẫm
  195: {
    ten: "Đường cầu bào",
    id: "outfit_may_keo",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "....sssSS....",
        "...ssssSSS...",
        "..wwwwwwwWW..",
        ".wwgwswwgwwW.",
        ".wswwgwswwgW.",
        ".wwgwwswgwsW.",
        ".wgwswgwwswW.",
        "..wwgwswgwW..",
        "...sssssSS...",
        "...sskkgSS...",
        "...sskkkSS...",
        "..ssssssSSS..",
        "..gggggggGG..",
      ],
      1,
    ),
  },
  // viên kẹo gói: hai đầu giấy xoắn màu phụ thắt vàng, viên kẹo trắng sọc chéo màu phụ
  196: {
    ten: "Đường quả quần",
    id: "outfit_keo_goi",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "..sss.s.SSS..",
        "...sssssSS...",
        ".....ggg.....",
        "....wwssw....",
        "...wwsswwW...",
        "..wwsswwssW..",
        "..wsswwsswW..",
        "..sswwsswwS..",
        "..swwsswwsS..",
        "...wsswwsS...",
        ".....ggg.....",
        "...sssssSS...",
        "..sss.s.SSS..",
      ],
      1,
    ),
  },
  // xe buýt nhìn thẳng: bảng tuyến và sọc trắng, hai ô kính sẫm loá trắng, đèn vàng, lưới tản nhiệt sẫm
  197: {
    ten: "Công xa bào",
    id: "outfit_xe_buyt",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "...sssssSS...",
        "..swwwwwwwS..",
        ".sssssssssSS.",
        ".skkkkskkkkS.",
        ".skwkkskwkkS.",
        ".skkkkskkkkS.",
        ".sssssssssSS.",
        ".wwwwwwwwwWW.",
        ".sggsssssggS.",
        ".sggskkksggS.",
        ".sssskkksssS.",
        ".GGGGGGGGGGG.",
        "..kkk...kkk..",
      ],
      1,
    ),
  },
  // lát bánh mì nướng: vỏ vàng, ruột trắng, mắt và miệng cười sẫm, má màu phụ
  198: {
    ten: "Khảo miến bào",
    id: "outfit_banh_nuong_lat",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "..gggg.gggG..",
        ".ggggggggggG.",
        ".gwwwwwwwwwG.",
        ".gwwwwwwwwwG.",
        "..gwwwwwwwG..",
        "..gwkwwwkwG..",
        "..gwkwwwkwG..",
        "..gwwwwwwwG..",
        "..gswkwkwsG..",
        "..gwwwkwwwG..",
        "..gwwwwwwwG..",
        "..gwwwwwwwG..",
        "..gggggggGG..",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP45_MAU = {
  195: [0x5078a8, 0xd04848],
  196: [0x8868b0, 0xe06890],
  197: [0x486890, 0xe0a030],
  198: [0x9c6048, 0xe88888],
};

export const MU_TP45 = {
  // cầu vồng: ba dải cong màu chính, vàng, màu phụ úp trên mây trắng, mây ôm trán
  139: {
    ten: "Hồng kiều mạo",
    id: "hat_cau_vong",
    cho: "nu",
    ve({ R, cx, Y, khoi, nho }) {
      const x = Math.round(cx - 0.5);
      const o = { lech: () => x - cx };
      const r0 = Math.round(R * 1.14);
      khoi(-1.12, -0.72, (t) => R * (1.08 + 0.08 * Math.sin(t * Math.PI)), WHITE, 51, 6, o);
      khoi(-1.4, -1.1, () => R * 1.0, WHITE, 49, 4, o);
      const day = Y(-1.12) - 1;
      const sau = (i, j) => r0 + 0.4 - Math.hypot(i, j * DET);
      for (let j = 0; j <= r0; j++)
        for (let i = -r0; i <= r0; i++) {
          const d = sau(i, j);
          if (d < 0) continue;
          const vien = Math.min(sau(Math.abs(i) + 1, j), sau(i, j + 1)) < 0;
          nho.push([
            x + i,
            day - j,
            d < 2.4 ? MAIN : d < 4 ? GOLD : d < 5.4 ? SUB : WHITE,
            vien ? 3 : 0,
          ]);
        }
    },
  },
  // miếng pho mát: khối màu chính vát một bên, lỗ tròn sẫm, vỏ sáp màu phụ ôm trán
  140: {
    ten: "Nhũ lạc mạo",
    id: "hat_pho_mat",
    cho: "nam",
    ve({ R, cx, Y, ngang, sau, khoi, nho }) {
      const x = Math.round(cx - 0.5);
      const o = { lech: () => x - cx };
      khoi(-2.1, -0.98, (t) => R * (0.5 + 0.62 * Math.min(1, t * 2.4)), MAIN, 50, 5, o);
      khoi(-0.96, -0.72, () => R * 1.14, SUB, 51, 6, o);
      const g = x + (ngang ? 1 : 0);
      const lo = sau ? LO_SAU : LO;
      lo.forEach((r, j) =>
        [...r].forEach((c, i) => {
          if (c !== ".")
            nho.push([
              g - 4 + i,
              Y(-0.98) - lo.length + j,
              c === "w" ? WHITE : MAIN,
              c === "w" ? 0 : c === "k" ? 3 : 2,
            ]);
        }),
      );
    },
  },
  // củ cà rốt úp ngược: thân nhọn màu chính có ngấn ngang, vành lá màu phụ răng cưa ôm trán
  141: {
    ten: "Hồ la bặc mạo",
    id: "hat_ca_rot",
    cho: "chung",
    ve({ R, cx, Y, khoi, nho }) {
      const x = Math.round(cx - 0.5);
      const o = { lech: () => x - cx };
      khoi(-2.42, -1.02, (t) => R * (0.24 + 0.84 * Math.pow(t, 0.8)), MAIN, 50, 5, o);
      khoi(-1.0, -0.72, () => R * 1.14, SUB, 51, 6, o);
      const y = Y(-1.0);
      for (let i = -5; i <= 5; i++)
        if (i % 2 === 0) nho.push([x + i, y - 1, SUB, 0], [x + i, y, SUB, 1]);
      for (const [i, j, n] of NGAN)
        for (let k = 0; k < n; k++) nho.push([x + i + k, y - j, MAIN, 3]);
    },
  },
};
export const MU_TP45_MAU = {
  139: [0xe04858, 0x4888d8],
  140: [0xf0c848, 0xc84038],
  141: [0xf08030, 0x489040],
};

export const CHOANG_TP45 = {
  // chiếc ô màu phụ loá trắng, cán vàng móc cong, giọt mưa trắng
  91: {
    ten: "Vũ tán phi phong",
    id: "cloak_o_mua",
    cho: "nu",
    dai: 0.04,
    xoe: 5.9,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......gg.......",
        ".....ssssSS.....",
        "...ssssssSSSS...",
        "..swwssssSSSSS..",
        ".sswwssssSSSSSS.",
        ".ssssssssSSSSSS.",
        ".s.sss.gg.SSS.S.",
        ".......gg.......",
        "..w....gg....w..",
        ".......gg.......",
        "....w..gg..w....",
        ".......gg.......",
        ".w.....gg..g..w.",
        ".......gg..g....",
        "........gggg....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // kim tự tháp màu phụ một bên khuất nắng màu nâu, cửa sẫm, mặt trời vàng, nền cát vàng
  92: {
    ten: "Kim tháp phi phong",
    id: "cloak_kim_tu_thap",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "..........gg....",
        ".........gggG...",
        ".......s.gggG...",
        "......ssb.gg....",
        "......ssb.......",
        ".....sssbb......",
        ".....ssssbb.....",
        "....sssssbb.....",
        "....ssssssbb....",
        "...sssssssbbb...",
        "...ssssssssbb...",
        "..ssssskkssbbb..",
        "..sssskkkksbbbb.",
        ".ssssskkkkssbbb.",
        "gggggggggggggggG",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP45_MAU = { 91: [0x405888, 0xd85070], 92: [0x983c48, 0xc8a060] };

export const MA_OUTFIT_TP45 = Object.keys(OUTFITS_TP45);
export const MA_MU_TP45 = Object.keys(MU_TP45);
export const MA_CHOANG_TP45 = Object.keys(CHOANG_TP45);
