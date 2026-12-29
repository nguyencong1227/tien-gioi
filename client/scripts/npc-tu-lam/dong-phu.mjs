// NPC-72 (#3496, mục 121 B3): người giữ sổ động phủ ở trấn, dẫn người chơi vào phòng riêng. CHỜ NGƯỜI DÙNG DUYỆT, CHƯA vào game: bảng TÁCH khỏi `NPC_CHO_DUYET`
// (bảng đó dựng atlas) như `han-giao.mjs`; có tick và `shared/` đã có id thì trải vào `NPC_CHO_DUYET`.
// Ý nghĩa `ve` / `K` / `P` như `an-gia.mjs`; động tác ở `dong-tac-dong-phu.mjs`. Khung 36x42, nét đặc trong x 2..33, y 2..39.
import { cham } from "./ben-do.mjs";
import { canhTay, diem } from "./dong-tac-npc.mjs";
import { theo } from "./uy-van.mjs";

export const DONG_PHU_NGAY = "2026-12-29";
const VANG = 0xc9a24a;
const NGOC = 0x5fd0a4;
const NGOC_S = 0xd4fff0;
const NGOC_D = 0x2c8468;
const DA = 0x8b9198;
const DA_S = 0xb9c0c4;
const DA_D = 0x5b626b;

/** Đèn lồng hình búp sen, móc ở (x, y). */
const denSen = (s, x, y) => {
  s.circle(x, y + 7, 6, 0xffe9a0, 50);
  s.line(x, y, x, y + 3, 0x5c3d24, 1);
  s.rect(x - 1, y + 3, 3, 1, VANG);
  s.ellipse(x, y + 7, 3.6, 3.4, 0xf2a7b4);
  s.ellipse(x, y + 7.4, 1.8, 2.6, 0xfff0b8);
  s.line(x - 3, y + 5, x - 2, y + 9, 0xd46a80, 1);
  s.line(x + 3, y + 5, x + 2, y + 9, 0xb84e68, 1);
  s.rect(x - 2, y + 10, 5, 1, NGOC_D);
  s.rect(x, y + 11, 1, 3, 0xc8323a);
};

/** Lệnh bài ngọc: tay nắm chuôi ở (x, y), thân chỉ hướng `g`; `sang` 0..1 = quầng sáng. */
const lenhBai = (s, K, x, y, g, sang = 0) => {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  if (sang) s.circle(...o(6), 4.5 + sang * 3, 0x9affd8, 50 + sang * 70);
  // tua đỏ rủ thẳng xuống từ chuôi
  s.line(x, y + 1, x, y + 6, 0xc8323a, 1.2);
  s.set(Math.round(x), Math.round(y) + 3, VANG);
  K.quad(s, ...o(1.4, -3), ...o(10, -3), ...o(10, 3), ...o(1.4, 3), NGOC);
  K.quad(s, ...o(1.4, 1.4), ...o(10, 1.4), ...o(10, 3), ...o(1.4, 3), NGOC_D);
  s.tri(...o(10, -3), ...o(10, 3), ...o(12.4), VANG);
  // dấu cửa vòm khắc giữa bài (không phải chữ)
  s.circle(...o(6), 1.5, sang > 0.5 ? 0xffffff : NGOC_S);
  s.set(...o(3.4).map(Math.round), sang > 0.5 ? 0xffffff : NGOC_S);
};

/** Cửa đá động phủ bên phải người: `mo` 0..1 = hai cánh kéo sang hai bên; `hien` < 1 thì mới là nét sáng mờ. */
const cuaDa = (s, mo, hien) => {
  const [x, day] = [47, 37];
  if (hien < 1) {
    const a = Math.round(210 * hien);
    s.rect(x - 9, 17, 1, day - 16, 0x9affd8, a);
    s.rect(x + 9, 17, 1, day - 16, 0x9affd8, a);
    for (let i = -8; i <= 8; i++) s.set(x + i, Math.round(17 - Math.sqrt(81 - i * i)), 0x9affd8, a);
    s.rect(x - 9, day, 19, 1, 0x9affd8, a);
    return;
  }
  // khung vòm: đá sáng bên trái, tối bên phải
  s.circle(x, 17, 9.4, DA);
  s.rect(x - 9, 17, 19, day - 16, DA);
  s.rect(x + 7, 16, 3, day - 15, DA_D);
  s.line(x - 9, 17, x - 6, 10, DA_S, 1.2);
  s.rect(x - 9, 17, 1, day - 16, DA_S);
  for (const y of [21, 26, 31]) {
    s.rect(x - 9, y, 3, 1, DA_D);
    s.rect(x + 7, y + 2, 3, 1, 0x434a52);
  }
  // lòng cửa: ánh sáng động phủ, luống linh dược thấp thoáng
  s.circle(x, 18, 6.6, 0xfff2b8);
  s.rect(x - 6, 18, 13, day - 17, 0xfff2b8);
  s.rect(x - 6, 26, 13, 7, 0xb8ecc0);
  s.rect(x - 6, 33, 13, day - 32, 0x7a5230);
  for (const i of [-4, 0, 4]) {
    s.line(x + i, 33, x + i, 29, 0x3d8a4a, 1);
    s.set(x + i - 1, 30, 0x3d8a4a);
    s.set(x + i + 1, 29, 0x3d8a4a);
    s.set(x + i, 28, 0xe0524a);
  }
  // hai cánh đá: chỉ vẽ phần còn che lòng cửa, cánh trượt vào trong khung
  const rong = Math.round(6.5 * (1 - mo));
  for (let i = 0; i < rong; i++)
    for (const [cx, c, vien] of [
      [x - 6 + i, 0x767d86, DA_S],
      [x + 6 - i, 0x666d76, 0x4c535c],
    ]) {
      const tren = Math.round(18 - Math.sqrt(Math.max(0, 40 - (cx - x) ** 2)));
      s.rect(cx, tren, 1, day - tren + 1, i === rong - 1 ? vien : c);
    }
  // núm ngọc trên đỉnh vòm
  s.circle(x, 9.4, 1.8, NGOC);
  s.set(x - 1, 9, NGOC_S);
  // bậc thềm
  s.rect(x - 10, day, 21, 1, DA_S);
};

export const NPC_DONG_PHU = {
  // Thạch Quản Sự: quản sự béo tốt, mũ cánh chuồn xanh rêu, xâu chìa khoá ngọc, đèn búp sen; giơ lệnh bài mở cửa đá
  dong_phu_quan_su: {
    ma: "NPC-72",
    ten: "Thạch Quản Sự — Giữ sổ động phủ",
    robe: 0x5f7a45,
    trim: 0xe6d9a8,
    hair: 0x3a3230,
    skin: 0xe8bf98,
    prop: "lenh_bai",
    giauTay: true,
    beard: "short",
    chu_thich:
      "người giữ sổ động phủ 36x42: mũ cánh chuồn, áo xanh rêu, xâu chìa khoá ngọc bên hông; tay trái xách đèn búp sen, tay phải cầm lệnh bài ngọc; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { cua } = P.rieng ?? {};
        if (cua) cuaDa(s, ...cua);
      },
      than(s, K, P) {
        // yếm sẫm giữa ngực, đai da khoá vuông
        s.rect(16, 22, 5, 4, K.robeDD);
        cham(s, [
          [18, 23, VANG],
          [18, 25, VANG],
        ]);
        s.rect(11, 26, 15, 2, 0x5c3d24);
        s.rect(17, 26, 3, 2, 0xf0d070);
        // xâu chìa khoá ngọc: vòng vàng, ba chìa dài ngắn
        s.circle(21.5, 29.4, 1.8, VANG);
        s.set(21, 29, K.robeDD);
        for (const [x, d] of [
          [20, 4],
          [22, 6],
          [24, 4],
        ]) {
          s.rect(x, 31, 1, d, NGOC);
          s.set(x, 30 + d, NGOC_S);
          s.set(x + 1, 30 + d, NGOC_D);
        }
        // tay trái xách đèn
        const t = theo(s, P, "tayT");
        denSen(t, 6, 23);
        t.line(10.8, 21.4, 8, 22.4, K.robe, 4);
        t.ellipse(7.6, 22.6, 1.4, 2, K.trim);
        t.circle(6, 22.6, 1.6, K.SKIN);
        if (P.rieng?.bai) return;
        const p = theo(s, P, "tayP");
        lenhBai(p, K, 29, 26, -90);
        p.ellipse(27.4, 26.4, 2.2, 1.6, K.trimD);
        p.circle(29, 26.4, 1.7, K.SKIN);
        p.set(30, 27, K.SKIN_D);
      },
      dau(s, K) {
        s.erase(14, 0, 9, 4);
        // hai cánh chuồn: cuống mảnh, đầu cánh tròn hơi rủ (không liền thành vành nón)
        s.rect(8, 6, 4, 1, 0x35472a);
        s.rect(24, 6, 4, 1, 0x35472a);
        s.ellipse(6, 7.4, 2.8, 2.2, K.robeDD);
        s.ellipse(30, 7.4, 2.8, 2.2, 0x35472a);
        s.rect(5, 6, 3, 1, K.robe);
        s.set(6, 8, VANG);
        s.set(30, 8, VANG);
        // thân mũ hai tầng
        s.rect(12, 5, 12, 5, K.robeDD);
        s.rect(14, 2, 8, 4, K.robeDD);
        s.rect(14, 2, 8, 1, K.robe);
        s.rect(12, 5, 2, 1, K.robe);
        s.rect(21, 3, 1, 7, 0x35472a);
        s.rect(22, 5, 2, 5, 0x35472a);
        s.rect(12, 9, 12, 1, VANG);
        s.circle(18, 6.6, 1.5, NGOC);
        s.set(17, 6, NGOC_S);
      },
      cuoi(s, K, P) {
        const { bai, khuyu } = P.rieng ?? {};
        if (!bai) return;
        const [x, y] = bai;
        lenhBai(s, K, ...bai);
        canhTay(s, K, [25.4, 21.8], khuyu, [x, y], { toi: true });
      },
    },
  },
};
