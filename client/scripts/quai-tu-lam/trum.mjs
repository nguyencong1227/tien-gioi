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
  ngu_to_tan_tran: {
    ma: "T-18",
    goi: "atlas-dai_thua",
    w: 150,
    h: 110,
    giap: 0xc8a050,
    hon: 0xffe08a,
    kiem: 0xd8d2c0,
    mat: 0xfff4c0,
    ao: [0xc8a050, 0x5f9a82, 0xb25a44, 0x6f8fb8, 0xd8d2c0],
    chu_thich:
      "Ngũ Tổ Tàn Trận 150x110 x2 nhịp: năm lão tổ trùm mũ áo năm sắc trên bệ đá xếp vòng cung, tay bắt ấn, mắt sáng; đĩa trận đồng vỡ phía sau, trận đồ ngôi sao sáng dưới chân",
  },
  tan_bang_lao_to: {
    ma: "T-19",
    goi: "atlas-do_kiep",
    w: 108,
    h: 84,
    giap: 0xb8d4ec,
    hon: 0xdff2ff,
    kiem: 0xd8b060,
    mat: 0xeaffff,
    chu_thich:
      "Tàn Bằng Lão Tổ 108x84 x2 nhịp: chim Bằng cổ lông băng, một cánh lành xoè cao nhiều lớp lông, một cánh gãy rách rủ sau lưng, mỏ móc vàng, mào vuốt sau, mắt sáng, sương băng bay",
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
  if (id === "ngu_to_tan_tran") {
    const D = thang(p.giap, 5, { toi: 0x2a1808, sang: 0xfff4d0 }); // đồng
    const S = thang(0x6a6258, 4, { toi: 0x1a1610, sang: 0xd8d0c0 }); // đá bệ
    const nhay = nhip ? 1 : 0; // trận đồ sáng nhịp
    const cx = 75;
    // --- bóng
    v.bong(cx, 99, 68, 3, 80);
    // --- đĩa trận đồng VỠ phía sau: vành ngoài, vành trong, ngôi sao khắc, vết nứt, mảng vỡ góc trên phải
    const dx0 = cx;
    const dy0 = 42;
    const R0 = 38;
    for (let y = dy0 - R0; y <= dy0 + R0; y++)
      for (let x = dx0 - R0; x <= dx0 + R0; x++) {
        const ux = (x + 0.5 - dx0) / R0;
        const uy = (y + 0.5 - dy0) / R0;
        const d = Math.hypot(ux, uy);
        if (d > 1) continue;
        // mảng vỡ: nêm góc trên-phải bị khuyết, mép răng cưa
        const g = Math.atan2(uy, ux);
        const rang = Math.sin(d * 23) * 0.06;
        if (g > -1.25 + rang && g < -0.45 + rang && d > 0.42) continue;
        const l = sang(ux * 0.7, uy * 0.7) - 0.1;
        let c = bac(D, Math.max(0, Math.min(1, l)), x, y);
        if (Math.abs(d - 0.93) < 0.035 || Math.abs(d - 0.7) < 0.03) c = D[0];
        if (Math.abs(d - 0.95) < 0.02) c = D[4];
        v.px(x, y, c);
      }
    // ngôi sao khắc trên đĩa (đường tối mảnh) + vết nứt
    const sao = [];
    for (let i = 0; i < 5; i++) {
      const g = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
      sao.push([dx0 + Math.cos(g) * R0 * 0.66, dy0 + Math.sin(g) * R0 * 0.66]);
    }
    for (let i = 0; i < 5; i++)
      v.net(sao[i][0], sao[i][1], sao[(i + 1) % 5][0], sao[(i + 1) % 5][1], D[1]);
    v.net(dx0 + 6, dy0 - 10, dx0 - 4, dy0 + 6, D[0]);
    v.net(dx0 - 4, dy0 + 6, dx0 - 14, dy0 + 10, D[0]);
    // --- trận đồ ngôi sao phát sáng dưới chân (phối cảnh elip), sáng hơn ở nhịp 2
    const gx = cx;
    const gy = 91;
    const rx = 66;
    const ry = 11;
    const sang2 = nhay ? 150 : 110;
    for (let g = 0; g < Math.PI * 2; g += 0.01)
      v.hoa(gx + Math.cos(g) * rx, gy + Math.sin(g) * ry, p.hon, sang2);
    const dinh = [];
    for (let i = 0; i < 5; i++) {
      const g = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
      dinh.push([gx + Math.cos(g) * rx * 0.9, gy + Math.sin(g) * ry * 0.9]);
    }
    for (let i = 0; i < 5; i++) {
      const [x0, y0] = dinh[i];
      const [x1, y1] = dinh[(i + 1) % 5];
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
      for (let k = 0; k <= n; k++)
        v.hoa(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, p.hon, sang2 - 20);
    }
    // --- năm lão tổ: hai bên đứng sau (cao hơn trên màn), giữa đứng trước
    const TO = [
      [20, 91, 0, -1],
      [130, 91, 4, 1],
      [46, 95, 1, -1],
      [104, 95, 3, 1],
      [75, 98, 2, 0],
    ];
    for (const [x, chan, mau, ben] of TO) {
      const A = thang(p.ao[mau], 5, { toi: 0x140c08, sang: 0xfff8e8 });
      const lac = (nhip ? 0.6 : -0.6) * (ben === 0 ? 0 : 1); // lắc nhẹ hai bên
      const vai = chan - 38;
      // quầng hồn mờ quanh tượng (vẽ TRƯỚC tượng: không phủ lên mắt)
      for (let yy = vai - 14; yy < chan - 4; yy++)
        for (let xx = x - 15; xx <= x + 15; xx++) {
          const d = Math.hypot((xx - x) / 15, (yy - (vai + 12)) / 26);
          if (d < 1 && d > 0.6) v.hoa(xx, yy, p.hon, Math.round(30 * (1 - d) * (1 + nhay)));
        }
      // bệ đá
      v.chunhat(x - 9, chan - 5, x + 9, chan, (xx, yy) =>
        yy === chan - 5 ? S[3] : xx < x - 4 ? S[2] : xx > x + 5 ? S[0] : S[1],
      );
      // áo choàng hình chuông: rộng dưới, hẹp vai; tô theo pháp tuyến giả (trái sáng)
      v.da(
        [
          [x - 6 + lac, vai],
          [x + 6 + lac, vai],
          [x + 11, chan - 5],
          [x - 11, chan - 5],
        ],
        (xx, yy) => {
          const t = (yy - vai) / 33;
          const w = 6 + t * 5;
          const u = (xx - x - lac * (1 - t)) / w;
          return bac(A, Math.max(0, Math.min(1, 0.62 - u * 0.5 - t * 0.1)), xx, yy);
        },
      );
      // nếp áo dọc + vạt giữa
      for (let yy = vai + 6; yy < chan - 6; yy++) v.px(x + 3 + (yy - vai) * 0.08, yy, A[1]);
      v.net(x - 1, vai + 4, x - 1.5, chan - 6, A[3]);
      // tay áo chập trước ngực + tay bắt ấn (da đồng)
      khoi(x - 5 + lac, vai + 10, 4, 5, A, { lech: 0.05 });
      khoi(x + 5 + lac, vai + 10, 4, 5, A, { lech: -0.05 });
      khoi(x + lac, vai + 9, 2.6, 2.4, thang(0xb48a50, 4, { toi: 0x3a2410, sang: 0xffe8c0 }), {
        lech: 0.1,
      });
      // đai lưng
      v.chunhat(Math.round(x - 7), vai + 16, Math.round(x + 7), vai + 17, A[0]);
      // mũ trùm + mặt tối + mắt sáng
      khoi(x + lac, vai - 5, 6.5, 6.5, A, { lech: 0.08 });
      v.elip(x + lac, vai - 4, 4, 3.6, 0x120a06);
      for (const ex of [-2, 1.5]) {
        v.hoa(x + lac + ex, vai - 4, p.hon, 120);
        v.px(x + lac + ex, vai - 4, p.mat);
      }
      // chòm râu bạc dài rủ từ dưới mặt xuống ngực (lão tổ)
      v.da(
        [
          [x + lac - 3, vai - 1.5],
          [x + lac + 3, vai - 1.5],
          [x + lac + 0.5, vai + 8],
        ],
        (xx) => (xx < x + lac ? 0xe8e4dc : 0xb8b2a6),
      );
    }
  }
  if (id === "tan_bang_lao_to") {
    const L = thang(p.giap, 5, { toi: 0x1a2a48, sang: 0xffffff }); // lông băng
    const V = thang(p.kiem, 4, { toi: 0x3a2a10, sang: 0xfff4d0 }); // mỏ / vuốt vàng
    const vo = nhip ? -3 : 3; // cánh vỗ
    const hs = nhip ? 1 : 0; // đầu nhún
    /** Lông vũ dài: gốc (x0, y0) -> ngọn (x1, y1), nửa rộng `rong` ở gốc thu nhọn về ngọn; nửa trên-trái sáng, sống lông tối. */
    const long = (x0, y0, x1, y1, rong, R, { rach = 0 } = {}) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const l = Math.hypot(dx, dy) || 1;
      const ux = dx / l;
      const uy = dy / l;
      for (let t = 0; t <= l; t += 0.5) {
        const w = rong * (1 - (t / l) ** 1.6);
        // lông rách: khuyết vài khúc dọc mép ngọn
        if (rach && t > l * 0.45 && Math.sin(t * 1.7 + rach) > 0.35) continue;
        for (let k = -w; k <= w; k += 0.5) {
          const c = Math.abs(k) < 0.5 ? R[1] : k < 0 ? R[3] : R[2];
          v.px(x0 + ux * t - uy * k, y0 + uy * t + ux * k, c);
        }
      }
    };
    // --- bóng
    v.bong(52, 70, 26, 2.6, 80);
    const LX = L.map((c) => mix(c, 0x0a1428, 0.3));
    // --- cánh LÀNH (phía XA, sau thân): giơ cao, xương cánh từ vai lên cổ tay, lông sơ cấp dài xoè về sau-trên
    const vai = [56, 38];
    const coTay = [42, 18 + vo * 0.6];
    long(vai[0], vai[1], coTay[0], coTay[1], 3.6, LX);
    for (let i = 0; i < 7; i++) {
      const g = -2.35 - i * 0.15 + vo * 0.01;
      const dai = 26 - i * 1.4;
      long(
        coTay[0] + i * 1.3,
        coTay[1] + i * 1.8,
        coTay[0] + Math.cos(g) * dai,
        Math.max(4, coTay[1] + Math.sin(g) * dai + i * 2.2),
        2.4,
        LX,
      );
    }
    // --- đuôi: lông dài trải về trái-dưới
    for (let i = 0; i < 5; i++) long(32, 50, 5 + i * 2, 52 + i * 2.6, 2.6, L);
    // --- chân + vuốt (sau thân để thân che đùi)
    for (const [gx, bx] of [
      [48, 46],
      [58, 60],
    ]) {
      long(gx, 54, bx, 65, 1.6, V);
      for (const dx of [-3, 0, 3]) long(bx, 65, bx + dx, 67.5, 0.9, V);
    }
    // --- thân: khối lông thuôn nghiêng + vảy lông ngực
    khoi(48, 46, 21, 11, L, { lech: 0.04 });
    khoi(60, 44, 9, 9, L, { lech: 0.08 }); // ngực ưỡn
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        const x = 61 + j * 3.5 - i;
        const y = 41 + i * 3.2;
        v.px(x, y, L[1]);
        v.px(x + 1, y + 1, L[1]);
      }
    // --- cổ dài thon cong + đầu
    for (let t = 0; t <= 1; t += 0.04) {
      const x = 64 + t * 14 + Math.sin(t * Math.PI) * 2;
      const y = 40 - t * 18 + hs * t;
      khoi(x, y, 4.6 - t * 1.4, 4.6 - t * 1.4, L, { lech: 0.06 });
    }
    khoi(82, 21 + hs, 7, 5.6, L, { lech: 0.08 });
    // mào lông vuốt ra sau
    for (const [tx, ty] of [
      [66, 10],
      [69, 7],
      [73, 6],
    ])
      long(80, 18 + hs, tx, ty + hs, 1.7, L);
    // mỏ móc vàng dài: hàm trên móc xuống, hàm dưới ngắn
    v.da(
      [
        [86, 18 + hs],
        [100, 20 + hs],
        [102, 26 + hs],
        [97, 23.5 + hs],
        [87, 24 + hs],
      ],
      (x, y) => (y < 21 + hs ? V[3] : V[2]),
    );
    v.da(
      [
        [87, 24.5 + hs],
        [95, 25 + hs],
        [87, 27 + hs],
      ],
      V[1],
    );
    // mắt sáng có quầng
    for (let yy = -2; yy <= 2; yy++)
      for (let xx = -2; xx <= 2; xx++)
        if (xx * xx + yy * yy <= 5) v.hoa(83 + xx, 20 + hs + yy, 0x9fe8ff, 90);
    v.px(83, 20 + hs, p.mat);
    v.px(84, 20 + hs, p.mat);
    v.px(84, 21 + hs, 0x0a1428);
    // --- cánh GÃY (phía GẦN, trước thân): lông ngả xám tàn, xương cánh gập lệch xuống, lông rách thưa rủ gần chạm đất
    const LG = thang(0x8e9cb4, 5, { toi: 0x141c2c, sang: 0xe8eef8 });
    long(54, 40, 40, 47, 3.4, LG);
    long(40, 47, 34, 58 + hs, 2.8, LG); // cẳng cánh gãy gập ngược
    v.px(40, 47, LG[0]);
    v.px(39, 48, LG[0]);
    for (let i = 0; i < 6; i++)
      long(37 - i * 0.5, 49 + i * 1.6, 20 + i * 2.6, 60 + i * 1.2 + hs * 0.5, 2.3, LG, {
        rach: i + 1,
      });
    // vài lông rụng rời dưới đất
    long(16, 66, 24, 65, 1, L);
    long(70, 66.5, 76, 66, 1, L);
    // --- sương băng bay quanh (bán trong suốt)
    for (const [x, y] of [
      [14, 30],
      [22, 44],
      [92, 44],
      [100, 34],
      [10, 46],
      [86, 60],
      [24, 12],
    ]) {
      v.hoa(x + vo * 0.3, y, p.hon, 160);
      v.hoa(x + 1 + vo * 0.3, y, p.hon, 90);
    }
  }
  v.vien(mix(p.giap, 0x02040c, 0.86), { dam: 0.8 });
  return { w: v.w, h: v.h, data: v.s.data };
}
