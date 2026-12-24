// Thân HỒ LY dựng trên khung xương bốn chân: giải phẫu chung (chân mảnh đi tất, thân thon, yếm lông, mõm nhọn, tai lớn, đuôi bông) nhận SỐ ĐO, BẢNG MÀU, DANH SÁCH ĐUÔI từng loài.
// Phụ kiện, hiệu ứng và đòn riêng ở tệp từng loài qua các móc `nen`, `truocThan`, `lung`, `trenDau`, `sau`. Sương Hồ (`ho-ly.mjs`) có hình riêng, không dùng tệp này.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop as lopGoc, xuong } from "./bon-chan.mjs";
import { DONG_TAC } from "./dong-tac.mjs";

/** Pha 0..2pi của khung trong chu kì động tác: hiệu ứng tính theo pha này thì khép kín. */
export const phaCua = (id, k) => (k / DONG_TAC.find((d) => d.id === id).khung) * Math.PI * 2;

let vienTach = 0;
/** Lớp có viền tách khối theo màu viền của LOÀI (lông trắng dùng viền lam chung sẽ thành vệt xám). */
const lop = (v, ve, o) => lopGoc(v, ve, { toi: vienTach, dam: 0.42, ...o });

function chan(v, L, c, truoc, toi) {
  const [rt, rs, rc] = L.rChan;
  const r = truoc ? rt : rs;
  v.khoi(
    [
      [...c.goc, r, ...c.gap, r * 0.58],
      [...c.gap, r * 0.54, ...c.co, rc],
      [...c.co, rc, c.ban[0], c.ban[1] - 0.4, rc * 0.95],
      [
        c.ban[0],
        c.ban[1] - 0.4,
        rc,
        c.ban[0] + 1.5 * Math.cos(c.g),
        c.ban[1] - 0.3 + Math.sin(c.g),
        rc * 0.8,
      ],
    ],
    // chân đi tất: từ dưới gối trở xuống dùng bảng màu `tat`
    (x, y, s) => (y > c.gap[1] + 1.4 ? tong(L.tat, s * 0.8 - toi) : tong(L.R, s * 0.8 - toi)),
    { dinh: 0.5, day: 2.6 },
  );
}

/** Một đuôi bông năm đốt; `d`: { len (góc vểnh so với lưng), dai, cong, r (hệ số độ dày), toi, lech (lệch pha vẫy) }. Trả điểm chóp. */
function duoi(v, L, x, d, i, pha) {
  const { p, hong } = x;
  const nam = p.nam ?? 0;
  const goc = [hong[0] - L.than.hong * 0.62, hong[1] - L.than.hong * 0.42 + (d.y ?? 0)];
  const dot = [goc];
  const vay = Math.sin(pha + (d.lech ?? 0)) * (d.vay ?? 0.12);
  let h =
    Math.PI -
    (d.len + p.duoi * 0.5) * (1 - nam * 0.8) -
    p.nghieng * (1 - nam) +
    nam * (0.34 - (L.duoi.length - 1 - i) * (L.xepDuoi ?? 0.11)) +
    vay;
  const bk = [1.1, 1.9, 2.7, 2.3, 0.5].map((q) => q * (d.r ?? 1));
  for (let j = 0; j < 4; j++) {
    const [a, b] = dot[j];
    dot.push([
      Math.max(bk[j + 1] + 2.8, a + Math.cos(h) * d.dai),
      Math.max(bk[j + 1] + 1.6, Math.min(L.soDo.dat - bk[j + 1] * 0.8, b - Math.sin(h) * d.dai)),
    ]);
    h -= (d.cong + p.duoiCong * 0.2 + vay * 0.6) * (1 - nam);
  }
  const toi = d.toi ?? 0;
  lop(v, (t) =>
    t.khoi(
      dot.slice(1).map((q, j) => [...dot[j], bk[j], ...q, bk[j + 1]]),
      (a, b, s) => {
        const xa = Math.hypot(a + 0.5 - goc[0], b + 0.5 - goc[1]) / (d.dai * 3.7);
        const soi = (bam(Math.round(xa * 8), Math.round(a + b), 3) - 0.5) * 0.12;
        return tong(xa + soi > (L.mucChop ?? 0.72) ? L.chop : L.R, s * 0.76 - toi + soi);
      },
      { dinh: 0.7, day: 2.8 },
    ),
  );
  return { chop: dot[4], than: dot[3], goc };
}

/** Vẽ một khung. `L`: loài (xem `ngan-ho.mjs`). */
export function veCao(L, id, k0) {
  const k = k0 % DONG_TAC.find((d) => d.id === id).khung;
  const v = new Tranh(L.w, L.h);
  vienTach = L.R[0];
  const x = xuong(id, k, L.soDo);
  const { p, hong, vai, lung, dau } = x;
  const nam = p.nam ?? 0;
  const pha = phaCua(id, k);
  L.nen?.(v, x, k, id);
  lop(v, (t) => chan(t, L, x.chan[3], false, 0.3), { dam: 0 });
  lop(v, (t) => chan(t, L, x.chan[2], true, 0.3), { dam: 0 });
  const chop = L.duoi.map((d, i) => duoi(v, L, x, d, i, pha));
  L.truocThan?.(v, x, k, id, chop);

  const T = L.than;
  const ngang = Math.atan2(vai[1] - hong[1], vai[0] - hong[0]);
  lop(v, (t) =>
    t.khoi(
      [
        [hong[0], hong[1], T.hong, lung[0], lung[1] - 0.2, T.lung],
        [lung[0], lung[1] - 0.2, T.lung, vai[0], vai[1] + 0.3, T.nguc + p.tho * 0.4],
        [vai[0] + 0.4, vai[1] - 0.8, T.co, dau[0] - 1.2, dau[1] + 1, T.gay],
      ],
      (a, b, s) => {
        const u = (a + 0.5 - hong[0]) * Math.cos(ngang) + (b + 0.5 - hong[1]) * Math.sin(ngang);
        const w = -(a + 0.5 - hong[0]) * Math.sin(ngang) + (b + 0.5 - hong[1]) * Math.cos(ngang);
        return (
          L.mauThan?.(u, w, s) ??
          tong(L.R, s * 0.8 + (w < -1.6 ? -(L.lungSam ?? 0.12) : w > 1.6 ? 0.18 : 0.02))
        );
      },
      { dinh: 0.8, day: 4 },
    ),
  );
  lop(v, (t) => chan(t, L, x.chan[1], false, 0));
  lop(v, (t) => chan(t, L, x.chan[0], true, 0));

  // yếm lông trước ức: ba lọn nhọn
  const to = L.dau.to;
  const [ux, uy] = [(vai[0] + dau[0]) / 2 + 1, (vai[1] + dau[1]) / 2 + 2.4 * to];
  const san = L.soDo.dat - 0.6;
  for (const [a, b] of [
    [-1.4, 2.6],
    [0, 3.8],
    [1, 2],
  ])
    v.da(
      [
        [ux + a - 1.4 * to, uy - 2.4 * to],
        [ux + a + 1.6 * to, uy - 1.6 * to],
        [ux + a, Math.min(san, uy + b * to)],
      ],
      a ? L.yem[0] : L.yem[1],
    );
  L.lung?.(v, x, k, id);

  const D0 = he(dau, x.gocDau);
  const D = (a, b) => D0(a * to, b * to);
  const { taiCao, taiRong, mom } = L.dau;
  const tai = (dx, mau, long) => {
    const c = p.tai;
    const ch = [-1.4 - c * 3.4 + dx, -1.8 - taiCao + c * taiCao * 0.52];
    v.da([D(-taiRong + dx, -1.2), D(...ch), D(taiRong * 0.44 + dx, -2.2)], mau);
    if (long && c < 0.8)
      v.net(
        [D(-0.9 + dx, -2.8), D(ch[0] * 0.6 + dx * 0.4 - 0.1, ch[1] * 0.66)].map((q) =>
          q.map(Math.floor),
        ),
        L.longTai,
      );
    v.px(...D(ch[0] + 0.3, ch[1] + 1.4).map(Math.floor), L.mutTai ?? L.R[0]);
  };
  tai(2.4, L.R[1], false);
  lop(v, (t) => {
    const h = p.ham * 0.75;
    const H = (a, b) =>
      D(
        0.6 + (a - 0.6) * Math.cos(h) - (b - 1.4) * Math.sin(h),
        1.4 + (a - 0.6) * Math.sin(h) + (b - 1.4) * Math.cos(h),
      );
    if (p.ham > 0.3)
      t.da([D(1, 1), D(mom - 0.8, 1.1), H(mom - 1.4, 1.4), H(1, 1.9)], L.hong ?? 0xa03c50);
    t.khoi(
      [[...H(0.6, 1.8), to, ...H(mom - 1.2, 1.7), 0.6 * to]],
      (a, b, s) => tong(L.yem, s * 0.5 + 0.4),
      { dinh: 0.4, day: 1.4 },
    );
    t.khoi(
      [
        [...D(-0.5, -0.1), 3 * to],
        [...D(-1.8, 1.4), 2.1 * to],
        [...D(1.2, 0.4), 1.7 * to, ...D(mom, 1), 0.75 * to],
      ],
      (a, b, s) => {
        const [ax, ay] = [(a + 0.5 - dau[0]) / to, (b + 0.5 - dau[1]) / to];
        const w = ax * Math.sin(x.gocDau) + ay * Math.cos(x.gocDau);
        const m = ax * Math.cos(x.gocDau) - ay * Math.sin(x.gocDau);
        // má và nửa dưới mõm trắng
        if (w > 0.8 || (m > 2 && w > 0.2)) return tong(L.yem, s * 0.7 + 0.3);
        return tong(L.R, s * 0.78);
      },
      { dinh: 0.5, day: 2.8 },
    );
  });
  tai(-0.8, L.R[3], true);
  L.trenDau?.(v, x, D, k, id);
  v.vien(L.vien, { sang: 0.7, khuat: 0.9 });
  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    const [mx, my] = D(1.5, -0.4).map(Math.floor);
    v.px(mx, my, L.mat);
    v.px(mx + 1, my, 0x140c14);
    if (to > 1.05) v.px(mx, my - 1, L.R[0]);
  } else {
    cham(1.5, 0, L.R[0]);
    cham(2.4, 0.2, L.R[0]);
  }
  cham(mom + 0.1, 0.4, 0x120c12);
  if (p.ham > 0.3) {
    cham(mom - 1.4, 1.6, 0xffffff);
    cham(mom - 3, 1.7, 0xffffff);
  }
  L.sau?.(v, x, D, k, id, chop);
  const cao = x.chan.filter((c) => !c.cham).length;
  v.bong((hong[0] + vai[0]) / 2 + 0.6, L.soDo.dat + 0.9, L.bong - cao * 0.8 + nam * 2, 1.9, 74);
  return v.s;
}

/** Tư thế ngồi trên hai chân sau, mức `m` 0..1; `d` = cỡ thân so với cáo 40 px. */
export const ngoi = (chan, m, d = 1) => ({
  nghieng: 0.62 * m,
  x: -0.4 * m,
  y: 2.6 * m * d,
  co: -1.2 * m * d,
  co_: -0.3 * m,
  dau: -0.24 * m,
  chan: chan([-1.8 * m * d, 2.6 * m * d, -1.6 * m * d, 2.4 * m * d]),
});
