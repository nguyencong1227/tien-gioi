// NPC-77..79 (#3871): ba người ở Sa Ổ Trạm, Mê Hạt Hoang (vai ở `docs/SO_LORE_ME_HAT_HOANG.md`). CHỜ NGƯỜI DÙNG DUYỆT, CHƯA vào game: bảng TÁCH khỏi `NPC_CHO_DUYET`
// (bảng đó dựng atlas) như `dong-phu.mjs`; có tick và `shared/` đã có id thì trải vào `NPC_CHO_DUYET`.
// Ý nghĩa `ve` / `K` / `P` như `an-gia.mjs`; động tác ở `dong-tac-sa-o.mjs`. Khung 36x42, nét đặc trong x 2..33, y 2..39.
import { cham } from "./ben-do.mjs";
import { canhTay, diem } from "./dong-tac-npc.mjs";
import { tayPhai, theo } from "./uy-van.mjs";

export const SA_O_NGAY = "2027-01-02";
const VANG = 0xe0b040;
const VANG_S = 0xfff0a8;
const VANG_D = 0x9a6c1c;
const GO = 0x6a4426;
const GO_S = 0xa87848;
const CAT = 0xe8c47c;
const CAT_S = 0xf8e2aa;
const CAT_D = 0xb8884a;
const NUOC = 0x58c4e8;
const NUOC_S = 0xdcf8ff;

// ---------- lái buôn ----------
/** Gậy chuông lạc đà cầm ở (x, y), ngọn chỉ hướng `g`: thanh ngang treo hai chuông đồng; `lac` = chuông văng sang bên. */
const gayChuong = (s, x, y, g, lac = 0) => {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  s.line(...o(-9.4), ...o(20), GO, 2);
  s.line(...o(-8.4, -0.6), ...o(18, -0.6), GO_S, 0.8);
  s.line(...o(18.4, -3.4), ...o(18.4, 3.4), GO, 1.6);
  s.circle(...o(20.6), 1.3, 0xc8402e);
  for (const v of [-3, 3]) {
    const [cx, cy] = o(18.4, v).map(Math.round);
    const bx = cx + lac;
    s.set(cx, cy + 1, 0xc8402e);
    s.rect(bx, cy + 2, 1, 1, VANG_S);
    s.rect(bx - 1, cy + 3, 3, 2, VANG);
    s.set(bx - 1, cy + 3, VANG_S);
    s.rect(bx - 1, cy + 5, 3, 1, VANG_D);
    s.set(bx - Math.sign(lac), cy + 6, 0x5c3d24);
  }
};
/** Chuột cát thò đầu khỏi gùi, mũi ở độ cao `y`. */
const chuot = (s, y) => {
  s.circle(3.6, y - 3, 1.6, 0xd4aa80);
  s.circle(9.4, y - 3, 1.6, 0xd4aa80);
  s.set(4, y - 3, 0xf0a8a0);
  s.set(9, y - 3, 0xf0a8a0);
  s.ellipse(6.5, y, 3.4, 2.8, 0xc8a078);
  s.rect(5, y + 1, 3, 2, 0xfff2dc);
  s.set(5, y - 1, 0x241c18);
  s.set(8, y - 1, 0x241c18);
  s.set(6, y + 1, 0xd8605a);
};
/** Gùi tre đầy hàng sau vai trái. */
const gui = (s, thoChuot) => {
  // cuộn vải, ống tranh nhô khỏi miệng gùi
  s.rect(3, 16, 3, 5, 0xb83c54);
  s.rect(3, 16, 1, 5, 0xe07088);
  s.rect(9, 15, 2, 6, 0xf0e2bc);
  if (thoChuot) chuot(s, 19 - thoChuot);
  s.rect(3, 20, 9, 14, 0xa87c44);
  s.rect(3, 20, 2, 14, 0xd0a664);
  for (const y of [23, 26, 29, 32]) s.rect(3, y, 9, 1, 0x74502a);
  for (let y = 21; y < 34; y += 3) for (const x of [5, 8]) s.rect(x, y, 1, 2, 0x8c6434);
  s.rect(2, 20, 10, 1, 0xe4c080);
};

// ---------- người giữ giếng ----------
/** Vò đất nung, tâm bụng ở (x, y), miệng chỉ hướng `g`. */
const vo = (s, K, x, y, g) => {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  s.circle(x, y, 4.4, 0xc46c40);
  s.circle(...o(-1.4), 3.6, 0xa85430);
  s.circle(...o(1, -1.6), 1.6, 0xe89a68);
  K.quad(s, ...o(3, -2), ...o(6, -1.6), ...o(6, 1.6), ...o(3, 2), 0xc46c40);
  s.line(...o(6.2, -2.4), ...o(6.2, 2.4), 0xf0b080, 1.4);
  // hai dải hoa văn men lam
  s.line(...o(1.6, -3.6), ...o(1.6, 3.6), 0x3c9cb0, 1);
  for (const v of [-2.4, 0, 2.4]) s.set(...o(-0.6, v).map(Math.round), 0xf4e4c0);
};
/** Vũng nước loang trên cát và mầm xanh ở cột `x`: `vung` = nửa bề rộng, `mam` = chiều cao mầm, `hoa` = nở hoa. */
const vungMam = (s, x, vung, mam, hoa) => {
  if (vung) {
    s.ellipse(x, 36, vung + 1, 1.5, CAT_D);
    s.ellipse(x, 36, vung, 1, NUOC);
    s.rect(x - Math.round(vung / 2), 35, 2, 1, NUOC_S);
  }
  if (!mam) return;
  s.rect(x, 37 - mam, 1, mam, 0x3c8c3c);
  s.ellipse(x - 2, 37 - mam * 0.6, 1.8, 1, 0x6cc850);
  s.ellipse(x + 2.4, 36 - mam * 0.7, 1.8, 1, 0x8ce068);
  if (!hoa) {
    s.set(x, 36 - mam, 0xa8f080);
    return;
  }
  for (const [a, b] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ])
    s.set(x + a, 35 - mam + b, 0xff8aa8);
  s.set(x, 35 - mam, VANG_S);
};

// ---------- kẻ đào mộ ----------
/** Xẻng cầm ở (x, y), lưỡi chỉ hướng `g`; `cat` = đang xúc đầy cát. */
const xeng = (s, K, x, y, g, cat) => {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  s.line(...o(-14), ...o(7), GO, 2);
  s.line(...o(-13, 0.6), ...o(6, 0.6), GO_S, 0.8);
  s.line(...o(-14.4, -2.4), ...o(-14.4, 2.4), GO_S, 1.6);
  K.quad(s, ...o(6, -2.8), ...o(11, -2.8), ...o(11, 2.8), ...o(6, 2.8), 0x8c98a4);
  s.tri(...o(11, -2.8), ...o(11, 2.8), ...o(14), 0x8c98a4);
  s.line(...o(6.6, 2), ...o(11, 2), 0xe4ecf2, 1);
  s.line(...o(7), ...o(12), 0x5c6874, 1);
  if (cat) {
    s.ellipse(...o(9.6), 3.4, 2.2, CAT);
    s.circle(...o(10, 0.8), 1.2, CAT_S);
  }
};
/** Hố cát ở cột `x`: đống cát cao `dong`; `co` = cổ vật nhô lên bao nhiêu hàng. */
const hoCat = (s, x, dong, co) => {
  if (co) {
    // mặt nạ đồng xanh, hai mắt ngọc
    s.circle(x, 36 - co, 6, 0xa8ffd8, 60);
    const cao = Math.min(6, co + 2); // phần dưới còn vùi trong cát
    s.rect(x - 3, 35 - co, 7, cao, 0x4c9c84);
    s.rect(x - 3, 35 - co, 1, cao, 0x9ce0c4);
    s.rect(x - 2, 34 - co, 5, 1, VANG);
    s.set(x - 1, 37 - co, 0xfff6b0);
    s.set(x + 2, 37 - co, 0xfff6b0);
    if (co > 1) s.rect(x, 38 - co, 1, 2, 0x2c6454);
  }
  if (!dong) return;
  s.ellipse(x, 36.4, 7, 1.2, CAT_D);
  s.tri(x - 7, 37, x - 1, 37, x - 4, 38 - dong, CAT);
  s.tri(x + 1, 37, x + 8, 37, x + 5, 38 - dong, CAT);
  s.line(x - 6, 36, x - 4, 38.6 - dong, CAT_S, 1);
  s.line(x + 2, 36, x + 5, 38.6 - dong, CAT_S, 1);
};

export const NPC_SA_O = {
  // Lái buôn sa mạc: ông lão quấn khăn, gùi hàng có chuột cát trốn bên trong, gậy treo chuông lạc đà dẫn đường
  sa_o_lai_buon: {
    ma: "NPC-77",
    ten: "Cát Lão — Lái buôn Sa Ổ Trạm",
    robe: 0xb8643c,
    trim: 0xf0dca8,
    hair: 0xe4ded0,
    skin: 0xc08a5c,
    prop: "gay_chuong",
    giauTay: true,
    beard: "short",
    chu_thich:
      "lão lái buôn 36x42: khăn quấn đầu kem đính ngọc lam, râu bạc, áo choàng màu đất nung; gùi tre đầy hàng sau vai, tay phải chống gậy treo hai chuông lạc đà; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        gui(s, P.rieng?.chuot);
      },
      than(s, K, P) {
        // áo trong kem, vạt chéo
        K.quad(s, 15, 19, 21, 19, 20, 26, 16, 26, 0xf0e2bc);
        s.line(14.4, 19, 19.6, 26, 0x7c3c20, 1.2);
        // đai vải lam to bản, đuôi đai buông
        s.rect(11, 25, 15, 3, 0x2c8c94);
        s.rect(11, 25, 15, 1, 0x64c4c4);
        s.rect(15, 28, 2, 6, 0x2c8c94);
        s.rect(15, 33, 2, 1, VANG);
        // hoa văn thoi ở gấu áo
        for (const x of [11, 19, 23]) {
          s.rect(x, 33, 3, 1, 0xf0dca8);
          s.set(x + 1, 32, 0xf0dca8);
          s.set(x + 1, 34, 0xf0dca8);
        }
        // bầu nước da bên hông phải
        s.ellipse(23, 30, 2, 2.6, 0x6e4628);
        s.set(22, 29, 0xb07c4c);
        s.rect(22, 27, 2, 1, VANG);
        // tay trái nắm quai gùi
        const t = theo(s, P, "tayT");
        s.line(13, 19.4, 12.4, 25, GO, 1.4);
        t.line(10.6, 22, 10, 26.4, K.robe, 4.4);
        t.line(10, 26.4, 12.4, 24.6, K.robeD, 3);
        t.circle(13, 24, 1.6, K.SKIN);
        if (P.rieng?.gay) return;
        const p = theo(s, P, "tayP");
        gayChuong(p, 29, 27, -90);
        tayPhai(p, K, 29, 27);
      },
      dau(s) {
        // khăn quấn: ba lớp chéo, đuôi khăn rủ sau tai trái
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7, 7.8, 4.4, 0xf0e2bc);
        s.ellipse(20, 8.4, 5.7, 2.7, 0xd4bc8c);
        s.line(11, 9, 22, 4, 0xb4965e, 1);
        s.line(13, 10, 25, 6.4, 0xb4965e, 1);
        s.line(12, 6, 18, 3.6, 0xfffaea, 1);
        s.rect(11, 9, 14, 1, 0xc8402e);
        s.line(10.6, 9, 9.4, 17, 0xd4bc8c, 2.4);
        s.rect(8, 16, 3, 1, 0xc8402e);
        s.circle(18, 6.6, 1.6, 0x38b0c8);
        s.set(17, 6, 0xdcf8ff);
        s.rect(18, 2, 1, 2, VANG);
      },
      cuoi(s, K, P) {
        const { gay, khuyu, vang } = P.rieng ?? {};
        if (!gay) return;
        gayChuong(s, ...gay);
        canhTay(s, K, [25.4, 21.8], khuyu, [gay[0], gay[1]], { toi: true });
        if (!vang) return;
        // tiếng chuông: cung vàng nhạt lan ra, mỗi điểm tô một lần
        const [cx, cy] = diem(gay[0], gay[1], gay[2], 15);
        const da = new Set();
        // chỉ toả sang phải: bên trái là đầu người
        for (let r = 1; r <= vang; r++)
          for (let g = -34; g <= 34; g += 4) {
            const [x, y] = diem(cx, cy, g, 5 + r * 3).map(Math.round);
            if (da.has(y * 99 + x)) continue;
            da.add(y * 99 + x);
            s.set(x, y, 0xfffbe0, 250 - r * 45);
          }
      },
    },
  },
  // Người giữ giếng: cô gái trẻ da rám nắng, khăn voan san hô, ôm vò nước; rót một ngụm là cát nảy mầm
  sa_o_giu_gieng: {
    ma: "NPC-78",
    ten: "Cam Nhi — Người giữ giếng Sa Ổ",
    robe: 0x2f98a0,
    trim: 0xf6ead0,
    hair: 0x3a241c,
    skin: 0xd09a6c,
    prop: "vo_nuoc",
    nu: true,
    beard: "clean",
    chu_thich:
      "cô gái giữ giếng 36x42: khăn voan san hô phủ tóc, dây trán vàng ngọc lam, áo xanh nước viền kem; tay phải ôm vò đất nung vẽ men lam, gáo dừa giắt đai; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        // voan dài bay sau lưng
        const d = P.dau?.[0] ?? 0;
        K.quad(s, 10 + d, 8, 26 + d, 8, 26, 24, 6, 27, 0xd85c50);
        s.line(9 + d, 12, 6.6, 26, 0xf49080, 1.2);
        s.line(6, 27, 11, 25.6, VANG, 1);
      },
      than(s, K, P) {
        // yếm kem, vòng cổ xu vàng
        K.quad(s, 15, 20, 21, 20, 20.4, 26, 15.6, 26, 0xf6ead0);
        for (const [x, y] of [
          [14, 20],
          [16, 21],
          [18, 22],
          [20, 21],
          [22, 20],
        ])
          s.set(x, y, VANG);
        s.set(18, 23, 0x38b0c8);
        // đai san hô, dải xu rủ
        s.rect(11, 26, 15, 2, 0xd85c50);
        s.rect(11, 26, 15, 1, 0xf49080);
        for (const x of [14, 17, 20]) {
          s.rect(x, 28, 1, 2, 0xd85c50);
          s.set(x, 30, VANG);
        }
        // sóng nước thêu gấu áo
        for (const x of [10, 14, 18, 22]) {
          s.rect(x, 34, 2, 1, NUOC_S);
          s.rect(x + 2, 33, 2, 1, NUOC_S);
        }
        // gáo dừa giắt hông trái
        s.line(13, 27, 13, 32, GO_S, 1);
        s.circle(13, 32.6, 1.7, 0x7a4a2c);
        if (P.rieng?.vo) return;
        const p = theo(s, P, "tayP");
        vo(p, K, 28.6, 25.4, -84);
        p.line(24.4, 23, 23.8, 28.4, K.robeD, 3);
        p.line(23.8, 29, 26, 30.4, K.robeD, 3);
        p.rect(26, 29, 1, 3, K.trim);
        p.ellipse(28.6, 30, 2, 1.4, K.SKIN);
      },
      dau(s, K) {
        s.erase(14, 0, 9, 4);
        // voan phủ từ đỉnh đầu, mái rẽ giữa ló ra, dây trán
        s.ellipse(18, 7.6, 8, 5, 0xe06c5c);
        s.ellipse(16, 5.2, 4.4, 1.8, 0xf8a08c);
        s.line(10.6, 8, 9.6, 19, 0xe06c5c, 2.6);
        s.line(25.4, 8, 26.4, 18, 0xb8483c, 2.6);
        s.rect(13, 9, 10, 4, K.SKIN);
        s.tri(12, 11.4, 12, 8, 18, 8, 0x3a241c);
        s.tri(24, 11.4, 24, 8, 18, 8, 0x3a241c);
        s.rect(12, 11, 1, 6, 0x3a241c);
        s.rect(23, 11, 1, 6, 0x2a1814);
        s.line(12, 7.4, 24, 7.4, VANG, 1);
        s.set(18, 8, VANG);
        s.set(18, 9, 0x38d0e0);
      },
      cuoi(s, K, P) {
        const { vo: v, khuyu, dong, vung, mam, hoa } = P.rieng ?? {};
        if (!v) return;
        if (dong) {
          // dòng nước cong từ miệng vò xuống đất
          const [mx, my] = diem(v[0], v[1], v[2], 7);
          for (let y = Math.round(my); y <= dong; y++) {
            const t = (y - my) / (37 - my);
            const x = Math.round(mx + (45 - mx) * Math.sqrt(Math.max(0, t)));
            s.rect(x - 1, y, 2, 1, NUOC);
            if (y % 3) s.set(x, y, NUOC_S);
          }
          if (dong >= 36)
            cham(s, [
              [41, 34, NUOC_S],
              [49, 33, NUOC_S],
              [47, 31, NUOC],
            ]);
        }
        if (vung || mam) vungMam(s, 45, vung, mam, hoa);
        vo(s, K, ...v);
        canhTay(s, K, [25.4, 21.8], khuyu, diem(v[0], v[1], v[2] + 120, 3.6), { toi: true });
      },
    },
  },
  // Kẻ đào mộ cải táng: gầy, bịt mặt tránh cát, cuộn dây vắt vai, bản đồ da dê giắt đai; xúc cát tìm đồ cổ Trung Châu
  sa_o_dao_mo: {
    ma: "NPC-79",
    ten: "Đào Lăng — Kẻ đào mộ Sa Ổ",
    robe: 0x5c5870,
    trim: 0xb49c74,
    hair: 0x2a2428,
    skin: 0xdcb088,
    prop: "xeng",
    beard: "clean",
    chu_thich:
      "kẻ đào mộ 36x42: tóc rối buộc khăn, vải đỏ sẫm bịt nửa mặt, áo xám tím bạc màu; cuộn dây thừng chéo vai, bản đồ da dê giắt đai, tay phải chống xẻng sắt; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // áo ngắn: vạt chéo, hai miếng vá
        s.line(22, 19, 15, 26, 0x383448, 1.4);
        s.rect(12, 30, 3, 3, 0x7a7088);
        s.set(12, 30, K.trim);
        s.set(14, 32, K.trim);
        s.rect(21, 32, 3, 2, 0x84684c);
        // cuộn dây thừng vắt chéo
        for (const d of [0, 1.8]) {
          s.line(12.6 + d, 19.6, 23 + d * 0.6, 26, d ? 0x7c5428 : 0xb48448, 1.4);
        }
        for (const [x, y] of [
          [14, 21],
          [17, 22],
          [20, 24],
        ])
          s.set(x, y, 0x553818);
        s.rect(11, 26, 15, 2, 0x4a3424);
        s.rect(17, 26, 3, 2, 0xa8b0b8);
        // bản đồ da dê cuộn giắt đai, hé một góc
        s.line(13, 31.6, 18.6, 28.6, 0xe8d09c, 3);
        s.line(13, 32.6, 18.6, 29.6, 0xb0905c, 1);
        s.circle(13, 31.6, 1.5, 0xf8ecc8);
        s.set(13, 32, 0x8c6c3c);
        s.rect(16, 28, 1, 4, 0xb83c30);
        // ống quần bó xà cạp
        for (const x of [13, 19]) {
          s.rect(x, 34, 4, 3, 0xb49c74);
          s.rect(x, 35, 4, 1, 0x84704c);
        }
        if (P.rieng?.xeng) return;
        const p = theo(s, P, "tayP");
        xeng(p, K, 30, 22.6, 90);
        tayPhai(p, K, 30, 24.6);
      },
      dau(s, K) {
        s.erase(14, 0, 9, 4);
        // tóc rối chĩa, khăn buộc trán
        s.ellipse(18, 7.6, 7, 4, 0x2a2428);
        for (const [x, y] of [
          [12, 3.4],
          [16, 2],
          [20.6, 2.2],
          [25, 4],
        ])
          s.tri(x - 1 + (18 - x) * 0.3, 7, x + 3 + (18 - x) * 0.3, 7, x, y, 0x2a2428);
        s.line(14, 6, 17, 4.4, 0x5c5060, 1);
        s.rect(12, 8, 12, 2, 0xb49c74);
        s.rect(19, 9, 5, 1, 0x84704c);
        s.tri(24, 8, 28, 7, 27, 11, 0xb49c74);
        s.rect(13, 10, 10, 2, K.SKIN);
        s.rect(11, 10, 2, 4, 0x2a2428);
        s.rect(23, 10, 2, 4, 0x2a2428);
      },
      cuoi(s, K, P) {
        // vải bịt nửa mặt, vẽ sau mắt mũi
        const d = theo(s, P, "dau");
        // mày mảnh, tách khỏi mắt và tóc mai: mày đậm liền với mắt đọc thành kính đen
        d.rect(13, 12, 10, 1, K.SKIN);
        d.set(13, 13, K.SKIN);
        d.set(22, 13, K.SKIN);
        d.rect(15, 11, 2, 1, 0x6a4a3c);
        d.rect(20, 11, 2, 1, 0x6a4a3c);
        K.quad(d, 12, 15, 24, 15, 21.6, 20, 14.4, 20, 0x94402e);
        d.rect(12, 15, 12, 1, 0xc86848);
        d.line(21.4, 17, 20.4, 19.4, 0x682a20, 1);
        d.line(15, 17, 16, 19, 0x682a20, 1);
        d.tri(16, 20, 21, 20, 18, 22.6, 0x94402e);
        const { xeng: x, khuyu, dong, co, tung } = P.rieng ?? {};
        if (dong || co) hoCat(s, 46, dong, co);
        if (!x) return;
        xeng(s, K, ...x);
        canhTay(s, K, [25.4, 21.8], khuyu, [x[0], x[1]], { toi: true });
        // cát hất lên rơi thành vòng cung
        if (tung)
          for (let i = 0; i < 6; i++) {
            const t = (i * 1.7 + tung * 2) / 11;
            const px = Math.round(44 + t * 13);
            const py = Math.round(20 - Math.sin(t * Math.PI) * 12 + t * 8 + (i % 3));
            // độ đục dưới 255: bước viền mực bỏ qua, hạt cát không thành vòng rỗng
            s.rect(px, py, 2, i % 2 ? 1 : 2, [CAT_S, 0xfff4d0, CAT_D][i % 3], 250);
          }
      },
    },
  },
};
