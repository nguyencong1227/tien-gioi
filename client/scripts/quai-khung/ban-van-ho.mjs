// Ban Văn Hổ (Q-70), 48x48: hổ vàng cam trưởng thành cân đối, vằn đen DÀY tới bụng, ức và má trắng, bông lau vướng trên lưng.
// Đòn riêng: lao cắn rồi giật ngược. Động tác riêng: GẦM VANG, sóng âm làm lau sậy rạp.
import { hat } from "./soi.mjs";
import { phaCua, veHoLon } from "./ho-lon.mjs";

const LAU = [0x7a6a34, 0xb8a458, 0xece0a8];
const loai = {
  R: [0x5c260c, 0x964412, 0xcc6a1c, 0xec9030, 0xffb858, 0xffdc98],
  V: [0x140c0c, 0x22140f, 0x382016, 0x54321e],
  B: [0xa88a6c, 0xd8c0a0, 0xf6ead2, 0xffffff],
  vien: 0x1c0c08,
  mat: 0xd8f040,
  mui: 0xe87878,
  longTai: 0xf8e4c8,
  rChan: [2.9, 3.8, 1.6],
  khoangChan: 4,
  tat: [0xa88a6c, 0xd8c0a0, 0xf6ead2, 0xffffff],
  than: { hong: 5.4, lung: 4.9, nguc: 5.9, u: 4.4, uCao: 2, co: 5, gay: 4.2, bung: 3.2 },
  van: { buoc: 2.9, rong: 0.5, sau: [4.4, 2.2, 5], xien: 1.5 },
  dau: { to: 1.02, tai: 2 },
  duoi: { dot: 6, dai: 2.5, goc: 1.05, r: 1.8, cong: [0.1, -0.3, -0.6, -0.7] },
  bong: 16.4,
  soDo: {
    co_the: 1.2,
    dat: 41,
    hong: [17.4, 26.6],
    vai: [31, 26],
    dui: [6.4, 5.8],
    tay: [6, 5.4],
    ban: [3.8, 2.4],
    co: [6.8, 0.42],
    chan: [32.6, 16, 29, 19.4],
    saiDi: 8.6,
    saiChay: 13,
    nhac: 2.8,
    danh(k, chan) {
      return [
        {
          x: -2,
          y: 1.8,
          co: -1,
          co_: -0.2,
          ham: 0.3,
          tai: 0.6,
          duoi: 0.2,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: -1,
          y: 0.6,
          nghieng: 0.08,
          co: 0.4,
          co_: 0.06,
          dau: 0.14,
          ham: 1,
          tai: 1,
          duoi: 0.5,
          chan: chan([3, -1.6, 1.6, -1], [3.4, 0, 1, 0], [-0.5, 0.4, -0.3, 0.3]),
        },
        {
          x: -1.6,
          y: 1.2,
          nghieng: -0.08,
          co: 1.2,
          co_: -0.36,
          dau: -0.2,
          ham: 0.1,
          tai: 1,
          duoi: 0.4,
          can: 1,
          chan: chan([3.4, -2.4, 2, -1.6], [0, 0.8, 0, 0], [0, 0.7, 0, 0.5]),
        },
        {
          x: -1.4,
          y: 2.2,
          nghieng: 0.04,
          co: -0.8,
          co_: -0.5,
          dau: 0.3,
          ham: 0.1,
          tai: 1,
          duoi: 0.6,
          mat: 0,
          can: 2,
          chan: chan([2, 0.4, 1, 0.8]),
        },
        {
          x: -1.8,
          y: 1.4,
          nghieng: 0.1,
          co_: 0.1,
          dau: -0.1,
          ham: 0.5,
          tai: 0.8,
          chan: chan([1, 0.4, 0, 0.8]),
        },
        { x: -0.4, y: 0.6, tai: 0.3, chan: chan([0.4, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      return [
        { x: -1, y: 1.2, co: -0.5, co_: -0.1, tai: 0.3, lau: 1, chan: chan([0, 0, 0, 0]) },
        {
          x: -2,
          y: 1.8,
          co: -1,
          co_: 0.2,
          ham: 0.3,
          tai: 0.6,
          tho: 1,
          lau: 1,
          chan: chan([0, 0, 0, 0]),
        },
        {
          x: -1.6,
          y: 0.8,
          nghieng: 0.06,
          co_: -0.06,
          dau: 0.1,
          ham: 1,
          tai: 1,
          duoi: 0.6,
          gam: 1,
          lau: 1,
          chan: chan([0.8, 0, 0.4, 0]),
        },
        {
          x: -1.4,
          y: 0.9,
          nghieng: 0.06,
          co_: -0.1,
          dau: 0.12,
          ham: 1,
          tai: 1,
          duoi: 0.8,
          gam: 2,
          lau: 1,
          mat: 0,
          chan: chan([0.8, 0, 0.4, 0]),
        },
        {
          x: -1.4,
          y: 0.9,
          nghieng: 0.04,
          co_: -0.08,
          dau: 0.08,
          ham: 0.8,
          tai: 0.9,
          duoi: 0.5,
          gam: 3,
          lau: 1,
          chan: chan([0.8, 0, 0.4, 0]),
        },
        { x: -0.6, y: 0.6, ham: 0.1, tai: 0.3, lau: 1, chan: chan([0.2, 0, 0, 0]) },
      ][k];
    },
  },
  nen(v, x, k, id) {
    if (!x.p.lau) return;
    // khóm lau sau lưng, rạp khi gầm
    const a = phaCua(id, k);
    const rap = x.p.gam ? 4.6 : 0;
    for (const [i, gx] of [6, 11, 15, 22, 27].entries()) {
      const cao = 27 + ((i * 7) % 9);
      for (let j = 0; j <= cao; j++) {
        const t = j / cao;
        const px = gx - t * t * rap + Math.sin(a + i * 1.3) * t * 1.2;
        if (px < 2) break;
        v.px(Math.floor(px), Math.floor(41 - j), LAU[t > 0.5 ? 1 : 0]);
        if (t > 0.76) v.px(Math.floor(px) + 1, Math.floor(41 - j), LAU[t > 0.84 ? 2 : 1]);
      }
    }
  },
  sau(v, x, D) {
    const { p } = x;
    if (p.can) {
      // vệt nanh khép
      const [mx, my] = D(7, 2);
      for (let i = 0; i < 5; i++)
        for (const h of [-1, 1])
          hat(
            v,
            mx + (p.can === 1 ? 0 : 1) + i * 0.2,
            my + h * (i + (p.can - 1) * 1.6),
            0xfff4d8,
            0.95,
          );
    }
    if (p.gam) {
      // vòng sóng âm toả từ miệng
      const [mx, my] = D(4.4, 2);
      for (let j = 0; j < 3; j++) {
        const r = 2.6 + j * 2.6 + p.gam * 0.8;
        for (let i = 0; i <= 26; i++) {
          const g = -0.95 + (i / 26) * 1.9;
          hat(
            v,
            mx + Math.cos(g) * r,
            my + Math.sin(g) * r * 1.5,
            j % 2 ? 0xffe0a0 : 0xffffff,
            0.9 - j * 0.2,
          );
        }
      }
    }
  },
};

export const BAN_VAN_HO = {
  ma: "Q-70",
  w: 48,
  h: 48,
  rieng: "Gầm vang",
  chu_thich:
    "Ban Văn Hổ 48x48, 39 khung: thở, đi, chạy, lao cắn giật ngược, trúng đòn, chết, gầm vang giữa lau sậy; hổ vàng cam vằn đen dày, ức trắng, chân đi tất trắng",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veHoLon(loai, id, k),
};
