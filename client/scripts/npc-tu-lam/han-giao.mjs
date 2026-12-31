// NPC-68..71 (#3426): bốn người ở trại của bản đồ mới Hàn Giao Lĩnh; NPC-73 là dáng ĐÃ THÁO XÍCH của NPC-70 (#3538), cùng người, dùng sau khi xong nhiệm vụ. CHỜ NGƯỜI DÙNG DUYỆT, CHƯA vào game: bảng này TÁCH khỏi `NPC_CHO_DUYET` (`an-gia.mjs`, bảng đó nay dùng dựng atlas),
// `gen-assets.mjs` chỉ lấy nó để dựng thẻ duyệt. Khi có tick và `shared/` đã có bốn id thì trải vào `NPC_CHO_DUYET` rồi bỏ các chỗ nối riêng.
// Khuôn vẽ, ý nghĩa `ve` / `K` / `P` như `an-gia.mjs`; động tác ở `dong-tac-han-giao.mjs`. Khung 36x42, nét đặc trong x 2..33, y 2..39.
import { cham } from "./ben-do.mjs";
import { canhTay, diem, lech } from "./dong-tac-npc.mjs";
import { tayPhai, theo } from "./uy-van.mjs";

export const HAN_GIAO_NGAY = "2026-12-29";
const VANG = 0xc9a24a;
const XUONG = 0xf0e6cc;
const XUONG_D = 0xb8a888;
const THEP = 0xc4d0da;
const THEP_D = 0x66727e;
const NGOC = 0x2f6fe0;
const NGOC_S = 0xbfe6ff;

/** Vảy xếp ngói: hàng chữ U so le trong khung [x0, x1] x [y0, y1], màu sáng dần từ trái sang phải trong bóng. */
const vayNgoi = (s, x0, x1, y0, y1, sang, toi) => {
  for (let y = y0, h = 0; y <= y1; y += 3, h++)
    for (let x = x0 + (h % 2) * 2; x <= x1; x += 4) {
      const c = x < 18 ? sang : toi;
      s.set(x, y, c);
      s.set(x + 1, y + 1, c);
      s.set(x + 2, y, c);
    }
};

/** Trượng xương sườn cá voi: chân ở (x, y), đầu cong móc sang phải treo vảy rồng; `sang` 0..1 = vảy rực. */
const truongXuong = (s, x, y, sang) => {
  // vảy rồng hình khiên treo ở (vx, vy); hào quang vẽ TRƯỚC để không nhuộm màu xương
  const [vx, vy] = [x + 3, y - 27];
  if (sang) s.circle(vx, vy, 3.6 + sang * 2.4, 0x9af0ff, 60 + sang * 70);
  s.line(x, y, x, y - 22, XUONG, 2);
  s.line(x + 0.8, y - 1, x + 0.8, y - 21, XUONG_D, 0.8);
  s.line(x, y - 22, x + 0.6, y - 29, XUONG, 2);
  s.line(x + 0.6, y - 29, x + 3, y - 32, XUONG, 1.6);
  for (const d of [8, 18]) s.rect(Math.round(x) - 1, Math.round(y) - d, 3, 1, 0x2f7f96);
  s.line(vx, vy - 5, vx, vy - 2, 0x8a5a34, 0.8);
  s.circle(vx, vy - 0.6, 1.9, sang > 0.5 ? 0xe8ffff : 0x4fc0d8);
  s.tri(vx - 1.8, vy, vx + 1.8, vy, vx, vy + 3, sang > 0.5 ? 0xb4f4ff : 0x2f8fb0);
  s.set(Math.round(vx) - 1, Math.round(vy) - 1, 0xffffff);
};
/** Vòng nứt băng toả quanh chân trượng: nét mờ, mỗi điểm tô một lần. */
const vongBang = (s, x, y, r, a) => {
  const da = new Set();
  for (let g = 0; g < 360; g += 4) {
    const [cx, cy] = diem(0, 0, g, 1);
    const [px, py] = [Math.round(x + cx * r), Math.round(y + cy * r * 0.34)];
    if (da.has(py * 99 + px)) continue;
    da.add(py * 99 + px);
    s.set(px, py, 0xb4f4ff, a);
  }
};

/** Lao móc: tay nắm ở (x, y), mũi theo `g`; tua đỏ dưới mũi đung đưa theo nhịp `co`. */
const laoMoc = (s, x, y, g, co = 0) => {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  s.line(...o(-12), ...o(14), 0x6e4a2c, 2);
  s.line(...o(-11, -0.6), ...o(13, -0.6), 0xb08050, 0.8);
  s.circle(...o(-12), 1.2, THEP_D);
  s.line(...o(13), ...o(17), THEP_D, 2);
  s.tri(...o(16, -2.2), ...o(16, 2.2), ...o(21.4), THEP);
  // hai ngạnh ngược
  s.line(...o(17, 0), ...o(13.6, 2.8), THEP, 1.2);
  s.line(...o(17, 0), ...o(13.6, -2.8), 0x94a2ae, 1.2);
  const [tx, ty] = o(12.6);
  const dua = Math.sin(co * 0.785) * 2;
  s.tri(tx - 3, ty, tx + 3, ty, tx + dua, ty + 6, 0xc83c34);
  s.rect(Math.round(tx) - 2, Math.round(ty), 5, 2, 0xc83c34);
  s.line(tx + 1.6, ty + 0.6, tx + dua + 0.6, ty + 5, 0x8a2420, 1);
  s.set(Math.round(tx) - 1, Math.round(ty) + 1, 0xf07a68);
  s.line(...o(15), ...o(20), 0xffffff, 0.7);
};
/** Dây gai võng từ a tới b, độ võng `v`. */
const dayVong = (s, [ax, ay], [bx, by], v, c = 0xd8bc84, day = 1) => {
  let [x, y] = [ax, ay];
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    const [nx, ny] = [ax + (bx - ax) * t, ay + (by - ay) * t + v * 4 * t * (1 - t)];
    s.line(x, y, nx, ny, c, day);
    [x, y] = [nx, ny];
  }
};

/** Xích sắt: từng mắt sáng / tối xen nhau, võng `v`. */
const xich = (s, [ax, ay], [bx, by], v) => {
  const n = Math.max(3, Math.round(Math.hypot(bx - ax, by - ay) / 1.7 + v * 0.4));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const [x, y] = [ax + (bx - ax) * t, ay + (by - ay) * t + v * 4 * t * (1 - t)];
    s.rect(Math.round(x), Math.round(y), i % 2 ? 1 : 2, i % 2 ? 1 : 2, i % 2 ? 0x2e3640 : 0x8492a0);
  }
};
/** Viên ngọc lam có đốm sáng. */
const vienNgoc = (s, x, y, r = 1.4) => {
  s.circle(x, y, r, NGOC);
  s.set(Math.round(x - 0.5), Math.round(y - 0.5), NGOC_S);
};

/** Mỏ neo sắt dựng: khoen trên ở (x, y), dài `h`. */
const moNeo = (s, x, y, h) => {
  s.circle(x, y, 2, THEP_D);
  s.circle(x, y, 0.8, 0x1e2630);
  s.line(x, y + 2, x, y + h, 0x5a6672, 2.4);
  s.line(x - 0.6, y + 2, x - 0.6, y + h, 0x98a6b2, 0.8);
  s.line(x - 3.6, y + 4.6, x + 3.8, y + 4.6, 0x8a5a34, 1.8);
  s.line(x - 4, y + h - 5, x - 2.6, y + h - 1, 0x5a6672, 2);
  s.line(x - 2.6, y + h - 1, x, y + h, 0x5a6672, 2);
  s.line(x + 4, y + h - 5, x + 2.6, y + h - 1, 0x46505a, 2);
  s.line(x + 2.6, y + h - 1, x, y + h, 0x46505a, 2);
  s.tri(x - 4.4, y + h - 8, x - 4.4, y + h - 3.6, x - 1.6, y + h - 4.4, 0x98a6b2);
  s.tri(x + 4.6, y + h - 8, x + 4.6, y + h - 3.6, x + 1.8, y + h - 4.4, 0x66727e);
};
/** Cân đòn: treo ở (x, y), đòn nghiêng `g` độ (dương = đĩa bên phải hạ), quả cân cách `qua` về bên trái, `ngoc` viên trên đĩa. */
const canDon = (s, x, y, g, qua, ngoc) => {
  const p = diem(x, y, g, 5);
  const t = diem(x, y, g, -11);
  const q = diem(x, y, g, -qua);
  s.line(t[0], t[1] + 0.6, p[0], p[1] + 0.6, 0x3a2214, 2);
  s.line(t[0], t[1] - 0.6, p[0], p[1] - 0.6, 0xffe0a0, 0.9);
  s.line(q[0], q[1], q[0], q[1] + 3, 0xe8dcc0, 0.8);
  s.rect(Math.round(q[0]) - 1, Math.round(q[1]) + 3, 3, 3, 0x3e4852);
  s.rect(Math.round(q[0]) - 1, Math.round(q[1]) + 3, 1, 3, 0x8a98a4);
  const [dx, dy] = [p[0] - 0.6, p[1] + 7];
  s.line(p[0], p[1], dx - 3, dy, 0xe8dcc0, 0.8);
  s.line(p[0], p[1], dx + 2.4, dy, 0xe8dcc0, 0.8);
  for (let i = 0; i < ngoc; i++) vienNgoc(s, dx - 1.4 + i * 2, dy - 1, 1.2);
  s.ellipse(dx - 0.2, dy + 0.8, 3.6, 1.3, VANG);
  s.rect(Math.round(dx) - 3, Math.round(dy), 6, 1, 0xf4d888);
};

/** Cùm sắt đã mở và khúc xích đứt nằm trên đất bên phải. */
const xichDut = (s) => {
  xich(s, [25, 37], [29, 37], 0);
  s.line(30, 34, 30, 37, 0x66727e, 1);
  s.rect(30, 37, 4, 1, 0x4a545e);
  s.rect(30, 33, 3, 1, THEP);
};
/** Hạt châu tạ ơn ở (x, y); `sang` 0..1 = quầng sáng. */
const hatChau = (s, x, y, sang) => {
  if (sang) s.circle(x, y, 3 + sang * 2.4, 0xbfe6ff, 50 + sang * 70);
  s.circle(x, y, 2.4, 0x6fb4f0);
  s.circle(x - 0.5, y - 0.5, 1.4, 0xe4f8ff);
  s.set(Math.round(x) - 1, Math.round(y) - 1, 0xffffff);
};

/** Nét vẽ Liên Châu. `tuDo` = đã tháo xích: không cọc, không cùm; hai tay nâng một hạt châu, cùm mở nằm dưới đất. */
const veLienChau = (tuDo) => ({
  sau(s) {
    // tóc dài buông sau lưng tới hông, đuôi tóc lượn
    s.ellipse(18, 14, 9.4, 9, 0x2a5f8c);
    for (const [x, y, c] of [
      [9.6, 20, 0x2a5f8c],
      [8.4, 25, 0x2a5f8c],
      [8.8, 29, 0x23507a],
      [26.4, 20, 0x1f4870],
      [27.4, 25, 0x1f4870],
    ])
      s.ellipse(x, y, 3, 4.4, c);
    s.line(8.6, 16, 7, 27, 0x5a9ccc, 1);
    if (tuDo) return xichDut(s);
    // cọc sắt đóng xuống băng
    s.rect(31, 17, 2, 21, 0x4a545e);
    s.rect(31, 17, 1, 21, 0x94a2ae);
    s.rect(30, 16, 4, 2, 0x66727e);
    s.rect(30, 16, 4, 1, 0xb8c6d0);
  },
  than(s, K, P) {
    // đuôi cá thay đôi giày: thân đuôi dưới gấu váy, vây xoè sang trái
    K.quad(s, 12, 33.6, 24, 33.6, 22, 38, 13, 38, 0x3a9aa8);
    s.rect(13, 37, 9, 1, 0x26707e);
    vayNgoi(s, 13, 20, 34, 36, 0xa4ecec, 0x6cc4cc);
    const v = P.rieng?.vay ?? 0; // vây đuôi quẫy lên
    s.tri(14, 34.4, 3, 30.6 - v, 6, 36 - v, 0x57bcc8);
    s.tri(14, 36, 6, 35 - v, 3, 38.6 - v, 0x3a9aa8);
    s.line(13, 35, 4.4, 31.8 - v, 0xc4f4f4, 0.8);
    s.line(12, 36, 5, 37.8 - v, 0x8cdce0, 0.8);
    // dải lụa vai trắng
    s.line(12, 20, 18, 24, K.trim, 1.8);
    s.line(24, 20, 18, 24, K.trimD, 1.6);
    // đai trắng cao hơn thay đai vàng, để hai tay và ngọc đọc rõ
    s.rect(11, 25, 15, 3, K.robeD);
    s.rect(11, 24, 15, 2, 0xf6e8e4);
    s.rect(20, 25, 6, 1, 0xc8b0ac);
    const { gat, ngoc = 2, loe = 0 } = P.rieng ?? {};
    const t = theo(s, P, "tayT");
    const p = theo(s, P, "tayP");
    // hai tay áo gập vào giữa, bàn tay khum nâng ngọc
    t.line(10.6, 23, 10.6, 28.6, K.robe, 4);
    t.line(10.6, 30, 13, 31, K.robeD, 3.4);
    if (gat) canhTay(s, K, [25.4, 21.8], [28.6, 24], gat, { toi: true });
    else {
      p.line(25.6, 23, 25.8, 28.6, K.robeD, 4);
      p.line(25.8, 30, 24, 31, K.robeDD, 3.2);
    }
    if (loe) s.circle(18.5, 27.6, 3 + loe * 1.6, 0xeaffff, 70 + loe * 50);
    if (tuDo && !gat) hatChau(t, 18.4, 27, 0);
    for (let i = 0; i < (tuDo ? 0 : ngoc); i++)
      vienNgoc(t, i > 1 ? 18.4 : 16 + i * 5, i > 1 ? 26.6 : 28.4, 1.6);
    t.ellipse(gat ? 16.8 : 18.4, 31.4, gat ? 3 : 4.4, 1.8, K.SKIN);
    t.rect(gat ? 15 : 16, 33, gat ? 4 : 5, 1, K.SKIN_D);
    if (tuDo) return;
    t.rect(13, 30, 2, 3, 0x3a444e);
    t.set(13, 30, THEP);
    if (!gat) {
      p.rect(23, 30, 2, 3, 0x3a444e);
      p.set(23, 30, THEP);
    }
  },
  dau(s) {
    s.erase(14, 0, 9, 4);
    // vây tai xoè
    s.tri(12, 11, 5.4, 7.6, 7.6, 15.6, 0x57bcc8);
    s.tri(24, 11, 30.6, 7.6, 28.4, 15.6, 0x3a9aa8);
    s.line(11, 11.6, 6.4, 8.6, 0xc4f4f4, 0.8);
    s.line(11, 12.6, 7.6, 14, 0xc4f4f4, 0.8);
    s.line(25, 11.6, 29.6, 8.6, 0x8cdce0, 0.8);
    s.ellipse(18, 7.4, 7.2, 4.4, 0x2a5f8c);
    s.ellipse(15.6, 5.4, 3.6, 1.3, 0x5a9ccc);
    s.tri(11.4, 8, 18, 7, 12.4, 13, 0x2a5f8c);
    s.tri(24.6, 8, 18, 7, 23.6, 13, 0x1f4870);
    s.rect(11, 10, 1, 9, 0x2a5f8c);
    s.rect(24, 10, 1, 9, 0x1f4870);
    // vòng san hô trên trán
    s.line(13, 8.6, 18, 7, 0xf08a80, 1);
    s.line(18, 7, 23, 8.6, 0xd86a68, 1);
    s.line(15, 7.6, 14, 4.6, 0xf08a80, 1);
    s.line(21, 7.6, 22, 4.6, 0xd86a68, 1);
    s.circle(18, 7.4, 1.2, 0xf8fcff);
  },
  cuoi(s, K, P) {
    const d = lech(s, ...(P.dau ?? [0, 0]));
    // vảy lấm tấm trên má + ngấn lệ
    d.set(13, 15, 0x8cdce0);
    d.set(23, 15, 0x6cc4cc);
    const { gat, le, xichV = 2, sang = 0 } = P.rieng ?? {};
    if (tuDo) {
      // khoé miệng nhếch lên
      d.set(16, 16, 0xb86a70);
      d.set(20, 16, 0xb86a70);
      if (!gat) return;
      const [x, y] = gat;
      canhTay(s, K, [25.4, 21.8], [29.4, 23.4], gat, { toi: true });
      hatChau(s, x, y - 3.4, sang);
      return;
    }
    d.set(16, 15, 0x7ad0ff);
    // xích: nối hai cùm, rồi từ cùm phải ra khoen trên cọc, vẽ sau cùng để tóc không che
    const [hx, hy] = gat ? [gat[0] + 1, gat[1] + 3] : [24, 31 + (P.tayP?.[1] ?? 0)];
    xich(s, [14, 33], gat ? [hx, hy] : [23, 33], gat ? 3 : 1);
    xich(s, [hx, hy], [31, 22], xichV);
    if (!le) return;
    const [x, y] = le;
    s.rect(x, y, 1, 2, 0x4ab4f4);
    s.set(x, y + 2, 0xe4f8ff);
    s.rect(x - 1, y + 1, 1, 2, 0x8ed8ff);
  },
});

export const NPC_HAN_GIAO = {
  // Hàn Lão Cô: trưởng trại, bà già ven hồ thuộc luật cổ của Giao tộc; gõ trượng xương thì vảy rồng sáng lên
  han_giao_truong_trai: {
    ma: "NPC-68",
    ten: "Hàn Lão Cô — Trưởng trại Hàn Giao",
    robe: 0x2f5a70,
    trim: 0xdce8ea,
    hair: 0xe6eaee,
    skin: 0xe2bc9a,
    prop: "truong_xuong",
    nu: true,
    gia: true,
    beard: "clean",
    giauTay: true,
    chu_thich:
      "trưởng trại 36x42: bà già tóc trắng cài lược xương cá, áo choàng vảy cá cổ lông; tay phải chống trượng xương sườn treo vảy rồng, tay trái cầm xâu thẻ luật bằng xương; cùng phong cách NPC-01",
    ve: {
      sau(s) {
        s.tri(12, 18, 4, 36, 16, 36, 0x1f3f56);
        s.tri(24, 18, 30, 36, 20, 36, 0x172f42);
        s.line(10, 23, 5.6, 35, 0x5a94ac, 1);
      },
      than(s, K, P) {
        // áo choàng vảy phủ vai
        K.quad(s, 10, 18.6, 17, 18.6, 14.4, 27, 6.6, 28, 0x3c7890);
        K.quad(s, 19, 18.6, 26, 18.6, 29, 27, 21.6, 27, 0x28566e);
        vayNgoi(s, 8, 13, 21, 26, 0x9ad4e0, 0x5a9cb4);
        vayNgoi(s, 22, 25, 21, 26, 0x9ad4e0, 0x5a9cb4);
        for (let x = 10; x < 26; x += 2)
          s.circle(x + 1, 19.6 + (x % 4 ? 0.6 : 0), 1.6, x < 18 ? 0xf4f6f8 : 0xc4ccd4);
        // xâu thẻ luật bằng xương: ba thẻ có vạch khắc (nét trừu tượng)
        const t = theo(s, P, "tayT");
        t.line(6, 31, 13, 31, 0x8a5a34, 1);
        for (const [i, x] of [4, 8, 12].entries()) {
          t.rect(x, 32 - (i === 1 ? 0 : 1), 3, 5, i === 2 ? 0xd4c6a4 : XUONG);
          // một vạch dọc giữa thẻ: đối xứng, không đọc thành chữ số
          t.rect(x + 1, 34 - (i === 1 ? 0 : 1), 1, 2, 0x7a4a30);
        }
        t.ellipse(9.8, 28.8, 2.6, 1.4, K.trim);
        t.circle(9.8, 30.4, 1.6, K.SKIN);
        const { truong } = P.rieng ?? {};
        if (truong) return;
        const p = theo(s, P, "tayP");
        truongXuong(s, 29, 36, 0);
        tayPhai(p, K, 29, 26);
      },
      dau(s) {
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.6, 7, 4, 0xe6eaee);
        s.ellipse(18, 4.4, 4.2, 2.6, 0xd0d8de);
        s.ellipse(17, 3.8, 2.4, 1.2, 0xffffff);
        s.line(13, 7.4, 16.4, 5.8, 0xffffff, 1);
        // lược xương cá: sống ngang, răng chĩa lên
        s.line(12, 6, 24.4, 4.6, XUONG, 1.2);
        for (const [i, x] of [13, 15, 21, 23].entries())
          s.line(x, 5.6 - i * 0.2, x + (i < 2 ? -0.8 : 0.8), 2.4, i < 2 ? XUONG : XUONG_D, 0.9);
        // vòng trán ngọc lam
        s.rect(12, 9, 12, 1, 0x2f7f96);
        s.rect(17, 9, 2, 2, 0x9af0ff);
        s.rect(11, 9, 2, 9, 0xe6eaee);
        s.rect(23, 9, 2, 9, 0xb4bec6);
        s.set(12, 18, 0x2f7f96);
        s.set(23, 18, 0x2f7f96);
      },
      cuoi(s, K, P) {
        // nếp nhăn: quầng mắt, rãnh má, mày bạc
        const d = lech(s, ...(P.dau ?? [0, 0]));
        for (const [x, y] of [
          [15, 15],
          [21, 15],
          [15, 17],
          [21, 17],
          [14, 18],
          [22, 18],
          [18, 11],
        ])
          d.set(x, y, 0xb88a68);
        d.rect(14, 12, 3, 1, 0xf4f6f8);
        d.rect(20, 12, 3, 1, 0xf4f6f8);
        const { truong, sang = 0, vong = [] } = P.rieng ?? {};
        if (!truong) return;
        const [x, y] = truong;
        for (const [r, a] of vong) vongBang(s, x, 37, r, a);
        truongXuong(s, x, y, sang);
        canhTay(s, K, [25.4, 21.8], [27.4, 25.4 + (y - 36) * 0.5], [x, y - 10], { toi: true });
      },
    },
  },
  // Đỗ Tam: thợ săn của phường săn giao; búi tóc cài trâm, áo giao lĩnh, áo tơi khoác vai; phóng lao móc rồi giật dây về
  han_giao_tho_san: {
    ma: "NPC-69",
    ten: "Đỗ Tam — Thợ săn phường giao",
    robe: 0x4c6058,
    trim: 0xe0d4b0,
    hair: 0x3a2c2c,
    skin: 0xdca67a,
    prop: "lao_moc",
    beard: "clean",
    giauTay: true,
    chu_thich:
      "thợ săn giao 36x42: búi tóc cài trâm xương, dải buộc trán, áo giao lĩnh xanh rêu cổ kem, áo tơi lá khoác vai; tay phải dựng lao móc tua đỏ, tay trái xách cuộn dây gai; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        // áo tơi lá: hai lớp rủ sau lưng, mép tua lay nhẹ theo `co`
        const co = P.rieng?.co ?? 0;
        s.tri(18, 16, 2.6, 33, 33, 33, 0x7a6236);
        s.rect(8, 18, 20, 13, 0x8c7240);
        for (let x = 4; x < 32; x += 2) {
          const l = Math.sin(co * 0.785 + x) * 0.6;
          s.line(
            18 + (x - 18) * 0.5,
            19,
            x + l,
            34 + (x % 4 ? 0 : 1),
            x < 18 ? 0xb89a5c : 0x6a5430,
            1,
          );
        }
      },
      than(s, K, P) {
        // vạt chéo cổ kem: bên trái người xem đè lên bên phải
        s.line(22.6, 19.4, 17, 24.4, 0xb0a480, 1.8);
        s.line(13.4, 19.4, 20.6, 26, 0xe0d4b0, 2);
        // đai vải nâu thắt nút lệch, túi da nhỏ
        s.rect(11, 26, 15, 3, 0x6a4028);
        s.rect(11, 26, 15, 1, 0x9a6440);
        s.rect(14, 28, 2, 5, 0x6a4028);
        s.rect(21, 28, 4, 4, 0x8a5a34);
        s.rect(21, 28, 4, 1, 0xc08a54);
        // vai áo tơi: lớp lá rủ hai bên, chừa cổ chéo ở giữa
        for (const h of [-1, 1]) {
          const X = (u) => 18 + h * u;
          K.quad(s, X(5), 18.6, X(8), 18.6, X(12.6), 26, X(7), 25, h < 0 ? 0xb8984e : 0x8c7038);
          for (const [i, u] of [6, 7.6, 9.2, 10.8].entries())
            s.line(X(5.4 + i * 0.7), 19, X(u + 0.8), 26.4 + (i % 2), h < 0 ? [0xe0c67c, 0x927434][i % 2] : [0xb0924e, 0x66502a][i % 2], 1); // prettier-ignore
        }
        // cuộn dây gai ở tay trái
        const { lao, co = 0 } = P.rieng ?? {};
        const t = theo(s, P, "tayT");
        t.ellipse(9, 32.4, 4, 4, 0xd8bc84);
        t.ellipse(9, 32.4, 2.8, 2.8, 0x9a7a48);
        t.ellipse(9, 32.4, 1.8, 1.8, 0xe8d09c);
        t.ellipse(9, 32.6, 0.9, 0.9, 0x2a2420);
        t.ellipse(9.8, 28, 2.6, 1.3, 0x6a4028);
        t.circle(9.8, 29.4, 1.6, K.SKIN);
        if (lao) return;
        const p = theo(s, P, "tayP");
        laoMoc(s, 30, 24, -90, co);
        tayPhai(p, K, 30, 25);
      },
      dau(s, K, P) {
        s.erase(14, 0, 9, 4);
        // tóc chải ngược ôm đầu, búi nhỏ dựng trên đỉnh có dây buộc
        s.erase(9, 3, 19, 4);
        s.ellipse(18, 8.8, 6.4, 2.9, 0x3a2c2c);
        s.line(14, 7.6, 17, 6.8, 0x7a6460, 1);
        s.line(20, 7, 22, 8, 0x5c4a48, 1);
        s.rect(17, 5, 3, 1, 0xd08858);
        s.ellipse(18.5, 3.6, 2.4, 1.6, 0x3a2c2c);
        s.set(17, 3, 0x7a6460);
        // trâm xương xuyên búi tóc
        s.rect(14, 4, 10, 1, XUONG);
        s.rect(17, 4, 4, 1, 0x5c4a48);
        // dải buộc trán, đuôi dải bay sau tai
        s.rect(12, 9, 12, 1, 0xa05a38);
        s.rect(12, 9, 6, 1, 0xd08858);
        const co = P?.rieng?.co ?? 0;
        s.line(24, 9.6, 27.4, 12 + Math.sin(co * 0.785) * 0.8, 0xa05a38, 1.2);
      },
      cuoi(s, K, P) {
        const d = lech(s, ...(P.dau ?? [0, 0]));
        // mày rậm xếch, sẹo mảnh trên má
        d.line(14, 12, 16.4, 11.4, 0x2a2428, 0.9);
        d.line(20, 11.4, 22.4, 12, 0x2a2428, 0.9);
        d.set(22, 15, 0xf8d0b0);
        d.set(22, 16, 0xf8d0b0);
        // chòm râu ngắn dưới cằm
        d.rect(17, 19, 2, 1, 0x4a3834);
        const { lao, khuyu, tay, day, co = 0 } = P.rieng ?? {};
        if (!lao) return;
        if (day !== undefined) dayVong(s, [10, 31], diem(lao[0], lao[1], lao[2], -12), day);
        laoMoc(s, ...lao, co);
        canhTay(s, K, [25.4, 21.8], khuyu, tay ?? [lao[0], lao[1]], { toi: true });
      },
    },
  },
  // Liên Châu: giao nhân bị phường săn xích vào cọc; nước mắt rơi xuống tay hoá ngọc lam
  han_giao_giao_nhan: {
    ma: "NPC-70",
    ten: "Liên Châu — Giao nhân bị xích",
    robe: 0xb8707c,
    trim: 0xf6e8e4,
    hair: 0x2a5f8c,
    skin: 0xd2e8e4,
    prop: "xich",
    nu: true,
    beard: "clean",
    giauTay: true,
    chu_thich:
      "giao nhân 36x42: tóc lam dài, vây tai, da ánh ngọc, áo san hô, đuôi cá thay chân; cổ tay đeo cùm sắt xích vào cọc bên phải, hai tay nâng ngọc lam do nước mắt hoá thành; cùng phong cách NPC-01",
    ve: veLienChau(false),
  },
  // Mạc Hải: lái buôn neo thuyền ở bến trại, mỏ neo dựng cạnh người; cân ngọc bằng cân đòn
  han_giao_lai_buon: {
    ma: "NPC-71",
    ten: "Mạc Hải — Lái buôn thuyền",
    robe: 0xb8842c,
    trim: 0xf0e2bc,
    hair: 0x5a3a26,
    skin: 0xd09a6a,
    prop: "can_don",
    giauTay: true,
    beard: "short",
    chu_thich:
      "lái buôn thuyền 36x42: khăn quấn sọc đỏ trắng, râu quai nâu, áo dầu vàng; tay trái giữ mỏ neo sắt dựng cạnh người, tay phải cầm cân đòn có đĩa đồng đựng ngọc lam; cùng phong cách NPC-01",
    ve: {
      sau(s) {
        moNeo(s, 7, 9, 28);
      },
      than(s, K, P) {
        // vạt áo dầu cài chéo, đai xanh
        s.line(20.4, 19.6, 13.6, 26, 0xf0c860, 1.6);
        cham(s, [
          [18, 23, 0x6a4418],
          [15, 25, 0x6a4418],
        ]);
        s.rect(11, 26, 15, 3, 0x2f6a80);
        s.rect(11, 26, 15, 1, 0x5aa4b8);
        s.tri(12, 28, 15.4, 28, 12.6, 34, 0x2f6a80);
        // tay trái nắm thân neo
        const t = theo(s, P, "tayT");
        t.line(10.8, 22.4, 8.6, 24.6, K.robe, 4);
        t.ellipse(8.6, 25, 2.2, 1.4, K.trim);
        s.circle(7, 26.4, 1.8, K.SKIN);
        // dây thừng buộc khoen neo
        dayVong(s, [7, 11], [11, 20], 1.4);
        const { can } = P.rieng ?? {};
        if (can) return;
        const p = theo(s, P, "tayP");
        canDon(p, 25.6, 25, 0, 7, 1);
        tayPhai(p, K, 25.6, 22.6);
      },
      dau(s) {
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 6.8, 7.8, 4.6, 0xf0ece4);
        s.ellipse(22, 7.4, 3.8, 3.8, 0xccc4b8);
        for (const [a, b, c, d] of [
          [11, 8, 17, 2.6],
          [14, 9.6, 21, 3],
          [18.4, 10, 24.4, 5],
        ])
          s.line(a, b, c, d, 0xc83c34, 1.7);
        s.rect(12, 10, 12, 1, 0xa82e2c);
        // đuôi khăn bên trái + khuyên vàng
        s.tri(11.4, 9, 7.6, 11, 10.6, 15, 0xc83c34);
        s.set(24, 16, 0xffe08a);
        s.set(24, 17, VANG);
      },
      cuoi(s, K, P) {
        const { can, roi } = P.rieng ?? {};
        if (!can) return;
        canDon(s, ...can);
        canhTay(s, K, [25.2, 21.8], [29.6, 24], [can[0], can[1] - 2.4], { toi: true });
        if (roi) vienNgoc(s, ...roi, 1.2);
      },
    },
  },
  // Liên Châu sau khi người chơi mở xiềng: cùng người, cùng áo; cùm mở và khúc xích đứt bỏ lại dưới đất
  han_giao_giao_nhan_tu_do: {
    ma: "NPC-73",
    ten: "Liên Châu — Giao nhân đã được tháo xích",
    robe: 0xb8707c,
    trim: 0xf6e8e4,
    hair: 0x2a5f8c,
    skin: 0xd2e8e4,
    prop: "xich",
    nu: true,
    beard: "clean",
    giauTay: true,
    chu_thich:
      "dáng thứ hai của NPC-70, dùng sau khi mở xiềng, 36x42: cùng tóc, vây tai, áo san hô, đuôi cá; không còn cọc và cùm tay, hai tay nâng hạt châu sáng; cùm mở và khúc xích đứt nằm dưới đất bên phải",
    ve: veLienChau(true),
  },
};
