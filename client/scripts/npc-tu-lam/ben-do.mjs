// NPC-37..46 (#2902 lô 2: Bến Vong Xuyên ở Triều Khư, Bến Cuối ở Thiên Môn Hạ), ĐÃ DUYỆT và ĐÃ VÀO GAME (mục 106.1): được trải vào `NPC_CHO_DUYET` (`an-gia.mjs`),
// bảng mà `gen-assets.mjs` dùng dựng khung atlas. Khuôn vẽ, ý nghĩa `ve` / `K` / `P` như `an-gia.mjs`; động tác ở `dong-tac-ben-do.mjs`. Khung 36x42, nét đặc trong x 2..33, y 2..39.
import { canhTay, diem, lech } from "./dong-tac-npc.mjs";
import { tayPhai, theo } from "./uy-van.mjs";

const VANG = 0xc9a24a;
const GO = 0x5c3d24;
const GO_S = 0x94683e;

export const cham = (s, ds) => {
  for (const [x, y, c] of ds) s.set(Math.round(x), Math.round(y), c);
};
/** Vành elip mờ: mỗi điểm chỉ tô MỘT lần (tô chồng thì cộng độ đục thành 255 và bị viền mực). */
const vanh = (s, x0, y0, rx, ry, c, a) => {
  const da = new Set();
  for (let g = 0; g < 360; g += 5) {
    const [x, y] = diem(0, 0, g, 1);
    const [px, py] = [Math.round(x0 + rx * x), Math.round(y0 + ry * y)];
    if (da.has(py * 99 + px)) continue;
    da.add(py * 99 + px);
    s.set(px, py, c, a);
  }
};

// ---------- Lão Đò: một người, hai bến ----------
/** Mái chèo cầm ở `(x, y)`, lưỡi chèo ngả ra ngoài `nga` độ. */
const cheo = (s, K, x, y, nga) => {
  const o = (u, v) => diem(x, y, 90 - nga, u, v);
  s.line(...o(-18, 0), ...o(6, 0), GO, 2);
  s.line(...o(-17, 0.7), ...o(5, 0.7), GO_S, 0.8);
  K.quad(s, ...o(3, -1), ...o(3, 1.4), ...o(11, 2.4), ...o(11, -1.8), 0x7a5230);
  s.line(...o(4.6, 0.8), ...o(10.6, 1.4), 0xb8865a, 0.9);
  s.line(...o(-18.4, -1), ...o(-18.4, 1.4), GO_S, 1.4);
};
/** Áo tơi lá phủ vai: ba tầng tua so le, nửa phải trong bóng. */
const aoToi = (s, K) => {
  for (const [y, x0, x1] of [
    [27, 8, 28],
    [23, 8, 28],
    [19, 9, 27],
  ]) {
    K.quad(s, x0 + 2, y - 1, x1 - 2, y - 1, x1, y + 3, x0, y + 3, 0xb09558);
    K.quad(s, 19, y - 1, x1 - 2, y - 1, x1, y + 3, 20, y + 3, 0x8a7240);
    for (let x = x0; x <= x1; x += 2) {
      s.rect(x, y + 3, 1, 2, x < 19 ? 0xb09558 : 0x8a7240);
      s.rect(x + 1, y, 1, 3, x < 19 ? 0xd4bc7c : 0xa88e52);
    }
  }
};
/** Nón lá cũ rộng vành, sứt một miếng; `hat` = tay hất vành trái lên bao nhiêu hàng; `tuyet` = tuyết đọng. */
const nonLa = (s, hat, tuyet) => {
  s.erase(12, 0, 13, 7);
  const t = [18 + hat * 0.6, 2.4];
  s.tri(...t, 4, 11 - hat, 32, 11, 0xc8ac68);
  s.tri(...t, 19, 11 - hat / 2, 32, 11, 0xa0854a);
  for (const x of [9, 14, 22, 27]) s.line(...t, x, 10.4 - (hat * (32 - x)) / 28, 0x8a7038, 0.8);
  s.line(4, 11 - hat, 31, 11, 0x6e5a2e, 1);
  s.rect(26, 11, 2, 1, 0x241c18);
  if (!tuyet) return;
  s.tri(...t, 9, 8.4 - hat * 0.7, 23, 7, 0xf2f8fc);
  s.tri(...t, 19, 6.6, 25, 7.6, 0xc8dcea);
  cham(s, [
    [6, 9 - hat, 0xf2f8fc],
    [7, 9 - hat, 0xf2f8fc],
    [27, 9, 0xc8dcea],
    [28, 9, 0xc8dcea],
  ]);
};
const LAO_DO = {
  robe: 0x5a5448,
  trim: 0xc8b078,
  hair: 0xe8e4da,
  skin: 0xc89868,
};

/** Đỉnh đầu cạo trọc: xoá tóc búi và tóc mai mà thân chung đã vẽ. */
export const dauTroc = (s, K, sang) => {
  s.erase(11, 0, 14, 10);
  s.rect(12, 10, 12, 6, K.SKIN);
  s.ellipse(18, 11.4, 6.6, 6.2, K.SKIN);
  s.rect(11, 13, 1, 3, K.SKIN_D);
  s.rect(24, 13, 1, 3, K.SKIN_D);
  s.ellipse(15.6, 8.4, 2, 1.2, sang);
};

/** Búa đầu băng cầm ở `tay`, cán chỉ hướng `goc`. */
const buaBang = (s, K, tay, goc) => {
  const o = (u, v) => diem(...tay, goc, u, v);
  s.line(...o(-6, 0), ...o(10, 0), GO, 2);
  s.line(...o(-5, -0.7), ...o(9, -0.7), GO_S, 0.8);
  K.quad(s, ...o(9, -4.4), ...o(14, -3.4), ...o(14, 3.4), ...o(9, 4.4), 0x6ab4dc);
  K.quad(s, ...o(9, -4.4), ...o(14, -3.4), ...o(12, 0), ...o(9, 0), 0xb4e6fa);
  s.line(...o(13.6, -3), ...o(13.6, 2.6), 0xf0fcff, 0.9);
};

/** Bình dầu đồng vòi dài, vòi chỉ hướng `g`. */
const binhDau = (s, x, y, g) => {
  const o = (u, v) => diem(x, y, g, u, v);
  s.line(...o(1, 0.4), ...o(6.4, -2.6), 0xb8762c, 1.3);
  s.ellipse(...o(0, 1), 3, 2.8, 0xc8883a);
  s.ellipse(...o(-0.8, 0.2), 1.3, 1.2, 0xf4c878);
  s.line(...o(-1.6, -2), ...o(1.6, -2), 0x8a5420, 1.2);
};

/** Cầu thiên bàn: vành ngoài + một vành kinh tuyến quay theo `pha` (độ) nên hẹp rồi rộng, tâm sáng. */
const thienBan = (s, x, y, r, pha) => {
  s.circle(x, y, r, 0x141a40);
  const diemVanh = (rx, ry, c) => {
    for (let g = 0; g < 360; g += 6) {
      const [cx, sy] = diem(0, 0, g, 1);
      s.set(Math.round(x + cx * rx), Math.round(y + sy * ry), c);
    }
  };
  diemVanh(r, r, 0xe8c25a);
  diemVanh((r - 1) * Math.cos((pha * Math.PI) / 180), r - 1, 0xb08a34);
  s.rect(Math.round(x), Math.round(y - r) - 1, 1, 2, 0xfff0b0);
  s.rect(Math.round(x), Math.round(y), 1, 1, 0xffffff);
};

/** Quạt thẻ tre: chốt ở `(x, y)`, xoè `mo` nan từ trái qua phải (đủ là 9), mỗi nan có vạch đếm năm. */
const quatTre = (s, K, x, y, mo) => {
  for (let i = 0; i < 9; i++) {
    const g = -154 + Math.min(i, mo - 1) * 13;
    const o = (u, v) => diem(x, y, g, u, v);
    s.line(...o(0, 0), ...o(11.8, 0), i % 2 ? 0x94703a : 0xecd69a, 2);
  }
  for (let i = 0; i < mo; i++) {
    const g = -154 + i * 13;
    s.line(...diem(x, y, g, 8, -0.6), ...diem(x, y, g, 8, 0.8), 0x4a2c18, 0.8);
    s.line(...diem(x, y, g, 10.6, -0.6), ...diem(x, y, g, 10.6, 0.8), 0x4a2c18, 0.8);
  }
  s.circle(x, y, 1.2, VANG);
};

export const NPC_BEN_DO = {
  // Lão Đò ở Bến Vong Xuyên: chở người qua bến từ trước khi bến có tên; nón lá, áo tơi, mái chèo
  lao_do: {
    ma: "NPC-37",
    ten: "Lão Đò — Người chở đò Bến Vong Xuyên",
    ...LAO_DO,
    prop: "mai_cheo",
    chu_thich:
      "người chở đò 36x42: nón lá cũ rộng vành sứt một miếng, râu bạc dài, da sạm nắng gió, áo tơi lá ba tầng tua; tay phải chống mái chèo gỗ dài; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        for (const [x, r, a] of P.rieng?.song ?? []) vanh(s, x, 37.4, r, r * 0.26, 0xa8e8f4, a);
      },
      than(s, K, P) {
        aoToi(s, K);
        const { nga = 0, dy = 0, giot = [] } = P.rieng ?? {};
        const p = theo(s, P, "tayP");
        cheo(s, K, 30, 26.4 + dy, nga);
        p.ellipse(26.4, 25.6, 2.6, 2.4, 0x8a7240);
        tayPhai(p, K, 29.6, 26.4 + dy);
        for (const [x, y] of giot) {
          s.set(x, y, 0xe8fcff);
          s.set(x, y + 1, 0x6ac8e8);
        }
      },
      dau(s) {
        nonLa(s, 0, false);
      },
    },
  },
  // Minh Độ: tăng nhân đếm triều rút; đầu trọc, cà sa vàng nghệ, tích trượng, chuỗi hạt, mấy chiếc vảy rắn xanh ở cổ tay
  minh_do: {
    ma: "NPC-38",
    ten: "Minh Độ — Tăng nhân Bến Vong Xuyên",
    robe: 0xc47a2a,
    trim: 0xf0d890,
    hair: 0x6a4c34,
    skin: 0xdcae7e,
    prop: "tich_truong",
    beard: "clean",
    chu_thich:
      "tăng nhân 36x42: đầu trọc, cà sa đỏ gạch ô vải vắt chéo trên áo vàng nghệ; tay phải chống tích trượng sáu khoen, tay trái lần chuỗi hạt dài, cổ tay đính vảy rắn xanh; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // cà sa vắt chéo: ô vải ghép, khoá vòng ở vai trái
        K.quad(s, 11, 19, 16, 19, 26, 29, 25, 33, 0x9c3a28);
        K.quad(s, 11, 21, 25, 33, 20, 36, 10, 27, 0x9c3a28);
        s.line(11.4, 19.4, 26, 31, 0xe0a040, 1);
        s.line(10.4, 26, 20, 35.4, 0xe0a040, 0.9);
        s.line(17, 24, 13.6, 29.4, 0xc8604a, 0.8);
        s.line(21.6, 28, 18, 33, 0xc8604a, 0.8);
        s.ring(13, 20.6, 1.9, 0.8, 0xf0d890);
        const { hat = 0, rung = 0, nhac = 0, ngan = [] } = P.rieng ?? {};
        for (const [r, a] of ngan) vanh(s, 30, 37, r, r * 0.3, 0xffe890, a);
        // tích trượng: vòng đầu hình lá đề, khoen rung hai bên
        const g = lech(s, 0, nhac);
        g.line(30, 12, 30, 37 - nhac, 0x7a4a2a, 2);
        g.rect(29, 13, 1, 23 - nhac, 0xb07a4a);
        g.ring(29.5, 7.5, 4.2, 3, 0xe8b83c);
        g.tri(28.4, 4, 31, 4, 29.6, 2, 0xe8b83c);
        g.rect(29, 7, 1, 5, 0xc08a24);
        g.set(27, 5, 0xfff0a8);
        g.rect(28, 12, 4, 1, 0xfff0a8);
        for (const [x, y] of [
          [26, 10],
          [33, 10],
        ]) {
          g.rect(x + rung, y, 1, 3, 0xfff0a8);
          g.set(x + rung, y + 2, 0xc08a24);
        }
        const p = theo(s, P, "tayP");
        tayPhai(p, K, 29.6, 27 + nhac);
        cham(p, [
          [25, 28, 0x4ad08a],
          [27, 28, 0x4ad08a],
          [26, 26, 0x9cf0b8],
        ]);
        // chuỗi hạt: mười hai hạt, một hạt sáng đi theo nhịp đếm
        const t = theo(s, P, "tayT");
        t.circle(10, 28.6, 1.7, K.SKIN);
        for (let i = 0; i < 12; i++) {
          const [cx, cy] = diem(0, 0, -90 + i * 30, 1);
          const [x, y] = [Math.round(8 + cx * 4), Math.round(32 + cy * 4)];
          const sang = i === hat;
          t.rect(x, y, 2, 2, sang ? 0xffe060 : i % 2 ? 0x7a3420 : 0xa85030);
          if (sang) t.set(x, y, 0xffffff);
        }
      },
      dau(s, K) {
        dauTroc(s, K, 0xf4d0a4);
        // ba chấm giới
        for (const x of [16, 18, 20]) s.set(x, 7, 0x9a6a44);
      },
    },
  },
  // Lý Triều Sinh: ông chài mắc lưới vào mái điện chìm; khăn trắng, áo ngắn lam, cần câu, giỏ cá
  ong_chai_trieu_khu: {
    ma: "NPC-39",
    ten: "Lý Triều Sinh — Ông chài Bến Vong Xuyên",
    robe: 0x3a6078,
    trim: 0xb8d8e8,
    hair: 0x3a3a42,
    skin: 0xd09a68,
    prop: "can_cau",
    beard: "short",
    chu_thich:
      "ông chài 36x42: khăn trắng buộc trán, râu đen ngắn, áo lam xắn tay, lưới vắt vai trái, giỏ tre đựng cá bên hông; tay phải cầm cần câu tre dài thả dây; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        for (const [x, r, a] of P.rieng?.song ?? []) vanh(s, x, 38, r, 1.2, 0xa8e8f4, a);
      },
      than(s, K, P) {
        // lưới vắt vai: mắt lưới chéo, phao đỏ
        K.quad(s, 10, 19, 15, 19, 14, 30, 8, 29, 0x9cae94);
        for (let i = 0; i < 6; i++) {
          s.line(9, 20 + i * 2, 14.6, 22 + i * 2, 0x5c7060, 0.7);
          s.line(14.6, 19 + i * 2, 9, 21 + i * 2, 0xdce6d0, 0.7);
        }
        cham(s, [
          [9, 30, 0xe0503a],
          [12, 31, 0xe0503a],
        ]);
        // giỏ tre hông trái, đuôi cá thò ra
        s.tri(5, 27, 9, 27, 7.4, 31, 0x8cc4d8);
        s.tri(3.4, 26, 6, 29, 7.4, 26.4, 0x5c9ab4);
        K.quad(s, 4, 30, 12, 30, 11, 36, 5, 36, 0xb48a4c);
        for (const y of [32, 34]) s.rect(5, y, 7, 1, 0x7c5a2c);
        for (const x of [6, 8, 10]) s.rect(x, 31, 1, 5, 0xd8b474);
        s.rect(4, 30, 8, 1, 0xe8ca8c);
        // cần câu: gốc ở tay, ngọn cong theo sức kéo
        const { cong = 0, moi = 34, ca = 0, lac = 0, nuoc = [] } = P.rieng ?? {};
        const ngon = [33 - cong * 0.3, 4 + cong];
        const giua = [30.6 - cong * 0.2, 13 + cong * 0.2];
        s.line(26.6, 32, ...giua, 0x8a6a34, 1.8);
        s.line(...giua, ...ngon, 0xc49c54, 1.3);
        for (let y = Math.round(ngon[1]) + 1; y < moi - 3; y++) s.set(33, y, 0xf4fcff, 210);
        const p = theo(s, P, "tayP");
        p.ellipse(26.6, 26, 2.4, 1.6, K.SKIN);
        p.circle(28.2, 27, 1.8, K.SKIN);
        p.set(29, 28, K.SKIN_D);
        if (ca) {
          // cá treo đầu dây: miệng lên, đuôi quẫy
          s.ellipse(32, moi, 1.9, 3.2, 0x6ab8d4);
          s.rect(31, Math.round(moi) - 2, 1, 4, 0xd8f4fc);
          s.set(32, Math.round(moi) - 2, 0x241c18);
          s.tri(32, moi + 2, 30.4 + lac, moi + 5, 33.4 + lac, moi + 5, 0x3a86a8);
        } else {
          // phao
          s.rect(32, Math.round(moi) - 3, 2, 2, 0xe0503a);
          s.rect(32, Math.round(moi) - 1, 2, 1, 0xf4f4ec);
        }
        cham(
          s,
          nuoc.map(([x, y]) => [x, y, 0xe8fcff]),
        );
      },
      dau(s) {
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.8, 7, 4, 0x3a3a42);
        s.line(14, 5.4, 18, 4.4, 0x6a6a76, 1);
        s.rect(11, 8, 14, 3, 0xf0ead8);
        s.rect(19, 10, 6, 1, 0xc4bca4);
        s.tri(24, 8.4, 30, 7, 28, 11, 0xf0ead8);
        s.tri(24, 9.4, 29, 13, 25.4, 13, 0xc4bca4);
      },
    },
  },
  // Quy Trầm: lão Quy tộc nhớ ngày đất sụp; mai rùa nhô khỏi vai, da lục, mày dài, đọc mảnh bia
  quy_tram: {
    ma: "NPC-40",
    ten: "Quy Trầm — Lão Quy tộc",
    robe: 0x4f6a4a,
    trim: 0xc8d890,
    hair: 0xeeeade,
    skin: 0xaebc84,
    prop: "manh_bia",
    giauTay: true,
    chu_thich:
      "lão Quy tộc 36x42: da lục nhạt, đầu trọc có vảy sừng, mày bạc rủ dài, râu dài; mai rùa nâu nhô cao sau vai; tay trái nâng mảnh bia đá khắc vạch, tay phải chống gậy rễ; cùng phong cách NPC-01",
    ve: {
      sau(s) {
        // mai nhô cao sau gáy: gờ sống, tấm sừng, vành dưới
        s.ellipse(18, 22, 15, 13, 0x6a4a2c);
        s.ellipse(17, 20.6, 13, 11.2, 0x9a7040);
        s.ellipse(14, 16, 7, 5, 0xc09458);
        for (const [x, y, a, b] of [
          [10, 11, 7, 20],
          [26, 11, 29, 20],
          [4, 21, 9, 20],
          [32, 21, 27, 20],
          [7, 20, 8, 31],
          [29, 20, 28, 31],
        ])
          s.line(x, y, a, b, 0x4c321c, 1);
        s.line(4, 28, 8, 33, 0xd8b478, 1);
      },
      than(s, K, P) {
        // gậy rễ cây bên phải
        const p = theo(s, P, "tayP");
        s.line(30, 17, 30, 37, GO, 2);
        s.rect(29, 18, 1, 18, GO_S);
        s.circle(30.4, 16, 2.2, 0x6e4a2c);
        s.line(29, 15, 27, 13, GO_S, 1.4);
        s.set(31, 15, 0xc08a54);
        tayPhai(p, K, 29.6, 26.4);
        // mảnh bia: phiến đá sứt góc, bốn hàng vạch ngắn dần, sáng dần từ trên xuống
        const { bia = 0, sang = 0 } = P.rieng ?? {};
        const t = lech(theo(s, P, "tayT"), 0, bia);
        K.quad(t, 4, 22, 12, 21, 15, 24, 15, 33, 0x8c948c);
        K.quad(t, 4, 22, 15, 26, 15, 33, 5, 34, 0x8c948c);
        t.line(4.4, 22, 12, 21.2, 0xc4ccc0, 1);
        t.line(14.8, 25, 14.8, 33, 0x5c645c, 1);
        for (let i = 0; i < 4; i++) {
          const c = i < sang ? 0x9cfcd8 : 0x4c544c;
          for (let x = 0; x < 5 - i; x++)
            t.rect(6 + x * 2 - (x > 3 ? 0 : 0), 24 + i * 2 + (i % 2), 1, 1, c);
        }
        t.ellipse(8, 34, 2.6, 1.4, K.trim);
        t.circle(10.4, 33.6, 1.7, K.SKIN);
      },
      dau(s, K, P) {
        dauTroc(s, K, 0xd4dca8);
        // vảy sừng trên đỉnh
        for (const [x, y] of [
          [18, 6],
          [21, 8],
          [16, 6],
          [19, 8],
        ])
          s.rect(x, y, 2, 1, 0x7c8e58);
        // mày bạc rủ quá má
        const d = P.rieng?.may ?? 0;
        s.line(13.4, 12, 12, 19 + d, 0xf8f4ea, 1.2);
        s.line(22.6, 12, 24, 19 + d, 0xd0ccc0, 1.2);
      },
    },
  },
  // Tào Đăng: người thay dầu cho ngọn đèn ba nghìn năm; áo trùm đầu, đèn trụ lửa xanh, bình dầu lân giao
  nguoi_giu_den_ben: {
    ma: "NPC-41",
    ten: "Tào Đăng — Người giữ đèn cuối bến",
    robe: 0x54546a,
    trim: 0xe8c25a,
    hair: 0x9a9fa8,
    prop: "den_tru",
    head: "hood",
    giauTay: true,
    beard: "fork",
    chu_thich:
      "người giữ đèn 36x42: áo trùm đầu xám đá, râu xám chẻ đôi; bên phải là đèn trụ đá mái cong cháy lửa xanh lam, tay trái xách bình dầu đồng vòi dài; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { lua = 1 } = P.rieng ?? {};
        s.ellipse(28.4, 24, 5.6 * Math.max(0.5, lua), 6.4 * Math.max(0.5, lua), 0x5ae0ff, 80);
      },
      than(s, K, P) {
        const { lua = 1, lay = 0, tay } = P.rieng ?? {};
        // đèn trụ đá: mái cong, buồng lửa, cổ trụ, đế
        const d = lech(s, -1, 0);
        d.rect(28, 30, 4, 6, 0x767c86);
        d.rect(28, 30, 1, 6, 0xa8aeb8);
        d.rect(26, 36, 8, 2, 0x5c626c);
        d.rect(26, 36, 8, 1, 0x9298a2);
        d.rect(26, 28, 8, 2, 0x8a909a);
        d.rect(26, 21, 8, 7, 0x16303e);
        d.rect(26, 21, 1, 7, 0x8a909a);
        d.rect(33, 21, 1, 7, 0x5c626c);
        const h = 6 * lua;
        d.tri(27.4, 28, 32.4, 28, 30 + lay, 27.6 - h, 0x2aa8e0);
        d.tri(28.4, 28, 31.6, 28, 30 + lay * 0.6, 28 - h * 0.7, 0x8cf0ff);
        d.rect(29, 27, 2, 1, 0xf4ffff);
        K.quad(d, 28, 17, 32, 17, 34, 21, 25, 21, 0x5c626c);
        d.rect(28, 17, 3, 1, 0x9298a2);
        d.rect(25, 20, 9, 1, 0x3e444c);
        d.set(25, 19, 0x9298a2);
        d.rect(29, 15, 2, 2, 0xc9a24a);
        // dầu mới bén: lưỡi lửa liếm ra khỏi mái và hai bên buồng đèn
        if (lua > 1.3) {
          const b = (lua - 1.3) * 10;
          for (const [x, w, c] of [
            [28, 3, 0x2aa8e0],
            [32, 3, 0x2aa8e0],
            [30, 2.4, 0x8cf0ff],
          ])
            d.tri(x - w / 2, 18, x + w / 2, 18, x + lay, 16 - b * (x === 30 ? 1.3 : 0.8), c);
          d.rect(29, 17, 2, 1, 0xf4ffff);
        }
        if (tay) return;
        const t = theo(s, P, "tayT");
        t.ellipse(10.2, 29, 2.6, 1.4, K.trim);
        binhDau(t, 9, 32.6, 180);
        t.circle(10, 30.4, 1.6, K.SKIN);
      },
      cuoi(s, K, P) {
        const { tay, khuyu, goc = 0, dau: dong = 0 } = P.rieng ?? {};
        if (!tay) return;
        canhTay(s, K, [11, 21.8], khuyu, tay);
        binhDau(s, tay[0] + 0.6, tay[1] + 1.6, goc);
        s.circle(...tay, 1.6, K.SKIN);
        for (let y = 0; y < dong; y++) s.rect(25, 18 + y, 2, 1, y % 3 ? 0xffd87a : 0xfff4c0);
      },
    },
  },
  // Băng Lão Thiết: lò Bến Cuối cháy lạnh; mũ lông phủ sương, tạp dề da, búa đầu băng
  tho_ren_ben_cuoi: {
    ma: "NPC-42",
    ten: "Băng Lão Thiết — Thợ rèn Bến Cuối",
    robe: 0x5a7a96,
    trim: 0xdfeef8,
    hair: 0xeaf2f8,
    skin: 0xe0b494,
    prop: "bua_bang",
    head: "furcap",
    cap: 0x3c5a78,
    fur: 0xf4f8fc,
    apron: 0x5c4434,
    beard: "fork",
    chu_thich:
      "thợ rèn bến cuối 36x42: mũ lông trắng, râu bạc chẻ đôi đọng nhũ băng, áo lam xắn tay, tạp dề da, găng lông; tay phải cầm búa đầu băng xanh; ô nhiều khung có thêm đe băng; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // găng lông tay trái
        const t = theo(s, P, "tayT");
        t.ellipse(10.2, 29, 2.8, 1.8, 0xf4f8fc);
        t.circle(10.2, 31.4, 2, 0x7a4e34);
        t.set(9, 31, 0xa87450);
        if (P.rieng?.tay) return;
        const p = theo(s, P, "tayP");
        buaBang(p, K, [28.6, 26.4], -90);
        p.ellipse(26.4, 26.4, 2.4, 1.7, 0xf4f8fc);
        p.circle(28.6, 26.4, 1.8, 0x7a4e34);
      },
      cuoi(s, K, P) {
        // nhũ băng ở râu
        const d = lech(s, ...(P.dau ?? [0, 0]));
        d.set(15, 25, 0x8cd8f8);
        d.set(20, 25, 0x8cd8f8);
        const { tay, khuyu, goc } = P.rieng ?? {};
        if (!tay) return;
        canhTay(s, K, [25.4, 21.8], khuyu, tay, { toi: true });
        buaBang(s, K, tay, goc);
        s.circle(...tay, 1.8, 0x7a4e34);
      },
    },
  },
  // Lão Đò ở Bến Cuối: cùng một người, không còn sông để chở; nón và áo tơi đọng tuyết, thuyền kẹt băng sau lưng
  lao_do_ben_cuoi: {
    ma: "NPC-43",
    ten: "Lão Đò — Người chở đò Bến Cuối",
    muon: "lao_do",
    ...LAO_DO,
    prop: "thuyen_bang",
    chu_thich:
      "cùng người với NPC-37 ở bến cuối, 36x42: nón lá và áo tơi đọng tuyết, mũi thuyền gỗ kẹt trong băng bên trái, mái chèo đóng băng ở chân bên phải; cùng phong cách NPC-01",
    ve: {
      sau(s, K) {
        // mũi thuyền cong, ván ghép, băng bám chân
        K.quad(s, 2, 19, 5, 18, 12, 32, 6, 38, 0x6a4a30);
        K.quad(s, 5, 18, 9, 26, 13, 38, 6, 38, 0x7c5a3a);
        s.line(3, 19.4, 7, 37, 0xa87c50, 1);
        s.line(5, 23, 10, 37, 0x4a3220, 0.8);
        s.rect(2, 18, 4, 1, 0xf2f8fc);
        s.tri(2, 38, 5, 32, 8, 38, 0x9cd8f0);
        s.tri(5, 38, 9, 34, 13, 38, 0xd4f2fc);
      },
      than(s, K, P) {
        aoToi(s, K);
        // tuyết đọng trên vai áo tơi
        for (const [x, y, w] of [
          [10, 19, 5],
          [22, 19, 4],
          [9, 23, 3],
          [25, 23, 3],
        ])
          s.rect(x, y, w, 1, 0xf2f8fc);
        s.line(30, 9, 30, 36, GO, 2);
        s.rect(29, 10, 1, 25, GO_S);
        s.rect(28, 8, 4, 1, GO_S);
        s.tri(26.4, 38, 29, 31, 31, 38, 0x9cd8f0);
        s.tri(29, 38, 31.6, 32.4, 33, 38, 0x6ab4dc);
        s.line(28, 34, 28.6, 37, 0xf0fcff, 0.8);
        const p = theo(s, P, "tayP");
        p.ellipse(26.4, 25.6, 2.6, 2.4, 0x8a7240);
        tayPhai(p, K, 29.6, 26.4);
      },
      dau(s, K, P) {
        nonLa(s, P.rieng?.hat ?? 0, true);
      },
      cuoi(s, K, P) {
        const { tay, khuyu, tuyet = [], cuc } = P.rieng ?? {};
        if (tay) canhTay(s, K, [11, 21.8], khuyu, tay);
        // tảng tuyết trượt khỏi vành nón
        if (cuc) s.rect(26, cuc, 4, 2, 0xf8fcff);
        cham(
          s,
          tuyet.map(([x, y]) => [x, y, 0xf8fcff]),
        );
      },
    },
  },
  // Ninh Tam Sinh: nữ tu hồn chưa tan đứng dưới gốc hoè; tóc đen buông dài, áo trắng xanh tan dần, nhành hoè, ngọn đèn đợi người
  ninh_tam_sinh: {
    ma: "NPC-44",
    ten: "Ninh Tam Sinh — Nữ tu hồn chưa tan",
    robe: 0xa8bcd2,
    trim: 0x6c94ba,
    hair: 0x22222e,
    skin: 0xe6eef2,
    prop: "nhanh_hoe",
    giauTay: true,
    nu: true,
    beard: "clean",
    chu_thich:
      "nữ tu hồn chưa tan 36x42: mặt nhợt, tóc đen buông dài cài hoa hoè, áo trắng xanh dài chấm đất, vạt tan thành khói, quầng lạnh; tay phải cầm nhành hoè, tay trái nâng đĩa đèn; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        s.ellipse(18, 21, 15, 18, 0xa8e0ff, 44);
        // tóc dài sau lưng
        K.quad(s, 11, 10, 25, 10, 28, 29, 8, 29, 0x22222e);
        s.line(9.4, 20, 8.6, 28, 0x4a4c64, 0.9);
        const { khoi = 0 } = P.rieng ?? {};
        for (const [x, y, r] of [
          [6, 35, 3],
          [30, 35, 3],
          [4.6, 31, 1.8],
          [31.4, 31, 1.8],
        ])
          s.ellipse(x + (x < 18 ? -khoi : khoi) * 0.6, y - khoi, r, r * 0.8, 0xd4ecfa, 120);
      },
      than(s, K, P) {
        // váy dài phủ hài, dải lụa trước
        K.quad(s, 9, 33, 27, 33, 25, 38, 11, 38, K.robe);
        K.quad(s, 14, 34, 22, 34, 22, 38, 14, 38, 0xcfdfee);
        K.quad(s, 23, 33, 27, 33, 25, 38, 23, 38, K.robeD);
        s.rect(11, 26, 15, 2, 0x4c78a4);
        s.rect(17, 28, 2, 8, 0x4c78a4);
        s.rect(17, 28, 1, 8, 0x8cb8dc);
        // nhành hoè: cành cong, lá đôi, chùm hoa trắng ngà
        const p = theo(s, P, "tayP");
        p.line(27, 30, 30, 22, GO, 1.4);
        p.line(30, 22, 29, 15, GO, 1.2);
        p.line(30, 22, 33, 18, GO, 1);
        for (const [x, y] of [
          [28, 18],
          [31, 20],
          [32, 17],
          [28, 24],
          [31, 25],
        ])
          p.ellipse(x, y, 1.6, 1, 0x5a9a5c);
        for (const [x, y] of [
          [29, 13],
          [30, 15],
          [28, 15],
          [33, 16],
          [32, 22],
        ])
          p.rect(x, y, 1, 2, 0xfff6d0);
        tayPhai(p, K, 27.4, 28.4);
        // đĩa đèn trên lòng bàn tay trái
        const { lua = 0, canh = [] } = P.rieng ?? {};
        const t = theo(s, P, "tayT");
        if (lua) s.circle(6.4, 24, 4 + 1.6 * lua, 0xffd890, 90);
        t.ellipse(9.6, 28.6, 2.4, 1.6, K.trim);
        t.line(9, 30, 5, 30, K.SKIN, 2);
        t.rect(4, 27, 6, 1, 0xd8a850);
        t.rect(5, 28, 4, 1, 0x9a6a2c);
        t.rect(6, 26, 1, 1, 0x3a2c28);
        if (lua) {
          t.tri(4.8, 27, 8.4, 27, 6.6, 26 - 5 * lua, 0xff9a3a);
          t.rect(6, 25, 1, 2, 0xfff6c8);
        }
        cham(
          s,
          canh.map(([x, y]) => [x, y, 0xfff6d0]),
        );
      },
      dau(s) {
        // tóc rẽ ngôi, búi thấp cài ba hoa hoè
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.8, 7, 4, 0x22222e);
        s.rect(11, 9, 2, 13, 0x22222e);
        s.rect(23, 9, 2, 13, 0x16161e);
        s.line(14, 5.6, 17, 4.6, 0x5a5c78, 1);
        for (const [x, y] of [
          [22, 5],
          [24, 7],
          [21, 7],
        ]) {
          s.rect(x, y, 2, 2, 0xfff6d0);
          s.set(x + 1, y + 1, 0xe0b850);
        }
        s.line(24.6, 9, 24.6, 13, 0xfff6d0, 0.8);
      },
    },
  },
  // Phong chủ Tầm Thiên Hội: muốn mở cửa trời; áo trùm chàm điểm sao, râu bạc, cầu thiên bàn nổi trên tay, bản đồ sao
  phong_chu_tam_thien: {
    ma: "NPC-45",
    ten: "Phong chủ — Lãnh tụ Tầm Thiên Hội",
    robe: 0x2c3160,
    trim: 0xe8c25a,
    hair: 0xd8dce4,
    prop: "thien_ban",
    head: "hood",
    giauTay: true,
    chu_thich:
      "lãnh tụ Tầm Thiên Hội 36x42: áo trùm chàm điểm sao vàng, râu bạc dài; cầu thiên bàn vàng nhiều vành nổi trên tay trái, tay phải cầm cuộn bản đồ sao mở rủ; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { r = 5, noi = 0, quang = 0 } = P.rieng ?? {};
        s.circle(8, 22 + noi, r + 1.6 + quang, 0xffe08a, 60 + quang * 14);
      },
      than(s, K, P) {
        // sao vàng trên áo
        for (const [x, y] of [
          [12, 22],
          [24, 22],
          [11, 32],
          [25, 31],
          [22, 33],
          [13, 29],
        ])
          s.set(x, y, 0xffe08a);
        // bản đồ sao: cuộn mở rủ xuống, chấm sao nối nhau
        const { sao = 0, r = 5, noi = 0, pha = 20, tia = [] } = P.rieng ?? {};
        const p = theo(s, P, "tayP");
        p.rect(27, 27, 7, 9, 0x181c40);
        p.rect(26, 26, 8, 1, 0xd8b060);
        p.rect(26, 36, 8, 1, 0xd8b060);
        const S = [
          [28, 34],
          [30, 32],
          [29, 30],
          [32, 29],
        ];
        for (let i = 1; i < S.length; i++) if (i < sao) p.line(...S[i - 1], ...S[i], 0x7a8ad8, 0.8);
        S.forEach(([x, y], i) => p.set(x, y, i < sao ? 0xffffff : 0x8a90c0));
        tayPhai(p, K, 28.4, 25.6);
        // cầu thiên bàn nổi trên lòng bàn tay trái
        const t = theo(s, P, "tayT");
        t.ellipse(10, 29.6, 2.4, 1.6, K.trim);
        t.line(9.6, 31, 5.4, 31, K.SKIN, 2);
        thienBan(s, 8, 22 + noi, r, pha);
        cham(
          s,
          tia.map(([x, y]) => [x, y, 0xfff0b0]),
        );
      },
    },
  },
  // Người đếm năm: một vạch cho mỗi năm cửa trời còn đóng; khăn nho sinh, quạt thẻ tre kín vạch, bút tre
  nguoi_dem_nam: {
    ma: "NPC-46",
    ten: "Người đếm năm — Hội viên Tầm Thiên Hội",
    robe: 0x5a5a6e,
    trim: 0xe8c25a,
    hair: 0x7a7a84,
    prop: "quat_the",
    head: "scholar",
    giauTay: true,
    beard: "goatee",
    chu_thich:
      "người đếm năm 36x42: khăn nho sinh, râu dê xám, áo xám tro viền vàng; tay phải xoè quạt chín thẻ tre khắc vạch đếm năm, tay trái cầm dao khắc, bó thẻ tre giắt đai; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // bó thẻ tre giắt đai
        K.quad(s, 12, 28, 16, 28, 16, 34, 12, 34, 0xc8a860);
        for (const x of [13, 15]) s.rect(x, 28, 1, 6, 0x8a6a34);
        s.rect(12, 30, 4, 1, 0xa8322c);
        const { mo = 9, tay } = P.rieng ?? {};
        const p = theo(s, P, "tayP");
        quatTre(p, K, 25.4, 30, mo);
        tayPhai(p, K, 25.4, 30.4);
        if (tay) return;
        const t = theo(s, P, "tayT");
        t.ellipse(10.2, 29.4, 2.6, 1.4, K.trim);
        t.line(9.6, 31, 4.4, 27, 0x3a2c28, 1.4);
        t.line(5.6, 28, 3.4, 26.2, 0xd8e4ea, 1.2);
        t.circle(10, 31, 1.6, K.SKIN);
      },
      cuoi(s, K, P) {
        const { tay, khuyu, vun = [] } = P.rieng ?? {};
        if (!tay) return;
        canhTay(s, K, [11, 21.8], khuyu, tay);
        s.line(...tay, tay[0] + 4.6, tay[1] - 3.6, 0x3a2c28, 1.4);
        s.line(tay[0] + 3.6, tay[1] - 2.8, tay[0] + 6, tay[1] - 4.6, 0xd8e4ea, 1.2);
        s.circle(...tay, 1.6, K.SKIN);
        cham(
          s,
          vun.map(([x, y]) => [x, y, 0xffe8a0]),
        );
      },
    },
  },
};
