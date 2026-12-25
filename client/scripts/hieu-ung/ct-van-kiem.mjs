// Hiệu ứng CHIÊU TRÙM lô 11 (#2894, mục 100.4): bốn chiêu của Vạn Kiếm Oán Hồn (kiếm cổ thép lạnh gỉ đỏ, oán khí xanh nhạt). Không vẽ thân trùm.
import { Man, bam, cong, cung, doi, net, nhieu } from "./but.mjs";
import { manh, the, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const O = {
  trang: 0xf0fffc,
  sang: 0xa8ecec,
  vua: 0x58b0c0,
  than: 0x2c6880,
  toi: 0x183c54,
  vien: 0x081824,
};
/** Ba thanh kiếm cổ khác nhau: thép sáng, thép gỉ, đồng xanh. */
const KIEM = [
  { sang: 0xffffff, giua: 0x88a8c0, toi: 0xa8bccc, chan: 0xc89840, chuoi: 0x50303c },
  { sang: 0xe8d8cc, giua: 0x8c4c38, toi: 0xa88474, chan: 0x70584c, chuoi: 0x382420 },
  { sang: 0xd4f4e8, giua: 0x3c8078, toi: 0x78b0a0, chan: 0xd8b058, chuoi: 0x284850 },
];
/** Kiếm có viền tối để tách khỏi nền sáng. */
function kiem(m, x, y, g, L, r, i, a = 255) {
  const VIEN = { sang: O.vien, giua: O.vien, toi: O.vien, chan: O.vien, chuoi: O.vien };
  m.kiem(...doi(x, y, g, 1.4), g, L + 2.8, r + 1.1, VIEN, a);
  m.kiem(x, y, g, L, r, KIEM[i % 3], a);
}

/** CT-71 Kiếm Khí Tung Hoành: hai vệt kiếm khí dọc chạy hết đường, rồi các nhát ngang chém nối tiếp cắt đường thành bàn cờ. */
function tungHoanh(k) {
  const m = new Man(250, 56);
  const [nx, ny] = [4, 28];
  const mo = [1, 1, 1, 1, 1, 0.95, 0.5, 0.22][k];
  const toi = [80, 170, 240, 240, 240, 240, 240, 240][k];
  m.to((x, y) => {
    const dy = abs(y - ny);
    if (x < nx || x > nx + toi || dy > 23.5) return null;
    // ô bàn cờ sáng tối theo nhát đã chém
    const cot = Math.floor((x - nx) / 30);
    const chem = cot < (k - 1) * 2 + 1;
    const o = (cot + (y > ny + 8 ? 2 : y > ny - 8 ? 1 : 0)) % 2;
    return [chem && o ? O.vua : O.toi, (chem ? 88 : 62) * mo];
  });
  const B = [
    [0.62, O.trang, 255],
    [0.3, O.sang, 235],
    [0, O.than, 118],
  ];
  // hai nhát dọc, mỗi nhát kéo theo mũi kiếm
  for (const s of [-1, 1]) {
    const x1 = nx + toi - (s > 0 && k < 2 ? 22 : 0);
    net(m, [[nx + 2, ny + s * 8], [x1, ny + s * 8]], (t) => 0.5 + 1.7 * min(1, (1 - t) * 14 + 0.25), B, mo); // prettier-ignore
    if (k < 2) kiem(m, x1 + 6, ny + s * 8, 0, 34, 2.6, s > 0 ? 0 : 2);
  }
  // nhát ngang: xen kẽ chém xuống / chém lên, quá mép ô một chút
  for (let i = 0; i < 8; i++) {
    const q = (k - 1) * 2 - i;
    if (q < 0) continue;
    const x = nx + 15 + i * 30;
    const s = i % 2 ? 1 : -1;
    const day = q < 2 ? 3 : 1.5;
    net(m, [[x - s * 5, ny - 23], [x + s * 5, ny + 23]], (t) => 0.4 + day * sin(PI * t) ** 0.6, B, mo); // prettier-ignore
    if (q < 2) kiem(m, x + 5, ny + s * 24, s * (PI / 2) - 0.2, 26, 2.2, i, 255 * mo);
    if (q >= 1 && q < 5)
      for (let j = 0; j < 3; j++)
        manh(m, x + (bam(i, j) - 0.5) * 22, ny + (bam(i, j + 5) - 0.5) * 38, 2.4, i + j + k, [O.trang, O.vua, O.vien], 255 * mo); // prettier-ignore
  }
  for (let y = 0; y < 56; y++)
    for (let x = 0; x < 250; x++)
      if (abs(y + 0.5 - ny) > 24.9 || x > nx + 243) m.data[(y * 250 + x) * 4 + 3] = 0;
  return m;
}

/** CT-72 Vạn Kiếm Quy Tông: hai vòng kiếm cổ chĩa mũi vào trong, treo lơ lửng rồi cùng lao về vành trong, cắm sát nhau thành đài kiếm. */
function quyTong(k) {
  const m = new Man(232, 232);
  const n = 116;
  const mo = [0.85, 1, 1, 1, 0.9, 0.34][k];
  m.to((x, y) => {
    const d = hypot(x - n, y - n);
    if (d < 32 || d > 113) return null;
    const g = atan2(y - n, x - n);
    if (d > 111 || d < 33.6) return [O.sang, 170 * mo];
    // tia hút vào trong
    const t = nhieu(((g + PI) / TAU) * 60, d * 0.06 + k * 0.9, 4);
    return [t > 0.66 ? O.vua : O.toi, (t > 0.66 ? 112 : 64) * mo];
  });
  const mui = (vong) => (vong ? [96, 92, 78, 44, 33, 33][k] : [62, 60, 44, 33, 33, 33][k]); // bán kính mũi kiếm
  for (const vong of [1, 0]) {
    const so = vong ? 18 : 12;
    for (let i = 0; i < so; i++) {
      const g = (i / so) * TAU + (vong ? 0.17 : 0.05) + [0, 0.05, 0.1, 0.1, 0.1, 0.1][k];
      const r = mui(vong);
      const L = vong ? 17 : 24;
      if (k >= 2 && k <= 3)
        net(m, [doi(n, n, g, r + L), doi(n, n, g, min(111, r + L + 26))], (t) => 1.8 * (1 - t) + 0.3, [[0.4, O.trang, 235], [0, O.sang, 200]], mo); // prettier-ignore
      kiem(m, ...doi(n, n, g, r), g + PI, L, vong ? 1.9 : 2.3, i + vong, 255 * mo);
    }
  }
  // cắm xong: kiếm khí dội ngược ra thành hoa
  if (k >= 4)
    for (let i = 0; i < 15; i++) {
      const g = (i / 15) * TAU + 0.12;
      const r = 62 + (k - 4) * 14;
      net(m, [doi(n, n, g, r), doi(n, n, g, min(111, r + 38))], (t) => 3.2 * sin(PI * t) + 0.3, [[0.6, O.trang, 250], [0.2, O.sang, 235], [0, O.than, 200]], mo); // prettier-ignore
    }
  for (let y = 0; y < 232; y++)
    for (let x = 0; x < 232; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 30.7 || d > 114.5) m.data[(y * 232 + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-73 Oán Niệm Triền Thân: vũng sương lạnh, một gương mặt oán hờn há miệng chìm nổi giữa vũng, tóc oán niệm toả ra quấn lượn. */
function oanNiem(k) {
  const m = new Man(140, 140);
  const n = 70;
  const R = [30, 56, 67, 67, 67, 67, 66, 64][k];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.7, 0.3][k];
  const p = ((k - 2) / 4) * TAU;
  m.to((x, y) => {
    const g = atan2(y - n, x - n);
    const d = hypot(x - n, y - n) / (R - 2.5 + 2.5 * sin(g * 8 + sin(p + g)));
    if (d > 1) return null;
    if (d > 0.955) return [O.trang, 220 * mo];
    const s = nhieu(x * 0.07 + 3 + cos(p) * 0.35, y * 0.07 + 3 + sin(p) * 0.35, 3);
    return [s > 0.62 ? O.vua : s > 0.4 ? O.than : O.toi, 110 * mo];
  });
  // tóc oán niệm: mười hai lọn lượn từ gương mặt ra mép vũng
  const len = [0.3, 0.75, 1, 1, 1, 1, 1, 1][k];
  for (let i = 0; i < 12; i++) {
    const g0 = (i / 12) * TAU + 0.13;
    const L = Array.from({ length: 41 }, (_, j) => {
      const t = (j / 40) * len;
      return doi(n, n, g0 + 0.34 * t * sin(t * 5 - p + i * 1.7) + t * 0.35, 23 + (R - 27) * t);
    });
    net(m, L, (t) => 2.5 * (1 - t) + 0.5, [[0, O.vien, 205]], mo);
    net(m, L.slice(3), (t) => 0.9 * (1 - t) + 0.2, [[0, O.sang, 215]], mo);
  }
  // gương mặt: trán rộng cằm nhọn, hốc mắt xếch, miệng há dài dần theo nhịp than
  const ha = 0.75 + 0.25 * sin(p);
  const co = [0.6, 0.85, 1, 1, 1, 1, 1, 1][k];
  m.to((x, y) => {
    const [u, v] = [(x - n) / co, (y - n) / co];
    const w = v < 0 ? 19 * (1 - (v / 25) ** 2) ** 0.5 : 19 * (1 - (v / 27) ** 1.7);
    if (abs(v) > 26 || !(abs(u) < w)) return null;
    if (w - abs(u) < 1.5) return [O.sang, 235 * mo];
    const mx = abs(u) - 8.5;
    if (((mx * 0.95 + (v + 6) * 0.3) / 5.4) ** 2 + (((v + 6) * 0.95 - mx * 0.3) / 3.7) ** 2 < 1)
      return hypot(mx, v + 5) < 1.3 ? [O.trang, 255 * mo] : [O.vien, 235 * mo];
    if ((u / (4.4 + ha)) ** 2 + ((v - 13) / (8 * ha)) ** 2 < 1) return [O.vien, 235 * mo];
    // vệt lệ
    if (abs(mx + 0.5) < 0.9 && v > -1 && v < 13) return [O.trang, 210 * mo];
    return [u < -5 ? O.trang : v > 6 ? O.vua : O.sang, 72 * mo];
  });
  return xenTron(m, [n, n], 67.5);
}

/** CT-74 Vạn Kiếm Tàng Hồn: bảy thanh kiếm cổ dựng mũi xuống đất vây thân, nhấp nhô so le, tơ hồn nối chuôi kiếm thành vòng. */
function tangHon(k) {
  const m = new Man(116, 116);
  const [nx, ny] = [58, 62];
  const mo = [0.85, 1, 1, 1, 1, 1, 0.72, 0.3][k];
  const p = ((k - 2) / 4) * TAU;
  const roi = [-20, -7, 0, 0, 0, 0, 0, 0][k];
  net(m, cung(nx, ny + 30, 45, 15, 0, TAU), () => 1.4, [[0.3, O.sang, 215], [0, O.than, 170]], mo); // prettier-ignore
  const ds = Array.from({ length: 7 }, (_, i) => {
    const g = (i / 7) * TAU + PI / 2 + PI / 7; // hai kiếm trước chừa giữa thân trùm
    return {
      i,
      x: nx + cos(g) * 45,
      y: ny + 30 + sin(g) * 15,
      s: sin(g),
      nh: 3 * sin(p + i * 1.8) + roi,
    };
  });
  // tơ hồn nối chuôi: võng, đốm sáng chạy theo
  const chuoi = (d) => [d.x, d.y + d.nh - 42 - d.s * 3];
  const to = (truoc) => {
    for (const [i, d] of ds.entries()) {
      const e = ds[(i + 1) % 7];
      if (d.s + e.s > 0.2 !== truoc || k < 1) continue;
      const [a, b] = [chuoi(d), chuoi(e)];
      const L = cong(a, [(a[0] + b[0]) / 2, max(a[1], b[1]) + 9], b, undefined, 24);
      net(m, L, () => 0.9, [[0, O.sang, 215]], mo);
      m.sao(...L[(i * 5 + (((k - 2) % 4) + 4) * 6) % 24], 2, O.sang, O.trang, 250 * mo);
    }
  };
  to(false);
  for (const d of [...ds].sort((a, b) => a.y - b.y)) {
    const L = 44 + d.s * 3;
    kiem(m, d.x, d.y + d.nh, PI / 2, L, 3.4, d.i, 255 * mo);
    // khe đất sáng dưới mũi
    net(m, [[d.x - 5, d.y + 1], [d.x + 5, d.y + 1]], () => 1, [[0, O.trang, 230]], mo); // prettier-ignore
  }
  to(true);
  return m;
}

const VK = "van_kiem_oan_hon";
const TEN = "Vạn Kiếm Oán Hồn";
export const CT_VAN_KIEM = {
  "CT-71": the(VK, "kiem_khi_tung_hoanh", 250, 56, 8, [4, 28], tungHoanh, `${TEN}: Kiếm Khí Tung Hoành (line)`, "hai vệt kiếm khí dọc chạy hết đường, rồi các nhát ngang chém nối tiếp cắt đường thành bàn cờ (vẽ nửa cỡ)", { ti_le: 2 }), // prettier-ignore
  "CT-72": the(VK, "van_kiem_quy_tong", 232, 232, 6, [116, 116], quyTong, `${TEN}: Vạn Kiếm Quy Tông (ring)`, "hai vòng kiếm cổ chĩa mũi vào trong cùng lao về cắm sát nhau, kiếm khí dội ngược ra (vẽ nửa cỡ)", { ti_le: 2 }), // prettier-ignore
  "CT-73": the(VK, "oan_niem_trien_than", 140, 140, 8, [70, 70], oanNiem, `${TEN}: Oán Niệm Triền Thân (pool)`, "vũng sương lạnh, gương mặt oán hờn há miệng giữa vũng, tóc oán niệm toả ra quấn lượn", { pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-74": the(VK, "van_kiem_tang_hon", 116, 116, 8, [58, 62], tangHon, `${TEN}: Vạn Kiếm Tàng Hồn (buff)`, "bảy kiếm cổ dựng mũi xuống đất vây thân, nhấp nhô so le, tơ hồn nối chuôi kiếm thành vòng", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
};
