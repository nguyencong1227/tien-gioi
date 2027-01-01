// Ba trận pháp đợt đầu (QUYET_DINH_M3 mục 121 B5, #3508): tụ linh, hộ trận, khốn trận và icon trận bàn. CHỜ người dùng duyệt: game chỉ đọc `banDo` (icon trận bàn, `vat-pham-tu-lam/tran-ban.mjs`), hình trận chưa vào `client/public/`.
// Trận là NÉT KHẮC xuống đất, không tô kín: nền lộ ra giữa các nét, khác vùng báo đòn (đỏ, tô kín) và vùng chiêu (đĩa / hồ tô kín). Ba dáng khác hẳn: hoa xoáy, vòng khiên bốn cung, lưới xích sáu cạnh.
// Cỡ thật 1:1. `lopDat` là lớp sát đất (dưới mọi thân); cọc, đá là vật rời xếp theo chân để người đứng trước che được.
import { bam, Tranh } from "../canh-quan/net.mjs";
import { vien } from "../ky-canh/net-chung.mjs";

const { abs, cos, floor, hypot, max, min, PI, round, sin } = Math;
const TAU = PI * 2;
/** Vùng tác dụng là hình TRÒN bán kính này (px thế giới), đúng `TRAN_RADIUS_PX` ở `shared/`: nét mép nằm ngay trên rìa vùng. */
export const BAN_KINH = 88;
export const KHUNG = { w: 208, h: 192, cx: 104, cy: 96 };
export const LOAI = ["tu_linh", "ho_tran", "khon_tran"];
/** Các pha: lúc đặt, nhịp sống (lặp), sắp hết hạn (lặp nhấp nháy). */
export const PHA = { dat: 4, song: 8, tan: 4 };

const RANH = 0x2e241c;
const VIEN = 0x1e1a22;
const SANG = {
  tu_linh: [0x2ca8a0, 0x64e4d0, 0xb4fff0, 0xffffff],
  ho_tran: [0xc08420, 0xf4b838, 0xffe078, 0xfffbe0],
  khon_tran: [0x6c44b8, 0x9c70e8, 0xccacff, 0xf8f0ff],
};
const NGOC = [0x14503f, 0x22805f, 0x46b488, 0x90e4b8, 0xe4fff0];
const DONG = [0x4a3010, 0x7e5418, 0xb88428, 0xe8bc50, 0xfff0b0];
const SAT = [0x2c2838, 0x4a4660, 0x767090, 0xaca8c4, 0xe0dcf0];
const kep = (v, a = 0, b = 1) => max(a, min(b, v));

/** Mọi nét của một trận: { p: t -> [x, y] trong mặt trận, n: số bước, m: mốc gần / xa tâm 0..1 }, t đi từ NGOÀI vào TÂM. */
function netCua(loai) {
  const ds = [];
  const them = (n, p, o = {}) => ds.push({ n, p, ...o });
  if (loai === "tu_linh") {
    for (let i = 0; i < 5; i++) {
      const g = -PI / 2 + (i / 5) * TAU;
      // dòng chính cuộn vào tâm, hai dòng phụ mảnh hai bên thành cánh hoa
      for (const [l, r0, r1, q] of [[0, 84, 17, 1.25], [0.34, 66, 26, 0.95], [-0.3, 74, 34, 0.8]]) them(110, (t) => {
          const r = r0 + (r1 - r0) * t;
          const a = g + l + q * t * t;
          return [r * cos(a), r * sin(a)];
        }, { phu: l !== 0 }); // prettier-ignore
    }
  } else if (loai === "ho_tran") {
    // hai vòng khiên bốn cung, đứt ở bốn chỗ cắm cọc; giữa là hoa bốn cánh. Khung vuông thì ra khung giường
    for (const [R, bo] of [[87, 0], [70, 1]]) for (let c = 0; c < 4; c++) them(130, (t) => {
          const g = (c * PI) / 2 + (t * 2 - 1) * (bo ? 0.7 : 0.66);
          return [R * cos(g), R * sin(g)];
        }, { vong: true, phu: bo === 1 }); // prettier-ignore
    for (let i = 0; i < 4; i++) {
      const g = PI / 4 + (i / 4) * TAU;
      for (const h of [-1, 1]) them(60, (t) => {
          const r = 68 - 50 * t;
          const a = g + h * sin(t * PI) * 0.36;
          return [r * cos(a), r * sin(a)];
        }); // prettier-ignore
    }
  } else {
    // lưới: hai vòng dây sáu cạnh võng vào trong; xích vẽ riêng
    for (const [R, vo] of [[78, 12], [46, 7]]) for (let i = 0; i < 6; i++) them(floor(R), (t) => {
          const [a, b] = [(i / 6) * TAU, ((i + 1) / 6) * TAU];
          const k = 1 - (sin(t * PI) * vo) / R;
          return [R * k * (cos(a) * (1 - t) + cos(b) * t), R * k * (sin(a) * (1 - t) + sin(b) * t)];
        }, { vong: true, phu: R < 78 }); // prettier-ignore
  }
  // nét mép: vòng mảnh liền đúng rìa vùng tác dụng, để biết đã đứng trong trận chưa
  them(560, (t) => [BAN_KINH * cos(t * TAU), BAN_KINH * sin(t * TAU)], { phu: true, mep: true });
  return ds;
}
/** Sáu góc cắm cọc sắt của khốn trận. */
const gocKhon = (i) => [BAN_KINH * cos((i / 6) * TAU), BAN_KINH * sin((i / 6) * TAU)];

/**
 * Trạng thái một khung: `moc` 0..1 trận đã hiện tới đâu, `mo` 0..1 mức tàn (nét đứt), `nhip` pha chạy sáng 0..1, `toi` hệ số sáng.
 */
function trangThai(pha, k) {
  if (pha === "dat") return { moc: [0.12, 0.45, 0.8, 1][k], mo: 0, nhip: 0, toi: [1, 1.2, 1.4, 1.6][k] }; // prettier-ignore
  if (pha === "tan") return { moc: 1, mo: 0.62, nhip: k / PHA.tan, toi: k % 2 ? 0.35 : 0.8 };
  return { moc: 1, mo: 0, nhip: k / PHA.song, toi: 1 };
}

const chieu = (x, y) => [KHUNG.cx + x, KHUNG.cy + y];

/** Lớp sát đất: rãnh khắc sẫm rồi ánh linh lực chạy trong rãnh. */
export function lopDat(loai, pha, k) {
  const { moc, mo, nhip, toi } = trangThai(pha, k);
  const t = new Tranh(KHUNG.w, KHUNG.h);
  const S = SANG[loai];
  const ds = netCua(loai);
  const hien = (x, y) => moc === 1 || hypot(x, y) / 92 <= moc;
  const gay = (i, j) => mo > 0 && bam(i, floor(j / 7), 31) < mo;
  const quet = (ve) =>
    ds.forEach((d, i) => {
      for (let j = 0; j <= d.n; j += 0.5) {
        const [x, y] = d.p(j / d.n);
        if (hien(x, y)) ve(d, i, j, ...chieu(x, y));
      }
    });
  quet((d, i, j, x, y) => {
    for (const [a, b] of d.phu ? [[0, 0], [0, 1]] : [[-1, 0], [2, 0], [0, 1], [1, 1], [-1, 1], [2, 1], [0, 2], [1, 2], [0, -1], [1, -1]]) t.px(floor(x) + a, floor(y) + b, RANH, gay(i, j) ? 110 : d.phu ? 185 : 215); // prettier-ignore
  });
  quet((d, i, j, x, y) => {
    if (gay(i, j)) return;
    const o = j / d.n;
    // tụ linh, khốn: sáng chảy vào tâm; hộ trận: chạy vòng quanh
    const w = d.mep ? 0.2 : max(0, cos(TAU * (o * (d.vong ? 1 : 1.5) + (d.vong ? i * 0.25 : 0) - nhip))) ** 5; // prettier-ignore
    const s = (0.3 + w * 0.7) * toi;
    const c = S[kep(floor(s * 3.4), 0, 3)];
    const a = round(255 * kep((d.phu ? 0.7 : 0.9) + w * 0.4) * kep(0.35 + toi * 0.65));
    t.px(floor(x), floor(y), c, a);
    if (!d.phu) {
      t.px(floor(x) + 1, floor(y), c, a);
      if (w > 0.45) for (const q of [0, 1]) t.px(floor(x) + q, floor(y) + 1, c, a); // giọt sáng dày hơn nét
    }
  });
  if (loai === "ho_tran") vayRua(t, S, { hien, gay, nhip, toi });
  if (loai === "khon_tran") xich(t, S, { moc, mo, nhip, toi });
  return t.s;
}
/** Hộ trận: hàng vảy mai rùa thưa giữa hai khung, sáng lần lượt như khiên khép. */
function vayRua(t, S, { hien, gay, nhip, toi }) {
  for (let c = 0; c < 4; c++)
    for (let i = -4; i <= 4; i++) {
      const g = (c * PI) / 2 + i * 0.15;
      const [x, y] = [78.5 * cos(g), 78.5 * sin(g)];
      if (!hien(x, y) || gay(40 + c, i * 7 + 50)) continue;
      const w = max(0, cos(TAU * ((c * 9 + i + 4) / 36 - nhip))) ** 6 * toi;
      const [px, py] = chieu(x, y).map(round);
      const m = S[w > 0.6 ? 3 : w > 0.2 ? 2 : 1];
      const a = w > 0.2 ? 255 : 170;
      for (let q = -3; q <= 3; q++) for (let p = -4; p <= 4; p++) if (abs(p) + abs(q) * 1.4 <= 4.6) t.px(px + p, py + q, RANH, 170); // prettier-ignore
      for (const [p, q] of [[-3, 0], [-2, -1], [-1, -2], [0, -2], [1, -2], [2, -1], [3, 0], [2, 1], [1, 2], [0, 2], [-1, 2], [-2, 1]]) t.px(px + p, py + q, m, a); // prettier-ignore
      if (w > 0.2) for (let p = -1; p <= 1; p++) t.px(px + p, py, S[2], 190);
    }
}
/** Khốn trận: sáu sợi xích từ cọc vào tâm, mắt nằm và mắt đứng xen nhau. Tàn thì đứt từng đoạn. */
function xich(t, S, { moc, mo, nhip, toi }) {
  for (let i = 0; i < 6; i++) {
    const [gx, gy] = gocKhon(i);
    const cho = (o) => {
      const r = 1 - o * 0.82;
      const lech = sin(o * PI * 2.2 + i) * 4; // xích nằm chùng, không thẳng đơ
      return [...chieu(gx * r - (gy / BAN_KINH) * lech, gy * r + (gx / BAN_KINH) * lech), r];
    };
    const n = 2 * round((BAN_KINH * 0.82) / 11); // mắt cách nhau ~5,5 px trên màn hình
    for (let j = 0; j < n; j++) {
      const o = (j + 0.5) / n;
      const [x, y, r] = cho(o);
      if (r * 0.98 > moc || (mo && bam(i, j, 7) < mo * 0.55)) continue;
      const [x2, y2] = cho(o + 0.02);
      const g = Math.atan2(y2 - y, x2 - x);
      const w = max(0, cos(TAU * (o - nhip))) ** 4 * toi;
      const M = w > 0.35 ? S[3] : SAT[4];
      const N = w > 0.35 ? S[2] : SAT[3];
      // mắt nằm: vòng bầu dục hở lòng; mắt đứng: thanh ngắn xỏ qua hai mắt nằm
      const mat = new Map();
      const cam = (u, v) => {
        const [a, b] = [floor(x + u * cos(g) - v * sin(g)), floor(y + u * sin(g) + v * cos(g))];
        mat.set(`${a},${b}`, [a, b, v]);
      };
      if (j % 2) for (let u = -3; u <= 3; u += 0.5) cam(u, 0);
      else for (let q = 0; q < TAU; q += 0.2) cam(4 * cos(q), 2.6 * sin(q));
      for (const [a, b] of mat.values()) for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!mat.has(`${a + p},${b + q}`) && !(j % 2 && t.dac(a + p, b + q))) t.px(a + p, b + q, VIEN, 235); // prettier-ignore
      for (const [a, b] of mat.values()) t.px(a, b, b < y ? M : N);
    }
  }
}

// ------------------------------------------------------------------ VẬT DỰNG (trận nhãn, cọc, trận bàn)
const khoiDa = (t, cx, y0, y1, nua, R) => {
  for (let y = y0; y <= y1; y++) {
    const w = nua(y);
    for (let x = Math.ceil(cx - w); x < cx + w; x++) {
      const u = (x + 0.5 - cx) / w;
      t.px(x, y, R[kep(floor((0.62 - u * 0.5) * R.length), 0, R.length - 1)]);
    }
  }
};
/** Linh thạch xanh nửa chôn trong đất: tinh thể thấp. */
function linhThach(song) {
  const t = new Tranh(15, 17);
  khoiDa(t, 7.5, 3, 14, (y) => (y < 7 ? 1.2 + (y - 3) * 0.9 : 4.8 - max(0, y - 12) * 0.8), song ? NGOC : [0x26443c, 0x3c5c50, 0x587868, 0x80988a, 0xa8b8ac]); // prettier-ignore
  for (let y = 4; y < 13; y++) t.px(8, y, song ? NGOC[1] : 0x3c5c50);
  if (song) for (const [x, y] of [[5, 7], [5, 8], [6, 5]]) t.px(x, y, NGOC[4]); // prettier-ignore
  return vien(t, VIEN).s;
}
/** Khiên trấn: tấm khiên đồng cao, cắm thẳng xuống đất (mũi khuất trong đất). Có cọc bên dưới thì nhìn thành cái cúp. */
function cocTran(song, sang) {
  const t = new Tranh(21, 28);
  const R = song ? DONG : [0x3c3020, 0x5c4a30, 0x80694a, 0xa08c68, 0xc0b090];
  // vai lượn: giữa nhô, hai góc nhô; thân gần thẳng, dưới chỉ hơi thót
  const nua = (y) => 8.6 - max(0, y - 12) * 0.26;
  const dinh = (x) => 2 + abs(sin((abs(x - 10) / 9) * PI)) * 1.8;
  for (let y = 1; y <= 24; y++)
    for (let x = 0; x < 21; x++) {
      const d = min(nua(y) - abs(x - 10), y - dinh(x) + 1);
      if (d <= 0) continue;
      t.px(x, y, d < 1.9 ? R[x < 10 ? 4 : 3] : d < 2.8 ? R[0] : R[x < 9 ? 3 : x < 13 ? 2 : 1]);
    }
  for (const [a, b] of [[10, 8], [9, 9], [11, 9], [8, 10], [12, 10], [7, 11], [13, 11], [8, 12], [12, 12], [9, 13], [11, 13], [10, 14], [10, 11], [10, 17], [10, 19]]) t.px(a, b, song ? SANG.ho_tran[sang ? 3 : 2] : R[1]); // prettier-ignore
  // đất đùn quanh chân
  for (let y = 23; y <= 26; y++) for (let x = 1; x < 20; x++) if (abs(x - 10) < 9.4 - abs(y - 25) * 1.6 && (y > 23 || bam(x, y) > 0.5)) t.px(x, y, [0x4a3828, 0x6a5038, 0x8a6c4c][floor(bam(x, y, 3) * 3)]); // prettier-ignore
  return vien(t, VIEN).s;
}
/** Cọc sắt đóng nghiêng có khoen giữ xích. `h` nghiêng ra ngoài sang trái / phải. */
function cocSat(song, h, sang) {
  const t = new Tranh(19, 25);
  for (let y = 2; y <= 22; y++) {
    const x = 9 + h * (12 - y) * 0.26;
    const w = y < 5 ? 3.4 : 2.1 - max(0, y - 18) * 0.25;
    for (let a = floor(x - w); a <= x + w; a++) t.px(a, y, SAT[a < x - w * 0.3 ? 3 : a < x + w * 0.5 ? 2 : 1]);
  } // prettier-ignore
  const kx = round(9 + h * 0.6);
  for (const [a, b] of [[-3, 12], [-3, 13], [-2, 11], [-2, 14], [3, 12], [3, 13], [2, 11], [2, 14], [-1, 15], [0, 15], [1, 15]]) t.px(kx + a, b, song ? SANG.khon_tran[sang ? 3 : 2] : SAT[2]); // prettier-ignore
  return vien(t, VIEN).s;
}
/** Dấu khắc trên mặt trận bàn; vẽ tay để không thành hình giống chữ. */
const DAU = {
  tu_linh: ["...##....", "..#..##..", ".#.....#.", ".#..#..#.", ".#.#.#..#", ".#..##..#", "..#....#.", "...####.."],
  ho_tran: [".#######.", ".#.....#.", ".#.###.#.", ".#.###.#.", ".#..#..#.", "..#...#..", "...#.#...", "....#...."],
  khon_tran: ["##.....##", "#.#...#.#", ".##.#.##.", "...###...", "...###...", ".##.#.##.", "#.#...#.#", "##.....##"],
}; // prettier-ignore
const PHOI = { tu_linh: NGOC, ho_tran: DONG, khon_tran: SAT };

/** Icon trận bàn 24x24. Ba dáng phôi: ngọc tròn, đồng vuông vát góc, sắt sáu cạnh. */
export function banDo(loai) {
  const t = new Tranh(24, 24);
  const R = PHOI[loai];
  const trong = (x, y, r) => {
    const [a, b] = [abs(x - 11.5), abs(y - 10.5)];
    if (loai === "tu_linh") return hypot(a, b) <= r;
    if (loai === "ho_tran") return max(a, b) <= r - 0.6 && a + b <= r * 1.62;
    return a <= r && a * 0.5 + b * 0.87 <= r * 0.92;
  };
  const RR = loai === "khon_tran" ? 10 : 9.6;
  for (let d = 2; d >= 0; d--)
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        if (!trong(x, y - d, RR)) continue;
        if (d) t.px(x, y, R[0]);
        else if (!trong(x, y, RR - 1.6)) t.px(x, y, R[x + y < 20 ? 4 : x + y < 25 ? 3 : 1]);
        else t.px(x, y, R[trong(x + 1, y + 1, RR - 1.6) && !trong(x - 1, y - 1, RR - 1.6) ? 1 : 2]);
      }
  DAU[loai].forEach((h, b) =>
    [...h].forEach((c, a) => {
      if (c === "#") t.px(7 + a, 7 + b, SANG[loai][3]);
      else if (h[a - 1] === "#" || DAU[loai][b - 1]?.[a] === "#") t.px(7 + a, 7 + b, R[1]);
    }),
  );
  return vien(t, VIEN).s;
}
/** Trận bàn nằm trên đất ở tâm trận: icon ép dẹt, lúc sống thì dấu khắc sáng. */
export function banDat(loai, song = true) {
  const g = banDo(loai);
  const t = new Tranh(24, 17);
  for (let y = 0; y < 17; y++)
    for (let x = 0; x < 24; x++) {
      const b = min(23, round(y * 1.45));
      if (!g.alpha(x, b)) continue;
      const c = g.rgb(x, b);
      t.px(x, y, !song && c === SANG[loai][3] ? PHOI[loai][1] : c);
    }
  return t.s;
}

/** Vật dựng của một khung: [{ s, x, y, cao }], (x, y) là chân tính từ tâm trận (px màn hình), `cao` nâng khỏi đất. */
export function vatDung(loai, pha, k) {
  const { moc, nhip } = trangThai(pha, k);
  const song = !(pha === "tan" && k % 2);
  const ds = [
    { s: banDat(loai, song), x: 0, y: 8, cao: pha === "dat" && k === 0 ? 14 : 0, tam: true },
  ];
  if (moc < 0.8) return ds;
  // lúc đặt: cọc nhô dần khỏi đất
  const nho = moc < 1 ? 0.55 : 1;
  const them = (s, x, y) => {
    const cao = round(s.h * nho);
    ds.push({ s: cao === s.h ? s : cat(s, cao), x, y: y + 2, cao: 0 });
  };
  const sang = (i, n) => cos(TAU * (i / n - nhip)) > 0.6;
  if (loai === "tu_linh") for (let i = 0; i < 5; i++) them(linhThach(song), BAN_KINH * cos(-PI / 2 + (i / 5) * TAU), BAN_KINH * sin(-PI / 2 + (i / 5) * TAU)); // prettier-ignore
  if (loai === "ho_tran") for (const [i, [a, b]] of [[-1, -1], [1, -1], [1, 1], [-1, 1]].entries()) them(cocTran(song, sang(i, 4)), a * 62, b * 62); // prettier-ignore
  if (loai === "khon_tran") for (let i = 0; i < 6; i++) them(cocSat(song, Math.sign(round(gocKhon(i)[0])) || 1, sang(0, 1)), ...gocKhon(i)); // prettier-ignore
  return ds;
}
/** Giữ `cao` hàng trên cùng: phần dưới còn trong đất. */
function cat(s, cao) {
  const t = new Tranh(s.w, cao);
  t.s.blit(s, 0, 0);
  return t.s;
}
