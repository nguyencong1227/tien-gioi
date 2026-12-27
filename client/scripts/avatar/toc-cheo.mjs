// Tóc góc CHÉO cho mọi mã (#2985, mục 108): nền tóc dựng từ bảng số của kiểu (`dai`, `rong`, `mai`, `mai_ben`), còn đồ trên tóc (búi, bím, trâm, hoa, dải lụa)
// lấy nét nhìn thẳng / sau lưng của kiểu đó, tách thành từng MẢNG liền rồi dời theo chỗ của mảng trên khối cầu đầu xoay 45 độ. Kiểu mới thêm vào bảng là có góc chéo ngay.
// Bên GẦN: chéo trước = trái màn hình, chéo sau = phải màn hình (cùng là bên phải của người, như hướng `right`).
import { butToc } from "./dau-moi.mjs";
import { tocSauCheo, tocTruocCheo } from "./goc-cheo.mjs";
import { headHalf, headTileSize, Layer, lerp, RAMP } from "./layers.mjs";
import { nhuomDuoi } from "./lo-10.mjs";
import { bac, bau, dinh, lon, lua, phuSau, traToc } from "./toc.mjs";

const C45 = Math.SQRT1_2;
const kep = (x, a, b) => Math.max(a, Math.min(b, x));

/** Tách các mảng liền (8 hướng) của lớp `G` (hoặc của riêng tập điểm `con`): mỗi mảng là danh sách `[x, y, chỉ số]`. */
function tachMang(G, con = new Set([...G.ramp.keys()].filter((i) => G.ramp[i] >= 0))) {
  const ra = [];
  for (const dau of [...con]) {
    if (!con.delete(dau)) continue;
    const q = [dau];
    for (const o of q)
      for (const dy of [-1, 0, 1])
        for (const dx of [-1, 0, 1]) {
          const x = (o % G.w) + dx;
          const i = o + dy * G.w + dx;
          if (x >= 0 && x < G.w && con.delete(i)) q.push(i);
        }
    ra.push(q.map((i) => [i % G.w, Math.floor(i / G.w), i]));
  }
  return ra;
}

/** Mảng ôm quanh đầu (băng trán, vòng hoa): hàng phủ kín bề ngang thì xoay theo mặt trụ, đồ đính lẻ trên băng (hoa, nơ, ngọc) dời nguyên cụm cho khỏi méo. */
function quan(L, G, T, R, M, truoc, d0) {
  const hang = new Map();
  for (const [x, y, i] of M) {
    if (!hang.has(y)) hang.set(y, new Map());
    hang.get(y).set(x, i);
  }
  const s = truoc ? 1 : -1;
  const dat = (x, y, i, them) => L.put(x, y, G.ramp[i], G.tone[i], G.part[i], d0 + G.depth[i] + them); // prettier-ignore
  const le = new Set();
  for (const [y, H] of hang) {
    const X = [...H.keys()];
    const [a, b] = [Math.min(...X), Math.max(...X)];
    const v = (y + 0.5 - T.oy) / R;
    const nua = Math.min(T.ox - a, b + 1 - T.ox);
    const ban = Math.max(nua, R * Math.sqrt(Math.max(0, 1.05 - v * v)));
    if (nua < ban * 0.7 || X.length < (b - a + 1) * 0.8) {
      for (const i of H.values()) le.add(i);
      continue;
    }
    for (let x = Math.floor(T.ox - ban); x <= T.ox + ban; x++) {
      const u = x + 0.5 - T.ox;
      if (Math.abs(u) > ban) continue;
      const goc = u * C45 - s * Math.sqrt(ban * ban - u * u) * C45;
      const i = H.get(kep(Math.floor(T.ox + goc), a, b));
      if (i !== undefined) dat(x, y, i, 0);
    }
  }
  for (const m of tachMang(G, le)) {
    const X = m.map((p) => p[0]);
    const Y = m.map((p) => p[1]);
    const u = ((Math.min(...X) + Math.max(...X) + 1) / 2 - T.ox) / R;
    const v = ((Math.min(...Y) + Math.max(...Y) + 1) / 2 - T.oy) / R;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    if (z * C45 < s * u * C45) continue; // quay ra phía khuất
    const dx = Math.round((u * C45 + s * z * C45 - u) * R);
    for (const [px, y, i] of m) dat(px + dx, y, i, 0.01);
  }
}
/** Băng trán dính liền với lọn tóc dựng hay lông cài: tách băng thành mảng riêng để còn xoay theo đầu. */
function tachBang(G, T, R, m) {
  const la = ([, y, i]) => G.ramp[i] !== RAMP.HAIR && y + 0.5 - T.oy > -R * 0.85;
  const B = m.filter(la);
  if (!B.length || B.length === m.length) return [m];
  const X = B.map((p) => p[0]);
  const Y = B.map((p) => p[1]);
  const [rong, cao] = [Math.max(...X) - Math.min(...X) + 1, Math.max(...Y) - Math.min(...Y) + 1];
  if (rong < R * 1.7 || cao > R * 0.6) return [m];
  return [B, m.filter((p) => !la(p))];
}
/** Nửa phía `s` (tính từ cột giữa `c`) của mảng `m` ngắn còn `BOP_XA`: lấy mẫu ngược từng cột nên không thủng lỗ. Kiểu có nhiều thanh mảnh (kiếm, tinh thể) khai `bop_xa` lớn hơn để thanh xa không co mất lõi. */
export const BOP_XA = 0.6;
function bopXa(m, c, s, ti = BOP_XA) {
  const o = new Map(m.map((p) => [p[1] * 1000 + p[0], p[2]]));
  const ra = m.filter(([x]) => (x + 0.5 - c) * s <= 0);
  const xa = Math.max(...m.map(([x]) => (x + 0.5 - c) * s));
  for (const y of new Set(m.map((p) => p[1])))
    for (let e = 0; e <= xa * ti; e++) {
      const x = s > 0 ? Math.ceil(c - 0.5 + 1e-6) + e : Math.floor(c - 0.5 - 1e-6) - e;
      const e0 = (x + 0.5 - c) * s;
      const i = o.get(y * 1000 + Math.floor(c + (s * e0) / ti));
      if (i !== undefined) ra.push([x, y, i]);
    }
  return ra;
}
/** Lưới, khăn phủ cả chỏm đầu: vân lặp lại nên giữ nguyên, chỉ đặt lên chỗ có tóc. */
function phu(L, G, m, d0) {
  for (const [x, y, i] of m)
    if (L.at(x, y) >= 0) L.put(x, y, G.ramp[i], G.tone[i], G.part[i], d0 + G.depth[i]);
}

/** Chiếu mọi mảng của `G` (vẽ kiểu nhìn thẳng / sau lưng) sang góc chéo, đặt lên `L`. `lop`: "truoc" | "sau" (sau gáy khi nhìn chéo trước) | "lung" (chéo sau). `giuBen` (`giu_ben` của kiểu): đồ một bên giữ nguyên bên như nhìn thẳng, không lật sang bên gần. `lienKhoi` (`lien_khoi`): khối dựng trên đầu xuống sát trán, không tách hàng dưới ra làm băng trán. */
function chieu(L, G, T, R, lop, d0 = 0, ti = BOP_XA, giuBen = false, lienKhoi = false) {
  const truoc = lop !== "lung";
  const gan = truoc ? -1 : 1;
  let mang = tachMang(G);
  // chấm lẻ rải rác (chân tóc, chấm giới): gom một, xoay theo mặt trụ
  const cham = mang.filter((m) => m.length <= 2);
  if (cham.length >= 5) {
    mang = mang.filter((m) => m.length > 2);
    quan(L, G, T, R, cham.flat(), truoc, d0);
  }
  if (lop !== "sau" && !lienKhoi) mang = mang.flatMap((m) => tachBang(G, T, R, m));
  const O = mang.map((m) => {
    const X = m.map((p) => p[0]);
    const Y = m.map((p) => p[1]);
    const [x0, x1] = [Math.min(...X), Math.max(...X) + 1];
    return {
      m,
      u: ((x0 + x1) / 2 - T.ox) / R,
      v: (Math.min(...Y) + Math.max(...Y) + 1) / 2 / R - T.oy / R,
      dinh: (Math.min(...Y) - T.oy) / R,
      rong: (x1 - x0) / R,
    };
  });
  for (const o of O) {
    const { m, u, v } = o;
    const giua = o.rong > 1.35;
    if (giua && Math.abs(u) < 0.3 && o.dinh > -1.3 && v < 0.6 && lop !== "sau") {
      const caoMang = (v - o.dinh) * 2;
      if (caoMang > 0.75 && (o.rong < 2.1 || o.dinh < -1)) {
        phu(L, G, m, d0);
        continue;
      }
      if (caoMang <= 0.75) {
        quan(L, G, T, R, m, truoc, d0);
        continue;
      }
    }
    // đồ chỉ có MỘT bên thì sang bên gần, như hướng nhìn ngang
    const le = Math.abs(u) > 0.3 && !O.some((p) => p !== o && Math.abs(p.u + u) < 0.25 && Math.abs(p.v - v) < 0.4); // prettier-ignore
    const lat = !giuBen && le && Math.sign(u) !== gan;
    const w = lat ? -u : u;
    const xa = Math.sign(w) === -gan && Math.abs(w) >= 0.75;
    let x;
    if (v < -0.9 || (giua && lop !== "lung")) x = w * 0.8 + (truoc ? -0.1 : -0.12);
    else if (lop === "sau") x = Math.abs(w) < 0.5 ? w - 0.35 : w * (xa ? 0.8 : 0.98);
    else if (Math.abs(w) >= 0.75) x = xa ? w * 0.92 : w * 0.62;
    else if (truoc) x = w * C45 + Math.sqrt(Math.max(0, 1 - w * w - v * v)) * C45;
    else x = w * 0.62 - 0.35;
    const dx = Math.round((x - w) * R);
    // mảng rộng nằm giữa (quạt, nơ, ván miện; trừ khăn, tóc rủ dưới gáy): nửa bên XA ngắn lại, nửa gần giữ nguyên, để đầu không phẳng như nhìn thẳng
    const bop = Math.abs(u) < 0.3 && o.rong > 1.9 && v < 0.6 ? bopXa(m, T.ox + u * R, -gan, ti) : m;
    for (const [px, y, i] of bop) {
      const nx = (lat ? 2 * T.ox - 1 - px : px) + dx;
      const h = headHalf(R, y + 0.5 - T.oy);
      // bên xa: phần trùng với đầu nằm khuất sau đầu
      if (xa && lop !== "sau" && v >= -0.9 && Math.abs(nx + 0.5 - T.ox) < h) continue;
      if (xa && lop === "lung" && L.at(nx, y) >= 0) continue;
      L.put(nx, y, G.ramp[i], G.tone[i], G.part[i], d0 + G.depth[i] - (xa ? 0.5 : 0));
    }
  }
}

/** Phần SAU của kiểu `ma` nhìn chéo, đứng yên (nấc lay do `duaTocCheo` đưa ngang). */
export function tocSauCheoMa(S, dir, ma = 1) {
  if (ma === 1) return tocSauCheo(S, dir, 0);
  const D = traToc(ma);
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  const len = dir === "up_right";
  const cuoi = Math.round(R * D.dai);
  if (!D.troc) {
    const tam = len ? -0.35 : -0.575;
    const nua = 0.4 * D.rong;
    for (let v = -R - 1; v <= cuoi + (len ? 1 : 0); v++) {
      let trai;
      let phai;
      if (v < R * 0.4) {
        const hw = v < -R ? R * 0.4 : (R + 1.2) * Math.sqrt(Math.max(0, 1 - (Math.min(0, v) / (R + 1.2)) ** 2)); // prettier-ignore
        trai = -hw;
        phai = len ? lerp(hw, R * 0.42, kep((v + R * 0.6) / (R * 0.55), 0, 1)) : hw * 0.7;
      } else {
        const t = kep((v - R * 0.4) / Math.max(1, cuoi - R * 0.4), 0, 1);
        trai = lerp(-R - (len ? 0.8 : 1.2), R * (tam - nua), t ** 1.4);
        phai = lerp(R * (len ? 0.42 : 0.5), R * (tam + nua), t);
      }
      const c = (trai + phai) / 2;
      const hw = (phai - trai) / 2;
      const soLe = cuoi > R * 1.2 && v > cuoi - 2;
      for (let x = Math.floor(T.ox + trai); x < Math.ceil(T.ox + phai); x++) {
        const u = (x + 0.5 - T.ox - c) / hw;
        if (Math.abs(u) > 1 || (soLe && (x - T.ox + 60) % 3 === (v > cuoi - 1 ? 0 : 5))) continue;
        let tone = len ? (u < -0.5 ? 0 : u > 0.55 ? 2 : 1) : u < -0.6 ? 1 : 2;
        if (len && v > -R * 0.2 && Math.abs(u + 0.1) < 0.1) tone = 0;
        if (len && v > 0 && Math.abs(u - 0.3) < 0.1) tone = 2;
        L.put(x, T.oy + v, RAMP.HAIR, tone, 23, 0);
      }
    }
    if (D.bac)
      for (const k of len ? [-0.75, 0.05] : [-0.9])
        bac(L, T.ox + R * k, T.oy + R * (len ? -0.4 : 0.7), T.oy + cuoi - 2, 0.1);
  }
  const G = new Layer(T.w, T.h);
  const goc = len ? "up" : "down";
  if (!D.troc) phuSau(G, T, R, goc, D, 0);
  D.sau?.({ ...butToc(G, T, R, { bau, lon, lua }), cheo: true }, goc, 0);
  chieu(L, G, T, R, len ? "lung" : "sau", 0.05, D.bop_xa, D.giu_ben, D.lien_khoi);
  if (D.nhuom) nhuomDuoi(L, T, R, D.nhuom);
  return D.troc ? L : L.finish();
}

/** Chân mái nhìn chéo ở cột `u` (theo bán kính, 0 = giữa ô, mặt quay về bên phải). */
function chanMai(D, u, x) {
  if (D.mai === "vuot") return -0.55;
  if (D.mai === "thua") return x % 2 ? -0.08 : -0.42;
  if (D.mai === "lech") return u > 0.7 ? -0.5 : lerp(-0.08, -0.55, kep((u + 0.3) / 1, 0, 1));
  const d = u - 0.42;
  if (Math.abs(d) < 0.13) return -0.62;
  return d < 0 ? lerp(-0.15, -0.55, kep((u + 0.3) / 0.6, 0, 1)) : -0.3;
}

/** Phần TRƯỚC của kiểu `ma` nhìn chéo. */
export function tocTruocCheoMa(S, dir, ma = 1) {
  if (ma === 1) return tocTruocCheo(S, dir);
  const D = traToc(ma);
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  const len = dir === "up_right";
  if (len) {
    // chéo sau: chỉ thấy mai tóc trước tai, dài theo kiểu
    if (!D.troc && D.mai_ben > 0.1)
      for (let v = Math.round(-R * 0.3); v < R * kep(D.mai_ben, 0.2, 1.3); v++)
        L.put(T.ox + Math.round(R * 0.72), T.oy + v, RAMP.HAIR, 2, 24, 2);
    if (D.nhuom) nhuomDuoi(L, T, R, D.nhuom);
    return L.finish();
  }
  if (!D.troc) {
    const ganDay = R * kep(D.mai_ben, 0.05, 0.62);
    const xaDay = R * Math.min(D.mai_ben, 1.5) * 0.85;
    const maiDai = R * D.mai_ben;
    for (let v = -R - 1; v < Math.max(R, maiDai); v++) {
      const hw = v < -R ? R * 0.3 : v >= R ? R * 0.72 : headHalf(R, v);
      for (let x = T.ox - R - 2; x <= T.ox + R + 1; x++) {
        const u = x + 0.5 - T.ox;
        const trong = Math.abs(u) <= hw + (v < -R * 0.45 ? 1 : 0.4);
        const day = u < -R * 0.3 ? ganDay : u > R * 0.76 ? xaDay : R * chanMai(D, u / R, x);
        // lọn mai buông: bên gần trước tai, bên xa sát ngoài má
        const mai = v < maiDai && u >= -R * 0.66 && u < -R * 0.3;
        const maiXa = v > R * 0.2 && v < xaDay && u > R * 0.76 && u <= R + 0.6;
        if (!((trong && v < day) || (mai && (trong || v > 0)) || maiXa)) continue;
        let tone = u < -R * 0.15 && v < -R * 0.45 ? 0 : u > R * 0.55 || (u < -R * 0.4 && v > 0) ? 2 : 1; // prettier-ignore
        if (Math.abs(v + R * 0.62) < 0.6 && u > -R * 0.7 && u < R * 0.2) tone = 0;
        if (D.mai === "vuot" && v < -R * 0.3 && Math.floor(u + 20) % 3 === 0) tone = 2;
        L.put(x, T.oy + v, RAMP.HAIR, tone, 24, 2);
      }
    }
    if (D.bac) bac(L, T.ox - R * 0.6, T.oy - R * 0.5, T.oy + maiDai, 2.1);
  }
  const G = new Layer(T.w, T.h);
  if (!D.troc) dinh(G, T, R, "down", D);
  D.truoc?.({ ...butToc(G, T, R, { bau, lon, lua }), cheo: true }, "down");
  chieu(L, G, T, R, "truoc", 0.05, D.bop_xa, D.giu_ben, D.lien_khoi);
  if (D.nhuom) nhuomDuoi(L, T, R, D.nhuom);
  return D.troc ? L : L.finish();
}
