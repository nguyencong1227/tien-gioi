// VỆT ĐÒN GẦN của quái thường (#2942 lô 2): bảy DÁNG đòn theo loài (vuốt, cắn, nanh, chém, chích, giáng, trảo), mỗi dáng tô theo hệ của quái + hạt riêng của hệ.
// Vẽ hướng sang phải, tâm quái tại `VQ_NEO`. Hình không nói dối: không điểm nào vượt `tam` = tầm đánh NGẮN nhất trong nhóm + bán kính người (test canh với bảng quái).
import { bam, cong, cung, doi, em, gay, khuc, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { AM, BANG, bot, cuc, HOA, KIM, la, MOC, PHONG, THO, THUY, thoi } from "./dan-quai.mjs";
import { moi, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, abs, max, min, hypot, atan2 } = Math;
export const [VW, VH] = [60, 60];
/** Tâm quái trong ô. */
export const VQ_NEO = [6, 30];
/** Số khung mỗi đòn. */
export const NV = 5;
const [X, Y] = VQ_NEO;
const VO = [0xffffff, 0xffd0b8, 0xff6050, 0x7a1c18];
const BANG_HE = {
  none: ["không hệ", VO],
  kim: ["kim", KIM],
  moc: ["mộc", MOC],
  thuy: ["thuỷ", THUY],
  hoa: ["hoả", HOA],
  tho: ["thổ", THO],
  phong: ["phong", PHONG],
  bang: ["băng", BANG],
  am: ["âm", AM],
};
export const TEN_HE = Object.fromEntries(Object.entries(BANG_HE).map(([h, [t]]) => [h, t]));

/** Bậc màu của một nét: lõi, sáng, giữa, viền sẫm. */
const nac = (P, a = 255) => [
  [0.66, P[0], a],
  [0.4, P[1], a],
  [0.16, P[2], a],
  [0, P[3], a * 0.92],
];

/** Hạt riêng của hệ bắn ra từ chỗ trúng: nhận ra hệ bằng HÌNH hạt. `q` 0..1. */
function hat(m, he, x, y, q, R = 13) {
  const P = BANG_HE[he][1];
  for (let i = 0; i < 6; i++) {
    const g = (i * TAU) / 6 + 0.45;
    const [u, v] = doi(x, y, g, 4 + (R - 4) * em(0, 1, q) * (i % 2 ? 1 : 0.76));
    const a = 255 * min(1, (1 - q) * 2.2 + 0.25);
    const r = 1 - q * 0.45;
    if (he === "moc") la(m, u, v, g + q * 2, 3.6 * r, a);
    else if (he === "tho") cuc(m, u, v + q * 2, 2.7 * r, g + q * 3, a);
    else if (he === "bang") thoi(m, u, v, g, 3.8 * r, 1.7 * r, a);
    else if (he === "thuy") bot(m, u, v, 2.3 * r, a);
    else if (he === "am") bot2(m, u, v, 2.4 * r, a);
    else if (he === "hoa")
      net(
        m,
        [
          [u, v + 1.5],
          [u + sin(i) * 1.5, v - 3.5 * r],
        ],
        (t) => 1.7 * (1 - t),
        nac(P, a),
      );
    else if (he === "phong")
      net(m, cung(u, v, 3, 3, g - 0.9, g + 0.9, 12), () => 0.8, [[0, P[i % 2], a]]);
    else if (he === "kim") m.sao(u, v, q < 0.6 ? 2 : 1, P[1], P[0], a);
    else net(m, [doi(u, v, g + PI, 2.4 * r), [u, v]], () => 0.8, [[0, P[1 + (i % 2)], a]]);
  }
}
const bot2 = (m, x, y, r, a) =>
  m.to((u, v) => {
    const d = hypot(u - x, v - y);
    return d > r ? null : [d > r - 1 ? AM[1] : AM[3], a];
  });
/** Chớp ở chỗ trúng: sao nhọn `n` cánh. */
const chop = (m, x, y, R, n, P, a = 255) =>
  m.to((u, v) => {
    const g = atan2(v - y, u - x);
    const d = hypot(u - x, v - y) / (R * (0.55 + 0.45 * abs(cos((g * n) / 2)) ** 3));
    return d > 1 ? null : [d < 0.5 ? P[0] : d < 0.8 ? P[1] : P[2], a];
  });
/** Phần của nét hiện ở từng khung: vung ra rồi rút đuôi. */
const DOAN = [
  [0, 0.62],
  [0, 1],
  [0.06, 1],
  [0.34, 1],
  [0.66, 1],
];

/** Vuốt: ba đường cào song song, khum theo tay quái. */
function vuot(m, k, P, he, tam) {
  const sx = X + tam - 14;
  for (let i = 0; i < 3; i++) {
    const x = sx + (i - 1) * 8;
    const h = 15 - abs(i - 1) * 2.5;
    const ds = cong([x - 7, Y - h], [x + 9, Y - 3], [x - 3, Y + h]);
    const [a, b] = DOAN[k];
    net(
      m,
      khuc(ds, a, b),
      (t) => (3.3 - (k > 2 ? (k - 2) * 0.8 : 0)) * sin(PI * (0.12 + t * 0.84)) ** 0.8,
      nac(P),
    );
  }
  if (k > 1) hat(m, he, sx + 1, Y, (k - 2) / 2.4);
}

/** Hàm: hai hàng răng khép lại, lúc cắn có chớp giữa hai hàm. */
function ham(m, k, P, he, tam) {
  const sx = X + tam - 15;
  const ho = [9, 3, 0, 1.5, 4][k];
  const mo = [1, 1, 1, 0.9, 0.5][k];
  if (k === 2) chop(m, sx, Y, 13, 6, P, 220);
  for (const s of [-1, 1]) {
    // lợi cong úp vào nhau
    const cungLoi = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24 - 0.5;
      return [sx + t * 25, Y + s * (ho + 12.5 - 22 * t * t)];
    });
    net(m, cungLoi, (t) => 2.7 * sin(PI * (0.1 + t * 0.8)), nac([P[1], P[2], P[2], P[3]]), mo);
    for (let i = 0; i < 5; i++) {
      const t = (i - 2) / 5;
      const goc = [sx + t * 25, Y + s * (ho + 11.5 - 22 * t * t)];
      const dai = i === 1 || i === 3 ? 10.5 : 7;
      const lech = s > 0 ? 1.4 : -1.4; // răng trên và dưới cài nhau
      mang(
        m,
        [
          [goc[0] - 2.6, goc[1], 1],
          [goc[0] + 2.6, goc[1], 1],
          [goc[0] + lech, goc[1] - s * dai, 1],
        ],
        (x) => (x < goc[0] + lech * 0.5 ? P[0] : P[1]),
        P[3],
        255 * mo,
        0.8,
      );
    }
  }
  if (k > 1) hat(m, he, sx, Y, (k - 2) / 2.4, 14);
}

/** Nanh rắn: hai nanh cong phóng thẳng tới, để lại hai lỗ cắn rỉ nọc. */
function nanh(m, k, P, he, tam) {
  const mui = X + [tam - 14, tam - 3, tam - 2, tam - 4, 0][k];
  const L = [15, 23, 21, 13, 0][k];
  for (const s of [-1, 1]) {
    const y = Y + s * 6.5;
    if (k < 3)
      net(
        m,
        [
          [X + 5, y + s * 5],
          [mui - L, y + s * 3.4],
        ],
        (t) => 0.4 + t * 1.3,
        [
          [0.5, P[1], 220],
          [0, P[2], 170],
        ],
      );
    if (L)
      mang(
        m,
        [
          [mui, y - s * 1.5, 1],
          [mui - L * 0.45, y + s * 0.6],
          [mui - L, y + s * 0.8, 1],
          [mui - L, y + s * 6, 1],
          [mui - L * 0.45, y + s * 4.6],
        ],
        (_x, v) => ((v - y) * s < 2.2 ? P[0] : P[1]),
        P[3],
        k === 3 ? 190 : 255,
      );
    if (k > 1) {
      // lỗ cắn + giọt nọc chảy
      const hx = X + tam - 7;
      m.to((u, v) => {
        const d = hypot(u - hx, v - y);
        return d < 1.5 ? [P[3], 255] : d < 3 ? [P[2], 235] : null;
      });
      net(
        m,
        [
          [hx, y + 1],
          [hx, y + 2 + (k - 1) * 2.4],
        ],
        (t) => 0.7 + t * 0.8,
        [
          [0.4, P[1], 240],
          [0, P[2], 225],
        ],
      );
    }
  }
  if (k > 1) hat(m, he, X + tam - 13, Y, (k - 2) / 2.4, 11);
}

/** Đao khí: một lưỡi trăng khuyết quét từ trên xuống, kèm nét thép mảnh phía trong. */
function chem(m, k, P, he, tam) {
  const R = 25;
  const cx = X + tam - 1 - R; // tâm cung lùi về phía quái để lưỡi cong rõ
  const [a, b] = [
    [-1.3, 0.05],
    [-1.3, 1],
    [-1.05, 1.3],
    [-0.2, 1.3],
    [0.55, 1.3],
  ][k];
  const day = [10, 12, 11, 7, 3.5][k];
  m.to((x, y) => {
    const [u, v] = [x - cx, y - Y];
    const g = atan2(v, u);
    if (g < a || g > b) return null;
    const t = (g - a) / (b - a);
    const d = day * sin(PI * min(1, t * 0.86 + 0.07)) ** 0.7;
    const e = R - hypot(u, v);
    if (e < 0 || e > d) return null;
    return [e < 1.2 || e > d - 1.2 ? P[3] : e < d * 0.42 ? P[0] : e < d * 0.7 ? P[1] : P[2], 250];
  });
  if (k < 4)
    net(m, cung(cx - 2, Y, R - 13, R - 13, a + 0.15, b - 0.12, 40), (t) => 1.2 * sin(PI * t), [
      [0.35, P[1], 235],
      [0, P[2], 190],
    ]);
  if (k > 1) hat(m, he, X + tam - 14, Y + 2, (k - 2) / 2.4, 12);
}

/** Kim đuôi bọ cạp: đuôi đốt vồng qua đầu, ngòi cắm xuống, nọc toé. */
function chich(m, k, P, he, tam) {
  const dx = X + tam - 10;
  const den = [[dx - 13, Y - 15], [dx, Y - 1], [dx, Y], [dx - 3, Y - 4], null][k];
  if (den) {
    const mo = k === 3 ? 0.75 : 1;
    const ds = cong([X + 6, Y + 3], [X + 8, Y - 27], [den[0] - 7, Y - 30], den, 60);
    for (let i = 0; i < 6; i++) {
      // sáu đốt rời nhau
      const [x, y] = ds[Math.round(4 + i * 7.6)];
      const r = 4.5 - i * 0.32;
      m.to((u, v) => {
        const d = hypot(u - x, v - y) / r;
        return d > 1 ? null : [d > 0.74 ? P[3] : u + v < x + y - r * 0.4 ? P[1] : P[2], 255 * mo];
      });
    }
    const goc = ds[46];
    const g = atan2(den[1] - goc[1], den[0] - goc[0]);
    mang(
      m,
      [
        [...den, 1],
        doi(...doi(...goc, g, 3), g + PI / 2, 3.6),
        doi(...goc, g + PI, 2),
        doi(...doi(...goc, g, 3), g - PI / 2, 3.6),
      ],
      (u, v) => ((u - goc[0]) * -sin(g) + (v - goc[1]) * cos(g) > 0 ? P[1] : P[0]),
      P[3],
      255 * mo,
    );
  }
  if (k === 2) chop(m, dx, Y, 9, 4, P);
  if (k > 1) {
    const r = 3 + (k - 1) * 2;
    net(m, cung(dx, Y, r, r * 0.6, 0, TAU), () => 1.5 - (k - 2) * 0.3, [
      [0.4, P[1], 245],
      [0, P[3], 215],
    ]);
    hat(m, he, dx - 1, Y, (k - 2) / 2.4, 9);
  }
}

/** Giáng: nắm đấm khí bốn đốt nện tới, đất nứt gãy khúc và bụi vỡ thành cung rời. */
function giang(m, k, P, he, tam) {
  const sx = X + tam - 16;
  if (k > 0) {
    const mo = [0, 1, 1, 0.9, 0.55][k];
    for (let i = 0; i < 7; i++) {
      const g = (i * TAU) / 7 + 0.5 + bam(i, 4) * 0.5;
      const L = [0, 12, 14, 15, 15][k] * (0.8 + bam(i, 8) * 0.2);
      net(
        m,
        gay(doi(sx, Y, g, 2), doi(sx, Y, g, L), 4, 2, i + 3),
        (t) => 1.7 * (1 - t * 0.6),
        [
          [0.55, k < 4 ? P[1] : P[2], 255],
          [0, P[3], 245],
        ],
        mo,
      );
    }
    if (k > 1) {
      // sóng đất: bốn cung rời dài ngắn khác nhau
      const r = [0, 0, 11, 14, 15.2][k];
      for (let i = 0; i < 4; i++) {
        const g = i * 1.6 + 0.2;
        net(
          m,
          cung(sx, Y, r, r * 0.86, g, g + 0.6 + bam(i, 6) * 0.5, 20),
          (t) => (3 - (k - 2) * 0.7) * sin(PI * (0.1 + t * 0.8)),
          nac(P),
          k === 4 ? 0.6 : 1,
        );
      }
    }
    if (k === 2) chop(m, sx, Y, 10, 5, P);
  }
  if (k < 2) {
    const x = sx - (k ? 0 : 9);
    for (const s of [-1, 0, 1])
      net(
        m,
        [
          [X + 5 + abs(s) * 4, Y + s * 6],
          [x - 4, Y + s * 6],
        ],
        (t) => 0.4 + t * 2.4,
        [
          [0.5, P[1], 215],
          [0, P[2], 170],
        ],
      );
    const n = moi(VW, VH);
    // mu bàn tay rồi bốn đốt ngón phía trước
    n.to((u, v) =>
      abs(u - x + 1) < 7 && abs(v - Y) < 9.5 - max(0, x - 4 - u) * 0.9
        ? [v < Y - 3 ? P[1] : P[2], 255]
        : null,
    );
    for (let i = 0; i < 4; i++)
      n.to((u, v) => {
        const [a, b] = [(u - x - 6) / 4.2, (v - Y - (i - 1.5) * 5) / 2.9];
        const d = hypot(a, b);
        return d > 1 ? null : [d > 0.8 ? P[3] : a + b < 0.1 ? P[0] : P[1], 255];
      });
    vien(m, n, P[3]);
  }
  if (k > 1) hat(m, he, sx, Y - 1, (k - 2) / 2.4, 14);
}

/** Trảo quỷ: bàn tay khói vươn từ thân quái, năm ngón quắp lại rồi tan. */
function trao(m, k, P, he, tam) {
  const x = X + [tam - 25, tam - 17, tam - 16, tam - 16, tam - 15][k];
  const quap = [0.1, 0.35, 1, 1, 1][k];
  const mo = [1, 1, 1, 0.75, 0.4][k];
  const tan = [0, 0, 0, 0.42, 0.62][k];
  const n = moi(VW, VH);
  // cổ tay khói lượn sóng
  net(
    n,
    Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      return [X + 3 + (x - X - 3) * t, Y + sin(t * 6 + k) * 2.4 * (1 - t)];
    }),
    (t) => 1.2 + t * 4,
    [
      [0.4, P[2], 215],
      [0, P[3], 185],
    ],
  );
  // năm ngón: mở thì xoè, quắp thì móng chụm về trước lòng bàn tay
  for (let i = 0; i < 5; i++) {
    const g0 = (i - 2) * 0.62;
    const goc = doi(x, Y, g0 * 1.15, 5.5);
    const L = i === 0 || i === 4 ? 9 : 12.5;
    const xoe = doi(...goc, g0 * 0.8, L);
    const chum = [x + 11.5 - abs(i - 2) * 0.8, Y + (i - 2) * 2.3];
    const mui = [0, 1].map((j) => xoe[j] * (1 - quap) + chum[j] * quap);
    const khop = doi(...goc, g0 * 1.2, L * (0.55 + quap * 0.12));
    net(n, cong(goc, khop, mui), (t) => 2.5 * (1 - t * 0.72), [
      [0.55, P[1], 255],
      [0.25, P[2], 255],
      [0, P[3], 245],
    ]);
    n.phu(mui[0], mui[1], P[0]);
  }
  n.to((u, v) => {
    const d = hypot((u - x) / 6.6, (v - Y) / 7.6);
    return d > 1 ? null : [d > 0.84 ? P[3] : u + v * 0.6 < x + Y * 0.6 - 2 ? P[1] : P[2], 255];
  });
  m.to((u, v) => {
    const i = (Math.floor(v) * VW + Math.floor(u)) * 4;
    if (!n.data[i + 3] || nhieu(u / 2.8, v / 2.8, 9) < tan) return null;
    return [(n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2], n.data[i + 3] * mo];
  });
  if (k > 1) hat(m, he, x + 5, Y, (k - 2) / 2.4, 10);
}

/** `loai` = id quái -> chỉ dùng cho trang duyệt và test; `tam` = tầm ngắn nhất trong nhóm + 11. */
export const DON = {
  "VQ-01": {
    ten: "Vuốt ba đường (hổ, gấu, hồ)",
    ve: vuot,
    tam: 45,
    loai: [
      "ho",
      "ngan_ho",
      "nhi_vi_linh_ho",
      "hong_diep_ho",
      "ngu_vi_yeu_ho",
      "cuu_vi_thien_ho",
      "hung_au",
      "hung_non",
      "thiet_bi_hung",
      "ban_son_hung",
      "kim_boi_hung",
      "thai_nhac_hung",
      "hung_u_lanh",
      "ho_au",
      "bach_van_thieu_ho",
      "ho_van",
      "ho_kim_cuong",
      "bach_van_manh_ho",
      "ho_liet_vuong",
      "bach_ngach_ho",
    ],
  },
  "VQ-02": {
    ten: "Hàm răng cắn (sói, giao, thỏ, ngạ quỷ)",
    ve: ham,
    tam: 37,
    loai: [
      "tho",
      "lang",
      "da_lang",
      "han_lang",
      "huyet_nguyet_lang",
      "xich_diem_lang",
      "thuong_nguyet_lang",
      "ngan_nguyet_lang",
      "nga_quy",
      "han_giao_au",
      "huyen_bang_giao",
      "han_giao_ho_ve",
      "tan_anh_giao",
      "boi_son_quy",
    ],
  },
  "VQ-03": {
    ten: "Nanh rắn (xà, mãng)",
    ve: nanh,
    tam: 39,
    loai: [
      "ran_con",
      "thanh_lan_mang",
      "xa_tram",
      "bich_lan_xa",
      "xa_ma_mang",
      "kim_lan_mang",
      "sa_giac_xa",
    ],
  },
  "VQ-04": {
    ten: "Đao khí chém (binh, tướng, đệ tử)",
    ve: chem,
    tam: 49,
    loai: [
      "luyen_huyet_de_tu",
      "am_binh",
      "thiet_giap_am_binh",
      "am_tuong",
      "tan_anh_am_binh",
      "co_chien_khoi_binh",
    ],
  },
  "VQ-05": {
    ten: "Kim đuôi chích (bọ cạp)",
    ve: chich,
    tam: 49,
    loai: [
      "sa_hat",
      "me_hat_ve",
      "thiet_giap_hat",
      "huyet_vi_hat",
      "cuu_tiet_hat",
      "thien_doc_hat",
      "tan_anh_hat",
    ],
  },
  "VQ-06": {
    ten: "Giáng nứt đất (vượn, rùa, tượng, khôi lỗi)",
    ve: giang,
    tam: 45,
    loai: [
      "thach_quy",
      "cot_tuong",
      "co_chien_khoi_loi",
      "da_vien",
      "vien_con",
      "vien_tinh_anh",
      "bach_mi_vien_ton",
      "tran_mon_thach_tuong",
      "co_an_linh",
    ],
  },
  "VQ-07": {
    ten: "Trảo quỷ quắp (thi, hồn, ảnh)",
    ve: trao,
    tam: 45,
    loai: ["cuong_thi", "thuy_thi", "nich_hon", "xich_anh_thu", "phan_than_yeu_vuong"],
  },
};
/** Hệ cần vẽ của mỗi dáng (test canh với bảng quái). */
export const HE_DON = {
  "VQ-01": ["none", "kim", "moc", "hoa", "tho", "bang"],
  "VQ-02": ["none", "thuy", "hoa", "phong", "bang"],
  "VQ-03": ["none", "moc", "thuy", "tho"],
  "VQ-04": ["kim", "hoa", "am"],
  "VQ-05": ["tho", "am"],
  "VQ-06": ["none", "kim", "moc", "tho"],
  "VQ-07": ["none", "tho", "am"],
};

/** Hệ có màu nhạt, dễ chìm trên nền tuyết và cát: thêm một nấc viền sẫm quanh cả hình. */
const NHAT = new Set(["kim", "phong", "bang"]);

/** Một khung: đòn `ma`, hệ `he`, khung `k` 0..NV-1; xén vài điểm lấn quá tầm. */
export function veDon(ma, he, k) {
  const d = DON[ma];
  const P = BANG_HE[he][1];
  let m = moi(VW, VH);
  d.ve(m, k, P, he, d.tam);
  if (NHAT.has(he) && k < NV - 1) {
    const n = m;
    m = moi(VW, VH);
    vien(m, n, P[3]);
  }
  for (let y = 0; y < VH; y++)
    for (let x = 0; x < VW; x++)
      if (hypot(x + 0.5 - X, y + 0.5 - Y) > d.tam) m.data[(y * VW + x) * 4 + 3] = 0;
  return m;
}

/** Hình ĐANG CÓ (`veVetChemGoc`, tầm 64, góc 0,6 pi, tỉ lệ 0,6, màu 0xff6050): hai cung trơn dùng chung cho mọi quái. */
export function donHienTai() {
  const m = moi(VW, VH);
  const [r, nua] = [64 * 0.6, PI * 0.3];
  const vong = (R, day, g, a) =>
    m.to((x, y) =>
      abs(hypot(x - X, y - Y) - R) <= day / 2 && abs(atan2(y - Y, x - X)) <= g
        ? [0xff6050, a]
        : null,
    );
  vong(r * 0.8, 3.6, nua, 230);
  vong(r, 2, nua * 0.8, 128);
  return m;
}

export const DON_GAN = Object.fromEntries(
  Object.entries(DON).map(([ma, d]) => [
    ma,
    {
      ten: `Đòn gần quái thường: ${d.ten}`,
      chu_thich: `Mỗi hàng động tác một hệ. Không vượt tầm đánh ngắn nhất của nhóm (${d.tam} px tính từ tâm quái).`,
      w: VW,
      h: VH,
      neo: VQ_NEO,
      ve: (k) => veDon(ma, HE_DON[ma][Math.floor(k / NV)], k % NV),
      dong_tac: HE_DON[ma].map((h) => ({ ten: TEN_HE[h], khung: NV, ms: 45, lap: false })),
      hien_tai: {
        ve: donHienTai,
        w: VW,
        h: VH,
        chu_thich: "Hai cung đỏ trơn dùng chung cho mọi quái, mờ dần trong 180 ms.",
      },
    },
  ]),
);
