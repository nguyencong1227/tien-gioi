// NEN-09: thẻ trùm THIÊN HÀN VƯƠNG tự làm, 180x180, dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: hồ băng giữa vách núi tuyết dưới trời bão xám lam; người khổng lồ bằng BĂNG đứng giữa hồ: thân ghép từ các mảng đa giác cắt mặt
// như tinh thể (sáng phía trên-trái, sẫm bên phải, mép mảng sáng / tối theo hướng đèn), vương miện gai băng, giáp vai gai, mắt và lõi ngực
// phát sáng lam; cụm băng nhọn quanh chân, mặt hồ phản chiếu, tuyết bay. Không chữ, không người thường.
import { bayer, mix, Nen, rng } from "./khung.mjs";

export const W = 180;
export const H = 180;
const HAT = 2026122109;
const GIUA = 90;

const P = {
  troi0: 0x141c30,
  troi1: 0x2a3854,
  troi2: 0x4e6484,
  quang: 0x8cacd0,
  nuiXa: 0x34456a,
  nuiGan: 0x263250,
  tuyet: 0xc4d4e8,
  bangSang: 0xeaf8ff,
  bang: 0xaed4f0,
  bangVua: 0x7eaad8,
  bangToi: 0x5c8acc,
  bangSau: 0x3c5e98,
  vien: 0x0c1428,
  sang: 0x9af4ff,
  loi: 0xffffff,
  ho: 0x3e587e,
};

/** Đối xứng một đa giác qua trục giữa thân (giữ chiều vòng). */
const doi = (pts) => pts.map(([x, y]) => [2 * GIUA - x, y]).reverse();

/**
 * Một mảng băng: tô đặc màu `mau`, mép ngoài 1 điểm: cạnh quay về phía đèn (trên-trái) sáng, cạnh khuất sẫm; thêm vệt sáng chéo
 * mảnh trong lòng mảng lớn để ra chất trong.
 */
function mang(n, pts, mau) {
  n.da(pts, mau);
  // chiều vòng: diện tích có dấu
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    a += x0 * y1 - x1 * y0;
  }
  const s = a > 0 ? 1 : -1;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const l = Math.hypot(dx, dy) || 1;
    // pháp tuyến ngoài
    const nx = (s * dy) / l;
    const ny = (-s * dx) / l;
    const huong = -nx * 0.6 - ny * 0.8;
    let c = huong > 0.35 ? P.bangSang : huong < -0.3 ? P.vien : mix(mau, P.vien, 0.55);
    // cạnh nằm trên trục giữa thân là chỗ GHÉP hai nửa, không phải mép ngoài: chỉ một nét sẫm nhẹ
    if (Math.abs(x0 - GIUA) < 0.01 && Math.abs(x1 - GIUA) < 0.01) c = mix(mau, P.vien, 0.3);
    for (let t = 0; t <= l; t += 0.5) n.set(x0 + (dx * t) / l, y0 + (dy * t) / l, c);
  }
  // mảng lớn: một đường cắt mặt từ đỉnh đầu tới giữa cạnh đối diện, nửa phía đèn sáng hơn một bậc (chất tinh thể)
  if (Math.abs(a) > 120 && pts.length >= 4) {
    const [px, py] = pts[0];
    const k = Math.floor(pts.length / 2);
    const [qx, qy] = pts[k];
    const [rx, ry] = pts[(k + 1) % pts.length];
    const mx = (qx + rx) / 2;
    const my = (qy + ry) / 2;
    const l = Math.hypot(mx - px, my - py);
    for (let t = 1; t < l - 1; t += 0.5)
      n.set(px + ((mx - px) * t) / l, py + ((my - py) * t) / l, mix(mau, P.bangSang, 0.45));
  }
}

/** Mảng đôi: bên trái (phía đèn) dùng `trai`, bản đối xứng bên phải dùng `phai`. */
function cap(n, pts, trai, phai) {
  mang(n, pts, trai);
  mang(n, doi(pts), phai);
}

/** Cụm băng nhọn mọc từ mặt đất (`x`, `y`): vài lăng trụ dựng nghiêng, mặt trái sáng / phải sẫm. */
function cumBang(n, seed, x, y, co) {
  const r = rng(seed);
  const so = 3 + Math.floor(r() * 3);
  for (let i = 0; i < so; i++) {
    const g = -Math.PI / 2 + (i - (so - 1) / 2) * 0.32 + (r() - 0.5) * 0.25;
    const dai = co * (0.6 + r() * 0.8);
    const rong = Math.max(1.5, co * 0.22);
    const bx = x + (i - (so - 1) / 2) * rong * 1.2;
    const cs = Math.cos(g);
    const sn = Math.sin(g);
    const pts = [
      [bx - sn * rong, y + cs * rong],
      [bx + cs * dai, y + sn * dai],
      [bx + sn * rong, y - cs * rong],
    ];
    mang(n, pts, i % 2 ? P.bangVua : P.bang);
  }
}

export function theHanVuong() {
  const n = new Nen(W, H);
  const MAT_HO = 142;
  n.troi([
    [0, P.troi0],
    [0.35, P.troi1],
    [0.62, P.troi2],
    [1, P.troi2],
  ]);
  // quầng sáng lạnh sau đầu khổng lồ (nắng lọt qua mây bão)
  n.trang(GIUA, 46, 1, { mau: P.troi2, quang: P.quang, quangR: 62, quangA: 0.6 });
  // vách núi tuyết hai bên + rặng xa
  n.nui(HAT + 1, {
    y: 128,
    cao: 40,
    buoc: 30,
    mau: P.nuiXa,
    vien: P.tuyet,
    chan: P.troi2,
    nhon: 0.6,
  });
  const rk = rng(HAT + 11);
  const kheTuyet = Array.from({ length: W }, () => rk());
  const kheDai = Array.from({ length: W }, () => rk());
  for (const [x0, x1, dinh, ben] of [
    [0, 56, 52, -1],
    [124, 180, 66, 1],
  ]) {
    for (let x = x0; x < x1; x++) {
      // vách dốc về phía giữa
      const t = ben < 0 ? (x - x0) / (x1 - x0) : (x1 - x) / (x1 - x0);
      const top = Math.round(dinh + t * t * (MAT_HO - dinh - 4) + Math.sin(x * 0.5) * 1.5);
      for (let y = top; y < MAT_HO; y++) {
        const sau = y - top;
        // phần trên phủ tuyết, sườn đá lam sẫm có sọc tuyết
        let c = sau < 3 + kheTuyet[x] * 4 ? P.tuyet : P.nuiGan;
        // khe tuyết dọc chảy từ mép vách xuống
        if (c === P.nuiGan && kheTuyet[x] > 0.78 && sau < 8 + kheDai[x] * 30)
          c = mix(P.nuiGan, P.tuyet, 0.6);
        if (c === P.nuiGan && bayer(x, y) < 0.1) c = mix(P.nuiGan, P.vien, 0.4);
        if (ben > 0 && c === P.nuiGan) c = mix(c, P.vien, 0.25);
        n.set(x, y, c);
      }
    }
  }
  n.suong(HAT + 2, { y: 132, day: 10, mau: P.troi2, dac: 0.7 });

  // ===== người khổng lồ băng (vẽ từ sau ra trước) =====
  const truoc = Uint8Array.from(n.s.data); // cảnh trước khi vẽ thân: để dò mặt nạ thân
  // vương miện: gai băng toả quanh đỉnh đầu (gai giữa cao nhất)
  for (const [dx, cao, rong] of [
    [0, 30, 4],
    [-6, 22, 3.5],
    [6, 22, 3.5],
    [-11, 15, 3],
    [11, 15, 3],
    [-15, 9, 2.5],
    [15, 9, 2.5],
  ])
    mang(
      n,
      [
        [GIUA + dx - rong, 42],
        [GIUA + dx * 1.25, 42 - cao],
        [GIUA + dx + rong, 42],
      ],
      dx < 0 ? P.bang : dx > 0 ? P.bangVua : P.bangSang,
    );
  // chân: đùi + cẳng + bàn
  cap(
    n,
    [
      [73, 104],
      [GIUA - 1, 106],
      [86, 128],
      [72, 127],
    ],
    P.bangVua,
    P.bangToi,
  );
  cap(
    n,
    [
      [72, 127],
      [86, 128],
      [85, 146],
      [71, 146],
    ],
    P.bang,
    P.bangToi,
  );
  cap(
    n,
    [
      [67, 146],
      [86, 146],
      [87, 151],
      [64, 151],
    ],
    P.bangToi,
    P.bangSau,
  );
  // tay: cánh tay trên + cẳng tay + bàn tay vuốt
  cap(
    n,
    [
      [56, 68],
      [70, 72],
      [62, 98],
      [50, 95],
    ],
    P.bang,
    P.bangToi,
  );
  cap(
    n,
    [
      [50, 95],
      [62, 98],
      [60, 118],
      [45, 117],
    ],
    P.bangVua,
    P.bangSau,
  );
  for (const [dx, dai] of [
    [0, 11],
    [4, 13],
    [8, 10],
  ])
    cap(
      n,
      [
        [45 + dx * 1.3, 117],
        [48.5 + dx * 1.3, 117.5],
        [45 + dx * 1.3 - 1, 117 + dai],
      ],
      P.bangSang,
      P.bangVua,
    );
  // gai băng ở khuỷu tay và gối
  cap(
    n,
    [
      [51, 92],
      [40, 86],
      [53, 99],
    ],
    P.bangSang,
    P.bangVua,
  );
  cap(
    n,
    [
      [73, 124],
      [66, 118],
      [74, 130],
    ],
    P.bang,
    P.bangToi,
  );
  // hông
  cap(
    n,
    [
      [78, 94],
      [GIUA, 94],
      [GIUA, 108],
      [72, 106],
    ],
    P.bangVua,
    P.bangToi,
  );
  // ngực: hai mảng lớn mỗi bên + bụng
  cap(
    n,
    [
      [64, 62],
      [GIUA, 60],
      [GIUA, 80],
      [72, 80],
    ],
    P.bang,
    P.bangVua,
  );
  cap(
    n,
    [
      [72, 80],
      [GIUA, 80],
      [GIUA, 95],
      [78, 95],
    ],
    P.bangVua,
    P.bangToi,
  );
  // giáp vai: khối gai lớn
  cap(
    n,
    [
      [48, 70],
      [52, 56],
      [66, 52],
      [78, 58],
      [70, 72],
      [54, 76],
    ],
    P.bangSang,
    P.bang,
  );
  for (const [x, y, cao] of [
    [53, 57, 16],
    [61, 54, 12],
    [48, 66, 9],
    [69, 54, 7],
  ])
    cap(
      n,
      [
        [x - 3, y + 2],
        [x - 2, y - cao],
        [x + 3, y + 1],
      ],
      P.bang,
      P.bangVua,
    );
  // đầu: mặt nạ băng cắt mặt
  cap(
    n,
    [
      [80, 41],
      [GIUA, 38],
      [GIUA, 62],
      [85, 60],
      [79, 52],
    ],
    P.bang,
    P.bangToi,
  );
  // sống mũi / cằm nhọn
  mang(
    n,
    [
      [GIUA - 2, 50],
      [GIUA + 2, 50],
      [GIUA, 60],
    ],
    P.bangSang,
  );
  // mắt phát sáng + quầng
  for (const ex of [GIUA - 5, GIUA + 3]) {
    for (let yy = -3; yy <= 3; yy++)
      for (let xx = -4; xx <= 5; xx++)
        if (bayer(ex + xx, 49 + yy) < 0.35 * (1 - Math.hypot(xx / 5, yy / 3)))
          n.phu(ex + xx, 49 + yy, P.sang, 0.6);
    n.chunhat(ex, 48, 3, 2, P.sang);
    n.set(ex + 1, 48, P.loi);
  }
  // lõi ngực: thoi sáng có quầng (hàn khí)
  for (let yy = -10; yy <= 10; yy++)
    for (let xx = -10; xx <= 10; xx++) {
      const d = (Math.abs(xx) + Math.abs(yy)) / 10;
      if (d < 1 && bayer(GIUA + xx, 76 + yy) < (1 - d) * 0.6)
        n.phu(GIUA + xx, 76 + yy, P.sang, 0.5);
    }
  mang(
    n,
    [
      [GIUA, 70],
      [GIUA + 4, 76],
      [GIUA, 82],
      [GIUA - 4, 76],
    ],
    P.sang,
  );
  n.set(GIUA, 75, P.loi);
  n.set(GIUA, 76, P.loi);

  // góp ý B (#2402): thân chìm vào nền -> tách bằng viền ngoài sẫm bao quanh cả thân + quầng hàn khí sáng sát ngoài viền
  const than = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++)
    if ([0, 1, 2].some((k) => n.s.data[i * 4 + k] !== truoc[i * 4 + k])) than[i] = 1;
  const gan = (x, y, R) => {
    let d = 99;
    for (let yy = -R; yy <= R; yy++)
      for (let xx = -R; xx <= R; xx++) {
        const X = x + xx;
        const Y = y + yy;
        if (X >= 0 && Y >= 0 && X < W && Y < H && than[Y * W + X])
          d = Math.min(d, Math.hypot(xx, yy));
      }
    return d;
  };
  for (let y = 0; y < MAT_HO + 9; y++)
    for (let x = 0; x < W; x++) {
      if (than[y * W + x]) continue;
      const d = gan(x, y, 7);
      if (d < 1.5) n.set(x, y, P.vien);
      else if (d < 7) {
        // quầng tắt dần từ hông xuống mặt hồ: thân ĐỨNG trên hồ, không nổi như nhãn dán (góp ý B ở #2494)
        const k = Math.min(1, Math.max(0, (MAT_HO - 4 - y) / 52));
        n.phu(x, y, P.quang, 0.5 * k * (1 - (d - 1.5) / 5.5));
      }
    }

  // cụm băng nhọn quanh chân
  cumBang(n, HAT + 3, 62, 150, 14);
  cumBang(n, HAT + 4, 118, 150, 16);
  cumBang(n, HAT + 5, 40, 146, 9);
  cumBang(n, HAT + 6, 142, 146, 10);
  // hồ băng: phản chiếu mờ, vệt nứt sáng
  n.nuoc(HAT + 7, { y0: MAT_HO + 9, mau: P.ho, tron: 0.55, gon: P.bangSang, soGon: 24 });
  const r = rng(HAT + 8);
  for (let i = 0; i < 7; i++) {
    let x = r() * W;
    let y = MAT_HO + 12 + r() * 24;
    for (let k = 0; k < 14 + r() * 16; k++) {
      x += 1;
      y += (r() - 0.5) * 1.4;
      n.set(x, y, P.bangSang);
    }
  }
  // tuyết bay chéo
  for (let i = 0; i < 70; i++) {
    const x = r() * W;
    const y = r() * (MAT_HO + 4);
    n.set(x, y, P.tuyet);
    if (r() < 0.4) n.set(x - 1, y - 1, mix(P.tuyet, P.troi1, 0.5));
  }
  n.gonMau(12);
  return n.s;
}
