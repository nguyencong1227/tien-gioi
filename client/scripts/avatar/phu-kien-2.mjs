// PHỤ KIỆN 7-10 (ô `accessory`, QUYET_DINH_M3 mục 100.3, #2830): lô hai, Đã duyệt 25/12, nằm trong gói game. Cùng lưới khung và cùng vị trí lớp với `phu-kien.mjs`
// (ngay DƯỚI `hairFront`), nên món nằm SAU lưng (cánh, đuôi) tự khoét chỗ thân, tay áo và đầu thay vì cần thêm một lớp phía sau.
import { khungNet, drawHead, HOLE, Layer, lerp, RAMP } from "./layers.mjs";
import { PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { PHU_KIEN_4 } from "./lo-4.mjs";
import { PHU_KIEN_5 } from "./lo-5.mjs";
import { PHU_KIEN_6 } from "./lo-6.mjs";
import { PHU_KIEN_7 } from "./lo-7.mjs";
import { PHU_KIEN_8 } from "./lo-8.mjs";
import { PHU_KIEN_10 } from "./lo-10.mjs";
import { PHU_KIEN_11 } from "./lo-11.mjs";
import { PHU_KIEN_12 } from "./lo-12.mjs";
import { PHU_KIEN_13 } from "./lo-13.mjs";
import { PHU_KIEN_14 } from "./lo-14.mjs";
import { PHU_KIEN_15 } from "./lo-15.mjs";
import { PHU_KIEN_16 } from "./lo-16.mjs";
import { PHU_KIEN_17 } from "./lo-17.mjs";
import { PHU_KIEN_18 } from "./lo-18.mjs";
import { PHU_KIEN_19 } from "./lo-19.mjs";
import { PHU_KIEN_20 } from "./lo-20.mjs";
import { PHU_KIEN_21 } from "./lo-21.mjs";
import { PHU_KIEN_22 } from "./lo-22.mjs";
import { PHU_KIEN_23 } from "./lo-23.mjs";
import { PHU_KIEN_24 } from "./lo-24.mjs";
import { PHU_KIEN_25 } from "./lo-25.mjs";
import { PHU_KIEN_26 } from "./lo-26.mjs";
import { PHU_KIEN_27 } from "./lo-27.mjs";
import { PHU_KIEN_28 } from "./lo-28.mjs";
import { PHU_KIEN_29 } from "./lo-29.mjs";
import { PHU_KIEN_30 } from "./lo-30.mjs";
import { PHU_KIEN_31 } from "./lo-31.mjs";
import { PHU_KIEN_32 } from "./lo-32.mjs";
import { PHU_KIEN_33 } from "./lo-33.mjs";
import { PHU_KIEN_34 } from "./lo-34.mjs";
import { PHU_KIEN_35 } from "./lo-35.mjs";
import { PHU_KIEN_36 } from "./lo-36.mjs";
import { PHU_KIEN_37 } from "./lo-37.mjs";
import { PHU_KIEN_38 } from "./lo-38.mjs";
import { PHU_KIEN_39 } from "./lo-39.mjs";
import { PHU_KIEN_40 } from "./lo-40.mjs";
import { PHU_KIEN_41 } from "./lo-41.mjs";
import { PHU_KIEN_42 } from "./lo-42.mjs";
import { PHU_KIEN_43 } from "./lo-43.mjs";
import { PHU_KIEN_44 } from "./lo-44.mjs";
import { PHU_KIEN_45 } from "./lo-45.mjs";
import { PHU_KIEN_46 } from "./lo-46.mjs";
import { PHU_KIEN_9 } from "./lo-9.mjs";

const { MAIN, SUB, WHITE, GOLD, LIP } = RAMP;
export const PHU_KIEN_2 = {
  7: { ten: "Linh hồ tai đuôi", id: "acc_linh_ho" },
  8: { ten: "Linh vũ dực", id: "acc_linh_vu_duc" },
  9: { ten: "Khăn quàng lữ khách", id: "acc_khan_quang" },
  10: { ten: "Hồ lô tửu", id: "acc_ho_lo" },
};
/** Màu thật (chính, phụ) của từng món. */
export const PHU_KIEN_2_MAU = {
  7: [0xf0a050, 0xfff0dc],
  8: [0xdce8ff, 0x7fa8f0],
  9: [0xc23a3a, 0xf0d9a0],
  10: [0xd9963c, 0xc03a34],
};
export const MA_PHU_KIEN_2 = Object.keys(PHU_KIEN_2);

/** Độ phất theo nhịp tóc: 0 / 1 là hai tư thế cũ, từ 2 là nấc lay của bộ động tác mới (`TOC_LECH`). */
const lay = (J) => [0, 1, -1, -0.5, 0.5, 1, 1.5, 2][J.pose.hair] ?? 0;

/** Món đeo SAU lưng (mọc từ lưng, hông sau): nhìn chéo thì tâm nằm phía lưng. */
const SAU_LUNG = new Set([
  7, 8, 11, 13, 14, 17, 21, 22, 23, 25, 27, 30, 33, 34, 36, 37, 40, 43, 46, 48, 50, 56, 58,
]);

export function phuKienLayer2(S, J0, ma) {
  const J = { ...khungNet(J0, SAU_LUNG.has(+ma)), sauDau: false };
  const cheo = !!J.cheo;
  // bên phải màn hình là cánh / cờ ở phía XA khi nhìn chéo: ngắn lại; bên trái chĩa về sau nên giữ nguyên
  const be = (s) => (cheo && s > 0 ? 0.62 : 1);
  const nguc = khungNet(J0).shC;
  if (
    !PHU_KIEN_2[ma] &&
    !PHU_KIEN_3[ma] &&
    !PHU_KIEN_4[ma] &&
    !PHU_KIEN_5[ma] &&
    !PHU_KIEN_6[ma] &&
    !PHU_KIEN_7[ma] &&
    !PHU_KIEN_8[ma] &&
    !PHU_KIEN_9[ma] &&
    !PHU_KIEN_10[ma] &&
    !PHU_KIEN_11[ma] &&
    !PHU_KIEN_12[ma] &&
    !PHU_KIEN_13[ma] &&
    !PHU_KIEN_14[ma] &&
    !PHU_KIEN_15[ma] &&
    !PHU_KIEN_16[ma] &&
    !PHU_KIEN_17[ma] &&
    !PHU_KIEN_18[ma] &&
    !PHU_KIEN_19[ma] &&
    !PHU_KIEN_20[ma] &&
    !PHU_KIEN_21[ma] &&
    !PHU_KIEN_22[ma] &&
    !PHU_KIEN_23[ma] &&
    !PHU_KIEN_24[ma] &&
    !PHU_KIEN_25[ma] &&
    !PHU_KIEN_26[ma] &&
    !PHU_KIEN_27[ma] &&
    !PHU_KIEN_28[ma] &&
    !PHU_KIEN_29[ma] &&
    !PHU_KIEN_30[ma] &&
    !PHU_KIEN_31[ma] &&
    !PHU_KIEN_32[ma] &&
    !PHU_KIEN_33[ma] &&
    !PHU_KIEN_34[ma] &&
    !PHU_KIEN_35[ma] &&
    !PHU_KIEN_36[ma] &&
    !PHU_KIEN_37[ma] &&
    !PHU_KIEN_38[ma] &&
    !PHU_KIEN_39[ma] &&
    !PHU_KIEN_40[ma] &&
    !PHU_KIEN_41[ma] &&
    !PHU_KIEN_42[ma] &&
    !PHU_KIEN_43[ma] &&
    !PHU_KIEN_44[ma] &&
    !PHU_KIEN_45[ma] &&
    !PHU_KIEN_46[ma]
  )
    throw new Error(`phuKienLayer2: không có phụ kiện '${ma}'`);
  const L = new Layer(S.W, S.H);
  const k = S.W / 48;
  const [ngang, sau, truoc] = ["right", "up", "down"].map((d) => J.dir === d);
  const G = J.G;
  const { shC: vai, hipC: hong } = J;
  const phat = lay(J) * k;
  const buoc = Math.min(4 * k, Math.abs(J.legR.ankle.x - J.legL.ankle.x) * 0.2);
  /** Giữ cả nét (bán kính `r` + viền) trong khung: rướn, ngã hay chém xa thì món co vào chứ không bị cắt phẳng ở mép. */
  const kep = (p, r) => ({
    ...p,
    x: Math.max(r + 1.6, Math.min(S.W - r - 1.6, p.x)),
    y: Math.max(r + 1.6, Math.min(S.ground - Math.max(3, r), p.y)),
  });
  /** Hệ số ép ngang (0..1) của món xoè từ `x0` sang bên `s` (-1 trái, 1 phải) một khoảng `can` cộng nửa bề dày `r`: người dạt sát mép ô thì món KHÉP lại chứ không bị xén phẳng. */
  const khep = (x0, s, can, r) => Math.max(0.15, Math.min(1, ((s < 0 ? x0 : S.W - x0) - 2.6 - r) / can)); // prettier-ignore
  /** Dải dày theo các mốc `[x, y, bán kính, dải màu]`, uốn mềm. */
  const uon = (m, d, part) => {
    let tr = null;
    const N = 6;
    for (let j = 0; j + 1 < m.length; j++)
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const r = lerp(m[j][2], m[j + 1][2], t);
        const q = kep({ x: lerp(m[j][0], m[j + 1][0], t), y: lerp(m[j][1], m[j + 1][1], t), d }, r);
        if (tr) L.capsule(tr, q, r, r, m[j + (t > 0.5 ? 1 : 0)][3], part);
        tr = q;
      }
  };
  /** Khoét thân + tay áo: món ở SAU lưng chỉ còn phần chìa ra ngoài. `rong` = nới thêm mỗi bên. */
  const khoetThan = (rong) => {
    const w = (ngang ? G.chestD : G.shHW) + rong;
    const [v0, h0] = [J0.shC, J0.hipC];
    L.capsule({ ...v0, d: 200 }, { ...h0, d: 200 }, w, w, HOLE, 90);
    L.capsule({ ...h0, d: 200 }, { x: h0.x, y: S.ground - 4, d: 200 }, w, w + 1.5 * k, HOLE, 90);
    khoetTay(2 * k);
  };
  const khoetTay = (noi) => {
    for (const A of ngang ? [J.armR] : [J.armR, J.armL]) {
      L.capsule({ ...A.sh, d: 210 }, { ...A.elbow, d: 210 }, G.rArm + noi * 0.6, G.rArm + noi, HOLE, 91); // prettier-ignore
      L.capsule({ ...A.elbow, d: 210 }, { ...A.hand, d: 210 }, G.rArm + noi, G.rArm + noi, HOLE, 91); // prettier-ignore
    }
  };
  const nho = [];
  const cham = (x, y, ramp, tone, d) => {
    [x, y] = [Math.round(x), Math.round(y)];
    // món một bên hết chỗ thì nép sau đầu (`neSauDau`)
    if (J.sauDau && Math.hypot(x + 0.5 - J.headAnchor.x, y + 0.5 - J.headAnchor.y) < S.headR + 1)
      return;
    nho.push([x, y, ramp, tone, d]);
  };
  let dauCao = 0;
  const moi =
    PHU_KIEN_3[ma] ??
    PHU_KIEN_4[ma] ??
    PHU_KIEN_5[ma] ??
    PHU_KIEN_6[ma] ??
    PHU_KIEN_7[ma] ??
    PHU_KIEN_8[ma] ??
    PHU_KIEN_9[ma] ??
    PHU_KIEN_10[ma] ??
    PHU_KIEN_11[ma] ??
    PHU_KIEN_12[ma] ??
    PHU_KIEN_13[ma] ??
    PHU_KIEN_14[ma] ??
    PHU_KIEN_15[ma] ??
    PHU_KIEN_16[ma] ??
    PHU_KIEN_17[ma] ??
    PHU_KIEN_18[ma] ??
    PHU_KIEN_19[ma] ??
    PHU_KIEN_20[ma] ??
    PHU_KIEN_21[ma] ??
    PHU_KIEN_22[ma] ??
    PHU_KIEN_23[ma] ??
    PHU_KIEN_24[ma] ??
    PHU_KIEN_25[ma] ??
    PHU_KIEN_26[ma] ??
    PHU_KIEN_27[ma] ??
    PHU_KIEN_28[ma] ??
    PHU_KIEN_29[ma] ??
    PHU_KIEN_30[ma] ??
    PHU_KIEN_31[ma] ??
    PHU_KIEN_32[ma] ??
    PHU_KIEN_33[ma] ??
    PHU_KIEN_34[ma] ??
    PHU_KIEN_35[ma] ??
    PHU_KIEN_36[ma] ??
    PHU_KIEN_37[ma] ??
    PHU_KIEN_38[ma] ??
    PHU_KIEN_39[ma] ??
    PHU_KIEN_40[ma] ??
    PHU_KIEN_41[ma] ??
    PHU_KIEN_42[ma] ??
    PHU_KIEN_43[ma] ??
    PHU_KIEN_44[ma] ??
    PHU_KIEN_45[ma] ??
    PHU_KIEN_46[ma];
  if (moi)
    dauCao = moi.ve({ cheo, be, nguc, L, S, J, k, G, vai, hong, ngang, sau, truoc, phat, buoc, kep, khep, uon, khoetThan, khoetTay, cham }); // prettier-ignore

  if (ma === "7") {
    // đuôi xù cong lên phía sau, chót trắng; hai tai nhọn lòng hồng nhô khỏi tóc
    const s = truoc && !cheo ? 1 : -1; // bên không cầm kiếm; nhìn chéo thì đuôi luôn chĩa về sau
    const [x, y] = [hong.x + s * (ngang ? 2 : truoc ? 4 : 1) * k, hong.y];
    const b = ngang ? buoc : 0;
    uon(
      [
        [x, y, 1.6 * k, MAIN],
        [x + s * (6 * k + b), y + 6 * k, 2.6 * k, MAIN],
        [x + s * (12 * k + b + phat), y + 3 * k, 3.6 * k, MAIN],
        [x + s * (13 * k + b + phat), y - 4 * k, 3.1 * k, MAIN],
        [x + s * (11 * k + b + phat * 2), y - 9 * k, 1.5 * k, WHITE],
      ],
      sau ? 80 : 40,
      71,
    );
    if (!sau) khoetThan(1 * k);
    else khoetTay(1.4 * k);
    const { x: ax, y: ay } = J.headAnchor;
    const R = S.headR;
    for (const t of ngang ? [-0.35] : cheo ? [-0.6, 0.5] : [-0.72, 0.72]) {
      const cx = ax + t * R;
      for (let j = 0; j < R; j++) {
        // tai tam giác chân rộng ngả ra ngoài; lòng hồng chỉ một vạch để không thành sừng đỏ
        const hw = lerp(0.6, R * 0.52, j / (R - 1));
        const c = cx + (ngang ? -0.2 : Math.sign(t) * 0.35) * (R - 1 - j);
        for (let i = Math.floor(c - hw); i < Math.ceil(c + hw); i++) {
          const long = !sau && Math.abs(i + 0.5 - c) < 0.75 && j > 2;
          L.put(i, ay - Math.round(R * 1.62) + j, long ? LIP : MAIN, i + 0.5 < c ? 0 : 1, 73, 150);
        }
      }
    }
    dauCao = 160;
  }

  if (ma === "8") {
    // đôi cánh lông vũ sau lưng: xương cánh vồng lên từ vai, bảy lông rủ từ xương xuống, lông ngoài dài nhất, chót màu phụ; vỗ nhẹ theo nhịp
    const canh = (s, x0, rong, d0) => {
      const N = 7;
      const xuong = (t) =>
        kep(
          {
            x: x0 + s * rong * t,
            y: vai.y + 3 * k - (Math.sin(t * 2.3) * 11 + phat * 1.6 * t) * k,
          },
          1.9 * k,
        );
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        const g = xuong(t);
        const dai = lerp(9, 22, Math.sin(t * 1.9)) * k;
        const q = kep({ x: g.x + s * (1 + t * 2.4) * k, y: g.y + dai }, 1.9 * k);
        const p = { x: lerp(g.x, q.x, 0.66), y: lerp(g.y, q.y, 0.66) };
        const d = d0 + (N - i) * 0.5;
        const r = 1.9 * k;
        L.capsule({ ...g, d }, { ...p, d }, r, r, MAIN, 71 + i);
        L.capsule({ ...p, d: d + 0.1 }, { ...q, d: d + 0.1 }, r, 0.8 * k, SUB, 71 + i);
      }
      for (let i = 0; i < 8; i++)
        L.capsule({ ...xuong(i / 8), d: d0 + 6 }, { ...xuong((i + 1) / 8), d: d0 + 6 }, 1.5 * k, 1.5 * k, WHITE, 79); // prettier-ignore
    };
    if (ngang) canh(-1, vai.x - G.chestD * 0.4, 14 * k + buoc * 0.5, 40);
    else for (const s of [-1, 1]) canh(s, vai.x + s * 2.5 * k, 14.5 * k * be(s), 40);
    if (ngang) khoetTay(1 * k);
    else if (truoc) khoetThan(0.8 * k);
    else khoetTay(1.6 * k);
    dauCao = 260;
  }

  if (ma === "9") {
    // khăn len quấn hai vòng quanh cổ, một đuôi dài có sọc và tua; nhìn ngang đuôi bay sau lưng
    const y0 = vai.y - 0.5;
    const w = ngang ? G.chestD + 0.8 : G.shHW * 0.86;
    if (truoc)
      uon(
        [
          [vai.x + w * 0.5, y0 + 1, 2 * k, MAIN],
          [vai.x + w * 0.62, y0 + 8 * k, 2.2 * k, MAIN],
          [vai.x + w * 0.62 + phat, y0 + 14 * k, 2.3 * k, MAIN],
        ],
        60,
        71,
      );
    else
      for (const [dy, them] of [
        [0, 0],
        [4 * k, -3 * k],
      ])
        uon(
          ngang
            ? [
                [vai.x - w, y0 + 1, 1.8 * k, MAIN],
                [vai.x - w - 5 * k - buoc, y0 + 2 * k + dy, 2.1 * k, MAIN],
                [vai.x - w - 10 * k - buoc - them, y0 + 5 * k + dy + phat, 2 * k, MAIN],
              ]
            : [
                [vai.x + (dy ? 2 : -2) * k, y0 + 1, 1.8 * k, MAIN],
                [vai.x + (dy ? 3 : -3) * k + phat * 0.5, y0 + 9 * k, 2.2 * k, MAIN],
                [vai.x + (dy ? 4 : -4) * k + phat, y0 + 15 * k + them, 2.2 * k, MAIN],
              ],
          dy ? 60 : 61,
          dy ? 71 : 72,
        );
    // sọc ngang của đuôi khăn
    for (let y = 0; y < S.H; y++)
      for (let x = 0; x < S.W; x++) {
        const i = y * S.W + x;
        if (L.ramp[i] !== MAIN) continue;
        const v = ngang ? Math.round(vai.x - x) : Math.round(y - y0);
        if (v > 9 * k && Math.round(v - 9 * k) % 4 < 2) L.ramp[i] = SUB;
      }
    for (const [dy, d, p] of [
      [1.2 * k, 70, 73],
      [-1.2 * k, 71, 74],
    ])
      L.capsule({ x: vai.x - w, y: y0 + dy, d }, { x: vai.x + w, y: y0 + dy, d }, 1.8 * k, 1.8 * k, MAIN, p); // prettier-ignore
    dauCao = 100;
  }

  if (ma === "10") {
    // hồ lô hai bầu treo bên hông không cầm kiếm: dây đỏ thắt eo bầu, nút gỗ, đốm sáng
    const s = truoc ? 1 : -1;
    const x = Math.round(hong.x + (ngang ? -1.5 * k : s * (G.hipHW + 0.6 * k)) + phat * 0.4);
    const y = Math.min(Math.round(hong.y + 5 * k), S.ground - Math.ceil(7 * k));
    const d = 60;
    L.capsule({ x, y: y + 2.6 * k, d }, { x, y: y + 2.6 * k, d }, 3.5 * k, 3.5 * k, MAIN, 71);
    L.capsule({ x, y: y - 2.4 * k, d: d + 0.1 }, { x, y: y - 2.4 * k, d: d + 0.1 }, 2.5 * k, 2.5 * k, MAIN, 71); // prettier-ignore
    for (let i = -2; i < 2; i++) cham(x + i, y - 0.4 * k, SUB, i < 0 ? 0 : 1, d + 1);
    for (let j = 1; j < 4; j++) cham(x + s * (2 + (j > 2 ? 1 : 0)), y + j, SUB, j % 2, d + 1);
    for (let j = 0; j < 2; j++) cham(x - (j ? 1 : 0), y - Math.round(4.6 * k), RAMP.GRIP, 1, d + 1);
    for (let j = Math.round(hong.y - 1); j < y - 5 * k; j++) cham(x, j, GOLD, 1, d);
    cham(x - 2, y + 1.6 * k, WHITE, 0, d + 1);
    if (ngang) khoetTay(-0.2);
  }
  drawHead(L, S, { ...J, head: { ...J.head, d: J.head.d + dauCao } }, HOLE);
  L.finish();
  for (const [x, y, ramp, tone, d] of nho)
    if (x > 0 && y > 0 && x < S.W - 1 && y < S.H - 1) L.put(x, y, ramp, tone, 76, d);
  return L;
}
