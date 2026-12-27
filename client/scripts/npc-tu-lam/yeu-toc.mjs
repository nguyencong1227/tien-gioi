// NPC-58..67 (#2902 lô 4: năm trạm ở đất yêu tộc: Mị Ảnh, Hương Hỏa, Thính Kinh, Thệ Ấn, Tranh Cường), ĐÃ DUYỆT và ĐÃ VÀO GAME (mục 106.1): được trải vào `NPC_CHO_DUYET`
// (`an-gia.mjs`), bảng mà `gen-assets.mjs` dùng dựng khung atlas. Khuôn vẽ, ý nghĩa `ve` / `K` / `P` như `an-gia.mjs`; động tác ở `dong-tac-yeu-toc.mjs`. Khung 36x42, nét đặc trong x 2..33, y 2..39.
import { cham } from "./ben-do.mjs";
import { canhTay, diem, lech } from "./dong-tac-npc.mjs";
import { tayPhai, theo } from "./uy-van.mjs";

const VANG = 0xc9a24a;
const GO = 0x5c3d24;
const GO_S = 0x94683e;
const MUC = 0x3a3028;

/** Tô các điểm (có thể trùng) mỗi điểm đúng MỘT lần: giữ được độ trong, không thành đục 255 rồi bị viền mực. */
const motLan = (s, ds, c, a) => {
  const da = new Set();
  for (const p of ds) {
    const [x, y] = p.map(Math.round);
    if (da.has(y * 199 + x)) continue;
    da.add(y * 199 + x);
    s.set(x, y, c, a);
  }
};

/** Đèn trăng: vành trăng khuyết bạc ôm ngọn lửa vàng, tâm (x, y), treo trên cần cầm ở (tx, ty). */
const denTrang = (s, x, y, tx, ty) => {
  s.line(tx - 0.6, ty + 7, x - 4.4, y - 1, GO, 1.8);
  s.line(x - 4.4, y - 1, x - 1, y - 5, GO_S, 1.4);
  s.circle(x, y, 4.3, 0xd4daf2);
  s.circle(x + 1.3, y - 0.8, 3.3, 0x32244e);
  s.circle(x + 1.3, y - 0.4, 2.1, 0xffd860);
  s.set(Math.round(x + 1), Math.round(y), 0xffffff);
  s.set(Math.round(x - 3), Math.round(y - 1), 0xffffff);
};

/** Ấm trà men lam: vòi chỉ hướng `g` (180 = sang trái), tay cầm phía sau. */
const amTra = (s, x, y, g) => {
  const o = (u, v) => diem(x, y, g, u, v);
  s.line(...o(-2.6, 2.2), ...o(-5, 1.6), 0x1c4450, 1.2);
  s.line(...o(-5, 1.6), ...o(-3, -1.8), 0x1c4450, 1.2);
  s.line(...o(2, -0.6), ...o(6, 2.4), 0x2f7f86, 1.8);
  s.circle(x, y, 3.3, 0x2f7f86);
  s.circle(...o(0.8, 1), 1.7, 0x9ae0d8);
  s.line(...o(-2, 2.9), ...o(2, 2.9), 0x1c4450, 1.1);
  s.circle(...o(0, 4), 0.9, 0xe8c25a);
};

/** Chạc bắt rắn: tay nắm ở (x, y), hai răng ở đầu theo `g`. */
const chac = (s, x, y, g) => {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  s.line(...o(-12), ...o(14), GO, 2);
  s.line(...o(-11, -0.6), ...o(13, -0.6), 0xb08a58, 0.8);
  for (const v of [-2.8, 2.8]) {
    s.line(...o(13), ...o(15.4, v), 0x9aa4ae, 1.4);
    s.line(...o(15.4, v), ...o(19, v), 0xd4dce4, 1.3);
  }
  s.line(...o(12, -1.4), ...o(12, 1.4), 0xb8442c, 1.4);
};
/** Rắn con vảy lục: [x, y, kiểu]: 0 trườn tới, 1 ngóc đầu, 2 bị đè (quẫy theo `f`), 3 vắt trên chạc. */
const ranCon = (s, x, y, kieu, f = 0) => {
  const than = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    if (kieu === 3) than.push([x - 4 + t * 8, y + Math.abs(t - 0.5) * 12 - 1]);
    else {
      const song = Math.sin(t * 9 + f * 1.8) * (kieu === 2 ? 1.6 : 1);
      than.push([x - 5 + t * 10, y - (kieu === 1 && t < 0.35 ? (0.35 - t) * 16 : 0) + song]);
    }
  }
  for (const [i, [a, b]] of than.entries())
    s.circle(a, b, i > 11 ? 0.8 : 1.4, i % 3 ? 0x3f9a58 : 0x9ad86a);
  const [a, b] = than[0];
  s.circle(a, b, 1.8, 0x3f9a58);
  s.set(Math.round(a) - 1, Math.round(b), 0xffe040);
  s.set(Math.round(a) - 2, Math.round(b) + 1, 0xd8303a);
};

/** Lư đồng ba chân có tro và khói; `cam` = số nén hương đang cắm. */
const luHuong = (s, K, x, y, cam) => {
  if (cam)
    for (const d of [-1.6, 0, 1.6]) {
      s.line(x + d * 0.6, y - 2, x + d, y - 11, 0xa8522c, 0.9);
      s.rect(Math.round(x + d), Math.round(y) - 12, 1, 1, 0xff7a3a);
    }
  s.rect(x - 3, y + 4, 1, 3, 0x6a4818);
  s.rect(x + 2, y + 4, 1, 3, 0x6a4818);
  s.ellipse(x, y + 2, 4.4, 3, 0xa8782c);
  s.ellipse(x - 1.2, y + 1.2, 2, 1.4, 0xe0b458);
  s.rect(x - 4, y - 2, 9, 2, 0xc89a3e);
  s.rect(x - 4, y - 2, 9, 1, 0xf0d080);
  s.rect(x - 3, y - 2, 6, 1, 0xd8d4cc);
};
/** Sợi khói uốn từ (x, y) lên, `cao` px, lệch pha `f`. */
const khoi = (s, x, y, cao, f, a = 150) =>
  motLan(
    s,
    Array.from({ length: cao * 2 }, (_, i) => [
      x + Math.sin(i * 0.28 + f * 1.4) * (0.4 + i * 0.06),
      y - i / 2,
    ]),
    0xe8e8f0,
    a,
  );

/** Khiên mây tròn đan vòng, nửa rộng `rx`, nửa cao `ry`. */
const khienMay = (s, x, y, rx, ry) => {
  for (const [q, c] of [
    [1, 0x6a4a22],
    [0.86, 0xc89a54],
    [0.68, 0x8a6430],
    [0.54, 0xdcb470],
    [0.36, 0x8a6430],
    [0.22, 0xb8442c],
  ])
    s.ellipse(x, y, rx * q, ry * q, c);
  for (const g of [-60, 0, 60, 120, 180, 240]) {
    const [cx, cy] = diem(0, 0, g, 1);
    s.set(Math.round(x + cx * rx * 0.76), Math.round(y + cy * ry * 0.76), 0xf4dca0);
  }
};

/** Bút lông: tay cầm ở (x, y), ngòi theo `g`. */
const but = (s, x, y, g, muc = 0x241c18) => {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  s.line(...o(-7), ...o(3), 0xb8864a, 1.3);
  s.line(...o(2.6), ...o(4), 0xf0e8d8, 1.8);
  s.line(...o(4), ...o(6), muc, 1.3);
};
/** Vượn con ló sau vai: tâm đầu (x, y). */
const vuonCon = (s, x, y) => {
  s.ellipse(x, y + 6, 3.4, 3.6, 0x7a5230);
  for (const d of [-3.8, 3.8]) {
    s.circle(x + d, y, 1.5, 0x7a5230);
    s.set(Math.round(x + d), Math.round(y), 0xe0a888);
  }
  s.circle(x, y, 3.8, 0x8a6038);
  s.ellipse(x, y + 0.8, 2.7, 2.4, 0xf0c8a0);
  s.set(Math.round(x) - 1, Math.round(y), 0x241c18);
  s.set(Math.round(x) + 1, Math.round(y), 0x241c18);
  s.rect(Math.round(x) - 1, Math.round(y) + 2, 2, 1, 0xa84a3a);
  s.line(x - 1, y - 3.4, x + 1, y - 4.4, 0xb08050, 1);
};

/** Dấu chân gấu trên đá thề: đệm + bốn ngón, `sang` 0 (rãnh tối) .. 3 (rực). */
const dauGau = (s, x, y, sang) => {
  const c = [0x3c4248, 0xc87a30, 0xffb040, 0xffe890][sang];
  s.ellipse(x, y + 1, 2.5, 1.8, c);
  for (const [i, d] of [-3, -1, 1, 3].entries())
    s.rect(Math.round(x + d - 0.4), Math.round(y - 2 - (i === 1 || i === 2 ? 1 : 0)), 1, 2, c);
};

/** Đại đao cán dài: tay nắm ở (x, y), lưỡi theo `g`, sống lưng ở phía `v` âm. */
const daiDao = (s, K, x, y, g) => {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  s.line(...o(-10.6), ...o(12), 0x6a2a20, 2);
  s.line(...o(-10, -0.6), ...o(11, -0.6), 0xa8543c, 0.8);
  s.circle(...o(-10.8), 1.2, VANG);
  K.quad(s, ...o(12, -1.6), ...o(19, -1.8), ...o(19, 3.2), ...o(13, 2.6), 0xa8b4c0);
  s.tri(...o(19, -1.8), ...o(19, 3.2), ...o(22.6, -1.4), 0xa8b4c0);
  s.line(...o(13.4, 2), ...o(19, 2.6), 0xf4f8fc, 1.1);
  s.line(...o(19, 2.6), ...o(22, -0.8), 0xf4f8fc, 1.1);
  s.line(...o(13, -1), ...o(20, -1.2), 0x6e7a86, 1);
  s.line(...o(12, -2.2), ...o(12, 2.8), VANG, 1.6);
};

/** Tấm da hổ căng trên giàn gỗ; `cao` = đã cạo tới hàng nào (phần cạo sạch sáng màu). */
const gianDa = (s, K, cao) => {
  for (const x of [23, 32]) {
    s.rect(x, 15, 2, 22, GO);
    s.rect(x, 15, 1, 22, GO_S);
  }
  s.rect(22, 15, 12, 2, GO);
  s.rect(22, 15, 12, 1, GO_S);
  K.quad(s, 25, 18, 32, 18, 31.6, 34, 25.4, 34, 0xe08a34);
  s.tri(25, 34, 32, 34, 28.4, 36.6, 0xe08a34);
  for (const [i, y] of [19, 22, 25, 28, 31].entries()) {
    s.line(25, y, 27 + (i % 2), y + 1.4, 0x3a2418, 1);
    s.line(31.6, y + 1, 29.6 - (i % 2), y + 2, 0x3a2418, 1);
  }
  if (cao > 18) s.rect(28, 18, 2, cao - 18, 0xf8e0b8);
  // dây căng bốn góc
  for (const [a, b, c, d] of [
    [25, 18, 24, 17],
    [32, 18, 32, 17],
  ])
    s.line(a, b, c, d, 0xe8dcc0, 0.8);
};

export const NPC_YEU_TOC = {
  // Cung Vọng Nguyệt: giữ đèn cho người lạc đường; soi đèn trăng thì đuôi cáo lòi ra
  tram_truong_mi_anh: {
    ma: "NPC-58",
    ten: "Cung Vọng Nguyệt — Trạm trưởng Mị Ảnh",
    robe: 0x5a3a7a,
    trim: 0xd9cfe6,
    hair: 0x2b2438,
    skin: 0xeccfae,
    prop: "den_trang",
    beard: "goatee",
    chu_thich:
      "trạm trưởng 36x42: mũ đen cao cài trăng bạc, dải mũ dài bên trái, áo choàng tím xẻ vai, râu dê; tay phải giơ đèn hình trăng khuyết ôm lửa vàng; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { den = [0, 0], sang = 0, duoi = 0 } = P.rieng ?? {};
        s.ellipse(
          30 + den[0],
          13 + den[1],
          5.4 + sang * 2,
          5.4 + sang * 2,
          0xfff0b0,
          50 + sang * 24,
        );
        // đuôi cáo mọc từ dưới vạt áo sau, vểnh lên trong ánh đèn: mép tua lông, sống sáng, bụng sẫm, chóp trắng xù
        if (duoi) {
          const LONG = [0x4a2a70, 0x8a54b8, 0xc890e8, 0xecd0ff, 0xffffff];
          const o = new Map();
          const dai = 0.72 + 0.28 * duoi;
          for (let i = 0; i <= 90; i++) {
            const t = (i / 90) * dai;
            const [x, y] = [27 + 15.8 * Math.sin(t * 2.3) + 1.5 * t, 34.5 - 23 * t ** 1.7];
            const r = 1.6 + 4.6 * Math.sin(Math.PI * Math.min(1, (t / dai) ** 1.35)) ** 0.75;
            // tua lông: mép răng cưa hướng về chóp
            const tua = r + (i % 9 < 5 ? 1.1 : -0.3);
            for (let u = -tua; u <= tua; u += 0.4) {
              const q = u / tua;
              const chop = t / dai > 0.74 + 0.07 * Math.sin(u * 2.4);
              const c =
                Math.abs(q) > 0.86
                  ? 0
                  : chop
                    ? q > 0.45
                      ? 3
                      : 4
                    : q > 0.4
                      ? 1
                      : q < -0.25 && q > -0.6
                        ? 3
                        : 2;
              const k = `${Math.round(x + u)},${Math.round(y + u * 0.35)}`;
              if (!o.has(k) || c > 0) o.set(k, c);
            }
          }
          LONG.forEach((mau, c) =>
            motLan(
              s,
              [...o].filter(([, v]) => v === c).map(([k]) => k.split(",").map(Number)),
              mau,
              165 + 90 * duoi,
            ),
          );
        }
        // áo choàng xoè
        s.tri(12, 18, 5, 35, 14, 35, 0x33204c);
        s.tri(24, 18, 30, 35, 22, 35, 0x271838);
        s.line(10, 22, 6, 34, 0x7a56a0, 1);
      },
      than(s, K, P) {
        K.quad(s, 9, 19, 16, 18.6, 14, 23, 8, 25, 0x46306a);
        K.quad(s, 20, 18.6, 27, 19, 28, 25, 22, 23, 0x33204c);
        s.line(9, 19.4, 16, 19, 0x9a7ac8, 1);
        // móc cài trăng khuyết
        s.circle(18, 21.4, 2, 0xe4e8f8);
        s.circle(18.9, 20.8, 1.4, 0x46306a);
        const { den = [0, 0], tay } = P.rieng ?? {};
        const p = tay ? s : theo(s, P, "tayP");
        denTrang(p, 29.4 + den[0], 13 + den[1], 28 + den[0] * 0.6, 24 + den[1]);
        const [hx, hy] = [27.4 + den[0] * 0.6, 26 + den[1]];
        if (tay)
          canhTay(s, K, [25, 21.8], [29 + den[0] * 0.4, 27 + den[1] * 0.4], [hx, hy], {
            toi: true,
          });
        else tayPhai(p, K, hx, hy);
      },
      dau(s) {
        s.erase(14, 0, 9, 4);
        K_MU(s);
      },
    },
  },
  // Bà Diệp: chủ quán trà, rót trà cả đời; trâm lá đỏ, khăn vắt vai, ấm men lam
  ba_tra_mi_anh: {
    ma: "NPC-59",
    ten: "Bà Diệp — Chủ quán trà Mị Ảnh",
    robe: 0x8a5a3a,
    trim: 0xe6d0b0,
    hair: 0xd8d4cc,
    skin: 0xecc8a0,
    prop: "am_tra",
    nu: true,
    gia: true,
    beard: "clean",
    giauTay: true,
    chu_thich:
      "bà chủ quán trà 36x42: búi tóc bạc lệch cài trâm lá đỏ, tạp dề lục, khăn trắng vắt vai; tay phải xách ấm men lam, tay trái bưng khay gỗ có chén trà bốc hơi; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // tạp dề lục buộc eo + khăn vắt vai
        K.quad(s, 13.4, 27, 22.6, 27, 23.4, 35, 12.6, 35, 0x4c7258);
        s.rect(13, 27, 10, 1, 0x7aa884);
        for (const x of [15, 18, 21]) s.rect(x, 29, 1, 5, 0x3a5a46);
        s.line(21, 19, 24, 25, 0xf0ece0, 2.8);
        s.line(22, 19, 25, 25, 0xc4bca8, 0.8);
        const { am, trao = 0, muc = 0, hoi = 0 } = P.rieng ?? {};
        const t = theo(s, P, "tayT");
        // khay + chén
        t.rect(3, 30, 11, 2, 0x6a4426);
        t.rect(3, 30, 11, 1, 0xa8743c);
        K.quad(t, 7, 26, 13, 26, 12, 30, 8, 30, 0xe8f0ea);
        t.rect(7, 26, 6, 1, muc ? 0xb87a2c : 0xc8d8d0);
        t.rect(8, 28, 4, 1, 0x5a8ab0);
        t.ellipse(10, 33.2, 2.6, 1.4, K.trim);
        t.circle(8.4, 32.6, 1.6, K.SKIN);
        // hơi trà cuộn lên bên trái mặt, đọc được ở cỡ thật
        for (let i = 0; i < 4 + hoi * 5 && hoi; i++) {
          const x = Math.max(1, 6.4 - i * 0.34) + Math.sin(i * 0.7 + hoi) * 1.5;
          s.rect(Math.round(x), 25 - i, 3, 1, 0xffffff, 235 - i * 4);
          s.set(Math.round(x) + 2, 25 - i, 0xc8dce8, 235 - i * 4);
        }
        if (!am) {
          const p = theo(s, P, "tayP");
          amTra(p, 28, 30, 180);
          p.line(26, 26.6, 28, 25.6, 0x1c4450, 1);
          p.line(28, 25.6, 30.4, 27.6, 0x1c4450, 1);
          tayPhai(p, K, 28, 25);
        } else {
          amTra(s, ...am);
          canhTay(s, K, [25.4, 21.8], [am[0] + 6.4, am[1] + 4.6], diem(...am, -3.6, 0), {
            toi: true,
          });
          if (trao) {
            const [vx, vy] = diem(...am, 6, 2.4);
            s.line(vx, vy, 10.4, 26, 0x9a5418, 2.6);
            s.line(vx, vy, 10.4, 26, 0xd89a3c, 1.8);
            s.line(vx - 0.4, vy, 10, 25.6, 0xffe8a0, 0.8);
            for (const [x, y] of [
              [8, 24],
              [12, 24.4],
            ])
              s.set(x, y, 0xffe8a0);
          }
        }
      },
      dau(s, K) {
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.6, 7, 4, 0xd8d4cc);
        s.circle(22.4, 4.6, 2.9, 0xc4beb4);
        s.circle(21.8, 4, 1.4, 0xf0ece4);
        s.line(13, 6.6, 17, 5, 0xf4f0e8, 1);
        s.line(17, 6, 26.4, 3.4, GO, 1);
        // trâm lá phong đỏ
        s.tri(25, 2.4, 28.6, 3, 26, 6.4, 0xd8442c);
        s.tri(26, 1.8, 28.4, 5.4, 24.8, 5, 0xe87a3a);
        s.rect(11, 9, 2, 8, 0xd8d4cc);
        s.rect(23, 9, 2, 8, 0xaaa498);
        s.set(12, 17, K.trim);
      },
    },
  },
  // Trầm Thạch: chốt cuối trước bãi Ma Xà; chạc bắt rắn, lò hương xách tay đuổi rắn
  huong_hoa_tram_truong: {
    ma: "NPC-60",
    ten: "Trầm Thạch — Trạm trưởng Hương Hỏa",
    robe: 0x8a6a3a,
    trim: 0xe6d9c0,
    hair: 0x2b2623,
    skin: 0xc48c5c,
    prop: "chac_ran",
    armor: 0x5a4630,
    beard: "short",
    chu_thich:
      "trạm trưởng 36x42: mũ da có tấm che tai cài nanh rắn, râu ngắn, giáp da, khăn da rắn lục quấn chéo; tay phải chống chạc sắt bắt rắn, tay trái xách lò hương bốc khói; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { ran, f = 0 } = P.rieng ?? {};
        if (ran && ran[2] < 2) ranCon(s, ...ran, f);
      },
      than(s, K, P) {
        // khăn da rắn chéo ngực, vảy thoi
        s.line(12, 19.6, 24, 28, 0x3f8a54, 3.4);
        for (let i = 0; i < 5; i++) {
          s.set(13 + i * 2.4, 20 + i * 1.8, 0xd8e878);
          s.set(14 + i * 2.4, 21 + i * 1.8, 0x1f4a2c);
        }
        // lò hương xách tay trái
        const t = theo(s, P, "tayT");
        khoi(t, 8, 29, 9, P.tayT?.[1] ?? 0);
        t.line(10, 31, 5.4, 33, 0x8a6a2c, 0.8);
        t.line(10, 31, 11.4, 33, 0x8a6a2c, 0.8);
        t.ellipse(8.2, 34, 3.4, 2.4, 0xa8782c);
        t.rect(5, 32, 7, 1, 0xf0d080);
        t.set(7, 34, 0xff8a3a);
        t.set(9, 34, 0xffd65a);
        if (!P.rieng?.chac) {
          const p = theo(s, P, "tayP");
          chac(p, 30, 24, -90);
          tayPhai(p, K, 30, 25);
        }
      },
      dau(s) {
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7, 7.4, 4.4, 0x5a4630);
        s.ellipse(16, 5.4, 3.8, 1.6, 0x8a6c48);
        s.rect(11, 9, 14, 2, 0x3f8a54);
        for (let x = 12; x < 25; x += 3) s.set(x, 9, 0xd8e878);
        s.rect(10, 10, 3, 8, 0x5a4630);
        s.rect(23, 10, 3, 8, 0x42321f);
        // hai nanh rắn trước mũ
        s.tri(15.6, 8, 17.4, 8, 16.6, 11.6, 0xf8f0d8);
        s.tri(19, 8, 20.8, 8, 20, 11.6, 0xf8f0d8);
      },
      cuoi(s, K, P) {
        const { chac: c, khuyu, ran, f = 0 } = P.rieng ?? {};
        if (!c) return;
        if (ran && ran[2] === 2) ranCon(s, ...ran, f);
        chac(s, ...c);
        if (ran && ran[2] === 3) ranCon(s, ...ran, f);
        canhTay(s, K, [25.4, 21.8], khuyu, [c[0], c[1]], { toi: true });
      },
    },
  },
  // Chu Bảo: người giữ miếu, mỗi sáng thắp hương trước bia tổ sư; lư đồng, ba nén hương
  huong_hoa_mi_dien: {
    ma: "NPC-61",
    ten: "Chu Bảo — Người giữ miếu Hương Hỏa",
    robe: 0x6a6a5a,
    trim: 0xe6e0d0,
    hair: 0x9a958c,
    skin: 0xdcb48c,
    prop: "ba_nen_huong",
    giauTay: true,
    beard: "goatee",
    chu_thich:
      "người giữ miếu 36x42: khăn đóng nâu nhiều vành, tóc râu muối tiêu, tràng hạt gỗ to, áo xám; hai tay dâng ba nén hương cháy đỏ bên phải, lư đồng ba chân dưới đất bên trái; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // tràng hạt to đeo cổ
        for (const [x, y] of [
          [13, 20],
          [13.6, 22.6],
          [15.4, 24.6],
          [18, 25.4],
          [20.6, 24.6],
          [22.4, 22.6],
          [23, 20],
        ]) {
          s.circle(x, y, 1.2, 0x7a3a24);
          s.set(Math.round(x), Math.round(y) - 1, 0xc87a50);
        }
        const { h = [25, 26], cam = 0, khoi: k = 0, tayKhong } = P.rieng ?? {};
        luHuong(s, K, 7, 31, cam);
        khoi(s, 7, cam ? 18 : 28, cam ? 12 : 8, k);
        const [x, y] = h;
        if (!tayKhong) {
          for (const d of [-2, 0.4, 2.8]) {
            s.line(x, y, x + 1.6 + d, y - 12, 0xa8522c, 1);
            s.rect(Math.round(x + 1.6 + d), Math.round(y) - 13, 1, 2, 0xff7a3a);
            s.set(Math.round(x + 1.6 + d), Math.round(y) - 13, 0xffe08a);
          }
          khoi(s, x + 3, y - 14, 7, k + 2);
        }
        // hai tay chắp
        s.line(11.4, 24, 16, 29.6, K.robe, 4);
        s.line(16, 29.6, x - 2, y + 1.6, K.robe, 3.6);
        s.line(26, 23, x + 1.8, y + 3, K.robeD, 3.6);
        s.ellipse(x - 2.4, y + 1.4, 1.5, 2, K.trim);
        s.circle(x, y, 1.9, K.SKIN);
        s.set(Math.round(x), Math.round(y), K.SKIN_D);
      },
      dau(s) {
        // khăn đóng: ba vành quấn
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 6.4, 6.4, 3, 0x9a958c);
        for (const [y, c] of [
          [9, 0x5a3424],
          [7.4, 0x7a4a30],
          [5.8, 0x5a3424],
        ])
          s.line(11.4, y, 24.6, y, c, 1.8);
        s.line(12, 7, 20, 7, 0xb07a50, 0.8);
        s.rect(11, 11, 1, 5, 0x9a958c);
        s.rect(24, 11, 1, 5, 0x78746c);
      },
    },
  },
  // Tạ Thanh Lam: chỗ nghỉ cuối trước núi vượn; khiên mây đỡ đá Dã Viên ném
  thinh_kinh_tram_truong: {
    ma: "NPC-62",
    ten: "Tạ Thanh Lam — Trạm trưởng Thính Kinh",
    robe: 0x4a6a5a,
    trim: 0xd8e0d0,
    hair: 0x2b2623,
    skin: 0xdcae84,
    prop: "khien_may",
    beard: "mustache",
    chu_thich:
      "trạm trưởng 36x42: nón lá rộng cài cành lá xanh, ria mép, áo tơi cỏ khoác vai, ống tre đựng nước bên hông trái; tay phải cầm khiên mây tròn đan vòng; cùng phong cách NPC-01",
    ve: {
      sau(s) {
        // áo tơi cỏ sau vai
        for (let i = 0; i < 6; i++) {
          s.line(11 - i * 0.5, 19 + i, 6 + i * 0.4, 27 + i * 1.4, i % 2 ? 0x8a8a44 : 0xb4ac5c, 1.4);
          s.line(25 + i * 0.4, 19 + i, 29, 27 + i, i % 2 ? 0x6a6a34 : 0x8a8a44, 1.4);
        }
      },
      than(s, K, P) {
        for (let x = 10; x < 27; x += 2)
          s.tri(x, 18.6, x + 2.4, 18.6, x + 1, 23 + (x % 4), x % 4 ? 0xb4ac5c : 0x8a8a44);
        s.line(11, 19, 25, 19, 0xd8d088, 1);
        // ống tre nước
        const t = theo(s, P, "tayT");
        t.line(12, 27, 13.6, 34, 0x6a9a4a, 3);
        t.line(11.6, 27, 13, 34, 0xa8d078, 0.8);
        t.line(12, 30.4, 14.4, 30, 0x3a5a28, 0.8);
        if (!P.rieng?.khien) {
          const p = theo(s, P, "tayP");
          khienMay(p, 28.6, 29, 4.6, 7);
          p.ellipse(26, 24, 2.4, 1.4, K.trimD);
        }
      },
      dau(s) {
        s.erase(12, 0, 13, 6);
        s.tri(18, 2.4, 5, 10.6, 31, 10.6, 0xd4bc70);
        s.tri(18, 2.4, 19.4, 10.6, 31, 10.6, 0xb49a54);
        for (const x of [9, 13, 23, 27]) s.line(18, 3, x, 10, 0x9a8040, 0.7);
        s.rect(5, 10, 27, 1, 0x7a6434);
        // cành lá cài nón
        s.line(11, 9, 6, 4, 0x4a7a34, 1);
        for (const [x, y] of [
          [8, 6.6],
          [6, 5],
          [9.6, 5],
          [6.4, 8],
        ])
          s.ellipse(x, y, 1.7, 1.1, 0x6ab04a);
        s.set(6, 4, 0xb8e880);
      },
      cuoi(s, K, P) {
        const { khien, da, loe = 0 } = P.rieng ?? {};
        if (!khien) return;
        s.line(25.4, 21.8, khien[0] - 1, khien[1], K.robeD, 4.4);
        khienMay(s, ...khien);
        if (da) {
          const [x, y] = da;
          s.circle(x, y, 2.4, 0x7c8078);
          s.circle(x - 0.7, y - 0.8, 1.2, 0xc0c4b8);
        }
        if (loe)
          for (const g of [-70, -30, 15, 60]) {
            const [cx, cy] = [khien[0] + khien[2] + 1, khien[1] - 4];
            s.line(...diem(cx, cy, g, 3), ...diem(cx, cy, g, 3 + loe * 2), 0xffe890, 1);
          }
      },
    },
  },
  // Tô Mặc: chép kinh trên vách, vượn đứng sau nhắc chỗ viết sai; cuộn giấy dài chấm đất
  thinh_kinh_chep_kinh: {
    ma: "NPC-63",
    ten: "Tô Mặc — Người chép kinh",
    robe: 0x7a6a4a,
    trim: 0xe8dcc0,
    hair: 0xe8e4da,
    skin: 0xecc8a4,
    prop: "cuon_kinh",
    giauTay: true,
    chu_thich:
      "người chép kinh 36x42: tóc bạc búi cài bút, mai tóc dài, vệt mực trên má, râu dài; tay trái giơ cuộn giấy buông chấm gối đầy nét mực (không phải chữ), tay phải cầm bút lông; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { vuon = 0 } = P.rieng ?? {};
        if (vuon) vuonCon(s, 31, 25 - 11 * vuon);
      },
      than(s, K, P) {
        const { but: b, khuyu, net = 2, gach = 0 } = P.rieng ?? {};
        const t = theo(s, P, "tayT");
        // cuộn kinh: trục trên, mặt giấy, trục dưới
        t.rect(4, 20, 9, 15, 0xf2e8cc);
        t.rect(12, 20, 1, 15, 0xc8b88c);
        for (const y of [18, 35]) {
          t.rect(3, y, 11, 2, 0x8a4a2c);
          t.rect(3, y, 11, 1, 0xc87a4c);
          t.set(2, y, VANG);
          t.set(14, y, VANG);
        }
        // nét mực trừu tượng: vạch ngang so le, `net` hàng
        for (let i = 0; i < net; i++) t.rect(5 + (i % 2), 22 + i * 2, 6 - (i % 3), 1, MUC);
        if (gach) t.rect(4, 22 + (net - 1) * 2, gach, 1, 0xd8303a);
        t.line(11, 25, 13.6, 21.4, K.robe, 3.4);
        t.circle(13.4, 19.6, 1.7, K.SKIN);
        // nghiên mực giắt đai
        s.rect(19, 28, 4, 3, 0x2f2a34);
        s.rect(19, 28, 4, 1, 0x6a6478);
        if (!b) {
          const p = theo(s, P, "tayP");
          but(p, 28.6, 25, -70);
          tayPhai(p, K, 28.6, 26);
        } else {
          but(s, ...b, gach ? 0xd8303a : undefined);
          canhTay(s, K, [25.4, 21.8], khuyu, [b[0], b[1]], { toi: true });
        }
      },
      dau(s, K) {
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.8, 7, 3.8, 0xe8e4da);
        s.circle(17.4, 4.6, 2.7, 0xe8e4da);
        s.line(14, 7, 18, 6, 0xffffff, 1);
        // bút cài ngang búi tóc
        s.line(11, 6.4, 23, 3, 0xb8864a, 1.2);
        s.line(23, 3, 25.6, 2.4, 0x241c18, 1.6);
        s.rect(10, 9, 2, 11, 0xe8e4da);
        s.rect(24, 9, 2, 9, 0xb8b4a8);
        s.rect(13, 10, 1, 2, K.SKIN);
      },
      cuoi(s, K, P) {
        const d = lech(s, ...(P.dau ?? [0, 0]));
        d.rect(22, 15, 2, 1, 0x4a4450);
      },
    },
  },
  // Phùng Trọng Thạch: trạm trưởng Thệ Ấn; mũ đầu gấu, choàng lông, đá thề có dấu chân gấu
  the_an_tram_truong: {
    ma: "NPC-64",
    ten: "Phùng Trọng Thạch — Trạm trưởng Thệ Ấn",
    robe: 0x55606e,
    trim: 0xe0e6ee,
    hair: 0x4a4440,
    skin: 0xd4a478,
    prop: "da_the",
    giauTay: true,
    beard: "fork",
    chu_thich:
      "trạm trưởng núi gấu 36x42: mũ đầu gấu nâu có tai và nanh, choàng lông dày, râu xám chẻ đôi; nắm tay đặt trên ngực, bên phải là tảng đá thề khắc dấu chân gấu phủ tuyết; cùng phong cách NPC-01",
    ve: {
      sau(s) {
        s.ellipse(18, 25, 11.4, 7.6, 0x4a3624);
        for (let x = 6; x < 30; x += 3) s.tri(x, 29, x + 3.6, 29, x + 1.6, 34, 0x4a3624);
      },
      than(s, K, P) {
        // cổ choàng lông
        for (const [y, c, l] of [
          [22, 0x5a4430, 0x7a6044],
          [19.4, 0x6e543a, 0xa08058],
        ])
          for (let x = 8; x < 28; x += 3) {
            if (y > 20 && x > 13 && x < 20) continue;
            s.tri(x, y, x + 3.6, y, x + 1.6, y + 5, c);
            s.set(x + 1, y + 1, l);
          }
        const t = theo(s, P, "tayT");
        t.ellipse(10.2, 29.4, 2.8, 1.5, 0xa08058);
        t.circle(10.2, 31, 1.6, K.SKIN);
        const { tay = [18.6, 24], khuyu = [26, 28], sang = 0, song = 0 } = P.rieng ?? {};
        // đá thề
        K.quad(s, 25, 26, 32, 25, 33.4, 37, 23.6, 37, 0x848c94);
        K.quad(s, 30, 25.4, 32, 25, 33.4, 37, 31, 37, 0x5c646c);
        s.line(24, 31, 25, 27, 0xb8c0c8, 1);
        s.ellipse(28.6, 25.4, 4, 1.4, 0xf4f8fc);
        s.rect(25, 26, 2, 1, 0xf4f8fc);
        dauGau(s, 28.4, 32, sang);
        // tuyết nảy khỏi mặt đá
        if (song)
          cham(
            s,
            [-150, -120, -90, -60, -30].map((g, i) => [
              ...diem(28.6, 25, g, 3 + song * (3 + (i % 2))),
              i % 2 ? 0xffd890 : 0xffffff,
            ]),
          );
        canhTay(s, K, [25.6, 21.8], khuyu, tay, { toi: true });
      },
      dau(s) {
        s.erase(14, 0, 9, 4);
        for (const [x, c] of [
          [11.4, 0x6e543a],
          [24.6, 0x5a4430],
        ]) {
          s.circle(x, 5, 2.6, c);
          s.circle(x, 5.2, 1.2, 0xc09070);
        }
        s.ellipse(18, 7, 8, 4.6, 0x6e543a);
        s.ellipse(15.6, 5.2, 4, 1.6, 0xa08058);
        // mắt, mũi gấu trên mũ
        s.set(15, 6, 0x1a1410);
        s.set(21, 6, 0x1a1410);
        s.ellipse(18, 8, 2.6, 1.7, 0xa08058);
        s.rect(17, 7, 2, 1, 0x1a1410);
        for (const x of [13, 22]) s.tri(x, 10, x + 1.8, 10, x + 0.9, 13, 0xf8f0d8);
        s.rect(10, 9, 2, 9, 0x6e543a);
        s.rect(24, 9, 2, 9, 0x4a3624);
      },
    },
  },
  // Sầm Tam Cô: ghi lời thề, trang nào thất hứa thì gạch một nét; sổ to mở trước ngực, khăn trùm mận
  the_an_giu_so: {
    ma: "NPC-65",
    ten: "Sầm Tam Cô — Người giữ sổ thề",
    robe: 0x6a4a5a,
    trim: 0xe6d2b0,
    hair: 0xb8b2a8,
    skin: 0xe8c4a0,
    prop: "so_the",
    nu: true,
    gia: true,
    beard: "clean",
    giauTay: true,
    head: "shawl",
    shawl: 0x8a4058,
    chu_thich:
      "bà giữ sổ 36x42: khăn trùm màu mận viền lông trắng, tóc xám rẽ ngôi, áo mận nhạt; hai tay đỡ quyển sổ to bìa đỏ mở trước ngực, bút chấm son kẹp ở tay phải; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // cổ lông trắng
        for (let x = 10; x < 26; x += 2)
          s.circle(x + 1, 20 + (x % 4 ? 0.6 : 0), 1.7, x < 18 ? 0xf4f0ea : 0xccc4bc);
        const { lat, gach = 0, but: b, khuyu } = P.rieng ?? {};
        const t = theo(s, P, "tayT");
        // bìa + hai trang
        K.quad(t, 7, 24, 18, 26, 18, 35, 7, 33, 0x9a2c2c);
        K.quad(t, 18, 26, 29, 24, 29, 33, 18, 35, 0x7a2020);
        K.quad(t, 8, 23, 18, 25.4, 18, 33.4, 8, 31.4, 0xf4ead0);
        K.quad(t, 18, 25.4, 28, 23, 28, 31.4, 18, 33.4, 0xe4d6b0);
        t.line(18, 25, 18, 33.4, 0xa89468, 1);
        for (let i = 0; i < 3; i++) {
          t.line(10, 25.6 + i * 2.2, 16, 27 + i * 2.2, 0x6a5a50, 0.8);
          t.line(20, 27 + i * 2.2, 26, 25.6 + i * 2.2, 0x6a5a50, 0.8);
        }
        if (gach) t.line(20, 29.2, 20 + gach, 29.2 - gach * 0.23, 0xe0202c, 1.4);
        if (lat !== undefined) {
          // tờ đang lật: mép tờ đi từ phải (0) qua đỉnh sang trái (1)
          const [mx, my] = [18 + 10 * Math.cos(Math.PI * lat), 24 - 8 * Math.sin(Math.PI * lat)];
          K.quad(s, 18, 25.4, mx, my, mx, my + 8.4, 18, 33.4, lat < 0.5 ? 0xfff8e4 : 0xdccca0);
          s.line(mx, my, mx, my + 8, 0xa89468, 0.8);
        }
        t.ellipse(7.4, 29, 1.5, 2.2, K.trim);
        t.circle(8.4, 31, 1.7, K.SKIN);
        if (b) {
          but(s, ...b, 0xe0202c);
          canhTay(s, K, [25.4, 21.8], khuyu, [b[0], b[1]], { toi: true });
        } else {
          but(t, 28.6, 27.4, -76, 0xe0202c);
          t.ellipse(29.4, 30.4, 1.5, 2, K.trimD);
          t.circle(28.4, 29, 1.7, K.SKIN);
        }
      },
      cuoi(s, K, P) {
        // tóc xám rẽ ngôi lộ dưới khăn, viền lông mép khăn
        const d = lech(s, ...(P.dau ?? [0, 0]));
        d.tri(13, 11, 18, 10, 13, 13, 0xb8b2a8);
        d.tri(23, 11, 18, 10, 23, 13, 0x98928a);
        d.line(12, 9.4, 24, 9.4, 0xf4f0ea, 1.4);
        d.set(18, 8, VANG);
        d.set(18, 7, 0xffe9a8);
      },
    },
  },
  // Hoắc Thiết Sơn: trạm không dựng tường; da hổ vắt vai, đại đao cán đỏ
  tram_truong_tranh_cuong: {
    ma: "NPC-66",
    ten: "Hoắc Thiết Sơn — Trạm trưởng Tranh Cường",
    robe: 0x7a3a2a,
    trim: 0xd9a066,
    hair: 0x3a241c,
    skin: 0xbc7e50,
    prop: "dai_dao",
    beard: "short",
    chu_thich:
      "trạm trưởng đất hổ 36x42: tóc bờm nâu đỏ buộc băng trán, sẹo dọc mắt, râu quai ngắn; tấm da hổ vằn vắt chéo vai trái, đuôi hổ buông; tay phải dựng đại đao cán đỏ; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        // vệt lưỡi đao quét: cung từ góc `quet[0]` tới `quet[1]`
        const { quet } = P.rieng ?? {};
        if (!quet) return;
        const [x, y, a, b] = quet;
        const ds = [];
        for (let g = a; g <= b; g += 1.5)
          for (let r = 21 - (3.4 * (g - a)) / (b - a); r <= 22; r += 0.5) ds.push(diem(x, y, g, r));
        motLan(s, ds, 0xfff4d8, 170);
      },
      than(s, K, P) {
        // da hổ vắt chéo vai trái xuống hông phải
        K.quad(s, 9, 18.4, 16, 18.4, 25, 27.4, 18, 28.6, 0xe08a34);
        K.quad(s, 9, 18.4, 13, 18.4, 11, 26, 7.4, 25, 0xe08a34);
        s.line(10, 18.8, 16, 18.8, 0xf8c078, 1);
        for (const [a, b, c, d] of [
          [9, 21, 11.4, 21.8],
          [8.4, 23.6, 10.6, 24.2],
          [13, 20.4, 14, 23],
          [16, 21, 16.4, 25],
          [19, 23.4, 19, 27],
          [21.8, 25.4, 21.4, 28],
        ])
          s.line(a, b, c, d, 0x3a2418, 1);
        // đuôi hổ buông dưới đai
        s.line(21, 28, 22.4, 34, 0xe08a34, 2);
        s.rect(21, 30, 2, 1, 0x3a2418);
        s.rect(21, 32, 3, 1, 0x3a2418);
        s.circle(22.6, 34.6, 1.2, 0x3a2418);
        if (!P.rieng?.dao) {
          const p = theo(s, P, "tayP");
          daiDao(p, K, 30, 25, -90);
          tayPhai(p, K, 30, 26);
        }
      },
      dau(s) {
        // tóc bờm xoè hai bên + băng trán
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7, 7.6, 4.4, 0x4a2c20);
        for (const [x, y, d] of [
          [8, 8, 0x4a2c20],
          [7.4, 13, 0x4a2c20],
          [8.6, 18, 0x4a2c20],
          [28, 8, 0x33201a],
          [28.4, 13, 0x33201a],
          [27.4, 18, 0x33201a],
        ])
          s.tri(x, y, x < 18 ? 13 : 23, y - 3, x < 18 ? 12.4 : 23.6, y + 2, d);
        for (const x of [13, 17, 21]) s.tri(x - 1, 5, x + 2.4, 5, x - 1, 2, 0x4a2c20);
        s.line(13, 5.6, 17, 4.4, 0x8a5a44, 1);
        s.rect(12, 9, 12, 2, 0xb0472e);
        s.rect(12, 9, 8, 1, 0xe07a54);
        s.rect(17, 9, 2, 2, 0xf8f0d8);
      },
      cuoi(s, K, P) {
        const d = lech(s, ...(P.dau ?? [0, 0]));
        d.line(21.6, 11.4, 22.4, 16.6, 0x7a3c28, 0.9);
        const { dao, khuyu, bui } = P.rieng ?? {};
        if (!dao) return;
        daiDao(s, K, ...dao);
        canhTay(s, K, [11, 21.8], khuyu[0], diem(...dao, -6));
        canhTay(s, K, [25.4, 21.8], khuyu[1], diem(...dao, 1), { toi: true });
        cham(
          s,
          (bui ?? []).map(([x, y], i) => [x, y, i % 2 ? 0xd8b078 : 0xf4e0b0]),
        );
      },
    },
  },
  // Vệ Lão Què: mất chân vì Kim Trảo Hổ; nạng gỗ, chân gỗ, giàn căng da hổ
  tho_san_tranh_cuong: {
    ma: "NPC-67",
    ten: "Vệ Lão Què — Thợ săn già",
    robe: 0x6a5a3a,
    trim: 0xc9b48a,
    hair: 0xb8b2a8,
    skin: 0xc89468,
    prop: "da_ho",
    giauTay: true,
    chu_thich:
      "thợ săn già 36x42: mũ lông sờn cắm lông chim, râu bạc dài, một chân gỗ; nách trái chống nạng, tay phải cầm dao cạo tấm da hổ vằn căng trên giàn gỗ bên phải; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // chân gỗ bên trái người xem
        s.erase(12, 36, 6, 4);
        s.rect(14, 35, 2, 3, 0xa8743c);
        s.rect(14, 35, 1, 3, 0xd8a868);
        // yếm da + nanh hổ đeo cổ
        K.quad(s, 14, 21, 22, 21, 23, 33, 13, 33, 0x8a6a44);
        s.rect(14, 21, 8, 1, 0xb8946a);
        for (const x of [15, 17.4, 19.8]) s.tri(x, 21, x + 1.6, 21, x + 0.8, 24, 0xf8f0d8);
        // nạng
        s.line(6, 21, 5, 37, GO, 2);
        s.line(5.4, 22, 4.4, 36, GO_S, 0.8);
        s.line(3.4, 21, 10, 20.4, 0x8a5a34, 2.2);
        const t = theo(s, P, "tayT");
        t.line(10.6, 23, 7.6, 27.6, K.robe, 3.6);
        s.circle(6, 28.6, 1.8, K.SKIN);
        const { dao, khuyu, cao = 18, vun = [] } = P.rieng ?? {};
        gianDa(s, K, cao);
        cham(
          s,
          vun.map(([x, y], i) => [x, y, i % 2 ? 0xe08a34 : 0xf8e0b8]),
        );
        const [x, y] = dao ?? [25, 27 + (P.tayP?.[1] ?? 0)];
        s.line(x + 1, y, x + 5.4, y - 1.4, 0xe4ecf2, 1.8);
        s.line(x + 1.6, y + 0.8, x + 5, y - 0.4, 0x8a96a2, 0.8);
        if (dao) canhTay(s, K, [25, 21.8], khuyu, dao, { toi: true });
        else {
          s.line(25.4, 22, 22.4, 26.6, K.robeD, 3.8);
          s.ellipse(23, 27, 1.8, 1.6, K.trimD);
          s.circle(x, y, 1.7, K.SKIN);
        }
      },
      dau(s) {
        s.erase(14, 0, 9, 4);
        // lông chim cắm mũ
        s.line(22, 7, 27, 2.6, 0xe8e0d0, 1.8);
        s.line(24.6, 4.8, 27, 2.6, 0xa83a2c, 1.6);
        s.ellipse(17.4, 7, 7.6, 4.2, 0x6a5238);
        s.ellipse(15.4, 5.4, 3.8, 1.5, 0x9a7c58);
        for (let x = 10; x < 26; x += 2)
          s.circle(x + 0.6, 10 - (x % 4 ? 0.5 : 0), 1.4, x < 19 ? 0xc8b090 : 0x9a8468);
        s.rect(10, 11, 2, 7, 0xb8b2a8);
        s.rect(24, 11, 2, 7, 0x928c82);
      },
    },
  },
};

/** Mũ đen cao cài trăng bạc của Cung Vọng Nguyệt. */
function K_MU(s) {
  s.tri(12, 8, 5, 12, 9, 22, 0x46306a);
  s.line(10, 10, 7.4, 18, 0x8a6ab8, 0.9);
  s.rect(13, 2, 10, 7, 0x2a2038);
  s.rect(14, 2, 4, 1, 0x5a4a78);
  s.rect(14, 3, 1, 5, 0x4a3c64);
  s.rect(12, 8, 12, 2, 0x5a3a7a);
  s.rect(12, 8, 12, 1, 0xa88ad0);
  s.circle(18, 5, 2.3, 0xe4e8f8);
  s.circle(18.9, 4.2, 1.7, 0x2a2038);
  s.rect(11, 10, 1, 7, 0x2b2438);
  s.rect(24, 10, 1, 7, 0x1c1828);
}
