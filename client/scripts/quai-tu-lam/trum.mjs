// TRÙM TỰ LÀM (THÂN trên bản đồ) của lô 1 trong 137 mã GIU (mục 89, #2378: T-17..25). CHỜ DUYỆT: chỉ ra trang duyệt, game vẫn dùng hình
// trong gói trùm (`atlas:dai_thua`, `atlas:do_kiep`...) cho tới khi người dùng tick T. Giữ ĐÚNG cỡ khung của gói (atlas chính chỉ có BÍ DANH mượn
// hình nên thẻ duyệt ghi cỡ khác) để thanh máu / bóng / vùng bấm không lệch; đầu / mặt hướng như bản đang dùng; hai nhịp (lơ lửng / bước).
// Cách vẽ như Hạt / Giao tự làm: khối có bóng (sáng trên-trái theo thang màu), viền chọn lọc, phần hồn bán trong suốt.
import { bac, mix, sang, thang, Ve } from "../so-sanh-opus/ve.mjs";

export const TRUM_TU_LAM = {
  van_kiem_oan_hon: {
    ma: "T-17",
    goi: "atlas-dai_thua",
    w: 102,
    h: 126,
    giap: 0x7fa0c8,
    hon: 0xaac8e8,
    kiem: 0xdce8f4,
    mat: 0xe8fbff,
    chu_thich:
      "Vạn Kiếm Oán Hồn 102x126 x2 nhịp: hồn tướng giáp ma lơ lửng, vòng kiếm xoè sau lưng, thân cắm kiếm gãy, mặt nạ tối hai mắt sáng, nửa dưới tan thành khói",
  },
};

const NGAY = "2026-12-21";
export const TRUM_NGAY = NGAY;

/** Vẽ một khung (nhịp `buoc` 0 / 1) của trùm `id`; trả `{ w, h, data }` RGBA. */
export function veTrum(id, buoc) {
  const p = TRUM_TU_LAM[id];
  if (!p) throw new Error(`veTrum: không có trùm '${id}'`);
  const v = new Ve(p.w, p.h);
  const nhip = buoc % 2 === 1;
  /** Elip khối có bóng (pháp tuyến -> bậc thang màu). */
  const khoi = (cx, cy, rx, ry, R, { lech = 0 } = {}) =>
    v.elip(cx, cy, Math.max(0.8, rx), Math.max(0.8, ry), (x, y, nx, ny) =>
      bac(R, Math.max(0, Math.min(1, sang(nx, ny) + lech)), x, y),
    );
  /** Nét dày bằng chuỗi chấm tròn (màu cố định hoặc hàm theo t). */
  const net = (x0, y0, x1, y1, day, c) => {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const r = Math.max(0.5, day / 2);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const cc = typeof c === "function" ? c(t) : c;
      for (let dy = -r; dy <= r; dy += 0.5)
        for (let dx = -r; dx <= r; dx += 0.5)
          if (dx * dx + dy * dy <= r * r) v.px(x + dx, y + dy, cc);
    }
  };

  if (id === "van_kiem_oan_hon") {
    const G = thang(p.giap, 5, { toi: 0x0c1426, sang: 0xf4faff });
    const K = thang(p.kiem, 4, { toi: 0x4a5a70, sang: 0xffffff });
    const bob = nhip ? -1.5 : 0; // lơ lửng: cả thân nhích lên
    const cx = 51;
    const Y = (y) => y + bob;
    /**
     * Một thanh kiếm: mũi ở (tx, ty), chuôi ở (hx, hy); lưỡi sáng có sống tối, đốc ngang, chuôi tối. `gay` > 0: lưỡi gãy còn phần đó (0..1).
     */
    const kiem = (hx, hy, tx, ty, rong, { gay = 1, chuoi = true } = {}) => {
      const dx = tx - hx;
      const dy = ty - hy;
      const l = Math.hypot(dx, dy) || 1;
      const ux = dx / l;
      const uy = dy / l;
      const nx = -uy;
      const ny = ux;
      const goc = 4; // độ dài chuôi
      const bx = hx + ux * goc;
      const by = hy + uy * goc;
      const dai = (l - goc) * gay;
      // lưỡi: hai nửa (nửa trên-trái sáng, nửa kia tối hơn), thu nhọn về mũi (gãy thì mũi bằng, răng cưa)
      for (let t = 0; t <= dai; t += 0.5) {
        const w = gay < 1 ? rong : rong * Math.min(1, (dai - t) / (rong * 2.2));
        for (let k = -w; k <= w; k += 0.5) {
          const c = k < -w * 0.15 ? K[3] : k > w * 0.35 ? K[1] : K[2];
          v.px(bx + ux * t + nx * k, by + uy * t + ny * k, c);
        }
      }
      if (gay < 1) v.px(bx + ux * dai + nx * rong * 0.5, by + uy * dai + ny * rong * 0.5, K[0]);
      if (!chuoi) return;
      // đốc ngang + chuôi
      net(
        bx - nx * rong * 2.6,
        by - ny * rong * 2.6,
        bx + nx * rong * 2.6,
        by + ny * rong * 2.6,
        1.4,
        G[1],
      );
      net(hx - ux * 1, hy - uy * 1, bx, by, 1.6, G[0]);
    };

    // --- bóng đổ (hồn lơ lửng: bóng nhỏ, nhạt, cách thân)
    v.bong(cx, 120, 26, 2.8, 70);
    // --- quầng hồn mờ sau thân
    for (let y = 18; y < 112; y++)
      for (let x = 8; x < 94; x++) {
        const d = Math.hypot((x - cx) / 40, (y - 62) / 48);
        if (d < 1) v.hoa(x, y, p.hon, Math.round(38 * (1 - d)));
      }
    // --- VẠN KIẾM: vòng kiếm xoè sau lưng, mũi chĩa ra ngoài, xoay nhẹ theo nhịp
    const xoay = nhip ? 0.05 : 0;
    const tam = [cx, Y(60)];
    const SO = 11;
    for (let i = 0; i < SO; i++) {
      const g = Math.PI + 0.12 + (i / (SO - 1)) * (Math.PI - 0.24) + xoay;
      const r0 = 27 + (i % 2) * 3;
      const r1 = r0 + 18 + (i % 3) * 3;
      kiem(
        tam[0] + Math.cos(g) * r0,
        tam[1] + Math.sin(g) * r0 * 0.92,
        tam[0] + Math.cos(g) * r1,
        tam[1] + Math.sin(g) * r1 * 0.92,
        1.3,
        { gay: i % 4 === 1 ? 0.6 : 1 },
      );
    }
    // --- nửa dưới: áo choàng rách tan thành khói (bán trong suốt, mờ dần xuống), mép răng cưa lượn theo nhịp
    for (let y = 80; y < 116; y++) {
      const t = (y - 80) / 36;
      const rong = 15 + t * 14;
      for (let x = Math.floor(cx - rong); x <= cx + rong; x++) {
        const u = (x - cx) / rong;
        const rach = Math.sin(x * 0.9 + (nhip ? 1.6 : 0)) * 4 + Math.sin(x * 0.37) * 3;
        if (y > 104 + rach) continue;
        const a = Math.round(255 * (1 - t * 0.85) * (1 - Math.abs(u) * 0.35));
        const c = u < -0.3 ? G[2] : u > 0.4 ? G[0] : G[1];
        v.px(x, Y(y), c, Math.max(40, Math.min(255, a)));
      }
    }
    // dải khói cuộn hai bên
    for (const s of [-1, 1])
      for (let t = 0; t < 1; t += 0.02) {
        const x = cx + s * (18 + t * 16 + Math.sin(t * 8 + (nhip ? 1 : 0)) * 3);
        const y = Y(92 + t * 18);
        v.hoa(x, y, p.hon, Math.round(150 * (1 - t)));
        v.hoa(x + 1, y, p.hon, Math.round(90 * (1 - t)));
      }
    // --- tay (sau thân): cánh tay buông xuống, bao tay giáp
    for (const [s, hxx, hyy] of [
      [-1, 26, 92],
      [1, 77, 90],
    ]) {
      net(cx + s * 19, Y(58), hxx, Y(hyy - 10), 6.5, G[1]);
      net(cx + s * 19, Y(58), hxx, Y(hyy - 10), 4, s < 0 ? G[3] : G[2]);
      khoi(hxx, Y(hyy - 6), 4.6, 5.4, G, { lech: 0.05 });
    }
    // trọng kiếm gãy trong tay phải (bên PHẢI hình), mũi gãy chĩa xuống đất
    kiem(77, Y(84), 81, Y(110), 2.2, { gay: 0.85 });
    // --- thân giáp: ngực, giáp bụng nhiều lớp, đai
    khoi(cx, Y(70), 17, 15, G, { lech: 0.04 });
    for (let i = 0; i < 3; i++)
      khoi(cx, Y(80 + i * 3.4), 14 - i * 1.5, 2.6, G, { lech: 0.12 - i * 0.05 });
    v.chunhat(cx - 13, Math.round(Y(76)), cx + 13, Math.round(Y(77)), G[0]);
    // giáp vai lớn có gai
    for (const s of [-1, 1]) {
      khoi(cx + s * 19, Y(56), 10, 7.5, G, { lech: 0.08 });
      khoi(cx + s * 19, Y(60), 8, 4, G, { lech: -0.05 });
      net(cx + s * 22, Y(51), cx + s * 27, Y(43), 2, G[4]);
    }
    // --- KIẾM GÃY CẮM KÍN THÂN: chuôi + đoạn lưỡi lộ ra, cắm chéo nhiều hướng
    for (const [hx, hy, tx, ty] of [
      [36, 64, 46, 72],
      [66, 60, 56, 70],
      [44, 86, 50, 78],
      [62, 84, 55, 77],
      [30, 54, 38, 60],
      [70, 50, 64, 57],
    ])
      kiem(hx, Y(hy), tx, Y(ty), 1.1, { gay: 0.9 });
    // --- đầu: mũ trụ có chóp, mặt nạ tối, hai mắt sáng có quầng
    khoi(cx, Y(42), 9.5, 10, G, { lech: 0.06 });
    v.da(
      [
        [cx - 3, Y(34)],
        [cx, Y(20)],
        [cx + 3, Y(34)],
      ],
      G[4],
    );
    v.da(
      [
        [cx + 0.5, Y(34)],
        [cx, Y(20)],
        [cx + 3, Y(34)],
      ],
      G[2],
    );
    // khe mắt: dải tối hẹp ôm theo mũ (không phải ô vuông), sống mũi giáp chia đôi
    v.elip(cx, Y(45), 7.5, 2.2, 0x0a1020);
    v.chunhat(cx, Math.round(Y(43)), cx, Math.round(Y(47)), G[3]);
    // mặt dưới tối (hồn không mặt) dưới khe mắt
    v.elip(cx, Y(49.5), 5, 2.5, G[0]);
    for (const ex of [cx - 4, cx + 3]) {
      for (let yy = -2; yy <= 2; yy++)
        for (let xx = -3; xx <= 3; xx++)
          if (xx * xx + yy * yy * 2 <= 9) v.hoa(ex + xx, Y(45) + yy, 0x9fe8ff, 80);
      v.chunhat(ex - 1, Math.round(Y(45)), ex + 1, Math.round(Y(45)), p.mat);
    }
  }
  v.vien(mix(p.giap, 0x02040c, 0.86), { dam: 0.8 });
  return { w: v.w, h: v.h, data: v.s.data };
}
