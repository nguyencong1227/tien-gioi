// Nhà theo vùng, lô ba (QUYET_DINH_M3 mục 114 điểm 4): năm trạm yêu tộc, nhà cửa mang hình thái của tộc (cáo, rắn, gấu, hổ, vượn), và phố trên băng Thiên Môn Hạ.
// Cùng quy ước với `nha-vung.mjs`: nửa cỡ, trả `Tranh`, chân hình là GIỮA CẠNH ĐÁY, chặn `rong` x 3 ô dưới.
import { bam, tron } from "../canh-quan/net.mjs";
import { DA, DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { bangNhu, chon, cuaVao, den, DEN, mai, O, van } from "./nha-vung.mjs";

const GO = [0x2e211e, 0x50392e, 0x755642, 0x9c775a, 0xc9a37e];
/** Bậc thềm đá trước cửa. */
export const them = (t, cx, y, r, n, R = DA) => {
  for (let i = 0; i < n; i++)
    hop(
      t,
      cx - r - i,
      y + i * 2,
      cx + r - 1 + i,
      y + i * 2 + 1,
      (_x, q) => R[q === y + i * 2 ? 4 : 1],
    );
};
/** Cửa tròn (nguyệt môn) sáng đèn. */
export function cuaTron(t, cx, cy, r, R, day) {
  for (let y = Math.floor(cy - r - 3); y <= day; y++)
    for (let x = Math.floor(cx - r - 3); x <= cx + r + 3; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d > r + 2.4) continue;
      if (d > r) t.px(x, y, R[x + y < cx + cy ? 4 : 2]);
      else
        t.px(x, y, y > cy + r * 0.45 ? DEN[3] : d > r - 2 ? DEN[0] : DEN[y < cy - r * 0.3 ? 1 : 2]);
    }
}

/** Trạm Mị Ảnh (cáo): mái cam hai chỏm dựng như đôi tai, lông trắng ở diềm, cửa nguyệt môn, đuôi lửa vắt trên nóc. */
export function nhaCao({ rong = 5, hat = 1 } = {}) {
  const R = [0x6a2a1a, 0xa34a22, 0xd8752e, 0xf2a04c, 0xffd08a];
  const V = [0x9c8878, 0xcbb8a2, 0xece0cc, 0xfcf6e8];
  const w = rong * O;
  const t = to(w + 20, 92 + rong * 2);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  hop(t, cx - nua, day - 5, cx + nua - 1, day, (x, y) =>
    y === day - 5 ? DA[4] : x % 11 === 0 ? DA[0] : DA[2],
  );
  const san = day - 6;
  const y0 = san - 26;
  const [a, b] = [Math.round(cx - nua + 3), Math.round(cx + nua - 4)];
  hop(t, a, y0, b, san, (x, y) =>
    y < y0 + 7
      ? V[0]
      : y > san - 5
        ? GO[y === san - 4 ? 3 : 1]
        : bam(x >> 1, y >> 1, hat) > 0.92
          ? V[1]
          : V[2],
  );
  for (const x of [a, b - 1]) hop(t, x - 1, y0, x + 1, san, (p) => GO[p < x ? 4 : p === x ? 2 : 0]);
  // cửa sổ xếch như mắt cáo
  for (const h of [-1, 1]) {
    const m = cx + h * (nua * 0.5 + 4.5);
    for (let y = -7; y <= 7; y++)
      for (let x = -9; x <= 9; x++) {
        const [p, q] = [x + 0.5, y + 0.5 + (x + 0.5) * h * 0.4]; // khoé ngoài cao hơn khoé trong
        const d = Math.abs(p) / 7 + Math.abs(q) / 4.6;
        if (d < 1.2)
          t.px(
            m + x,
            san - 14 + y,
            d > 0.86 ? GO[1] : Math.abs(p) < 1 ? GO[0] : DEN[q < -0.8 ? 1 : q < 1 ? 2 : 3],
          );
      }
  }
  cuaTron(t, cx, san - 10, 9, GO, san);
  them(t, cx, day - 4, 9, 2);
  const yMai = y0 + 5;
  const cao = 26 + rong;
  const yNoc = yMai - cao;
  // đuôi vắt sau nóc, chót trắng
  for (const [dx, h] of [[-7, -1], [7, 1], [0, 1]]) // prettier-ignore
    t.khoi([[cx + dx * 0.4, yNoc + 4, 4, cx + dx, yNoc - 7, 4.4], [cx + dx, yNoc - 7, 4.4, cx + dx + h * 5, yNoc - 15 - (dx ? 0 : 4), 1.2]], (_x, y, s) => (y < yNoc - 11 - (dx ? 0 : 3) ? V[s > 0.4 ? 3 : 1] : chon(R, 0.6 + s * 3.6)), { day: 3 }); // prettier-ignore
  // hai tai: chỏm tam giác, lòng tai hồng
  for (const h of [-1, 1]) {
    const x = cx + h * nua * 0.4;
    t.da([[x - h * 10, yNoc + 10], [x + h * 6, yNoc - 17], [x + h * 10, yNoc + 12]], (p) => R[h * (p - x) > 4 ? 1 : 2]); // prettier-ignore
    t.da([[x - h * 5, yNoc + 6], [x + h * 4.5, yNoc - 10], [x + h * 7, yNoc + 6]], (p, y) => (y < yNoc - 4 ? 0x8c3c40 : 0xe89a90)); // prettier-ignore
  }
  const L = van(R, 6, 5);
  mai(
    t,
    { cx, nua: nua + 7, noc: nua * 0.52, yNoc, yMai, mu: 1.7, venh: 7 },
    (dx, v, con, mep, x, y) => {
      const bo = 4 + ((x + 90) % 6 < 3 ? 1 : 0);
      if (con >= 0 && con < bo) return V[con < 1 ? 0 : con < 2.4 ? 2 : 3];
      return L(dx, v, con, mep, x, y);
    },
  );
  hop(
    t,
    cx - nua * 0.52 - 1,
    yNoc - 1,
    cx + nua * 0.52,
    yNoc + 1,
    (_x, y) => R[y === yNoc - 1 ? 4 : 1],
  );
  for (const h of [-1, 1])
    den(
      t,
      Math.round(cx + h * (nua + 1)) - (h > 0 ? 1 : 0),
      yMai - 2,
      [0x9c3458, 0xf08cb0, 0xfff0e0],
    );
  return vien(t, MUC);
}

/** Trạm Hương Hoả (rắn): nhà đất nện tròn, mái là thân rắn cuộn ba vòng, đầu rắn ngóc trên cửa, cửa hẹp như con ngươi. */
export function nhaRan({ rong = 4, hat = 1 } = {}) {
  const R = [0x18302a, 0x28533e, 0x3f7c50, 0x6aa862, 0xb0d888];
  const B = [0xa08850, 0xd8c078, 0xf4e6b0];
  const D = [0x5c4434, 0x86664a, 0xab8762, 0xcbaa80, 0xe6cca4];
  const w = rong * O;
  const t = to(w + 14, 86 + rong * 2);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const y0 = day - 30;
  for (let y = y0; y <= day; y++) {
    const r = nua - 5 + ((y - y0) / 30) ** 2 * 5;
    for (let x = Math.ceil(cx - r); x < cx + r; x++) {
      const u = (x + 0.5 - cx) / r;
      const m = 3.2 - (u + 0.4) ** 2 * 1.7 + (bam(x >> 2, y >> 1, hat) - 0.5) * 0.6;
      const vong = y > day - 5 || (y > day - 17 && y < day - 13);
      t.px(
        x,
        y,
        vong && y < day - 5
          ? (x + 200) % 8 < 4
            ? R[2]
            : D[1]
          : chon(D, y > day - 5 ? m - 1.2 : m),
      );
    }
  }
  // cửa hẹp nhọn hai đầu
  t.da([[cx - 10, day + 1], [cx - 9, day - 14], [cx, day - 28], [cx + 9, day - 14], [cx + 10, day + 1]], (x) => GO[x < cx ? 3 : 1]); // prettier-ignore
  t.da([[cx - 7, day + 1], [cx - 6.5, day - 13], [cx, day - 23], [cx + 6.5, day - 13], [cx + 7, day + 1]], (_x, y) => DEN[y > day - 5 ? 3 : y < day - 15 ? 0 : y < day - 10 ? 1 : 2]); // prettier-ignore
  for (const h of [-1, 1])
    if (nua > 26)
      t.khoi(
        [[cx + h * (nua * 0.62), day - 15, 4.6]],
        (_x, _y, _s, f) => (f < 1.4 ? D[0] : DEN[f > 3 ? 3 : 2]),
        { day: 3 },
      );
  // ba vòng thân, vòng trên đè vòng dưới; bụng vàng ở mép dưới
  const vong = [[nua + 1, y0 - 2, 9], [nua * 0.76, y0 - 15, 8], [nua * 0.47, y0 - 26, 7]]; // prettier-ignore
  for (const [r, y, d] of vong)
    t.khoi(
      [[cx - r + d, y, d, cx + r - d, y, d]],
      (x, q, s, f) => {
        if (q > y + d * 0.52) return B[f < 1.5 ? 0 : (x + 200) % 4 === 0 ? 0 : 1];
        const [p, k] = [(x + (Math.floor((q + 100) / 3) % 2) * 2 + 200) % 4, (q + 100) % 3];
        const hoa = Math.abs(((x - cx + 400) % 16) - 8) + Math.abs(q - y + 2) * 1.5 < 4.5;
        if (hoa) return p === 0 ? 0x7c3420 : 0xd8783c;
        return chon(R, 0.5 + s * 3.8 - (p === 0 || k === 0 ? 0.8 : 0));
      },
      { day: 6 },
    );
  // cổ + đầu ngóc
  t.khoi([[cx + 3, y0 - 32, 6, cx - 3, y0 - 41, 5], [cx - 3, y0 - 41, 5, cx, y0 - 46, 5]], (_x, _y, s) => chon(R, 0.5 + s * 4), { day: 4 }); // prettier-ignore
  t.khoi([[cx - 4, y0 - 47, 5, cx + 4, y0 - 47, 5], [cx - 1.5, y0 - 42, 4.6, cx + 1.5, y0 - 42, 4.6]], (_x, y, s) => (y > y0 - 41 ? B[1] : chon(R, 1 + s * 3.8)), { day: 4 }); // prettier-ignore
  for (const h of [-1, 1]) {
    const x = Math.round(cx + h * 5 - 1);
    hop(t, x - 1, y0 - 49, x + 1, y0 - 47, 0xffd24a);
    hop(t, x, y0 - 49, x, y0 - 47, MUC);
    hop(t, Math.round(cx + h * 3 - 0.5), y0 - 39, Math.round(cx + h * 3 - 0.5), y0 - 36, 0xffffff);
  }
  hop(t, cx - 1, y0 - 38, cx, y0 - 34, 0xd8343c);
  t.px(cx - 2, y0 - 33, 0xd8343c);
  t.px(cx + 1, y0 - 33, 0xd8343c);
  return vien(t, MUC);
}

/** Trạm Thệ Ấn (gấu): hang gỗ thân lớn, mái rêu lông dày, hai tai tròn, cửa là miệng gấu có nanh, vết cào trên cột. */
export function nhaGau({ rong = 5, hat = 1 } = {}) {
  const L = [0x2c2018, 0x4a3524, 0x6a4e34, 0x8c6c48, 0xb4926a];
  const w = rong * O;
  const t = to(w + 18, 84 + rong * 2);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const y0 = day - 32;
  // thân gỗ đứng, to cả gốc cây
  const n = Math.round(w / 11);
  for (let i = 0; i < n; i++) {
    const c = cx - nua + ((i + 0.5) * 2 * nua) / n;
    const r = nua / n;
    for (let y = y0; y <= day; y++)
      for (let x = Math.ceil(c - r); x < c + r; x++) {
        const u = (x + 0.5 - c) / r;
        t.px(
          x,
          y,
          chon(
            GO,
            3.4 -
              (u + 0.45) ** 2 * 2.2 -
              (y < y0 + 9 ? 1.4 : 0) -
              (bam(x, y >> 3, hat) > 0.82 ? 0.9 : 0) -
              (y > day - 3 ? 1 : 0),
          ),
        );
      }
  }
  hop(t, cx - nua, day - 9, cx + nua - 1, day - 7, (x, y) =>
    x % 6 < 2 ? 0xa88c58 : y === day - 9 ? 0xd8c08c : 0x7c6440,
  );
  // miệng: vòm tối viền lợi, lòng sáng lửa, nanh trên dưới
  t.khoi(
    [[cx, day - 9, 15, cx, day + 4, 14]],
    (_x, y, s, f) =>
      y > day
        ? null
        : f < 3
          ? chon(L, 1.4 + s * 3)
          : f < 5
            ? 0x7c2c30
            : DEN[y > day - 5 ? 3 : y < day - 15 ? 0 : 1],
    { day: 6 },
  );
  for (const h of [-1, 1]) {
    t.da([[cx + h * 9, day - 17], [cx + h * 4, day - 20], [cx + h * 6, day - 10]], 0xfff4dc); // prettier-ignore
    t.da([[cx + h * 10.5, day - 1], [cx + h * 6, day + 1], [cx + h * 9, day - 7]], 0xe8d8b8); // prettier-ignore
  }
  // vết cào
  for (const h of [-1, 1]) for (let i = 0; i < 3; i++) t.net([[cx + h * (nua - 9) + i * 3 - 3, day - 24 + i], [cx + h * (nua - 9) + i * 3 - 5, day - 14 + i]], 0xe0bc8c); // prettier-ignore
  // hai tai tròn sau mái
  const yMai = y0 + 7;
  const cao = 34 + rong;
  for (const h of [-1, 1]) {
    t.khoi([[cx + h * nua * 0.62, yMai - cao + 6, 11]], (_x, _y, s) => chon(L, 0.6 + s * 3.4), {
      day: 5,
    });
    t.khoi(
      [[cx + h * nua * 0.62, yMai - cao + 7, 6]],
      (_x, _y, s) => (s > 0.5 ? 0xc88a6a : 0x94583e),
      { day: 3 },
    );
  }
  // mái vòm lông: chỏm sợi rủ, diềm xơ, vai phủ rêu
  mai(
    t,
    { cx, nua: nua + 7, noc: nua * 0.3, yNoc: yMai - cao, yMai, mu: 0.62, venh: 0 },
    (dx, v, con, mep, x, y) => {
      if (con < -2 + ((x + 90) % 5) * 0.9) return null;
      const k = (y + Math.floor(bam(x >> 1, 9) * 5)) % 7;
      const m =
        2.5 -
        (dx / nua + 0.35) ** 2 * 1.2 +
        (k < 1 ? -1.3 : k < 3 ? 0.8 : 0) +
        (bam(x, y >> 2, hat) - 0.5) * 1.1;
      const reu = v < 0.34 + Math.sin(x * 0.4) * 0.07 + Math.sin(x * 0.17) * 0.08;
      return reu ? chon([0x2c4426, 0x44683a, 0x67924c, 0x96bc68], m - 0.4) : chon(L, m);
    },
  );
  // mắt: hai ô thông gió hổ phách trên mái
  for (const h of [-1, 1]) {
    t.khoi(
      [[cx + h * nua * 0.34, yMai - 13, 4]],
      (_x, _y, _s, f) => (f < 1.3 ? L[0] : f > 2.6 ? DEN[3] : DEN[1]),
      { day: 3 },
    );
  }
  t.khoi(
    [
      [cx - 3, yMai - 6, 4.4, cx + 3, yMai - 6, 4.4],
      [cx, yMai - 4, 4.4],
    ],
    (_x, y, s) => (s > 0.72 && y < yMai - 6 ? 0x8a6a5c : s > 0.4 ? 0x4a3430 : 0x2c1e1e),
    { day: 4 },
  );
  // hai lỗ mũi
  for (const h of [-1, 1])
    hop(
      t,
      cx + h * 3 - (h > 0 ? 1 : 0),
      yMai - 5,
      cx + h * 3 + (h > 0 ? 0 : 1),
      yMai - 4,
      0x120c0c,
    );
  return vien(t, MUC);
}

/** Trạm Tranh Cường (hổ): mái vằn cam đen, nóc cong như sống lưng, đuôi vằn dựng cuối nóc, mi cửa cài hai nanh, cột quấn da. */
export function nhaHo({ rong = 5, hat = 1 } = {}) {
  const R = [0x7c3414, 0xb8581c, 0xe08a2c, 0xf6b450, 0xffdc94];
  const w = rong * O;
  const t = to(w + 24, 92);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  hop(t, cx - nua, day - 5, cx + nua - 1, day, (x, y) =>
    y === day - 5 ? DA[4] : (x + (y & 2) * 3) % 12 === 0 ? DA[0] : DA[1 + (y & 1)],
  );
  const san = day - 6;
  const y0 = san - 26;
  const [a, b] = [Math.round(cx - nua + 3), Math.round(cx + nua - 4)];
  const S = [0x5c4c40, 0x8c7862, 0xb8a486, 0xdccaa8];
  hop(t, a, y0, b, san, (x, y) =>
    y < y0 + 7
      ? S[0]
      : y > san - 6
        ? GO[y === san - 5 ? 4 : x % 5 === 0 ? 0 : 2]
        : S[bam(x >> 2, y >> 1, hat) > 0.86 ? 1 : 2],
  );
  // cột quấn da vằn
  for (const x of [a + 1, Math.round(cx) - 12, Math.round(cx) + 11, b - 1])
    hop(t, x - 2, y0, x + 2, san, (p, y) =>
      (y + Math.abs(p - x)) % 7 < 2 ? 0x2a1c1c : R[p < x - 1 ? 4 : p < x + 1 ? 3 : 1],
    );
  cuaVao(t, cx, san, GO, { rong: 7, cao: 19 });
  for (const h of [-1, 1]) t.da([[cx + h * 9, y0 + 5], [cx + h * 4, y0 + 5], [cx + h * 6, y0 + 16]], (x) => (h * (x - cx) > 6 ? 0xd8c8a0 : 0xfffaea)); // prettier-ignore
  // khiên tròn + giáo chéo trên vách
  for (const h of [-1, 1]) {
    const m = cx + h * (nua * 0.5 + 4.5);
    if (nua < 36) continue;
    for (const k of [-1, 1]) t.net([[m - k * 6, san - 7], [m + k * 6, y0 + 8]], GO[1]); // prettier-ignore
    t.khoi(
      [[m, san - 13, 5]],
      (_x, _y, s, f) =>
        f < 1.2
          ? DONG[1]
          : f > 3.6
            ? DONG[4]
            : [0x5e1520, 0x962430, 0xcb3b3a][s > 0.6 ? 2 : s > 0.3 ? 1 : 0],
      { day: 3 },
    );
  }
  them(t, cx, day - 4, 10, 2);
  const yMai = y0 + 6;
  const [noc, yNoc] = [nua * 0.7, yMai - 31];
  // đuôi vằn cuối nóc
  const d = cx + noc - 1;
  t.khoi([[d - 2, yNoc, 3, d + 9, yNoc - 5, 2.8], [d + 9, yNoc - 5, 2.8, d + 8, yNoc - 15, 2.4], [d + 8, yNoc - 15, 2.4, d + 2, yNoc - 18, 2.2]], (x, y, s) => ((x + y * 2 + 300) % 9 < 3 ? 0x2a1c1c : chon(R, 0.8 + s * 3.6)), { day: 3, dinh: 0.7 }); // prettier-ignore
  mai(t, { cx, nua: nua + 8, noc, yNoc, yMai, mu: 1.8, venh: 6 }, (dx, v, con, mep, x, y) => {
    if (con < 0) return null;
    if (con < 1) return R[0];
    if (con < 3) return (x + 90) % 4 === 1 ? DONG[4] : 0x2a1c1c;
    // vằn: vệt nhọn từ hai mép dốc đâm vào và từ nóc đâm xuống
    const k = (y - yNoc + Math.sin(dx * 0.22) * 2.4 + 50) % 9;
    const vao =
      mep <
      15 - Math.abs(k - 2) * 6 + bam(Math.floor((y - yNoc + 50) / 9), dx > 0 ? 1 : 2, hat) * 7;
    const u = Math.abs(((dx + Math.sin(y * 0.3) * 1.4 + 200) % 13) - 6.5);
    const xuong = u < 1.9 - v * (2.9 + bam(Math.floor((dx + 200) / 13), 6, hat) * 1.6) + 0.6;
    if (vao || xuong) return (x + y) % 5 === 0 ? 0x4a2c22 : 0x2a1c1c;
    return chon(
      R,
      2.5 +
        ((x + 90) % 4 === 0 ? -0.8 : (x + 90) % 4 === 1 ? 0.7 : 0) +
        v * 0.4 -
        (dx > 0 ? 0.6 : 0),
    );
  });
  hop(t, cx - noc - 1, yNoc - 3, cx + noc, yNoc + 1, (x, y) =>
    (x + 90) % 9 < 3 ? 0x2a1c1c : R[y === yNoc - 3 ? 4 : y > yNoc ? 1 : 3],
  );
  // đầu hổ nhìn thẳng ở đầu nóc bên trái
  const [hx, hy] = [cx - noc, yNoc - 4];
  for (const h of [-1, 1])
    t.khoi([[hx + h * 5, hy - 6, 2.6]], (_x, _y, s) => (s > 0.5 ? R[2] : 0x2a1c1c), { day: 2 });
  t.khoi([[hx, hy, 7.2]], (x, y, s) => (y > hy + 2 && Math.abs(x + 0.5 - hx) < 4 ? 0xfff0d8 : y < hy - 2 && Math.abs(((x - Math.round(hx) + 60) % 4) - 0) < 1 ? 0x2a1c1c : chon(R, 1 + s * 3)), { day: 5 }); // prettier-ignore
  for (const h of [-1, 1])
    hop(
      t,
      Math.round(hx + h * 3 - 0.5),
      hy - 1,
      Math.round(hx + h * 3 - 0.5) + (h > 0 ? 1 : 0),
      hy,
      (_x, y) => (y < hy ? 0x1c1418 : 0xfff08c),
    );
  hop(t, hx - 1, hy + 2, hx + 1, hy + 3, 0xb84848);
  return vien(t, MUC);
}

/** Trạm Thính Kinh (vượn): nhà cây. Gốc cổ thụ có cửa hốc, sàn gỗ quanh thân, chòi lá, thang dây, quả và đèn treo. */
export function nhaVuon({ rong = 4, hat = 1 } = {}) {
  const LA = [0x1c3a28, 0x2c5c34, 0x4a8440, 0x78b050, 0xb0d878];
  const w = rong * O;
  const t = to(w + 32, 124);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  // tán sau
  t.tan([[cx - nua * 0.6, 34, nua * 0.62, 20], [cx + nua * 0.6, 32, nua * 0.62, 20], [cx, 24, nua * 0.8, 21]], LA, { hat, la: 2.6, sangThem: -0.12 }); // prettier-ignore
  // thân và rễ
  const r = nua * 0.52;
  const ong = [[cx, day - 62, r * 0.7, cx, day - 24, r * 0.86], [cx, day - 24, r * 0.86, cx, day - 8, r * 1.02]]; // prettier-ignore
  for (const [dx, k] of [[-1, 7], [1, 7], [-0.62, 4], [0.62, 4]]) ong.push([cx + dx * r * 0.7, day - 14, 7, cx + dx * (nua - 4), day - k + 2, 4.4]); // prettier-ignore
  t.khoi(
    ong,
    (x, y, s) =>
      y > day
        ? null
        : chon(
            GO,
            0.3 +
              s * 3.8 -
              ((x + Math.floor(Math.sin(y * 0.16) * 2) + 90) % 6 === 0 ? 1 : 0) -
              (bam(x >> 1, y >> 3, hat) > 0.85 ? 0.7 : 0),
          ),
    { day: 9, dinh: 1.6 },
  );
  hop(t, cx - nua, day - 1, cx + nua - 1, day, (x) => LA[bam(x >> 1, 3, hat) > 0.5 ? 1 : 2]);
  // cửa hốc cây
  cuaTron(t, cx, day - 12, 8.5, GO, day - 1);
  hop(t, cx - 10, day - 1, cx + 9, day, (_x, y) => DA[y === day - 1 ? 4 : 1]);
  // sàn, lan can
  const ys = day - 47;
  for (const h of [-1, 1]) t.net([[cx + h * r * 0.8, ys + 16], [cx + h * (nua - 3), ys + 3]], GO[3]); // prettier-ignore
  for (const h of [-1, 1]) t.net([[cx + h * r * 0.8, ys + 17], [cx + h * (nua - 3), ys + 4]], GO[1]); // prettier-ignore
  // chòi trên sàn
  const q = nua * 0.72;
  hop(t, cx - q, ys - 23, cx + q - 1, ys, (x, y) =>
    y < ys - 17 ? 0x5c4a34 : ((x >> 1) + (y >> 1)) % 2 ? 0xc8a870 : 0xa88850,
  );
  for (const x of [cx - q, cx - 9, cx + 7, cx + q - 2])
    hop(t, x, ys - 23, x + 1, ys, (p) => GO[p < x + 1 ? 4 : 1]);
  hop(t, cx - 6, ys - 17, cx + 5, ys, (_x, y) => DEN[y > ys - 5 ? 3 : y < ys - 12 ? 1 : 2]);
  for (const h of [-1, 1])
    if (q > 20)
      t.khoi(
        [[cx + (h * (q + 8)) / 2, ys - 13, 3.6]],
        (_x, _y, _s, f) => (f < 1.2 ? GO[1] : DEN[f > 2.4 ? 3 : 2]),
        { day: 3 },
      );
  hop(t, cx - nua, ys, cx + nua - 1, ys + 3, (x, y) =>
    y === ys ? GO[4] : x % 8 === 0 ? GO[0] : GO[y === ys + 3 ? 1 : 3],
  );
  for (const h of [-1, 1]) {
    const [p0, p1] = h < 0 ? [cx - nua, cx - 9] : [cx + 8, cx + nua - 1];
    for (let x = Math.round(p0); x <= p1; x += 5) hop(t, x, ys - 7, x, ys, GO[2]);
    hop(t, p0, ys - 8, p1, ys - 7, (_x, y) => GO[y === ys - 8 ? 4 : 1]);
  }
  // thang dây bên phải
  const xt = Math.round(cx + nua - 13);
  for (let y = ys + 4; y < day - 3; y++) {
    t.px(xt, y, 0xd8c08c);
    t.px(xt + 7, y, 0xa88c58);
    if ((y - ys) % 5 === 0) hop(t, xt, y, xt + 7, y + 1, (_x, k) => GO[k === y ? 4 : 1]);
  }
  // mái lá chuối xếp tầng
  mai(
    t,
    { cx, nua: q + 9, noc: 3, yNoc: ys - 46, yMai: ys - 19, mu: 1.25, venh: 3 },
    (dx, v, con, mep, x, y) => {
      if (con < ((x + 90) % 6 < 3 ? -2 : 0)) return null;
      const lop = (y + 90) % 8;
      const g = (dx / (Math.abs(dx) + mep + 1)) * 7;
      const gan = Math.abs((((g % 1) + 1) % 1) - 0.5);
      return chon(
        LA,
        2.4 +
          (gan < 0.12 ? 1.4 : gan > 0.4 ? -1 : 0) +
          (lop < 1 ? -1.3 : lop < 3 ? 0.6 : 0) -
          (dx > 0 ? 0.6 : 0),
      );
    },
  );
  t.khoi([[cx, ys - 47, 3]], (_x, _y, s) => chon(DONG, s * 4), { day: 2 });
  // tán trước ở hai bên, quả đào, đèn
  t.tan([[cx - nua - 1, 48, 10, 9], [cx + nua + 1, 45, 10, 9]], LA, { hat: hat + 3, la: 2.4 }); // prettier-ignore
  for (const [x, y] of [[-nua - 3, 54], [nua, 52], [nua + 5, 46], [-nua + 4, 48]]) t.khoi([[cx + x, y, 2.6]], (_x, _y, s) => (s > 0.66 ? 0xffd0b8 : s > 0.36 ? 0xf08878 : 0xc04c58), { day: 2 }); // prettier-ignore
  den(t, Math.round(cx - nua + 5), ys + 4, [0x9c6a1c, 0xf0b84c, 0xfff6c8]);
  return vien(t, MUC);
}

/** Phố trên băng (Thiên Môn Hạ): tường khối băng trong, cột ngọc trắng đai vàng, mái ngói tuyết lam, chóp tinh thể. */
export function nhaBang({ rong = 5, hat = 1 } = {}) {
  const B = [0x4a78a8, 0x78a8d0, 0xa6d0ea, 0xd2ecf8, 0xffffff];
  const N = [0x3c5488, 0x5878b0, 0x86a6d4, 0xb8d0ec, 0xecf6ff];
  const w = rong * O;
  const t = to(w + 20, 96);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const khoi = (x, y) => {
    const h = Math.floor((y + 300) / 7);
    const o = x + 300 + (h % 2) * 6;
    const [p, q] = [o % 13, (y + 300) % 7];
    if (p === 0 || q === 6) return B[1];
    if (q === 0 || p === 1) return B[4];
    return (p + q * 2) % 13 < 2
      ? B[4]
      : chon(B, 2.3 + (bam(Math.floor(o / 13), h, hat) - 0.5) * 1.4);
  };
  hop(t, cx - nua, day - 6, cx + nua - 1, day, (x, y) =>
    y === day - 6 ? B[4] : x % 12 === 0 ? B[0] : B[y > day - 2 ? 1 : 2],
  );
  const san = day - 7;
  const y0 = san - 27;
  const [a, b] = [Math.round(cx - nua + 3), Math.round(cx + nua - 4)];
  hop(t, a, y0, b, san, (x, y) => (y < y0 + 7 ? tron(khoi(x, y), 0x2c4474, 0.55) : khoi(x, y)));
  // ánh đèn hắt qua băng
  for (const h of [-1, 1]) {
    const m = cx + h * (nua * 0.5 + 4.5);
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (Math.hypot(x, y) < 8 && t.dac(Math.round(m + x), san - 12 + y)) t.phu(m + x, san - 12 + y, DEN[2], 0.75 * (1 - Math.hypot(x, y) / 9)); // prettier-ignore
  }
  for (const x of [a + 1, Math.round(cx) - 12, Math.round(cx) + 11, b - 1])
    hop(t, x - 2, y0, x + 2, san, (p, y) =>
      y === y0 + 9 || y === san - 4
        ? DONG[p < x ? 4 : 2]
        : [0xffffff, 0xf2f6fa, 0xdce6f0, 0xb4c6dc, 0x90a6c4][p - x + 2],
    );
  cuaVao(t, cx, san, [0x5a4018, 0x8c6424, 0xc49438, 0xe8c464, 0xfff0b0], { rong: 7, cao: 19 });
  them(t, cx, day - 5, 10, 3, B);
  const yMai = y0 + 5;
  const [noc, yNoc] = [nua * 0.6, yMai - 32];
  // chóp tinh thể sau nóc
  for (const [dx, h, r] of [[0, 21, 5], [-9, 12, 3.6], [9, 13, 3.6]]) // prettier-ignore
    t.da([[cx + dx - r, yNoc + 3], [cx + dx - r, yNoc - h * 0.5], [cx + dx, yNoc - h], [cx + dx + r, yNoc - h * 0.5], [cx + dx + r, yNoc + 3]], (x) => B[x + 0.5 < cx + dx - r * 0.3 ? 4 : x + 0.5 < cx + dx + r * 0.3 ? 2 : 1]); // prettier-ignore
  const L = van(N, 4, 6);
  mai(t, { cx, nua: nua + 7, noc, yNoc, yMai, mu: 1.8, venh: 8 }, (dx, v, con, mep, x, y) =>
    con >= 0 && con < 3
      ? con < 1
        ? DONG[1]
        : con < 2
          ? DONG[3]
          : 0xffffff
      : v < 0.24 + Math.sin(x * 0.37 + hat) * 0.08
        ? dx > 0
          ? 0xe0ecf8
          : 0xffffff
        : L(dx, v, con, mep, x, y),
  );
  hop(
    t,
    cx - noc - 2,
    yNoc - 3,
    cx + noc + 1,
    yNoc,
    (_x, y) => DONG[y === yNoc - 3 ? 4 : y === yNoc ? 1 : 3],
  );
  for (const h of [-1, 1]) {
    t.net([[cx + h * (noc + 1), yNoc - 2], [cx + h * (noc + 4), yNoc - 5], [cx + h * (noc + 4), yNoc - 9]], DONG[4]); // prettier-ignore
    t.net([[cx + h * (nua + 6), yMai - 8], [cx + h * (nua + 7), yMai - 12]], DONG[4]); // prettier-ignore
  }
  bangNhu(t, cx, nua * 0.8, yMai + 1, hat);
  return vien(t, 0x1c2848);
}
