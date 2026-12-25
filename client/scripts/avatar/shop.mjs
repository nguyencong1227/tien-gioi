// Mười món SHOP của `docs/NGOAI_TRANG_DE_XUAT.md` (phần của E, #2001 L3): ba y phục, ba hài, một áo choàng, ba ngoại hình vũ khí.
// `COSMETICS` CHƯA có mục nào trong số này nên mã dưới đây là ĐỀ XUẤT (mã kế tiếp của từng ô). Để RIÊNG khỏi `OUTFITS_NT` / `HAI` / `CHOANG` / `KIEM`
// vì các bảng đó phải khớp từng mã với `COSMETICS` và bảng nhuộm của client; khi món vào `shared/` thì dời dòng tương ứng sang bảng kia.
import { PART, RAMP } from "./layers.mjs";

const { MAIN, SUB, WHITE, GOLD } = RAMP;

/** Tên + id theo tài liệu đề xuất, khoá = ô rồi mã. */
export const SHOP = {
  outfit: {
    6: { ten: "Y phục thường", id: "outfit_thuong" },
    7: { ten: "Y phục giác đạo", id: "outfit_giac_dao" },
    8: { ten: "Y phục Tuyết Đảo", id: "outfit_tuyet_dao" },
  },
  boots: {
    4: { ten: "Hài da nhẹ", id: "boots_da_nhe" },
    5: { ten: "Hài phi vân", id: "boots_phi_van" },
    6: { ten: "Hài tuyết lí", id: "boots_tuyet_li" },
  },
  cloak: { 4: { ten: "Áo choàng bạch tuyết", id: "cloak_bach_tuyet" } },
  weaponSkin: {
    5: { ten: "Thanh vân kiếm ý", id: "ws_thanh_van" },
    6: { ten: "Lệ hoa hỏa vũ", id: "ws_le_hoa" },
    7: { ten: "Băng tinh kiếm quang", id: "ws_bang_tinh" },
  },
};
/** Màu thật (chính, phụ) của từng món, khoá như `SHOP`. */
export const SHOP_MAU = {
  outfit: { 6: [0x9aa58c, 0x5b4a3a], 7: [0x4b4a60, 0xa08a62], 8: [0xf3f7fc, 0x62b0dc] },
  boots: { 4: [0x8a5c3c, 0xd9ba8c], 5: [0x4a7abc, 0xf0f4ff], 6: [0x6a8ab4, 0xc9d8ea] },
  cloak: { 4: [0xf1f5fb, 0x9cc3ea] },
  weaponSkin: { 5: [0x7cc0d2, 0x2f6f9c], 6: [0xe2562c, 0xffc84e], 7: [0x9adcf6, 0x3f80d4] },
};

export const MA_SHOP = Object.fromEntries(
  Object.entries(SHOP).map(([o, m]) => [o, Object.keys(m)]),
);

/** Y phục: cùng dạng bảng với `OUTFITS_NT`, gấu dừng trên cổ chân để còn thấy hài. */
export const OUTFITS_SHOP = {
  // áo vải gọn gàng của đệ tử mới: tay hẹp, vạt tới giữa ống chân, chỉ viền tay
  6: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.66, flare: 0.7 }, skirt: { len: 1.28, flare: 1.1 } },
    nu: { sleeve: { len: 0.7, flare: 0.9 }, skirt: { len: 1.32, flare: 1.7 } },
    // túi vải nhỏ buộc ở đai
    ve(L, S, J, { yW }) {
      if (J.dir === "up") return;
      const x = Math.round(J.waistC.x) + 1;
      ["##.", "###", "###", "##."].forEach((h, j) =>
        [...h].forEach((c, i) => {
          if (c === "#") L.decal(x + i, yW + 2 + j, SUB, PART.SKIRT, i ? 1 : 0);
        }),
      );
    },
  },
  // áo màu trầm: khoác vai tròn, một dải dọc giữa vạt, gấu viền trơn
  7: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    vai: "tron",
    giua: true,
    nam: { sleeve: { len: 0.8, flare: 1.7 }, skirt: { len: 1.42, flare: 1.6 } },
    nu: { sleeve: { len: 0.84, flare: 2 }, skirt: { len: 1.38, flare: 2.2 } },
    // chuỗi hạt dài buông từ đai; sau lưng thêu vòng tròn khuyết
    ve(L, S, J, { yW, top, bottom }) {
      const cx = Math.round(J.shC.x);
      if (J.dir !== "up")
        for (let i = 0; i < 8; i++)
          L.decal(
            cx - (J.dir === "right" ? 1 : 4),
            yW + 2 + i,
            i < 6 ? (i & 1 ? WHITE : GOLD) : SUB,
            PART.SKIRT,
            0,
          );
      if (J.dir !== "up") return;
      const cy = Math.round((top + bottom) / 2) + 1;
      for (let y = -4; y <= 4; y++)
        for (let x = -4; x <= 3; x++) {
          const d = Math.hypot(x + 0.5, y);
          if (d > 2.6 && d < 4 && !(x > 0 && y < -1))
            L.decal(cx + x, cy + y, SUB, PART.SKIRT, x < 0 ? 0 : 1);
        }
    },
  },
  // áo trắng viền băng: vân kiên bốn múi, gấu là hàng tinh thể băng nhọn
  8: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    vai: "mui",
    bang: true,
    boi: true,
    nam: { sleeve: { len: 0.86, flare: 2.2 }, skirt: { len: 1.45, flare: 1.9 } },
    nu: { sleeve: { len: 0.9, flare: 2.5 }, skirt: { len: 1.4, flare: 2.5 } },
    // một bông tuyết lớn sau lưng
    ve(L, S, J, { top, bottom }) {
      if (J.dir !== "up") return;
      const [cx, cy] = [Math.round(J.hipC.x), top + Math.round((bottom - top) * 0.36)];
      ["#.#.#", ".###.", "##.##", ".###.", "#.#.#"].forEach((h, j) =>
        [...h].forEach((c, i) => {
          if (c === "#") L.decal(cx - 3 + i, cy - 2 + j, SUB, PART.SKIRT, 1);
        }),
      );
    },
  },
};

/** Hài: cùng dạng bảng với `HAI` (thêm `van`: vân mây bên ống, `long`: cổ lông trắng). */
export const HAI_SHOP = {
  // da mềm, ống thấp, cổ gập
  4: { co: 1.5, no: 0.4, vien: 1.6 },
  // thêu vân mây, mũi vểnh cao
  5: { co: 1.25, no: 0.5, vien: 1.4, van: true, mui: true, venh: 2 },
  // cổ lông tuyết dày
  6: { co: 1.42, no: 0.9, vien: 2.2, long: true },
};

/** Áo choàng: cùng dạng bảng với `CHOANG`. */
export const CHOANG_SHOP = {
  // trắng như tuyết, nhẹ, viền xanh băng, cổ lông
  4: { dai: 0.16, xoe: 5, co: "long", vien: true },
};

/** Kiếm: cùng dạng bảng với `KIEM`. */
export const KIEM_SHOP = {
  // lưỡi thon nổi vân mây
  5: {
    ban: [2.7, 1.8],
    nhon: 0.55,
    luoi: MAIN,
    song: WHITE,
    dom: [SUB, 3],
    chan: "canh",
    mau_chan: SUB,
    tua: WHITE,
  },
  // lưỡi lửa: gốc bầu, ngọn vuốt nhọn, tia lửa hai bên, lõi vàng
  6: {
    ban: [2.8, 2.1],
    nhon: 0.7,
    luoi: MAIN,
    song: SUB,
    gon: [0.8, 1],
    rang: [1.4, 3, 2],
    chan: "trang",
    mau_chan: GOLD,
    tua: SUB,
  },
  // tinh thể băng: phình ở gần mũi, cạnh gãy khúc một bên
  7: {
    ban: [1.8, 3.1],
    nhon: 0.5,
    luoi: MAIN,
    song: WHITE,
    rang: [1, 2, 1],
    chan: "dia",
    mau_chan: SUB,
    tua: WHITE,
  },
};
