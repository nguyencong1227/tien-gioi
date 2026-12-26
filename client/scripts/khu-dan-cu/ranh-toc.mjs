// Rào, tường và cổng của năm trạm yêu tộc (QUYET_DINH_M3 mục 114 điểm 4), đi cùng nhà ở `nha-vung-3.mjs`; tám vùng còn lại ở `ranh-vung.mjs` (Dev J).
// Nửa cỡ: 1 điểm = 2 px, một ô = 16 điểm. Chân hình là GIỮA CẠNH ĐÁY. Rào ngang ghép liền theo ô; cổng có lòng `rong` ô, mỗi chân gọn trong 1 ô hai bên.
import { bam } from "../canh-quan/net.mjs";
import { DA, DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { chon, den, O } from "./nha-vung.mjs";

const GO = [0x2e211e, 0x50392e, 0x755642, 0x9c775a, 0xc9a37e];
const KEM = [0x9c8878, 0xcbb8a2, 0xece0cc, 0xfcf6e8];
const CAO = [0x6a2a1a, 0xa34a22, 0xd8752e, 0xf2a04c, 0xffd08a];
const RAN = [0x18302a, 0x28533e, 0x3f7c50, 0x6aa862, 0xb0d888];
const BUNG = [0xa08850, 0xd8c078, 0xf4e6b0];
const DAT = [0x5c4434, 0x86664a, 0xab8762, 0xcbaa80, 0xe6cca4];
const GAU = [0x2c2018, 0x4a3524, 0x6a4e34, 0x8c6c48, 0xb4926a];
const REU = [0x2c4426, 0x44683a, 0x67924c, 0x96bc68];
const HO = [0x7c3414, 0xb8581c, 0xe08a2c, 0xf6b450, 0xffdc94];
const VAN = 0x2a1c1c;
const LA = [0x1c3a28, 0x2c5c34, 0x4a8440, 0x78b050, 0xb0d878];
const CAO_RAO = 30;

/** Năm tộc: Hồ Lâm Hải, Ma Xà Hoang, U Hùng Lĩnh, Liệt Hổ Hoang, Linh Viên Sơn. */
export const TOC = ["cao", "ran", "gau", "ho", "vuon"];

/** Cột tròn: sáng bên trái, tối bên phải. */
const cot = (t, x, r, y0, y1, R, chat) =>
  hop(t, x - r, y0, x + r, y1, (p, y) => {
    const u = (p - x) / (r + 0.5);
    return chat?.(p, y, u) ?? chon(R, R.length - 1.4 - (u + 0.4) ** 2 * 2.2);
  });
const vanHo = (x, y) => (y + Math.abs(x)) % 7 < 2;
/** Vảy rắn, bụng vàng ở nửa dưới, bông cam cách quãng. */
const vay = (bung, hoa) => (x, y, s, f) => {
  if (bung(x, y)) return BUNG[f < 1.5 ? 0 : (x + y + 400) % 4 === 0 ? 0 : 1];
  if (hoa(x, y)) return 0xd8783c;
  const [p, k] = [(x + (Math.floor((y + 99) / 3) % 2) * 2 + 400) % 4, (y + 99) % 3];
  return chon(RAN, 0.6 + s * 3.8 - (p === 0 || k === 0 ? 0.8 : 0));
};

/** Một cọc rào của tộc, chân ở (x, y). */
const COC = {
  // đuôi cáo dựng: thân cam phình, chót trắng cong
  cao(t, x, y, i) {
    const h = i % 2 ? 1 : -1;
    t.khoi([[x, y - 1, 1.6, x, y - 10, 2.9], [x, y - 10, 2.9, x, y - 18, 2.6], [x, y - 18, 2.6, x + h * 1.6, y - 25, 0.6]], (p, q, s) => (q > y - 3 ? CAO[1] : q < y - 17 + ((p + 90) % 2) ? KEM[s > 0.45 ? 3 : 1] : chon(CAO, 0.6 + s * 3.6)), { day: 3 }); // prettier-ignore
  },
  // khúc gỗ chẻ đứng, đỉnh vát, có vết cào
  gau(t, x, y, i) {
    const c = [24, 21, 26, 22][i % 4];
    cot(t, x, 3, y - c, y, GAU, (_p, q) => (q === y - c ? GAU[4] : null));
    if (i % 3 === 0) for (const k of [-1, 1]) t.net([[x + k + 1, y - c + 6], [x + k - 1, y - c + 11]], 0xe0bc8c); // prettier-ignore
  },
  // cọc vót nhọn quấn da vằn
  ho(t, x, y, i) {
    const c = i % 2 ? 23 : 26;
    for (let k = 0; k < 4; k++) hop(t, x - (k >> 1), y - c - 4 + k, x + (k >> 1), y - c - 4 + k, KEM[k ? 2 : 3]); // prettier-ignore
    cot(t, x, 2, y - c, y, HO, (p, q) => (vanHo(p - x, q + i * 3) ? VAN : null));
  },
};

/** Tường / rào ngang `n` ô. */
export function raoTocNgang(toc, n = 1) {
  const w = n * O;
  const t = to(w, CAO_RAO + 6);
  const y = t.h - 2;
  if (toc === "ran") {
    // tường đất nện, thân rắn uốn dọc sống tường (chu kỳ hai ô, hai đầu cùng độ cao để ghép liền)
    hop(t, 0, 14, w - 1, y, (x, q) =>
      q > y - 3
        ? DAT[0]
        : q > y - 8 && q < y - 5
          ? x % 8 < 4
            ? RAN[2]
            : DAT[1]
          : DAT[bam(x >> 2, q >> 1, 3) > 0.82 ? 1 : q < 19 ? 1 : 2],
    );
    const tam = (x) => 10 + Math.sin(((x + 0.5) / O) * 2 * Math.PI) * 2.2;
    for (let x = 0; x < w; x++)
      for (let q = 0; q < 20; q++) {
        const u = (q + 0.5 - tam(x)) / 5;
        if (Math.abs(u) > 1) continue;
        const hoa = Math.abs((x % O) - 8) + Math.abs(q + 1 - tam(x)) * 1.4 < 3.4;
        const vach = (x + (Math.floor(q / 3) % 2) * 2) % 4 === 0 || q % 3 === 0;
        t.px(x, q, u > 0.55 ? BUNG[x % 4 ? 1 : 0] : hoa ? 0xd8783c : chon(RAN, 3.2 - (u + 0.5) * 2 - (vach ? 0.7 : 0))); // prettier-ignore
      }
  } else if (toc === "vuon") {
    // giậu sống: cọc tre đan dây, trên phủ lá, điểm quả đào
    for (let i = 0; i < n * 2; i++) cot(t, i * 8 + 4, 1, 14, y, GO);
    for (const q of [y - 5, y - 10])
      hop(t, 0, q, w - 1, q + 1, (x, k) => (k === q ? 0xc8a86c : 0x7c6038));
    for (let x = 0; x < w; x++) {
      const m = x % O;
      const tren = 7 + Math.round(Math.sin((m / O) * 2 * Math.PI) * 1.6 + bam(m, 1) * 2);
      const duoi = 20 + Math.round(Math.sin((m / 8) * 2 * Math.PI) * 1.4 + bam(m, 2) * 2);
      for (let q = tren; q <= duoi; q++) {
        const u = (q - tren) / (duoi - tren);
        t.px(x, q, chon(LA, 3.3 - u * 2.6 + (bam(m >> 1, q >> 1, 5) - 0.5) * 2));
      }
    }
    for (let i = 0; i < n; i++)
      t.khoi([[i * O + (i % 2 ? 11 : 5), 14, 2.4]], (_x, _q, s) => (s > 0.6 ? 0xffb8a8 : 0xe87c70), { day: 2 }); // prettier-ignore
  } else {
    const day = { cao: KEM, gau: GO, ho: GO }[toc];
    const [a, b] = toc === "gau" ? [y - 17, y - 7] : [y - 15, y - 6];
    for (const q of [a, b]) hop(t, 0, q, w - 1, q + 2, (_x, k) => day[k === q ? 3 : k === q + 2 ? 0 : 2]); // prettier-ignore
    for (let i = 0; i < n * 2; i++) {
      // viền tối riêng từng cọc để không dính vào nhau
      if (toc === "cao") hop(t, i * 8, y - 19, i * 8, y - 1, MUC);
      COC[toc](t, i * 8 + 4, y, i);
    }
    if (toc === "gau")
      // dây thừng buộc và rêu bám đỉnh
      for (let x = 0; x < w; x++) {
        t.px(x, y - 12, x % 4 < 2 ? 0xd8c08c : 0x7c6440);
        const m = 12 + Math.round(bam(x >> 1, 4) * 3);
        for (let q = 6; q < m; q++) if (t.dac(x, q)) t.px(x, q, chon(REU, 3 - (q - 6) * 0.5));
      }
  }
  return vien(t, MUC);
}

/** Tường / rào dọc `n` ô: mặt trên chạy dài, đầu dưới thấy mặt đứng. */
export function raoTocDoc(toc, n = 1) {
  const w = 18;
  const cx = 9;
  const t = to(w, n * O + CAO_RAO);
  const y = t.h - 2;
  if (toc === "ran") {
    hop(t, 2, 14, w - 3, y, (x, q) => (q > y - 3 ? DAT[0] : q > y - 8 && q < y - 5 ? (x % 8 < 4 ? RAN[2] : DAT[1]) : DAT[x < 5 ? 3 : x > w - 6 ? 1 : 2])); // prettier-ignore
    const ong = [];
    const tam = (k) => cx + Math.sin((k / O) * 2 * Math.PI) * 1.2;
    for (let k = 0; k < y - 26; k += 4) ong.push([tam(k), 8 + k, 5, tam(k + 4), 12 + k, 5]);
    t.khoi(ong, vay((x) => x > cx + 3, (x, q) => Math.abs((q % O) - 8) + Math.abs(x - cx + 1) * 1.4 < 3.4), { day: 4 }); // prettier-ignore
  } else if (toc === "vuon") {
    for (const x of [cx - 5, cx, cx + 5]) cot(t, x, 1, y - 14, y, GO);
    hop(t, cx - 6, y - 6, cx + 6, y - 5, (_x, k) => (k === y - 6 ? 0xc8a86c : 0x7c6038));
    for (let q = 5; q <= y - 10; q++) {
      const r = 6 + Math.round(bam(q >> 1, 3));
      for (let x = cx - r; x < cx + r; x++) {
        const u = (x - cx) / r;
        t.px(x, q, chon(LA, 2.6 - u * 1.2 - (q > y - 14 ? 1.2 : 0) + (bam(x >> 1, q >> 1, 5) - 0.5) * 2)); // prettier-ignore
      }
    }
    for (let i = 0; i < n; i++)
      t.khoi([[cx + (i % 2 ? 3 : -2), 14 + i * O, 2.4]], (_x, _q, s) => (s > 0.6 ? 0xffb8a8 : 0xe87c70), { day: 2 }); // prettier-ignore
  } else
    // cọc xếp chồng từ xa tới gần, viền riêng từng cọc; đuôi cáo thưa hơn để lộ phần cam dưới chót trắng
    for (let i = 0, m = toc === "cao" ? n : n * 2 - 1; i <= m; i++) {
      const q = Math.round(y - ((m - i) * (n * 2 - 1) * 8) / m);
      const k = to(w, t.h);
      COC[toc](k, cx, q, i);
      vien(k, MUC);
      for (let b = 0; b < t.h; b++)
        for (let x = 0; x < w; x++) if (k.dac(x, b) && b <= y) t.px(x, b, k.mau(x, b));
    }
  return vien(t, MUC);
}

/** Đầu thú nhìn thẳng gắn giữa xà cổng. */
const DAU = {
  cao(t, x, y) {
    for (const h of [-1, 1]) {
      t.da([[x + h * 2, y - 4], [x + h * 9, y - 15], [x + h * 10, y - 1]], CAO[h < 0 ? 3 : 1]); // prettier-ignore
      t.da([[x + h * 5, y - 5], [x + h * 8.4, y - 11], [x + h * 8.6, y - 4]], 0x8c3c40); // prettier-ignore
    }
    t.da([[x - 11, y - 3], [x - 5, y - 7], [x + 5, y - 7], [x + 11, y - 3], [x + 2, y + 9], [x - 2, y + 9]], (p, q) => (Math.abs(p + 0.5 - x) > 1.5 + (6 - q + y) * 0.55 && q > y - 2 ? KEM[3] : CAO[p < x - 3 ? 4 : p < x + 4 ? 3 : 2])); // prettier-ignore
    for (const h of [-1, 1]) t.net([[x + h * 6 - 0.5, y - 3], [x + h * 3 - 0.5, y - 1]], MUC); // prettier-ignore
    hop(t, x - 1, y + 6, x, y + 8, MUC);
  },
  ran(t, x, y) {
    t.khoi([[x - 5, y - 2, 6, x + 5, y - 2, 6], [x - 2, y + 4, 5.4, x + 2, y + 4, 5.4]], (_x, q, s) => (q > y + 5 ? BUNG[1] : chon(RAN, 0.8 + s * 3.8)), { day: 5 }); // prettier-ignore
    for (const h of [-1, 1]) {
      const m = Math.round(x + h * 6 - 0.5);
      hop(t, m - 1, y - 4, m + 1, y - 1, 0xffd24a);
      hop(t, m, y - 4, m, y - 1, MUC);
      hop(t, Math.round(x + h * 3.5 - 0.5), y + 7, Math.round(x + h * 3.5 - 0.5), y + 11, 0xffffff);
    }
    hop(t, x - 1, y + 8, x, y + 12, 0xd8343c);
    t.px(x - 2, y + 13, 0xd8343c);
    t.px(x + 1, y + 13, 0xd8343c);
  },
  gau(t, x, y) {
    for (const h of [-1, 1]) {
      t.khoi([[x + h * 9, y - 9, 4.6]], (_x, _y, s) => chon(GAU, 0.6 + s * 3.4), { day: 3 });
      t.khoi([[x + h * 9, y - 8.5, 2.2]], () => 0xc88a6a, { day: 2 });
    }
    t.khoi([[x - 2, y, 10.5, x + 2, y, 10.5]], (_x, _y, s) => chon(GAU, 0.6 + s * 3.6), { day: 7 });
    t.khoi([[x - 1, y + 4.5, 4.6, x + 1, y + 4.5, 4.6]], (_x, _y, s) => (s > 0.4 ? 0xe0c094 : 0xb4926a), { day: 3 }); // prettier-ignore
    hop(t, x - 2, y + 1, x + 1, y + 3, (_x, q) => (q === y + 1 ? 0x6c6468 : 0x1c1418));
    hop(t, x - 1, y + 4, x, y + 6, 0x1c1418);
    for (const h of [-1, 1]) hop(t, x + h * 5 - (h > 0 ? 1 : 0), y - 3, x + h * 5 + (h > 0 ? 0 : 1), y - 2, 0xffd24a); // prettier-ignore
  },
  ho(t, x, y) {
    for (const h of [-1, 1])
      t.khoi([[x + h * 8, y - 8, 3.8]], (_x, _y, s) => (s > 0.55 ? HO[2] : VAN), { day: 3 });
    t.khoi(
      [[x - 1, y, 10.4, x + 1, y, 10.4]],
      (p, q, s) => {
        const d = Math.abs(p + 0.5 - x);
        if (q > y + 2 && d < 6) return KEM[s > 0.35 ? 3 : 1];
        if (q < y - 3 && (d < 1 || (d > 3 && d < 5 && q < y - 5))) return VAN; // ba vạch trán
        if (d > 6.5 && (q - y + 40) % 4 < 1.5) return VAN; // vằn má
        return chon(HO, 0.8 + s * 3.2);
      },
      { day: 7 },
    );
    for (const h of [-1, 1]) {
      const a = Math.round(x + h * 4 - 0.5);
      hop(t, a - 1, y - 2, a + 1, y - 1, 0xfff08c);
      t.px(a, y - 1, MUC);
      hop(t, a - 1, y - 3, a + 1, y - 3, MUC);
      t.da([[x + h * 4.5, y + 7], [x + h * 2, y + 7], [x + h * 3.4, y + 12]], 0xffffff); // prettier-ignore
    }
    hop(t, x - 2, y + 2, x + 1, y + 3, 0xb84848);
    hop(t, x - 1, y + 4, x, y + 6, MUC);
  },
  vuon(t, x, y) {
    const L = [0x3a2a24, 0x5e4234, 0x86604a, 0xb0845e, 0xd8b084];
    for (const h of [-1, 1])
      t.khoi([[x + h * 10, y + 1, 3.6]], (_x, _y, _s, f) => (f > 1.6 ? 0xe8b494 : L[2]), {
        day: 3,
      });
    t.khoi([[x, y - 1, 9.6]], (_x, _y, s) => chon(L, 0.6 + s * 3.4), { day: 6 });
    t.khoi([[x - 3, y - 1, 3.6, x + 3, y - 1, 3.6], [x - 1.5, y + 5, 4, x + 1.5, y + 5, 4]], (_x, _y, s) => (s > 0.45 ? 0xf4cca8 : 0xd09c7c), { day: 3 }); // prettier-ignore
    for (const h of [-1, 1]) hop(t, Math.round(x + h * 3 - 0.5), y - 2, Math.round(x + h * 3 - 0.5), y, MUC); // prettier-ignore
    t.px(x - 1, y + 3, 0x7c4c3c);
    t.px(x, y + 3, 0x7c4c3c);
    t.net([[x - 3, y + 5], [x - 1, y + 7], [x, y + 7], [x + 2, y + 5]], 0x7c2c30); // prettier-ignore
    // vòng kim cô
    hop(t, x - 8, y - 6, x + 7, y - 5, (_x, q) =>
      t.dac(_x, q) ? DONG[q === y - 6 ? 4 : 2] : null,
    );
  },
};

const VE_CONG = {
  // hai cột son cam, xà cong hếch như lưng cáo, chót đầu xà là đuôi trắng
  cao(t, { cx, y1, chan, lo }) {
    for (const x of chan) {
      cot(t, x, 4, 36, y1 - 6, CAO.slice(0, 4), (_p, y) =>
        y > 52 && y < 56 ? KEM[y === 53 ? 3 : 1] : null,
      );
      hop(t, x - 6, y1 - 6, x + 6, y1, (p, y) => DA[y === y1 - 6 ? 4 : p < x ? 3 : 1]);
    }
    const nua = lo / 2 + 10;
    hop(t, cx - nua, 46, cx + nua - 1, 49, (_x, y) => CAO[y === 46 ? 4 : y === 49 ? 0 : 2]);
    for (let x = Math.ceil(cx - nua - 6); x < cx + nua + 6; x++) {
      const s = Math.abs(x + 0.5 - cx) / (nua + 6);
      const y = Math.round(34 - 9 * s ** 3);
      hop(t, x, y, x, y + 6, (_x, q) => (q === y ? CAO[4] : q > y + 4 ? KEM[q === y + 5 ? 3 : 1] : CAO[s > 0.75 ? 1 : 2])); // prettier-ignore
    }
    for (const h of [-1, 1]) {
      const x = cx + h * (nua + 1);
      t.khoi([[x - h * 5, 29, 3, x + h * 2, 20, 4.4], [x + h * 2, 20, 4.4, x - h, 9, 1.4]], (_x, y, s) => (y < 14 ? KEM[s > 0.4 ? 3 : 1] : chon(CAO, 0.6 + s * 3.6)), { day: 3 }); // prettier-ignore
      den(
        t,
        Math.round(cx + h * (lo / 2 - 8)) - (h > 0 ? 1 : 0),
        49,
        [0x9c3458, 0xf08cb0, 0xfff0e0],
      );
    }
    DAU.cao(t, cx, 30);
  },
  // hai trụ đất, một thân rắn vắt từ trụ này sang trụ kia, đầu thõng giữa cổng
  ran(t, { cx, y1, T, P, chan, lo }) {
    for (const x of chan)
      cot(t, x, 6, 34, y1, DAT, (p, y) => (y > y1 - 4 ? DAT[0] : (y + 1) % 18 < 3 ? ((p + 200) % 6 < 3 ? RAN[2] : DAT[1]) : null)); // prettier-ignore
    const bung = () => false;
    const hoa = (x, y) => Math.abs(((x + 400) % 16) - 8) + Math.abs(((y + 4) % 14) - 7) * 1.4 < 3.6;
    // hai vòng quấn mỗi trụ
    for (const x of chan)
      for (const y of [46, 60])
        t.khoi([[x - 5, y + 2, 4, x + 5, y - 2, 4]], vay((p, q) => q > y + 2 - (p - x) * 0.4, () => false), { day: 4 }); // prettier-ignore
    const ong = [];
    const N = 14;
    const f = (k) => [T + ((P - T) * k) / N, 28 - Math.sin((k / N) * Math.PI) * 8 + Math.sin((k / N) * Math.PI * 4) * 2.4]; // prettier-ignore
    for (let k = 0; k < N; k++) ong.push([...f(k), 6, ...f(k + 1), 6]);
    ong.push([T, 28, 6, T - 1, 40, 4.6], [P, 28, 6, P + 1, 40, 4.6]);
    t.khoi(ong, vay(bung, hoa), { day: 5 });
    for (const h of [-1, 1]) den(t, Math.round(cx + h * (lo / 2 - 9)), 33, [0x9c6a1c, 0xf0c050, 0xfff6c8]); // prettier-ignore
    DAU.ran(t, cx, 27);
  },
  // hai gốc cây lớn, xà nguyên thân phủ rêu, đầu gấu ở giữa
  gau(t, { cx, y1, chan, lo }) {
    for (const x of chan) {
      cot(t, x, 7, 26, y1, GAU, (p, y, u) =>
        y === 26 ? GAU[4] : bam(p, y >> 3, 7) > 0.84 ? chon(GAU, 2.2 - u) : null,
      );
      for (const y of [44, 70])
        hop(t, x - 7, y, x + 7, y + 2, (p, q) => (p % 5 < 2 ? 0x7c6440 : q === y ? 0xd8c08c : 0xa88c58)); // prettier-ignore
      for (let i = 0; i < 3; i++) t.net([[x + i * 3 - 1, 52 + i], [x + i * 3 - 4, 62 + i]], 0xe0bc8c); // prettier-ignore
    }
    const nua = lo / 2 + 18;
    hop(
      t,
      cx - nua,
      28,
      cx + nua - 1,
      39,
      (x, y) =>
      Math.abs(x + 0.5 - cx) > nua - 3 ? GAU[(x + y) % 4 ? 4 : 2] : chon(GAU, 4 - (y - 28) * 0.34 - (bam(x >> 3, y) > 0.8 ? 0.8 : 0)), // prettier-ignore
    );
    for (let x = Math.ceil(cx - nua + 2); x < cx + nua - 2; x++) {
      const d = 31 + Math.round(Math.sin(x * 0.4) * 1.6 + bam(x >> 1, 6) * 4);
      for (let y = 26; y <= d; y++) t.px(x, y, chon(REU, 3.2 - (y - 26) * 0.4));
    }
    // răng thú xâu dây
    for (let x = Math.ceil(cx - lo / 2 + 2); x < cx + lo / 2 - 2; x++) {
      const y = Math.round(41 + Math.sin(((x - cx + lo / 2) / (lo / 2)) * Math.PI) ** 2 * 4);
      t.px(x, y, 0xa88c58);
      if ((x + 200) % 7 === 0) t.da([[x - 1.4, y + 1], [x + 2.4, y + 1], [x + 0.5, y + 6]], 0xfff4dc); // prettier-ignore
    }
    DAU.gau(t, cx, 27);
  },
  // hai cột vằn cắm nanh lớn, xà da hổ, đuôi vắt bên phải
  ho(t, { cx, y1, P, chan, lo }) {
    for (const x of chan) {
      cot(t, x, 5, 24, y1 - 7, HO, (p, y) => (vanHo(p - x, y) ? VAN : null));
      hop(t, x - 7, y1 - 7, x + 7, y1, (p, y) => DA[y === y1 - 7 ? 4 : p < x - 2 ? 3 : p < x + 4 ? 2 : 1]); // prettier-ignore
    }
    t.khoi([[P, 25, 3.4, P + 9, 20, 3], [P + 9, 20, 3, P + 8, 10, 2.6], [P + 8, 10, 2.6, P + 2, 7, 2.4]], (x, y, s) => ((x + y * 2 + 300) % 9 < 3 ? VAN : chon(HO, 0.8 + s * 3.6)), { day: 3 }); // prettier-ignore
    const nua = lo / 2 + 14;
    for (let x = Math.ceil(cx - nua); x < cx + nua; x++) {
      const k = (x + 200) % 11;
      const d = 40 + (k < 5 ? 0 : 1) + Math.round(bam(x >> 2, 8) * 3);
      for (let y = 25; y <= d; y++) {
        const soc = Math.abs(k - 5 + Math.sin(y * 0.5)) < 2.2 - (y - 25) * 0.1;
        t.px(x, y, y === 25 ? HO[4] : soc ? VAN : y > d - 2 ? KEM[y === d ? 1 : 2] : chon(HO, 3.2 - (y - 25) * 0.1)); // prettier-ignore
      }
    }
    // nanh lớn mọc sát hai bên mõm
    for (const h of [-1, 1]) t.da([[cx + h * 11, 36], [cx + h * 5, 36], [cx + h * 7, 54]], (x) => (h * (x - cx) > 8 ? 0xd8c8a0 : 0xfffaea)); // prettier-ignore
    DAU.ho(t, cx, 27);
  },
  // hai cây sống chụm tán, cầu dây treo ngang, quả và đèn
  vuon(t, { cx, y1, chan, lo }) {
    for (const x of chan) {
      const h = x < cx ? 1 : -1;
      cot(t, x, 5, 24, y1, GO, (p, y, u) => (bam(p, y >> 3, 4) > 0.82 ? chon(GO, 2 - u) : null));
      for (const k of [-1, 1]) t.da([[x + k * 4, y1 + 1], [x + k * 4, y1 - 10], [x + k * 7.6, y1 + 1]], GO[k < 0 ? 3 : 1]); // prettier-ignore
      t.khoi([[x, 40, 3, x + h * 14, 28, 2]], (_x, _y, s) => chon(GO, s * 4), { day: 2 });
    }
    // cầu dây: ván ngang, hai dây chùng
    for (let x = Math.ceil(cx - lo / 2 - 2); x < cx + lo / 2 + 2; x++) {
      const v = Math.round(4 * (1 - ((x + 0.5 - cx) / (lo / 2 + 2)) ** 2));
      t.px(x, 34 + v, 0xc8a86c);
      if ((x + 200) % 6 === 0) hop(t, x, 34 + v, x, 41 + v, 0x9c7c4c);
      hop(t, x, 41 + v, x, 44 + v, (_x, y) => (x % 4 === 0 ? GO[0] : GO[y === 41 + v ? 4 : y === 44 + v ? 1 : 3])); // prettier-ignore
    }
    const [T, P] = chan;
    t.tan([[T - 1, 15, 14, 11], [P + 1, 15, 14, 11], [T + 13, 12, 13, 9], [P - 13, 12, 13, 9], [cx, 11, 15, 8]], LA, { hat: 5 }); // prettier-ignore
    for (const [x, y] of [[T - 7, 21], [T + 5, 19], [P + 7, 21], [P - 6, 19]]) t.khoi([[x, y, 2.6]], (_x, _y, s) => (s > 0.6 ? 0xffb8a8 : 0xe87c70), { day: 2 }); // prettier-ignore
    for (const h of [-1, 1]) den(t, Math.round(cx + h * (lo / 2 - 6)), 45, [0x9c6a1c, 0xf0c050, 0xfff6c8]); // prettier-ignore
    DAU.vuon(t, cx, 27);
  },
};

/** Cổng trạm: lòng `rong` ô trống từ đất lên ít nhất 30 điểm, chân mỗi bên gọn trong 1 ô, đầu thú của tộc ở giữa xà. */
export function congToc(toc, rong = 3) {
  const lo = rong * O;
  const t = to(lo + 2 * O + 24, 94);
  const cx = t.w / 2;
  const T = cx - lo / 2 - 8;
  const P = cx + lo / 2 + 7;
  VE_CONG[toc](t, { cx, y1: t.h - 2, T, P, chan: [T, P], lo });
  return vien(t, MUC);
}
