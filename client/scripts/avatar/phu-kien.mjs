// PHỤ KIỆN của nhân vật theo lớp (ô `accessory`, #2001 L3): sáu món, cùng lưới khung với y phục nên bám đúng ngực / hông / cổ tay ở mọi tư thế.
// Tên món theo `docs/NGOAI_TRANG_DE_XUAT.md` (phần của D). `COSMETICS` CHƯA có mục nào của ô này nên mã 1-6 là ĐỀ XUẤT; tờ đã vào gói game, chờ `COSMETICS` có món.
// Cả sáu món dùng MỘT vị trí lớp: ngay DƯỚI `hairFront` (trên áo, áo choàng và mặt; dưới mái tóc nên mặt nạ luồn dưới tóc mái).
import { khungNet, drawHead, headHalf, HOLE, Layer, lerp, RAMP, taySauLung } from "./layers.mjs";
import { phatTheoToc } from "./toc.mjs";

export const PHU_KIEN = {
  1: { ten: "Ngọc bội thanh tâm", id: "acc_ngoc_boi" },
  2: { ten: "Dải lụa mờ ảo", id: "acc_dai_lua" },
  3: { ten: "Mặt nạ bán nguyệt", id: "acc_mat_nac" },
  4: { ten: "Huy hiệu quan uy", id: "acc_quan_uy" },
  5: { ten: "Ngọc giao hoàn", id: "acc_giao_hoan" },
  6: { ten: "Chỉ hồng thập kiếp", id: "acc_chi_hong" },
};
/** Màu thật (chính, phụ) của từng món; bảng nhuộm RIÊNG như mũ và áo choàng. */
export const PHU_KIEN_MAU = {
  1: [0x5cc79c, 0xb8454f],
  2: [0xb9a7e6, 0x6fc3dc],
  3: [0xaab4cc, 0x5a4590],
  4: [0xb02c38, 0xf0d080],
  5: [0x2f8f8a, 0x3a4a9c],
  6: [0xe0303c, 0xff9a8a],
};
export const MA_PHU_KIEN = Object.keys(PHU_KIEN);

/** Lớp phụ kiện mã `ma` của một khung. */
export function phuKienLayer(S, J0, ma) {
  const J = khungNet(J0);
  if (!PHU_KIEN[ma]) throw new Error(`phuKienLayer: không có phụ kiện '${ma}'`);
  const L = new Layer(S.W, S.H);
  const k = S.W / 48;
  const ngang = J.dir === "right";
  const sau = J.dir === "up";
  const truoc = J.dir === "down";
  const G = J.G;
  /** Chi tiết một điểm ảnh, đặt SAU khi viền mực; vẫn so độ sâu nên tay và đầu ở gần hơn vẫn che được. */
  const nho = [];
  const cham = (x, y, ramp, tone, d) => nho.push([Math.round(x), Math.round(y), ramp, tone, d]);
  /** Điểm trên mặt trước của thân: `t` = 0 vai, 1 hông. */
  const than = (t) => ({
    x: lerp(J.shC.x, J.hipC.x, t) + (ngang ? G.chestD + (t < 0.5 ? G.bust : 0) : 0),
    y: lerp(J.shC.y, J.hipC.y, t),
    d: lerp(J.shC.d, J.hipC.d, t) + (ngang ? 0 : G.chestD),
  });
  /** Miếng ngọc tròn tự đặt sắc (mặt bé: viền mực sẽ nuốt hết màu); `lo` = bán kính lỗ giữa. */
  const ngoc = (c, r, lo = -1) => {
    for (let y = -4; y < 4; y++)
      for (let x = -4; x < 4; x++) {
        const h = Math.hypot(x + 0.5, y + 0.5);
        if (h > r || h < lo) continue;
        const goc = x + y + 1;
        const tone = h > r - 0.9 && goc > 1 ? 3 : goc < -1 ? 0 : goc > 1 ? 2 : 1;
        cham(c.x + x, c.y + y, RAMP.MAIN, tone, c.d);
      }
  };
  /** Tay áo và bàn tay ở GẦN người xem hơn thì che món đeo trên thân. */
  const cheTay = () => {
    for (const [side, A] of [
      [1, J.armR],
      [-1, J.armL],
    ]) {
      if (ngang && side < 0) continue;
      const r = G.rArm + (ngang ? 0.2 : 0.9) * k; // nhìn ngang: món đeo nằm ở mép trước ngực, tay chỉ che phần sau
      L.capsule(A.sh, A.elbow, r, r, HOLE, 90 + side, ngang ? 0 : -0.5);
      L.capsule(A.elbow, A.hand, r, r, HOLE, 90 + side, ngang ? 0 : 0.6);
    }
  };
  const tua = (x, y, dai, d) => {
    for (let i = 0; i < dai; i++) {
      cham(x, y + i, RAMP.SUB, i ? 1 : 0, d);
      if (i > 0) cham(x - 1, y + i, RAMP.SUB, i === dai - 1 ? 2 : 1, d);
    }
  };

  if (ma === "1" && !sau) {
    // ngọc bội: dây quàng cổ hình chữ V, miếng ngọc tròn giữa ngực, tua ngắn
    const p = than(0.5);
    const c = { x: Math.round(p.x + (ngang ? 0.8 : 0)), y: Math.round(p.y), d: p.d };
    const r = 3 * k;
    ngoc(c, r);
    const co = than(0.02);
    const n = Math.max(2, c.y - Math.round(co.y) - 1);
    for (let i = 0; i < n; i++) {
      const w = (1 - i / n) * G.shHW * 0.62;
      const y = Math.round(co.y) + i;
      if (ngang) cham(lerp(co.x - G.chestD * 0.7, c.x - 0.5, i / n), y, RAMP.GRIP, 2, p.d);
      else for (const s of [-1, 1]) cham(c.x - 0.5 + s * (w + 0.4), y, RAMP.GRIP, 2, p.d);
    }
    cham(c.x - 1, c.y - 2, RAMP.WHITE, 0, p.d);
    tua(c.x, c.y + Math.floor(r), Math.round(3.4 * k), p.d);
    cheTay();
  }

  if (ma === "2") {
    // dải lụa: vắt qua lưng, choàng ngoài hai khuỷu tay, hai đuôi bay; đuôi phất theo nhịp tóc và theo bước chạy
    const phat = 1.4 * phatTheoToc(J.pose.hair) * k;
    const buoc = Math.min(5 * k, Math.abs(J.legR.ankle.x - J.legL.ankle.x) * 0.25);
    const kep = (x) => Math.max(3, Math.min(S.W - 4, x));
    const day = S.ground - 5 * k;
    /** Dải theo các mốc, nội suy cong; cuối dải đổi dần sang màu phụ. */
    const dai = (m, d, part) => {
      const N = 14;
      let tr = null;
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * (m.length - 1);
        const j = Math.min(m.length - 2, Math.floor(t));
        const u = t - j;
        const e = u * u * (3 - 2 * u);
        const q = {
          x: kep(lerp(m[j][0], m[j + 1][0], e)),
          y: Math.min(S.ground - 3, lerp(m[j][1], m[j + 1][1], u)),
          d,
        };
        const r = lerp(1.7, 1.45, i / N) * Math.max(k, 0.9);
        if (tr) L.capsule(tr, q, r, r, i > N * 0.72 ? RAMP.SUB : RAMP.MAIN, part);
        tr = q;
      }
    };
    const vai = J.shC;
    if (ngang) {
      const kh = J.armR.elbow;
      const x = vai.x - G.chestD;
      dai(
        [
          [vai.x + 1, vai.y + 1],
          [x - 1.5 * k, lerp(vai.y, kh.y, 0.7)],
          [x - 4 * k - buoc, J.hipC.y],
          [x - 3 * k - buoc - phat, lerp(J.hipC.y, day, 0.55)],
          [x - 8 * k - buoc - phat, day - 2 * k],
        ],
        60,
        71,
      );
    } else
      for (const s of [-1, 1]) {
        const A = (truoc ? -s : s) > 0 ? J.armR : J.armL;
        const ex = Math.max(Math.abs(A.elbow.x - vai.x), G.shHW) * s + vai.x + s * 1.2 * k;
        const lac = phat * (s > 0 ? 1 : 0.4);
        dai(
          [
            [vai.x + s * G.shHW * 0.7, vai.y + 0.6],
            [ex, A.elbow.y],
            [ex + s * (1 * k + lac), J.hipC.y + 2 * k],
            [ex + s * (0.2 * k + lac), lerp(J.hipC.y, day, 0.6)],
            [ex + s * (3.6 * k + lac), day],
          ],
          60,
          s > 0 ? 71 : 72,
        );
      }
    // nhìn sau: phần vắt ngang lưng võng xuống giữa hai khuỷu tay
    if (sau) {
      const w = G.shHW + 1.2 * k;
      for (let x = Math.ceil(vai.x - w); x <= Math.floor(vai.x + w); x++) {
        const u = (x + 0.5 - vai.x) / w;
        const y = Math.round(vai.y + 1 + (1 - u * u) * S.torso * 0.5);
        for (let i = 0; i < 4; i++) L.put(x, y + i, RAMP.MAIN, i < 2 ? 0 : 1, 71, 60);
      }
    }
    // bàn tay cầm kiếm / kết ấn luôn ở ngoài dải lụa
    for (const A of ngang ? [J.armR] : [J.armR, J.armL])
      if (!taySauLung(J, A)) L.capsule(A.hand, A.hand, G.rArm + 0.6, G.rArm + 0.6, HOLE, 91, 90);
  }

  if (ma === "3" && !sau) {
    // mặt nạ bán nguyệt: nửa mặt bên PHẢI của nhân vật, chừa lỗ mắt, viền màu phụ; mặt bé nên tự đặt sắc, không lấy viền mực
    const R = S.headR;
    const { x: ax, y: ay } = J.headAnchor;
    const d = J.head.d + 5;
    const cheo = !!J.cheo;
    const mat = ngang
      ? ax + Math.round(R * 0.3)
      : cheo
        ? ax - Math.round(R * 0.3)
        : ax - Math.round(R * 0.46) - 1;
    const cao = R >= 7 ? 2 : 1;
    const tren = ay - Math.round(R * 0.5);
    const duoi = ay + Math.round(R * 0.6);
    for (let y = tren; y <= duoi; y++) {
      const hw = headHalf(R, y + 0.5 - ay);
      // mép trong cong như trăng khuyết: rộng ở ngang mắt, thon ở hai đầu
      const v = (y - ay - 0.5) / (R * 0.75);
      const bung = Math.round((1 - v * v) * 1.6);
      const x0 = ngang ? ax + 1 - bung : ax - Math.floor(cheo ? Math.min(hw, R * 0.55) : hw);
      const x1 = ngang ? ax + Math.floor(hw / 1.12) - 1 : ax - 2 + bung + (cheo ? 2 : 0);
      for (let x = x0; x <= x1; x++) {
        if (y > ay && y <= ay + cao && x >= mat && x < mat + 2) continue;
        const vien = y === tren || y === duoi || x === (ngang ? x0 : x1);
        cham(x, y, vien ? RAMP.SUB : RAMP.MAIN, vien ? 1 : x === x1 || y === ay ? 1 : 0, d);
      }
    }
  }

  if (ma === "4") {
    // huy hiệu quan uy: dải đỏ vắt chéo từ vai xuống hông, huy hiệu vàng sáng cài trên ngực
    const a = than(0.04);
    const b = than(0.92);
    const w = ngang ? 0 : 1;
    const s = sau ? -1 : 1;
    const A = { x: a.x + s * w * G.shHW * 0.62 - (ngang ? G.chestD * 1.3 : 0), y: a.y, d: a.d };
    const B = { x: b.x - s * w * G.hipHW * 0.7 - (ngang ? G.hipD * 0.4 : 0), y: b.y, d: b.d };
    const r = 1.75 * k;
    L.capsule(A, B, r, r, RAMP.MAIN, 74);
    if (!sau) {
      const t = 0.42;
      const c = {
        x: Math.round(ngang ? than(t).x : lerp(A.x, B.x, t)),
        y: Math.round(lerp(A.y, B.y, t)),
        d: a.d + 1,
      };
      const R = Math.round(3.4 * k);
      // ngôi sao bốn cánh: hình thoi đặc, lõi sáng
      for (let y = -R; y <= R; y++)
        for (let x = -R; x <= R; x++) {
          const m = Math.abs(x) + Math.abs(y);
          if (m > R) continue;
          cham(c.x + x, c.y + y, m === R ? RAMP.GOLD : RAMP.SUB, m === R ? 2 : m < 2 ? 0 : 1, c.d);
        }
    }
    cheTay();
  }

  if (ma === "5" && !sau) {
    // ngọc giao hoàn: vòng ngọc khuyết giữa treo ở thắt lưng, hai đầu giao long là hai chấm vàng ngậm khe, tua dài
    const b = than(0.72);
    const c = {
      x: Math.round(b.x + (ngang ? 1.2 * k : 1.8 * k)),
      y: Math.round(b.y + 5 * k),
      d: b.d + 3,
    };
    const R = 3.7 * k;
    ngoc(c, R, 1.3);
    for (let y = Math.round(b.y); y < c.y - R; y++) cham(c.x, y, RAMP.GOLD, 1, c.d);
    cham(c.x - 2, c.y - Math.round(R) + 1, RAMP.GOLD, 0, c.d);
    cham(c.x + 1, c.y - Math.round(R) + 1, RAMP.GOLD, 0, c.d);
    tua(c.x, c.y + Math.floor(R), Math.round(5 * k), c.d);
    cheTay();
  }

  if (ma === "6") {
    // chỉ hồng: sợi chỉ quấn cổ tay, đuôi chỉ bay lượn; nhìn ngang chỉ thấy tay gần
    for (const [s, A] of ngang
      ? [[-1, J.armR]]
      : [
          [truoc ? -1 : 1, J.armR],
          [truoc ? 1 : -1, J.armL],
        ]) {
      const c = { x: lerp(A.elbow.x, A.hand.x, 0.62), y: lerp(A.elbow.y, A.hand.y, 0.62) };
      const vx = A.hand.x - A.elbow.x;
      const vy = A.hand.y - A.elbow.y;
      const n = Math.hypot(vx, vy) || 1;
      const r = G.rArm + 1.2;
      // hai vòng quấn, vuông góc với cẳng tay
      for (const o of [-1, 1])
        for (let i = -r; i <= r; i += 0.5)
          cham(
            c.x - 0.5 + (vx / n) * o - (vy / n) * i,
            c.y - 0.5 + (vy / n) * o + (vx / n) * i,
            RAMP.MAIN,
            o < 0 ? 0 : 1,
            80,
          );
      const dai = Math.round(11 * k);
      const pha = 1.2 * phatTheoToc(J.pose.hair) + (s > 0 ? 0.6 : 0);
      for (let i = 0; i < dai; i++) {
        const x = c.x + s * (r + i * 0.55) + Math.sin(i * 0.8 + pha) * 0.9;
        const y = c.y + i * 0.75;
        if (x < 1 || x > S.W - 2 || y > S.ground - 2) break;
        cham(x - 0.5, y, i > dai - 3 ? RAMP.SUB : RAMP.MAIN, i > dai - 3 ? 1 : i % 3 ? 1 : 0, 80);
      }
    }
  }
  // món đeo trên thân: đầu cúi xuống (gục) thì che; dải lụa và chỉ hồng vẽ ở độ sâu cao nên đầu phải nhích lên theo
  const caoHon = ma === "2" || ma === "6" ? 100 : 0;
  if (ma !== "3") drawHead(L, S, { ...J, head: { ...J.head, d: J.head.d + caoHon } }, HOLE);
  // lỗ của đầu / tay giữ nguyên độ sâu sau `finish`, nên chi tiết nhỏ vẫn bị che đúng
  L.finish();
  for (const [x, y, ramp, tone, d] of nho)
    if (x > 0 && y > 0 && x < S.W - 1 && y < S.H - 1) L.put(x, y, ramp, tone, 76, d);
  return L;
}
