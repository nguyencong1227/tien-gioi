// KIẾM của nhân vật theo lớp (L3, #2001): `1` là mẫu L0 (`weaponTile`, giữ nguyên từng byte); mỗi thanh khác là một bảng số trong `KIEM`, dựng đủ 8 góc.
// Khoá = id vũ khí trong `shared/src/items.ts` (hình theo trang bị) hoặc MÃ ô `weaponSkin` của `cosmetics.ts` (ngoại trang). Chiều dài lưỡi giữ như mẫu L0 để vệt chiêu vẫn bám mũi kiếm.
import { Layer, lerp, RAMP, weaponTile } from "./layers.mjs";
import { KIEM_LO_3 } from "./lo-3.mjs";
import { KIEM_LO_4 } from "./lo-4.mjs";
import { KIEM_LO_5 } from "./lo-5.mjs";
import { KIEM_LO_6, KIEM_LO_6_U } from "./lo-6.mjs";
import { KIEM_LO_7 } from "./lo-7.mjs";
import { KIEM_LO_8 } from "./lo-8.mjs";
import { KIEM_LO_10 } from "./lo-10.mjs";
import { KIEM_LO_11 } from "./lo-11.mjs";
import { KIEM_LO_12 } from "./lo-12.mjs";
import { KIEM_LO_13 } from "./lo-13.mjs";
import { KIEM_LO_14 } from "./lo-14.mjs";
import { KIEM_LO_15 } from "./lo-15.mjs";
import { KIEM_LO_16 } from "./lo-16.mjs";
import { KIEM_LO_17 } from "./lo-17.mjs";
import { KIEM_LO_18 } from "./lo-18.mjs";
import { KIEM_LO_19 } from "./lo-19.mjs";
import { KIEM_LO_20 } from "./lo-20.mjs";
import { KIEM_LO_21 } from "./lo-21.mjs";
import { KIEM_LO_22 } from "./lo-22.mjs";
import { KIEM_LO_23 } from "./lo-23.mjs";
import { KIEM_LO_24 } from "./lo-24.mjs";
import { KIEM_LO_25 } from "./lo-25.mjs";
import { KIEM_LO_26 } from "./lo-26.mjs";
import { KIEM_LO_27 } from "./lo-27.mjs";
import { KIEM_LO_28 } from "./lo-28.mjs";
import { KIEM_LO_29 } from "./lo-29.mjs";
import { KIEM_LO_30 } from "./lo-30.mjs";
import { KIEM_LO_31 } from "./lo-31.mjs";
import { KIEM_LO_32 } from "./lo-32.mjs";
import { KIEM_LO_33 } from "./lo-33.mjs";
import { KIEM_LO_34 } from "./lo-34.mjs";
import { KIEM_LO_35 } from "./lo-35.mjs";
import { KIEM_LO_36 } from "./lo-36.mjs";
import { KIEM_LO_37 } from "./lo-37.mjs";
import { KIEM_LO_38 } from "./lo-38.mjs";
import { KIEM_LO_39 } from "./lo-39.mjs";
import { KIEM_LO_40 } from "./lo-40.mjs";
import { KIEM_LO_41 } from "./lo-41.mjs";
import { KIEM_LO_42 } from "./lo-42.mjs";
import { KIEM_LO_43 } from "./lo-43.mjs";
import { KIEM_LO_44 } from "./lo-44.mjs";
import { KIEM_LO_45 } from "./lo-45.mjs";
import { KIEM_LO_46 } from "./lo-46.mjs";
import { KIEM_LO_9 } from "./lo-9.mjs";
import { KIEM_SHOP } from "./shop.mjs";

const { MAIN, SUB, STEEL, WHITE, GOLD, GRIP } = RAMP;

/**
 * `ban`: nửa bề rộng lưỡi [gốc, trước mũi] (tính cả viền mực); `nhon`: phần cuối lưỡi thu nhọn (0..1); `luoi`: dải màu lưỡi (chính = màu vũ khí, phụ = màu độ hiếm);
 * `song`: dải màu sống kiếm chạy giữa lưỡi; `cong`: lưỡi cong (px ở mũi, dương = về bên phải hướng chỉ); `gon`: lưỡi lượn [biên độ, số nhịp]; `rang`: răng cưa [cao, số răng, hai bên];
 * `dom`: chấm trên sống [dải, bước]; `gay`: chỗ đứt rời qua lưỡi, `me`: chỗ mẻ một bên lưỡi, ở các mốc 0..1; `moc`: mũi có móc ngược; `chan`: kiểu tay chắn; `mau_chan`: dải màu tay chắn; `tua`: dải tua ở đuôi chuôi.
 */
export const KIEM = {
  lang_nha_kiem: {
    ban: [2, 2],
    nhon: 0.4,
    luoi: MAIN,
    rang: [1.2, 3, 2],
    chan: "ngan",
    mau_chan: GRIP,
  },
  hac_ho_kiem: {
    ban: [2.5, 2.7],
    nhon: 0.28,
    luoi: STEEL,
    song: MAIN,
    chan: "vuot",
    mau_chan: MAIN,
  },
  xich_mang_kiem: {
    ban: [2.2, 1.9],
    nhon: 0.35,
    luoi: MAIN,
    gon: [1, 1.5],
    chan: "ngang",
    mau_chan: GOLD,
    tua: SUB,
  },
  huyen_quy_kiem: {
    ban: [3.3, 3.2],
    nhon: 0.2,
    luoi: STEEL,
    song: MAIN,
    dom: [SUB, 3],
    chan: "dia",
    mau_chan: MAIN,
  },
  suong_vu_kiem: {
    ban: [2.1, 2],
    nhon: 0.6,
    luoi: MAIN,
    song: WHITE,
    chan: "canh",
    mau_chan: WHITE,
    tua: WHITE,
  },
  hac_giao_kiem: {
    ban: [2.4, 2.3],
    nhon: 0.4,
    luoi: MAIN,
    song: SUB,
    rang: [1, 2, 1],
    chan: "vuot",
    mau_chan: GOLD,
  },
  han_vu_kiem: {
    ban: [2.1, 2.7],
    nhon: 0.45,
    luoi: MAIN,
    song: WHITE,
    chan: "canh",
    mau_chan: MAIN,
    tua: SUB,
  },
  kiem_nanh_nguyet: {
    ban: [2.4, 1.9],
    nhon: 0.6,
    luoi: MAIN,
    cong: 3.2,
    chan: "trang",
    mau_chan: GOLD,
  },
  kiem_giac_giao: {
    ban: [2.9, 1.7],
    nhon: 0.5,
    luoi: MAIN,
    dom: [SUB, 2],
    cong: -1.6,
    chan: "vuot",
    mau_chan: SUB,
  },
  kiem_hat_vi: {
    ban: [2.6, 2.3],
    nhon: 0.3,
    luoi: MAIN,
    dom: [SUB, 3],
    moc: true,
    chan: "dia",
    mau_chan: GOLD,
    tua: SUB,
  },
  kiem_tan_y: {
    ban: [2.6, 2.5],
    nhon: 0.35,
    luoi: MAIN,
    gay: [0.56],
    me: [0.24, 0.84],
    chan: "ngang",
    mau_chan: STEEL,
    tua: SUB,
  },
  kiem_pha_an: {
    ban: [2.8, 2.6],
    nhon: 0.35,
    luoi: MAIN,
    song: GOLD,
    dom: [SUB, 3],
    chan: "canh",
    mau_chan: GOLD,
    tua: SUB,
  },
  // ngoại trang "Hắc giao hồn kiếm" (`ws_giao_hon`)
  4: {
    ban: [2.8, 2.4],
    nhon: 0.45,
    luoi: MAIN,
    song: SUB,
    rang: [1, 2, 2],
    chan: "vuot",
    mau_chan: SUB,
    tua: SUB,
  },
};
/** Màu [chính, phụ] của kiếm NGOẠI TRANG: không có vật phẩm để lấy màu nên ghi ở đây. */
export const KIEM_MAU = { 4: [0x2a3550, 0x8a6ae0] };
/** Mọi mã kiếm có hình, theo thứ tự tệp. */
export const MA_KIEM = ["1", ...Object.keys(KIEM).sort()];

/** Tay chắn: danh sách đoạn [t0, s0, t1, s1, bán kính] theo trục kiếm. */
const CHAN = {
  khong: [],
  ngan: [[2.4, -1.8, 2.4, 1.8, 1.2]],
  ngang: [[2.4, -3, 2.4, 3, 1.3]],
  // hai đầu vểnh về phía mũi như vuốt
  vuot: [
    [2.2, -2.4, 2.2, 2.4, 1.3],
    [2.4, -2.8, 4.4, -3.8, 1],
    [2.4, 2.8, 4.4, 3.8, 1],
  ],
  // hai cánh xếch về phía chuôi
  canh: [
    [2.6, 0, 1.2, -3.8, 1.2],
    [2.6, 0, 1.2, 3.8, 1.2],
  ],
  dia: [[2.4, -1, 2.4, 1, 2.3]],
  trang: [
    [1.6, 0, 2.4, -3, 1.2],
    [2.4, -3, 4.2, -3.6, 0.9],
    [1.6, 0, 2.4, 2.4, 1.2],
  ],
};

/** Ô kiếm `ma` ở góc `ang` (0..7, mỗi bước 45 độ theo chiều kim đồng hồ), cùng cỡ ô và cùng tâm chuôi với mẫu L0. */
export function kiemTile(S, ang, ma = "1") {
  if (String(ma) === "1") return weaponTile(S, ang);
  const K =
    KIEM[ma] ??
    KIEM_SHOP[ma] ??
    KIEM_LO_3[ma] ??
    KIEM_LO_4[ma] ??
    KIEM_LO_5[ma] ??
    KIEM_LO_6[ma] ??
    KIEM_LO_7[ma] ??
    KIEM_LO_8[ma] ??
    KIEM_LO_9[ma] ??
    KIEM_LO_10[ma] ??
    KIEM_LO_11[ma] ??
    KIEM_LO_12[ma] ??
    KIEM_LO_13[ma] ??
    KIEM_LO_14[ma] ??
    KIEM_LO_15[ma] ??
    KIEM_LO_16[ma] ??
    KIEM_LO_17[ma] ??
    KIEM_LO_18[ma] ??
    KIEM_LO_19[ma] ??
    KIEM_LO_20[ma] ??
    KIEM_LO_21[ma] ??
    KIEM_LO_22[ma] ??
    KIEM_LO_23[ma] ??
    KIEM_LO_24[ma] ??
    KIEM_LO_25[ma] ??
    KIEM_LO_26[ma] ??
    KIEM_LO_27[ma] ??
    KIEM_LO_28[ma] ??
    KIEM_LO_29[ma] ??
    KIEM_LO_30[ma] ??
    KIEM_LO_31[ma] ??
    KIEM_LO_32[ma] ??
    KIEM_LO_33[ma] ??
    KIEM_LO_34[ma] ??
    KIEM_LO_35[ma] ??
    KIEM_LO_36[ma] ??
    KIEM_LO_37[ma] ??
    KIEM_LO_38[ma] ??
    KIEM_LO_39[ma] ??
    KIEM_LO_40[ma] ??
    KIEM_LO_41[ma] ??
    KIEM_LO_42[ma] ??
    KIEM_LO_43[ma] ??
    KIEM_LO_44[ma] ??
    KIEM_LO_45[ma] ??
    KIEM_LO_46[ma] ??
    KIEM_LO_6_U[ma];
  const n = weaponTile(S, 0).w;
  const L = new Layer(n, n);
  const o = n / 2;
  const th = (ang * Math.PI) / 4;
  const dx = Math.cos(th);
  const dy = Math.sin(th);
  const at = (t, s = 0) => ({ x: o + dx * t - dy * s, y: o + dy * t + dx * s, d: 0 });
  const k = S.blade / 14;
  const goc = 3.2;
  // lưỡi: xét từng điểm trong hệ trục kiếm (t dọc, s ngang)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const px = x + 0.5 - o;
      const py = y + 0.5 - o;
      const t = px * dx + py * dy;
      const v = (t - goc) / (S.blade + 0.9);
      if (v < 0 || v > 1) continue;
      if (K.hinh) {
        // lưỡi tự định hình trong hệ trục (`lo-3.mjs`: trượng, quạt, cành hoa, tia sét, tiêu)
        const s = -px * dy + py * dx;
        const q = K.hinh({ t: t - goc, s, v, dai: S.blade + 0.9, x, y });
        const m = s < 0 ? -1 : 1;
        if (q) L.put(x, y, q[0], q[1] ?? Layer.lit(-dy * m, dx * m), 42, 0);
        continue;
      }
      const giua =
        (K.cong ?? 0) * k * v * v + (K.gon ? K.gon[0] * Math.sin(v * K.gon[1] * 2 * Math.PI) : 0);
      const s = -px * dy + py * dx - giua;
      let w = lerp(K.ban[0], K.ban[1], Math.min(1, v / (1 - K.nhon)));
      if (v > 1 - K.nhon) w *= Math.sqrt(Math.max(0, (1 - v) / K.nhon)) * 0.75 + 0.25;
      if (K.rang && (K.rang[2] === 2 || s > 0) && v < 0.85) {
        const p = (v * K.rang[1]) % 1;
        w += K.rang[0] * (1 - p);
      }
      if (K.moc && v > 0.72) w += s > 0 ? 2.2 * (1 - Math.abs(v - 0.8) / 0.12) : 0;
      if (Math.abs(s) > w) continue;
      if (K.gay?.some((g) => Math.abs(v - g - s * 0.03) < 0.05)) continue;
      if (s > 0.9 && K.me?.some((g) => Math.abs(v - g) < 0.07)) continue;
      // sáng theo mặt lưỡi quay về phía trên-trái
      const d = s < 0 ? -1 : 1;
      const sang = Layer.lit(-dy * d, dx * d);
      const buoc = Math.floor(t - goc);
      let ramp = K.luoi;
      let tone = sang;
      if (s > -0.6 && s < 0.3) {
        if (K.song !== undefined && v < 0.82) [ramp, tone] = [K.song, 1];
        if (K.dom && buoc % K.dom[1] === 1 && v < 0.8) [ramp, tone] = [K.dom[0], 0];
      }
      L.put(x, y, ramp, tone, 42, 0);
    }
  L.capsule(at(-2.6), at(1.6), 1.3, 1.3, GRIP, 40);
  L.capsule(at(-3.4), at(-3), 1.6, 1.6, K.mau_chan === GRIP ? GRIP : GOLD, 41, 0.1);
  for (const [t0, s0, t1, s1, r] of CHAN[K.chan])
    L.capsule(at(t0, s0), at(t1, s1), r, r * 0.9, K.mau_chan, 41, 0.2);
  // vũ khí cán dài cầm ở giữa: cán kéo tiếp `can` điểm về sau tay, bịt đầu bằng khoen
  if (K.can) {
    L.capsule(at(-3.4), at(-3.4 - K.can), 1.1, 1.1, MAIN, 40);
    L.capsule(at(-2.9 - K.can), at(-3.4 - K.can), 1.3, 1.3, K.mau_chan, 41, 0.1);
  }
  // tua buông thẳng xuống đất từ đuôi chuôi, không quay theo kiếm
  if (K.tua !== undefined && !K.can) {
    const a = at(-4.2);
    for (let i = 0; i < 4; i++)
      L.put(Math.floor(a.x), Math.floor(a.y) + i, K.tua, i < 2 ? 0 : 1, 43, 0.3);
  }
  return L.finish();
}
