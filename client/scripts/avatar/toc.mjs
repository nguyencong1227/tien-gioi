// KIỂU TÓC của nhân vật theo lớp (L3, #2001): kiểu 1 là mẫu L0 (`layers.mjs`, giữ nguyên từng byte), kiểu 2-8 dựng từ bảng số `TOC` ở đây.
// Mã + tên theo ô `hair` của `shared/src/cosmetics.ts`. Mỗi kiểu hai lớp: phần SAU (3 hướng x 2 tư thế lay) và phần TRƯỚC (3 hướng), vẽ trong ô đầu.
import {
  hairBackTile,
  hairFrontTile,
  headHalf,
  headTileSize,
  knot,
  Layer,
  lerp,
  RAMP,
} from "./layers.mjs";
import { butToc, TOC_MOI } from "./dau-moi.mjs";
import { TOC_MOI_2 } from "./dau-moi-2.mjs";
import { TOC_LO_3 } from "./lo-3.mjs";
import { TOC_LO_4 } from "./lo-4.mjs";
import { TOC_LO_5 } from "./lo-5.mjs";
import { TOC_LO_6, TOC_LO_6_U } from "./lo-6.mjs";
import { laCheo } from "./goc-cheo.mjs";
import { tocSauCheoMa, tocTruocCheoMa } from "./toc-cheo.mjs";
import { TOC_LO_7 } from "./lo-7.mjs";
import { TOC_LO_8 } from "./lo-8.mjs";
import { nhuomDuoi, TOC_LO_10 } from "./lo-10.mjs";
import { TOC_LO_11 } from "./lo-11.mjs";
import { TOC_LO_12 } from "./lo-12.mjs";
import { TOC_LO_13 } from "./lo-13.mjs";
import { TOC_LO_14 } from "./lo-14.mjs";
import { TOC_LO_15 } from "./lo-15.mjs";
import { TOC_LO_16 } from "./lo-16.mjs";
import { TOC_LO_17 } from "./lo-17.mjs";
import { TOC_LO_18 } from "./lo-18.mjs";
import { TOC_LO_19 } from "./lo-19.mjs";
import { TOC_LO_20 } from "./lo-20.mjs";
import { TOC_LO_21 } from "./lo-21.mjs";
import { TOC_LO_22 } from "./lo-22.mjs";
import { TOC_LO_23 } from "./lo-23.mjs";
import { TOC_LO_24 } from "./lo-24.mjs";
import { TOC_LO_25 } from "./lo-25.mjs";
import { TOC_LO_26 } from "./lo-26.mjs";
import { TOC_LO_27 } from "./lo-27.mjs";
import { TOC_LO_28 } from "./lo-28.mjs";
import { TOC_LO_29 } from "./lo-29.mjs";
import { TOC_LO_30 } from "./lo-30.mjs";
import { TOC_LO_31 } from "./lo-31.mjs";
import { TOC_LO_32 } from "./lo-32.mjs";
import { TOC_LO_33 } from "./lo-33.mjs";
import { TOC_LO_34 } from "./lo-34.mjs";
import { TOC_LO_35 } from "./lo-35.mjs";
import { TOC_LO_36 } from "./lo-36.mjs";
import { TOC_LO_37 } from "./lo-37.mjs";
import { TOC_LO_38 } from "./lo-38.mjs";
import { TOC_LO_39 } from "./lo-39.mjs";
import { TOC_LO_40 } from "./lo-40.mjs";
import { TOC_LO_41 } from "./lo-41.mjs";
import { TOC_LO_42 } from "./lo-42.mjs";
import { TOC_LO_43 } from "./lo-43.mjs";
import { TOC_LO_44 } from "./lo-44.mjs";
import { TOC_LO_45 } from "./lo-45.mjs";
import { TOC_LO_46 } from "./lo-46.mjs";
import { TOC_LO_9 } from "./lo-9.mjs";

/**
 * `dai`: đuôi tóc sau dài mấy lần bán kính đầu (tính từ tâm đầu); `rong`: nửa bề rộng ở cuối đuôi (theo bán kính); `mai`: kiểu mái trước trán;
 * `mai_ben`: tóc mai buông dài mấy lần bán kính; `bui`: kiểu búi / buộc; `lua`: dải lụa buông dài; `bac`: vài sợi bạc; `tet`: đuôi tóc tết.
 */
export const TOC = {
  2: { ten: "xoã dài", dai: 3.1, rong: 1.05, mai: "ngoi", mai_ben: 1.75, bui: null },
  3: { ten: "mái thưa", dai: 1.55, rong: 0.95, mai: "thua", mai_ben: 0.95, bui: null },
  4: { ten: "búi thấp", dai: 0.75, rong: 0.6, mai: "lech", mai_ben: 0.55, bui: "thap" },
  5: { ten: "đạo sĩ", dai: 0.8, rong: 0.6, mai: "vuot", mai_ben: 0.3, bui: "quan", lua: 1.9 },
  6: { ten: "vạn kiếp", dai: 3.2, rong: 0.9, mai: "lech", mai_ben: 1.9, bui: "cao", bac: true },
  7: { ten: "đan sư", dai: 0.8, rong: 0.6, mai: "thua", mai_ben: 0.5, bui: "tram" },
  8: { ten: "kiếm khách", dai: 0.7, rong: 0.6, mai: "vuot", mai_ben: 0.55, bui: "duoi", tet: true },
};
/** Mọi mã tóc có hình. */
export const MA_TOC = [1, ...Object.keys(TOC).map(Number)];

/** Dòng bảng của kiểu tóc `ma` (kiểu 1 không có bảng). */
export const traToc = (ma) =>
  TOC[ma] ??
  TOC_MOI[ma] ??
  TOC_MOI_2[ma] ??
  TOC_LO_3[ma] ??
  TOC_LO_4[ma] ??
  TOC_LO_5[ma] ??
  TOC_LO_6[ma] ??
  TOC_LO_7[ma] ??
  TOC_LO_8[ma] ??
  TOC_LO_9[ma] ??
  TOC_LO_10[ma] ??
  TOC_LO_11[ma] ??
  TOC_LO_12[ma] ??
  TOC_LO_13[ma] ??
  TOC_LO_14[ma] ??
  TOC_LO_15[ma] ??
  TOC_LO_16[ma] ??
  TOC_LO_17[ma] ??
  TOC_LO_18[ma] ??
  TOC_LO_19[ma] ??
  TOC_LO_20[ma] ??
  TOC_LO_21[ma] ??
  TOC_LO_22[ma] ??
  TOC_LO_23[ma] ??
  TOC_LO_24[ma] ??
  TOC_LO_25[ma] ??
  TOC_LO_26[ma] ??
  TOC_LO_27[ma] ??
  TOC_LO_28[ma] ??
  TOC_LO_29[ma] ??
  TOC_LO_30[ma] ??
  TOC_LO_31[ma] ??
  TOC_LO_32[ma] ??
  TOC_LO_33[ma] ??
  TOC_LO_34[ma] ??
  TOC_LO_35[ma] ??
  TOC_LO_36[ma] ??
  TOC_LO_37[ma] ??
  TOC_LO_38[ma] ??
  TOC_LO_39[ma] ??
  TOC_LO_40[ma] ??
  TOC_LO_41[ma] ??
  TOC_LO_42[ma] ??
  TOC_LO_43[ma] ??
  TOC_LO_44[ma] ??
  TOC_LO_45[ma] ??
  TOC_LO_46[ma] ??
  TOC_LO_6_U[ma];

/** Khối bầu dục có sáng từ trên-trái (búi tóc). */
export function bau(L, cx, cy, rx, ry, d, ramp = RAMP.HAIR) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x + 0.5 - cx) / rx;
      const v = (y + 0.5 - cy) / ry;
      if (u * u + v * v > 1) continue;
      L.put(x, y, ramp, u < -0.1 && v < 0 ? 0 : u + v > 0.75 ? 2 : 1, 20, d);
    }
}
/** Lọn / đuôi tóc theo đường gấp khúc `[x, y, nửa rộng]`; `tet` = khúc sáng tối xen kẽ như bím. */
export function lon(L, pts, d, { tet = false, ramp = RAMP.HAIR, part = 23 } = {}) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0, r0] = pts[i - 1];
    const [x1, y1, r1] = pts[i];
    const n = Math.max(1, Math.ceil(Math.abs(y1 - y0)), Math.ceil(Math.abs(x1 - x0)));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const cx = lerp(x0, x1, t);
      const y = Math.round(lerp(y0, y1, t));
      const hw = lerp(r0, r1, t);
      for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
        const u = (x + 0.5 - cx) / Math.max(hw, 0.01);
        if (Math.abs(u) > 1) continue;
        // bím: cứ ba hàng một khấc tối chạy chéo
        const khac = tet && (y + (u > 0 ? 1 : 0)) % 3 === 0;
        L.put(x, y, ramp, khac ? 2 : u < -0.3 ? 0 : u > 0.45 ? 2 : 1, part, d);
      }
    }
  }
}
/** Dải lụa một điểm rộng, màu phụ của y phục. */
export function lua(L, x, y0, n, lech, d) {
  for (let i = 0; i < n; i++)
    L.put(Math.round(x + (lech * i) / n), Math.round(y0 + i), RAMP.SUB, i % 4 === 3 ? 2 : 1, 22, d);
}
/** Sợi bạc buông dọc. */
export function bac(L, x, y0, y1, d) {
  for (let y = Math.round(y0); y <= y1; y++)
    if ((y + Math.round(x)) % 6 && L.at(Math.round(x), y) === RAMP.HAIR)
      L.put(Math.round(x), y, RAMP.WHITE, 2, 23, d); // đứt quãng, sắc xám: vài sợi, không thành vạch sơn
}

/** Phần SAU của kiểu `ma`. */
export function tocSau(S, dir, sway = 0, ma = 1) {
  if (ma === 1) return hairBackTile(S, dir, sway);
  const D = traToc(ma);
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  if (D.troc) {
    D.sau?.(butToc(L, T, R, { bau, lon, lua }), dir, sway);
    return L; // đầu cạo: chỉ có nét riêng, không nền tóc, không viền mực
  }
  const cuoi = Math.round(R * D.dai);
  const lech = (v) => (v > R + 2 ? sway : 0);
  if (dir === "right") {
    // nhìn ngang: tóc sau gáy; đuôi càng dài càng thon
    for (let v = -Math.round(R * 0.4); v <= cuoi; v++) {
      const t = Math.max(0, v) / Math.max(1, cuoi);
      const c = T.ox - R * 0.68 - 0.08 * Math.max(0, v) - lech(v);
      const hw = lerp(R * 0.48, R * 0.3 * D.rong + 0.4, t);
      for (let x = Math.floor(c - hw); x < Math.ceil(c + hw); x++) {
        const u = (x + 0.5 - c) / hw;
        if (Math.abs(u) <= 1) L.put(x, T.oy + v, RAMP.HAIR, u < -0.3 ? 1 : 2, 23, 0);
      }
    }
    if (D.bac) bac(L, T.ox - R * 0.8, T.oy + R * 0.6, T.oy + cuoi - 2, 0.1);
    if (D.bui === "duoi")
      lon(
        L,
        [
          [T.ox - R * 0.55, T.oy - R * 1.25, R * 0.3],
          [T.ox - R * 1.15, T.oy - R * 0.9, R * 0.36],
          [T.ox - R * 1.3 - sway, T.oy + R * 0.5, R * 0.34],
          [T.ox - R * 1.2 - sway * 2, T.oy + R * 1.9, R * 0.16],
        ],
        1,
        { tet: D.tet },
      );
    if (D.bui === "thap") {
      bau(L, T.ox - R * 1.12, T.oy + R * 0.42, R * 0.5, R * 0.48, 1);
      for (let i = -1; i <= 1; i++)
        L.put(Math.round(T.ox - R * 0.78), Math.round(T.oy + R * 0.42) + i, RAMP.SUB, 1, 22, 1.2);
    }
    if (D.lua)
      for (const k of [0, 2])
        lua(
          L,
          T.ox - R * 0.55 - k,
          T.oy - R * 1.1,
          Math.round(R * D.lua) - k,
          -R * 0.7 - sway * 2,
          1.3,
        );
    D.sau?.(butToc(L, T, R, { bau, lon, lua }), dir, sway);
    if (D.nhuom) nhuomDuoi(L, T, R, D.nhuom);
    return L.finish();
  }
  const up = dir === "up";
  for (let v = -R - 1; v <= cuoi + (up ? 1 : 0); v++) {
    const y = T.oy + v;
    let hw;
    if (v < (up ? R * 0.5 : 0))
      hw = up
        ? Math.max(headHalf(R, Math.max(-R + 0.01, Math.min(R - 0.01, v))), 0) + 1.2
        : (R + 1.3) * Math.sqrt(Math.max(0, 1 - (v / (R + 1.3)) ** 2));
    else {
      const v0 = up ? R * 0.5 : 0;
      hw = lerp(R + (up ? 0.9 : 1.2), R * D.rong, ((v - v0) / Math.max(1, cuoi - v0)) ** 1.4);
    }
    if (up && v < -R) hw = R * 0.4;
    // gấu tóc xoã so le chứ không cắt phẳng
    const soLe = cuoi > R * 1.2 && v > cuoi - 2;
    for (let x = Math.floor(T.ox - hw); x < Math.ceil(T.ox + hw); x++) {
      const u = (x + 0.5 - T.ox) / hw;
      if (Math.abs(u) > 1 || (soLe && (x - T.ox + 60) % 3 === (v > cuoi - 1 ? 0 : 5))) continue;
      let tone = up ? (u < -0.55 ? 0 : u > 0.5 ? 2 : 1) : u < -0.6 ? 1 : 2;
      if (up && v > -R * 0.2 && Math.abs(u + 0.18) < 0.09) tone = 0;
      if (up && v > 0 && Math.abs(u - 0.22) < 0.09) tone = 2;
      L.put(x + lech(v), y, RAMP.HAIR, tone, 23, 0);
    }
  }
  if (D.bac)
    for (const k of up ? [-0.6, 0.45] : [-0.95, 0.95])
      bac(L, T.ox + R * k, T.oy + (up ? -R * 0.4 : R * 0.7), T.oy + cuoi - 2, 0.1);
  phuSau(L, T, R, dir, D, sway);
  D.sau?.(butToc(L, T, R, { bau, lon, lua }), dir, sway);
  if (D.nhuom) nhuomDuoi(L, T, R, D.nhuom);
  return L.finish();
}

/** Búi / đuôi / dải lụa của trường `bui`, `lua` ở phần sau, nhìn thẳng hoặc sau lưng. */
export function phuSau(L, T, R, dir, D, sway) {
  if (dir === "up") {
    // nhìn sau lưng: búi / đuôi / dải lụa nằm TRÊN tóc
    if (D.bui === "thap") {
      bau(L, T.ox, T.oy + R * 1.02, R * 0.6, R * 0.5, 2);
      for (let x = -2; x < 2; x++)
        L.put(T.ox + x, Math.round(T.oy + R * 0.5), RAMP.SUB, 1, 22, 2.4);
    }
    if (D.bui === "duoi") {
      lon(
        L,
        [
          [T.ox, T.oy - R * 1.2, R * 0.34],
          [T.ox, T.oy - R * 0.3, R * 0.42],
          [T.ox + sway, T.oy + R * 1.2, R * 0.38],
          [T.ox + sway * 2, T.oy + R * 2.3, R * 0.14],
        ],
        1,
        { tet: D.tet },
      );
      for (let x = -2; x < 2; x++)
        L.put(T.ox + x, Math.round(T.oy - R * 0.95), RAMP.SUB, 1, 22, 1.4);
    }
    dinh(L, T, R, dir, D, sway);
  } else if (D.bui === "duoi") {
    // nhìn thẳng: đuôi tóc buộc cao vắt sang một bên vai
    lon(
      L,
      [
        [T.ox + R * 0.5, T.oy - R * 1.2, R * 0.3],
        [T.ox + R * 1.15, T.oy - R * 0.5, R * 0.34],
        [T.ox + R * 1.2 + sway, T.oy + R * 0.9, R * 0.3],
        [T.ox + R * 1.1 + sway * 2, T.oy + R * 1.8, R * 0.14],
      ],
      1,
      { tet: D.tet },
    );
  } else if (D.lua)
    for (const s of [-1, 1])
      lua(
        L,
        T.ox + s * R * 0.9 - (s < 0 ? 1 : 0),
        T.oy - R * 0.9,
        Math.round(R * D.lua),
        s * (R * 0.45 + sway),
        1,
      );
}

/** Số nấc lay của tóc sau: 0, 1 là hai tư thế cũ; từ 2 trở đi là độ lệch của ĐUÔI tóc `TOC_LECH[nấc]` (px). */
export const TOC_LECH = [null, null, -2, -1, 1, 2, 3, 4];
/** Độ phất (-2 .. 2,8) của đồ đeo đi theo tóc: 0 / 1 như hai tư thế cũ, nấc >= 2 tỉ lệ với độ lệch đuôi tóc nên dải lụa không giật giữa hai nấc. */
export const phatTheoToc = (nac) => (nac < 2 ? nac : TOC_LECH[nac] * 0.7);
/**
 * Tóc sau ở nấc lay `nac`. Nấc >= 2: lấy hình đứng yên rồi đưa ngang từng hàng, càng xuống đuôi càng lệch (gốc tóc dính đầu).
 * Nhìn ngang: dương = đuôi bay ra SAU lưng; nhìn thẳng / sau lưng: dương = sang phải màn hình.
 */
export function tocLay(S, dir, nac = 0, ma = 1) {
  if (laCheo(dir)) return duaTocCheo(S, tocSauCheoMa(S, dir, ma), nac);
  if (nac < 2) return tocSau(S, dir, nac, ma);
  // nhìn thẳng / sau lưng: tóc rộng gần kín ô nên đuôi chỉ lay tới 2 px, quá nữa thì bị cắt
  return duaNgang(
    S,
    tocSau(S, dir, 0, ma),
    dir === "right" ? -TOC_LECH[nac] : Math.min(2, TOC_LECH[nac]),
  );
}
/** Tóc góc chéo ở nấc `nac`: đuôi bay ra SAU lưng (trái màn hình), như nhìn ngang. */
const duaTocCheo = (S, goc, nac) => duaNgang(S, goc, -(nac < 2 ? nac : TOC_LECH[nac]));
/** Đưa ngang từng hàng của ô tóc `goc`: đuôi lệch `px`, gốc tóc đứng yên. */
function duaNgang(S, goc, px) {
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  const y0 = T.oy + S.headR * 0.35;
  let duoi = 0;
  for (let i = 0; i < goc.ramp.length; i++) if (goc.ramp[i] >= 0) duoi = Math.floor(i / T.w);
  for (let y = 0; y < T.h; y++) {
    const t = Math.max(0, (y - y0) / Math.max(1, duoi - y0));
    const d = Math.round(px * t ** 1.3);
    for (let x = 0; x < T.w; x++) {
      const i = y * T.w + x;
      const x2 = x + d;
      if (goc.ramp[i] < 0 || x2 < 0 || x2 >= T.w) continue;
      const j = y * T.w + x2;
      L.ramp[j] = goc.ramp[i];
      L.tone[j] = goc.tone[i];
    }
  }
  return L;
}

/** Búi / buộc trên đỉnh đầu (thuộc phần trước khi nhìn thẳng / ngang, phần sau khi nhìn sau lưng). */
export function dinh(L, T, R, dir, D, sway = 0) {
  const ngang = dir === "right";
  const cx = ngang ? T.ox - R * 0.2 : T.ox;
  if (D.bui === "cao") knot(L, T, R, cx, 3, dir !== "right");
  if (D.bui === "quan") {
    // búi đạo sĩ: búi tròn trong phát quan nhỏ, hai dải lụa
    bau(L, cx, T.oy - R * 1.42, R * 0.5, R * 0.46, 3);
    const y = Math.round(T.oy - R * 1.12);
    for (let x = Math.round(cx - R * 0.5); x < Math.round(cx + R * 0.5); x++) {
      L.put(x, y, RAMP.SUB, x < cx ? 0 : 1, 22, 3.2);
      L.put(x, y + 1, RAMP.SUB, 2, 22, 3.2);
    }
    L.put(Math.round(cx) - (ngang ? 0 : 1), y - 1, RAMP.GOLD, 0, 21, 3.4);
    if (dir === "up")
      for (const s of [-1, 1])
        lua(
          L,
          T.ox + s * 2 - (s < 0 ? 0 : 1),
          y + 2,
          Math.round(R * D.lua),
          s * (R * 0.35 + sway),
          3.1,
        );
  }
  if (D.bui === "tram") {
    // búi lệch của đan sư: trâm đồng cài chéo
    const bx = ngang ? T.ox - R * 0.6 : dir === "up" ? T.ox - R * 0.35 : T.ox + R * 0.35;
    const by = T.oy - R * 1.12;
    bau(L, bx, by, R * 0.52, R * 0.44, 3);
    const huong = dir === "up" ? -1 : 1;
    for (let i = -Math.round(R * 0.8); i <= Math.round(R * 0.8); i++)
      L.put(
        Math.round(bx + i * huong),
        Math.round(by - i * 0.55),
        RAMP.GOLD,
        i > R * 0.5 ? 0 : i < -R * 0.4 ? 2 : 1,
        21,
        3.3,
      );
  }
  if (D.bui === "duoi" && dir !== "up") {
    // chỗ buộc đuôi ngựa: gò tóc + dây buộc
    const bx = ngang ? T.ox - R * 0.5 : T.ox + R * 0.15;
    bau(L, bx, T.oy - R * 1.08, R * 0.42, R * 0.32, 3);
    for (let i = 0; i < 3; i++)
      L.put(Math.round(bx - 1.5) + i, Math.round(T.oy - R * 0.92), RAMP.SUB, i ? 1 : 0, 22, 3.2);
  }
}

/** Đường chân mái (hàng `v` thấp nhất còn tóc) ở cột `u` khi nhìn thẳng. */
function duongMai(kieu, R, u) {
  const au = Math.abs(u);
  if (kieu === "vuot") return au < R * 0.7 ? -R * 0.55 : -R * 0.1; // vuốt ngược, lộ trán
  if (kieu === "lech")
    return u > R * 0.35 ? -R * 0.5 : lerp(-R * 0.05, -R * 0.55, (u + R) / (R * 1.35)); // rẽ ngôi lệch
  if (kieu === "thua") return Math.abs(Math.floor(u)) % 2 ? -R * 0.08 : -R * 0.42; // mái thưa: lọn dài lọn ngắn xen kẽ
  return au < R * 0.14 ? -R * 0.62 : lerp(-R * 0.5, -R * 0.12, Math.min(1, au / (R * 0.8)));
}

/** Phần TRƯỚC của kiểu `ma`. */
export function tocTruoc(S, dir, ma = 1) {
  if (laCheo(dir)) return tocTruocCheoMa(S, dir, ma);
  if (ma === 1) return hairFrontTile(S, dir);
  const D = traToc(ma);
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  if (dir === "up") return L;
  if (D.troc) {
    D.truoc?.(butToc(L, T, R, { bau, lon, lua }), dir);
    return L;
  }
  const maiDai = R * D.mai_ben;
  for (let v = -R - 1; v < Math.max(R, maiDai); v++) {
    const y = T.oy + v;
    const hwHead = v < -R ? R * 0.2 : v >= R ? R * 0.72 : headHalf(R, v);
    for (let x = T.ox - R - 2; x <= T.ox + R + 1; x++) {
      const u = x + 0.5 - T.ox;
      const au = Math.abs(u);
      let on;
      if (dir === "down") {
        const mai = au > R * 0.78;
        const day = mai ? maiDai : duongMai(D.mai, R, u);
        // tóc mai dài hơn cằm: buông thẳng hai bên cổ, không theo đường cằm
        const ngoai = mai && v > R * 0.2 ? R + 0.6 : hwHead + (v < -R * 0.2 ? 1 : 0.4);
        on = au <= ngoai && v < day;
      } else {
        const sau = u < -R * 0.12 + Math.max(0, v) * 0.1 && v < R * 0.72;
        const tran = D.mai === "vuot" ? -R * 0.55 : D.mai === "thua" ? -R * 0.12 : -R * 0.36;
        const dinhDau = v < tran && u < R * (D.mai === "vuot" ? 0.7 : 0.9);
        const mai = u >= -R * 0.25 && u < R * 0.14 && v < maiDai;
        on =
          (v < R ? au <= hwHead + (v < -R * 0.2 || u < 0 ? 1 : 0.2) : true) &&
          (sau || dinhDau || mai);
      }
      if (!on) continue;
      let tone = u < -R * 0.15 && v < -R * 0.45 ? 0 : u > R * 0.5 ? 2 : 1;
      if (Math.abs(v + R * 0.62) < 0.6 && u > -R * 0.7 && u < R * 0.25) tone = 0;
      if (D.mai === "vuot" && v < -R * 0.3 && Math.floor(u + 20) % 3 === 0) tone = 2; // nếp chải ngược
      L.put(x, y, RAMP.HAIR, tone, 24, 2);
    }
  }
  if (D.bac) {
    bac(L, T.ox - R * 0.9, T.oy - R * 0.5, T.oy + maiDai, 2.1);
    if (dir === "down") bac(L, T.ox + R * 0.45, T.oy - R, T.oy, 2.1);
  }
  dinh(L, T, R, dir, D);
  D.truoc?.(butToc(L, T, R, { bau, lon, lua }), dir);
  if (D.nhuom) nhuomDuoi(L, T, R, D.nhuom);
  return L.finish();
}
