// Nhà chính 6-7 ô của các trạm (QUYET_DINH_M3 mục 114 điểm 4): mỗi nơi MỘT nhà, dáng khác hẳn nhà thường của nơi đó.
// Cùng quy ước với `nha-vung.mjs`: nửa cỡ, trả `Tranh`, chân hình là GIỮA CẠNH ĐÁY, chặn `rong` x 3 ô dưới.
import { bam, tron } from "../canh-quan/net.mjs";
import { DA, DO, DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { bangNhu, chon, cuaSo, cuaVao, den, DEN, mai, O, phuTuyet, SAN, TUYET, VACH, van } from "./nha-vung.mjs"; // prettier-ignore
import { co, daXay, THEP, TUNG } from "./nha-vung-2.mjs";

const { abs, floor, hypot, max, min, round, sin } = Math;

/**
 * Trạm núi Hàn Vân: nền đá kè cao có thềm dốc, nhà gỗ tròn, giữa là ĐẦU HỒI TAM GIÁC lớn quay ra trước với cửa sổ tròn và bao lơn, tuyết dày hai sườn, ống khói đá.
 */
export function tramNui({ rong = 7, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 28, 146);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const nen = day - 18;
  const da = daXay(DA, hat + 4);
  hop(t, cx - nua, nen, cx + nua - 1, day, (x, y) => (y < nen + 3 ? TUYET[y === nen + 2 ? 1 : 3] : y === day ? DA[0] : da(x, y))); // prettier-ignore
  // hầm củi hai bên thềm
  for (const h of [-1, 1]) {
    const m = round(cx + h * nua * 0.62);
    for (let y = day - 12; y < day; y++)
      for (let x = m - 9; x < m + 9; x++) {
        const e = y > day - 6 ? abs(x + 0.5 - m) / 9 : hypot((x + 0.5 - m) / 9, (day - 6 - y) / 6);
        if (e >= 1) continue;
        const [p, q] = [(x + 90) % 4, (y + 90) % 4];
        t.px(x, y, e > 0.82 ? DA[4] : p === 0 || q === 0 ? MUC : TUNG[p === 1 && q === 1 ? 4 : 3]);
      }
  }
  const san = nen - 1;
  const y0 = san - 27;
  const [a, b] = [round(cx - nua + 3), round(cx + nua - 4)];
  const go = VACH.tron(TUNG);
  hop(t, a, y0, b, san, (x, y) => (y < y0 + 9 ? tron(go(x, y - y0), MUC, 0.45) : go(x, y - y0)));
  for (const x of [a - 2, b])
    for (let y = y0 + 2; y < san; y += 5) hop(t, x, y - 2, x + 2, y + 1, (p, q) => TUNG[p === x + 1 && q > y - 2 && q < y + 1 ? 4 : 2]); // prettier-ignore
  for (const h of [-1, 1])
    for (const k of [0.44, 0.76]) {
      const x = round(cx + h * nua * k) - 5;
      cuaSo(t, x, y0 + 11, 10, 8, TUNG, true);
      hop(t, x - 2, y0 + 20, x + 11, y0 + 20, TUYET[3]);
    }
  // ống khói sau mái
  const ok = round(cx + nua * 0.7);
  hop(t, ok - 6, y0 - 34, ok + 5, y0, (x, y) => (y < y0 - 31 ? TUYET[3] : x > ok + 1 ? tron(da(x, y), MUC, 0.3) : da(x, y))); // prettier-ignore
  // mái hai chái
  const yMai = y0 + 6;
  mai(t, { cx, nua: nua + 9, noc: nua * 0.9, yNoc: yMai - 25, yMai, mu: 1.5, venh: 5 }, phuTuyet(van([0x352a28, 0x574540, 0x7a6256, 0x9c8270, 0xbca48c]), 0.7)); // prettier-ignore
  bangNhu(t, cx, nua * 0.95, yMai + 1, hat);
  // đầu hồi: mặt ván dưới hai sườn tuyết
  const [dinh, r] = [y0 - 62, 37];
  const chan = y0 + 9;
  const van2 = VACH.dung(TUNG);
  for (let y = dinh - 5; y <= chan + 4; y++)
    for (let x = c - r - 12; x < c + r + 12; x++) {
      const dx = abs(x + 0.5 - cx);
      const e = ((y - dinh) / (chan - dinh)) * r - dx; // > 0 là trong mặt hồi
      if (e > 0 && y <= chan)
        t.px(x, y, e < 3 ? TUNG[e < 1.4 ? 0 : 1] : e < 6 ? tron(van2(x, y), MUC, 0.4) : van2(x, y)); // prettier-ignore
      else if (e > -3.2 && e <= 0) t.px(x, y, TUNG[e > -1.2 ? 2 : 4]);
      else if (e <= -3.2 && e > -10 - sin(y * 0.3 + (x < cx ? 0 : 2)) * 1.4 && y < chan + 1)
        t.px(x, y, e > -4.6 ? TUYET[0] : x < cx ? 0xffffff : TUYET[e > -7 ? 1 : 2]);
    }
  // xà ngang, cửa sổ tròn, bao lơn
  hop(t, c - 13, dinh + 26, c + 12, dinh + 28, (_x, y) => TUNG[y === dinh + 26 ? 4 : y === dinh + 28 ? 0 : 3]); // prettier-ignore
  const cs = dinh + 40;
  for (let y = cs - 9; y < cs + 9; y++)
    for (let x = c - 9; x < c + 9; x++) {
      const [u, v] = [x + 0.5 - cx, y + 0.5 - cs];
      const d = hypot(u, v);
      if (d < 8.8) t.px(x, y, d > 7 ? TUNG[u + v < 0 ? 4 : 1] : abs(u) < 0.8 || abs(v) < 0.8 || abs(d - 4.4) < 0.5 ? TUNG[1] : DEN[v > 1 ? 3 : 2]); // prettier-ignore
    }
  const bl = cs + 18;
  hop(t, c - 24, bl - 8, c + 23, bl, (x, y) => (y === bl - 8 ? TUYET[3] : y === bl - 7 ? TUNG[4] : y >= bl - 1 ? TUNG[bl - y] : (x - c + 90) % 5 < 2 ? TUNG[3] : tron(MUC, TUNG[1], 0.5))); // prettier-ignore
  // sừng nai trên đỉnh hồi
  for (const h of [-1, 1]) {
    t.net([[cx, dinh - 8], [cx + h * 7, dinh - 14], [cx + h * 8, dinh - 22]], 0xe8d8b8); // prettier-ignore
    t.net([[cx + h * 6, dinh - 13], [cx + h * 12, dinh - 18]], 0xc4ac88); // prettier-ignore
  }
  t.khoi([[cx, dinh - 7, 2.6]], () => 0xe8d8b8, { day: 2 });
  // cửa chính, đèn
  cuaVao(t, cx, san, TUNG, { rong: 8, cao: 17 });
  for (const h of [-1, 1]) den(t, c + h * 14 - (h > 0 ? 1 : 0), chan + 1);
  // thềm đá sáu bậc phủ tuyết
  for (let i = 0; i < 6; i++)
    hop(t, c - 12 - i, nen + i * 3, c + 11 + i, nen + i * 3 + 2, (_x, y) => (y === nen + i * 3 ? TUYET[3] : DA[y === nen + i * 3 + 1 ? 2 : 0])); // prettier-ignore
  hop(t, c - 17, day, c + 16, day, DA[1]);
  return vien(t, 0x1c2430);
}

/** Nhà hội chài Âm Sương: sàn trên cọc, mái là một CON THUYỀN LỚN úp ngược, sống thuyền làm nóc, hai mũi cong vểnh; biển cá gỗ, lưới phơi, đèn lam trên nóc. */
export function hoiChai({ rong = 7, hat = 1 } = {}) {
  const K = SAN.am_suong;
  const w = rong * O;
  const t = to(w + 34, 122);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const san = day - 13;
  hop(t, cx - nua + 2, san + 3, cx + nua - 3, day - 3, (x, y) => (y > day - 5 && bam(x >> 2, y) > 0.55 ? 0x35586a : 0x18222c)); // prettier-ignore
  for (let i = 0; i <= rong; i++) {
    const x = round(cx - nua + (i * (2 * nua - 3)) / rong);
    hop(t, x, san + 2, x + 2, day, (p, y) => (y > day - 3 ? tron(K.GO[1], 0x3c6c50, 0.5) : K.GO[p === x ? 3 : p === x + 1 ? 2 : 0])); // prettier-ignore
  }
  const [a, b] = [round(cx - nua + 5), round(cx + nua - 6)];
  const y0 = san - 28;
  const phen = VACH[K.vach](K.VACH);
  hop(t, a, y0, b, san - 1, (x, y) => (y < y0 + 10 ? tron(phen(x, y), MUC, 0.5) : phen(x, y)));
  for (const k of [-1, -0.62, -0.26, 0.26, 0.62, 1]) {
    const x = round(cx + k * (nua - 7));
    hop(t, x - 1, y0, x + 1, san - 1, (p) => K.GO[p < x ? 4 : p === x ? 2 : 0]);
  }
  for (const h of [-1, 1]) cuaSo(t, round(cx + h * (nua - 7) * 0.44) - 5, y0 + 13, 10, 8, K.GO, true); // prettier-ignore
  // cửa đôi rộng treo rèm
  cuaVao(t, cx, san - 1, K.GO, { rong: 10, cao: 19 });
  hop(t, c - 10, san - 20, c + 9, san - 14, (x, y) => ((x - c + 60) % 5 === 0 && y > san - 17 ? null : y === san - 20 ? 0x7cc0c8 : [0x1e5460, 0x2c7c8a][(x - c + 60) % 5 < 3 ? 1 : 0])); // prettier-ignore
  // sàn, lan can, thang rộng
  hop(t, cx - nua - 2, san, cx + nua + 1, san + 2, (x, y) => (y === san ? K.GO[4] : (x + 90) % 9 === 0 ? K.GO[0] : K.GO[y === san + 1 ? 2 : 1])); // prettier-ignore
  for (const [p, q] of [
    [round(cx - nua - 1), c - 14],
    [c + 13, round(cx + nua)],
  ]) {
    // prettier-ignore
    for (let x = p; x <= q; x += 5) hop(t, x, san - 7, x, san - 1, K.GO[2]);
    hop(t, p, san - 8, q, san - 7, (_x, y) => K.GO[y === san - 8 ? 4 : 1]);
    hop(t, p, san - 4, q, san - 4, K.GO[2]);
  }
  hop(t, c - 11, san, c + 10, day, (x, y) => (x < c - 9 || x > c + 8 ? K.GO[x < c ? 3 : 1] : [K.GO[4], K.GO[2], MUC, MUC][(y - san) % 4])); // prettier-ignore
  // mái thuyền úp: `u` dọc thân -1..1, `v` 0 = sống thuyền .. 1 = mạn
  const T = [0x2a2428, 0x4c3c38, 0x74584a, 0x9c7a60, 0xc8a884];
  const [R, cao] = [nua + 13, 45];
  const man = (u) => y0 + 7 - 9 * abs(u) ** 3; // mép mạn cong lên hai mũi
  const song = (u) => man(u) - cao * (1 - abs(u) ** 2.6) ** 0.62;
  for (let x = floor(cx - R); x <= cx + R; x++) {
    const u = (x + 0.5 - cx) / R;
    if (abs(u) >= 1) continue;
    const [m, s] = [man(u), song(u)];
    for (let y = round(s); y <= m; y++) {
      const v = (y - s) / max(1, m - s);
      const k = floor(v * 7); // bảy hàng ván mạn
      const f = v * 7 - k;
      if (y > m - 3) t.px(x, y, T[y > m - 1 ? 0 : y > m - 2 ? 2 : 4]);
      else if (f > 0.84) t.px(x, y, T[0]);
      else {
        const o = x + k * 11;
        const noi = (o + 400) % 27 === 0; // đầu ván giáp nhau
        const moi = bam(floor((o + 400) / 27), k, hat) > 0.86; // ván vá mới
        t.px(x, y, noi ? T[0] : chon(T, (moi ? 3.3 : 2.4) - v * 0.9 - u * 0.5 + (f < 0.2 ? 0.8 : 0) + (bam(x >> 2, y, 5) - 0.5) * 0.6)); // prettier-ignore
      }
    }
  }
  // sườn gông buộc dây vắt qua thân thuyền
  for (const k of [-0.56, 0.56])
    for (let i = 0; i < 3; i++) {
      const x = round(cx + k * R) + i;
      const u = (x + 0.5 - cx) / R;
      hop(t, x, round(song(u)) - 1, x, round(man(u)), (_x, y) => (i === 1 ? [0xe0cc98, 0xa88c5c][(y >> 1) % 2] : 0x6c5838)); // prettier-ignore
    }
  // rêu bám, sống thuyền
  for (let i = 0; i < 26; i++) {
    const x = round(cx + (bam(i, hat, 1) - 0.5) * R * 1.5);
    const u = (x + 0.5 - cx) / R;
    const y = round(song(u) + 4 + bam(i, hat, 2) * 14);
    if (t.dac(x + 2, y)) hop(t, x, y, x + 2, y, tron(T[2], 0x6f9a54, 0.6));
  }
  for (let x = floor(cx - R * 0.86); x <= cx + R * 0.86; x++) {
    const y = round(song((x + 0.5 - cx) / R));
    hop(t, x, y - 3, x, y, (_x, q) => T[q === y - 3 ? 4 : q === y ? 0 : 2]);
  }
  // hai mũi cong vểnh có mắt thuyền
  for (const h of [-1, 1]) {
    const x = cx + h * (R - 1);
    t.khoi([[x - h * 4, y0 - 2, 3, x + h * 1, y0 - 9, 2.4], [x + h * 1, y0 - 9, 2.4, x - h * 1, y0 - 17, 1.4]], (p) => T[(p - x) * h < -1 ? 3 : 2], { day: 2 }); // prettier-ignore
    const m = cx + h * R * 0.8;
    t.khoi([[m, y0 - 7, 3.4]], (p, q) => (hypot(p + 0.5 - m, q + 0.5 - y0 + 7) < 1.6 ? MUC : 0xf4f0dc), { day: 2 }); // prettier-ignore
  }
  // biển cá gỗ treo giữa mái, đèn lam trên nóc
  const yc = y0 - 13;
  for (const h of [-1, 1]) t.net([[cx + h * 9, yc - 3], [cx + h * 6, yc - 14]], 0xe0cc98); // prettier-ignore
  t.khoi([[cx - 9, yc, 5.4, cx + 5, yc, 3.6], [cx + 5, yc, 3.4, cx + 11, yc, 1.4]], (x, y, s) => ((x + y) % 4 === 0 && x > cx - 8 ? 0x4c94a0 : [0x2c6c7c, 0x5cb0b8, 0xa8e0dc][max(0, min(2, floor(s * 3)))]), { day: 4 }); // prettier-ignore
  for (const h of [-1, 1]) t.net([[cx + 11, yc], [cx + 16, yc + h * 5]], 0x5cb0b8); // prettier-ignore
  t.px(cx - 11, yc - 1, 0xffffff);
  t.px(cx - 10, yc - 1, MUC);
  const n = round(song(0)) - 3;
  hop(t, c - 1, n - 9, c, n, (x) => K.GO[x < c ? 4 : 1]);
  t.khoi([[cx, n - 13, 5]], (_x, _y, s) => [0x2c7c8a, 0x5cc0c8, 0xe0fff4][max(0, min(2, floor(s * 3.2)))], { day: 5 }); // prettier-ignore
  hop(t, c - 4, n - 19, c + 3, n - 18, (_x, y) => DONG[y === n - 19 ? 4 : 1]);
  for (const h of [-1, 1]) den(t, c + h * 15 - (h > 0 ? 1 : 0), y0 + 9, K.DEN);
  return vien(t, MUC);
}

/** Điện trại Hắc Phong: gỗ đen, hàng CỌC NHỌN trước vách, cổng đai sắt dưới đầu lâu trâu rừng, mái ván đè đá và xích, tháp phên chắn gió, cờ rách bạt về một phía. */
export function dienTrai({ rong = 6, hat = 1 } = {}) {
  const R = [0x1e1a1c, 0x382e2e, 0x574843, 0x7a6557, 0xa68c76];
  const w = rong * O;
  const t = to(w + 26, 136);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const [a, b] = [round(cx - nua), round(cx + nua - 1)];
  const y0 = day - 38;
  const g = VACH.dung(R);
  hop(t, a, y0, b, day, (x, y) => (y > day - 4 ? DA[(x + 90) % 9 === 0 ? 0 : y === day - 3 ? 3 : 1] : y < y0 + 12 ? tron(g(x, y), MUC, 0.55) : g(x, y))); // prettier-ignore
  hop(t, a, y0 + 13, b, y0 + 15, (_x, y) => R[y === y0 + 13 ? 4 : y === y0 + 15 ? 0 : 2]);
  // cổng hai cánh đai sắt, khe sáng
  hop(t, c - 15, day - 29, c + 14, day - 1, (x, y) => (y < day - 25 ? R[y === day - 29 ? 4 : 2] : x < c - 11 || x > c + 10 ? R[x < c - 13 || x === c + 11 ? 4 : 1] : MUC)); // prettier-ignore
  hop(t, c - 10, day - 24, c + 9, day - 1, (x, y) => {
    const d = abs(x + 0.5 - c);
    if (d < 1) return DEN[y > day - 7 ? 1 : 0];
    if ((day - y) % 9 === 4 || (day - y) % 9 === 5) return d > 8 || floor(d) % 3 === 1 ? THEP[3] : THEP[(day - y) % 9 === 5 ? 2 : 0]; // prettier-ignore
    return R[floor(d) % 4 === 3 ? 0 : x < c ? 3 : 2];
  });
  // khe nhìn đỏ lửa hai bên
  for (const h of [-1, 1]) {
    const m = round(cx + h * nua * 0.64);
    hop(t, m - 7, y0 + 18, m + 6, y0 + 23, (x, y) => (y === y0 + 18 || y === y0 + 23 || x === m - 7 || x === m + 6 ? R[0] : (x - m + 60) % 4 === 0 ? R[1] : DEN[y > y0 + 20 ? 2 : 1])); // prettier-ignore
  }
  // tháp chắn gió giữa nóc (vẽ trước mái): phên chớp nghiêng
  const yMai = y0 + 9;
  const yT = yMai - 30;
  hop(t, c - 19, yT - 25, c + 18, yT + 4, (x, y) => (x < c - 16 || x > c + 15 ? R[x < c ? 4 : 1] : [R[3], R[2], R[0], MUC][(y - yT + 60) % 4])); // prettier-ignore
  mai(t, { cx, nua: 27, noc: 15, yNoc: yT - 38, yMai: yT - 21, mu: 1.1, venh: 3 }, van(R, 7, 6));
  hop(t, c - 17, yT - 40, c + 16, yT - 38, (_x, y) => R[y === yT - 40 ? 4 : 1]);
  // mái ván thấp, đua rộng
  mai(
    t,
    { cx, nua: nua + 10, noc: nua * 0.86, yNoc: yMai - 32, yMai, mu: 1.2, venh: 2 },
    van(R, 9, 7),
  );
  hop(t, cx - nua * 0.86 - 2, yMai - 34, cx + nua * 0.86 + 1, yMai - 32, (_x, y) => R[y === yMai - 34 ? 4 : 0]); // prettier-ignore
  // xích đè mái, đá chằng hai đầu
  for (const h of [-1, 1])
    for (const k of [0.5, 0.86])
      for (let i = 0; i <= 30; i++) {
        const x = cx + h * nua * (k + (i / 30) * 0.12);
        const y = yMai - 32 + i;
        hop(t, x, y, x + 1, y, THEP[i % 4 < 2 ? 3 : 1]);
      }
  for (const h of [-1, 1])
    for (const k of [0.62, 0.98])
      t.khoi([[cx + h * nua * k - 1, yMai - 1.5, 3.6, cx + h * nua * k + 2, yMai - 1, 3]], (_x, _y, s) => chon(DA, s * 4), { day: 2 }); // prettier-ignore
  // đầu lâu trâu rừng trên cổng
  const yS = yMai - 14;
  for (const h of [-1, 1])
    t.khoi(
      [[cx + h * 6, yS - 4, 3.2, cx + h * 15, yS - 5, 2.8], [cx + h * 15, yS - 5, 2.8, cx + h * 22, yS - 12, 2], [cx + h * 22, yS - 12, 2, cx + h * 22, yS - 19, 0.8]], // prettier-ignore
      (x, y) =>
        abs(x + 0.5 - cx) > 20 && y < yS - 12 ? 0x4c4038 : (x + y) % 5 === 0 ? 0xa48c6c : 0xd4bc94,
      { day: 2 },
    );
  t.khoi([[cx, yS - 3, 7.4, cx, yS + 5, 4.6], [cx, yS + 5, 4.6, cx, yS + 10, 4]], (x, _y, s) => (s > 0.35 && x < c + 3 ? 0xf4ead0 : s > 0 ? 0xd8c8a4 : 0xa89474), { day: 4 }); // prettier-ignore
  for (const h of [-1, 1]) {
    t.khoi([[cx + h * 3.6, yS - 1, 2.1]], (_x, _y, _s, f) => (f > 1.1 ? 0xffb048 : 0x2a1a1a), { day: 1 }); // prettier-ignore
    t.px(cx + h * 1.6 - 0.5, yS + 10, MUC);
    t.px(cx + h * 1.6 - 0.5, yS + 11, MUC);
  }
  // cọc nhọn trước vách, chừa cổng
  for (const h of [-1, 1]) {
    const n = floor((nua - 17) / 5);
    for (let i = 0; i < n; i++) {
      const x = h < 0 ? a + i * 5 : b - 4 - i * 5;
      const cao = 15 + floor(bam(i, h + 2, hat) * 4);
      for (let k = 0; k <= cao; k++) {
        const e = k > cao - 4 ? floor((k - cao + 4) / 2) : 0;
        hop(t, x + e, day - k, x + 4 - e, day - k, (p) => (k > cao - 4 ? 0xc8b090 : R[p === x + e ? 4 : p < x + 3 ? 3 : 0])); // prettier-ignore
      }
    }
    const p = h < 0 ? a : b - n * 5 + 1;
    hop(t, p, day - 9, p + n * 5 - 1, day - 8, (_x, y) => (y === day - 9 ? 0xd0b888 : 0x7c6444));
    // chậu lửa hai bên cổng
    const x = c + h * 19 - (h > 0 ? 1 : 0);
    hop(t, x - 1, day - 14, x + 1, day, (q) => THEP[q < x ? 3 : q === x ? 1 : 0]);
    hop(t, x - 4, day - 17, x + 4, day - 14, (q, y) => THEP[y === day - 17 ? 3 : q < x ? 1 : 0]);
    t.khoi([[x + 0.5, day - 19, 3.4, x + 2, day - 27, 0.8]], (_x, _y, _s, f) => (f > 2 ? 0xfff0a8 : f > 0.9 ? 0xffb23c : 0xec6a24), { day: 2 }); // prettier-ignore
  }
  // cờ rách cùng bạt sang phải theo gió
  for (const [x, y, z] of [[c - 16, yT - 58, 20], [c, yT - 62, 24], [c + 15, yT - 58, 20]]) co(t, x, y, z, [0x4c1a20, 0x842c30, 0xb8483c], 1); // prettier-ignore
  hop(t, c - 6, yT - 14, c + 5, yT - 8, (x, y) => (abs(x + 0.5 - c) + abs(y - yT + 11) < 6 ? DO[2] : null)); // prettier-ignore
  return vien(t, MUC);
}
