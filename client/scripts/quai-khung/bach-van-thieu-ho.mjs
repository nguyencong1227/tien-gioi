// Bạch Văn Thiếu Hổ (Q-69), 48x48: hổ trắng choai MẢNH DẺ, thân dài thấp, chân thon, mắt xanh, đuôi rất dài.
// Đòn riêng: trườn sát đất rồi quét vuốt dài. Động tác riêng: NẤP sau bụi cỏ, lắc mông rồi ló đầu.
import { bam } from "../so-sanh-opus-56/net.mjs";
import { hat } from "./soi.mjs";
import { phaCua, veHoLon } from "./ho-lon.mjs";

const CO = [0x2f5a2c, 0x4c8438, 0x7cb450, 0xb4dc78];
const loai = {
  R: [0x4a5068, 0x7e86a0, 0xaeb6ca, 0xd4dae8, 0xeef2fa, 0xffffff],
  V: [0x12141f, 0x1e2232, 0x30364c, 0x4a526c],
  B: [0x8890a8, 0xbcc4d6, 0xe4eaf4, 0xffffff],
  vien: 0x141826,
  mat: 0x4cb8ff,
  mui: 0xf0889c,
  longTai: 0xe8b0bc,
  rChan: [2.4, 3.2, 1.4],
  khoangChan: 4,
  than: { hong: 4.5, lung: 3.7, nguc: 4.8, u: 3.6, uCao: 1.6, co: 4, gay: 3.4, bung: 2.2 },
  van: { buoc: 3, rong: 0.4, sau: [2.4, 0.2], xien: 1.3 },
  dau: { to: 0.92, tai: 2 },
  duoi: { dot: 8, dai: 2.7, goc: 0.35, r: 1.5, cong: [-0.2, -0.35, -0.45, -0.4, 0.1, 0.5] },
  bong: 15.6,
  soDo: {
    co_the: 1.1,
    haToiDa: 7,
    dat: 41,
    hong: [18, 28.6],
    vai: [31.8, 28.8],
    dui: [5.8, 5.4],
    tay: [5.4, 4.8],
    ban: [3.6, 2.4],
    co: [6.4, 0.3],
    chan: [33, 16.6, 29.6, 20],
    saiDi: 8,
    saiChay: 13,
    nhac: 2.2,
    danh(k, chan) {
      return [
        { x: -2, y: 3.4, co: -1, co_: -0.1, tai: 0.8, duoi: 0.3, chan: chan([0, 0, 0, 0.4]) },
        {
          x: -3,
          y: 4.6,
          nghieng: -0.08,
          co: -1.8,
          gu: 1.6,
          co_: -0.1,
          dau: 0.1,
          ham: 0.2,
          tai: 1,
          duoi: 0.6,
          chan: chan([-1, 1, -1, 1]),
        },
        {
          x: -4,
          y: 1.6,
          nghieng: 0.1,
          co: 1.6,
          co_: -0.1,
          ham: 0.8,
          tai: 1,
          duoi: -0.1,
          vuot: 2,
          quet: 1,
          chan: chan([4, -4, -1, -2.6], [10, 0, 0, 0], [-1.2, 0.8, 0, 0.6]),
        },
        {
          x: -3.6,
          y: 2.4,
          nghieng: -0.06,
          co: 1.8,
          co_: -0.14,
          ham: 0.6,
          tai: 1,
          duoi: 0.2,
          vuot: 2,
          quet: 2,
          chan: chan([4.2, -4, -1, -2.6], [1.4, 0, 0, 0], [-0.2, 0.8, 0, 0.6]),
        },
        { x: 0, y: 2.6, co_: -0.1, tai: 0.7, duoi: 0.3, chan: chan([2.4, -1, 0.4, -0.4]) },
        { y: 1, tai: 0.3, chan: chan([0.6, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      // ép ngực xuống, mông nhổm lắc
      const nap = (m, lac) => ({
        x: -1.4 * m + lac,
        y: 4.6 * m,
        nghieng: -0.2 * m,
        co: -1 * m,
        co_: 0.06 * m,
        tai: 0.7 * m,
        duoi: 0.5 * m + lac * 0.3,
        duoiCong: lac * 1.4,
        co2: m,
        chan: chan([2 * m, 0, 1.2 * m, 0]),
      });
      return [
        nap(0.4, 0),
        nap(1, 0.7),
        nap(1, -0.7),
        nap(1, 0.7),
        { ...nap(0.8, -0.3), co_: 0.4, dau: 0.1, tai: 0 },
        nap(0.35, 0),
      ][k];
    },
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    if (p.quet) {
      const [bx, by] = x.chan[0].ban;
      for (let j = 0; j < 3; j++)
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          hat(
            v,
            bx + 3.4 + Math.sin(t * Math.PI) * 3.4 - j * 1.8,
            by - 1 + (p.quet === 1 ? -t * 9 : -t * 14) + j * 0.6,
            t < 0.6 ? 0xffffff : 0x9cd4ff,
            0.95 - t * 0.4,
          );
        }
    }
    if (p.co2) {
      // bụi cỏ trước mặt, lay theo mông lắc
      const a = phaCua(id, k);
      for (let i = 0; i < 17; i++) {
        const gx = 25 + i * 1.25;
        const cao = (6 + bam(i, 81) * 7) * Math.min(1, p.co2 * 1.2);
        for (let j = 0; j <= cao; j++) {
          const t = j / cao;
          hat(
            v,
            gx + t * t * (Math.sin(a + i) * 1.4 + (bam(i, 82) - 0.5) * 4),
            41.6 - j,
            CO[Math.min(3, Math.floor(t * 2.6 + bam(i, 83) * 1.4))],
            1,
            true,
          );
        }
      }
    }
  },
};

export const BACH_VAN_THIEU_HO = {
  ma: "Q-69",
  w: 48,
  h: 48,
  rieng: "Nấp cỏ",
  chu_thich:
    "Bạch Văn Thiếu Hổ 48x48, 39 khung: thở, đi, chạy, trườn quét vuốt, trúng đòn, chết, nấp bụi cỏ lắc mông; hổ trắng choai mảnh dẻ, vằn đen, mắt xanh, đuôi rất dài",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veHoLon(loai, id, k),
};
