// Tàn Ảnh Lang (Q-45), 48x44: sói BÓNG xám đá đen, đầu chúi thấp hơn vai, tai dài như lưỡi dao, thân sau rách thành mảnh và luôn kéo theo hai tàn ảnh mờ.
// Đòn riêng (đánh xa): nhả một TÀN ẢNH ĐẦU SÓI bay đi. Động tác riêng: PHÂN ẢNH, tách làm ba bóng rồi nhập lại.
import { bam, tron } from "../so-sanh-opus-56/net.mjs";
import { hat, veSoi } from "./soi.mjs";
import { DONG_TAC } from "./dong-tac.mjs";

const ANH = [0x3a3f58, 0x6c7696, 0xa9b8dc, 0xe8f0ff];
const pha = (id, k) => (k / DONG_TAC.find((d) => d.id === id).khung) * Math.PI * 2;
const loai = {
  R: [0x0a0b12, 0x161924, 0x272c3a, 0x40485a, 0x6c7280, 0xa4acbc],
  vien: 0x05060a,
  mat: 0xe8f4ff,
  hong: 0x8090d0,
  trongTai: 0x5a6484,
  lungSam: 0.06,
  bungSang: -0.16,
  maSang: 0.1,
  tat: -0.3,
  rChan: [2.1, 2.6, 0.85],
  than: [3.4, 2.8, 5, 3.8, 2.8],
  dau: { so: 3, mom: 7.4, taiCao: 6, taiRong: 1.8 },
  duoi: { goc: 0.1, dai: [3.6, 3.4, 3], cong: -0.3, r: [1.2, 1.5, 1, 0.3] },
  mauDuoi: () => -0.1,
  soDo: {
    co_the: 1.05,
    haToiDa: 8.6,
    dauSan: 33.4,
    dat: 37.6,
    hong: [19, 23.6],
    vai: [29.4, 21.6],
    dui: [6.2, 6],
    tay: [6.8, 6.4],
    ban: [4, 2.6],
    co: [7.4, -0.12],
    chan: [31, 17.4, 27.6, 20.6],
    saiDi: 8,
    saiChay: 13.4,
    nhac: 3.2,
    danh(k, chan) {
      return [
        { x: -1, y: 1.4, co: -0.8, co_: 0.1, tai: 0.4, chan: chan([0, 0, 0, 0]) },
        {
          x: -3,
          y: 1.6,
          nghieng: 0.14,
          co: -1.4,
          gu: 1,
          co_: 0.44,
          dau: -0.1,
          ham: 0.4,
          tai: 0.8,
          tu: 1,
          chan: chan([-0.8, 0.6, -0.8, 0.6]),
        },
        {
          x: -4,
          y: 1.4,
          nghieng: 0.02,
          co: 0.2,
          co_: 0.12,
          dau: 0,
          ham: 1,
          tai: 1,
          phong: 0.4,
          chan: chan([0.4, 0, 0, 0]),
        },
        {
          x: -4.6,
          y: 1.6,
          nghieng: 0.04,
          co_: 0.2,
          ham: 0.8,
          tai: 1,
          phong: 1,
          chan: chan([0, 0, -0.4, 0]),
        },
        { x: -2.6, y: 1.2, co_: 0.1, ham: 0.3, tai: 0.6, chan: chan([0, 0, 0, 0]) },
        { x: -0.8, y: 0.5, tai: 0.2, chan: chan([0, 0, 0, 0]) },
      ][k];
    },
    rieng(k, chan) {
      const m = [0.25, 0.7, 1, 1, 0.7, 0.25][k];
      return {
        x: 0.2,
        y: 1.6 * m,
        nghieng: 0.04 * m,
        co_: [0, 0.1, 0.24, 0.3, 0.2, 0][k],
        ham: k === 2 || k === 3 ? 0.6 : 0,
        tai: 0.7 * m,
        tach: m,
        chan: chan([0.6 * m, -0.4 * m, 0, 0]),
      };
    },
  },
  // mảnh bóng rời khỏi lưng: lưỡi nhọn chĩa ngược, không dính thân, nhấp nhô theo pha
  lung(v, x, song, k, id) {
    const { p } = x;
    const nam = p.nam ?? 0;
    const a = pha(id, k);
    for (let i = 0; i < 6; i++) {
      const s = song(0.16 + i * 0.15);
      const ho = (1 + 0.8 * Math.sin(a + i * 1.9)) * (1 - nam); // khe hở giữa mảnh và lưng
      const h = (3 + (i % 3) * 1.2 + p.tai * 1.4) * (1 - nam * 0.7);
      const [gx, gy] = [s.x + s.nx * ho, s.y + s.ny * ho];
      v.da(
        [
          [gx - 1.2, gy + 0.4],
          [gx + s.nx * h - 3.4, Math.max(1.6, gy + s.ny * h)],
          [gx + 1.5, gy - 0.2],
        ],
        i % 2 ? loai.R[3] : loai.R[2],
      );
    }
  },
  sau(v, x, D, k, id) {
    const { p, hong } = x;
    const nam = p.nam ?? 0;
    // chụp bóng hiện tại, để tàn ảnh là đúng dáng của khung này
    const bong = [];
    for (let y = 0; y < v.h; y++)
      for (let a = 0; a < v.w; a++) if (v.dac(a, y)) bong.push([a, y, v.mau(a, y)]);
    // mông rách: thủng lỗ chỗ dần về phía sau
    for (const [a, y] of bong) {
      const xa = (hong[0] - 1 - a) / 11;
      if (xa > 0 && y < 33 && bam(a >> 1, y, 101) < xa * 0.55) v.s.set(a, y, 0, 0);
    }
    const in1 = (dx, dy, mau, dam, thua) => {
      for (const [a, y, c] of bong) {
        const [i, j] = [a + dx, y + dy];
        if (i < 1 || j < 1 || i > v.w - 2 || j > loai.soDo.dat + 1 || v.s.alpha(i, j)) continue;
        if (thua && (i + j) % 2) continue;
        v.s.set(i, j, tron(c, mau, 0.62), Math.round(dam * 255));
      }
    };
    if (p.tach) {
      const d = Math.round(9 * p.tach);
      in1(-d, -Math.round(2 * p.tach), ANH[1], 0.8);
      in1(Math.round(6 * p.tach), -Math.round(4 * p.tach), ANH[2], 0.72);
    } else if (nam < 1) {
      const r = id === "chay" || id === "danh" ? 4 : 2;
      in1(-r, 0, ANH[1], 0.5 * (1 - nam));
      in1(-r * 2, 0, ANH[0], 0.36 * (1 - nam), true);
    }
    if (p.tu) {
      // bóng tụ trước mõm
      const [mx, my] = D(8, 1.6);
      for (let i = 0; i < 26; i++) {
        const g = i * 2.4;
        const r = 1 + bam(i, 102) * 5;
        hat(v, mx + Math.cos(g) * r, my + Math.sin(g) * r, ANH[r < 2 ? 3 : r < 3.6 ? 2 : 1], 0.95);
      }
    }
    if (p.phong) {
      // tàn ảnh đầu sói phóng đi: mõm nhọn, hai tai, đuôi khói
      const [mx, my] = D(8, 1.4);
      const cx = Math.min(40, mx + p.phong * 5);
      const hinh = (co, mau) =>
        v.da(
          [
            [6, 0.6],
            [1.4, -2],
            [0.4, -5.4],
            [-1.6, -2.6],
            [-3.2, -5],
            [-4, -1],
            [-9, 0.4],
            [-4.4, 2.4],
            [0, 3.4],
            [4.6, 3.6],
            [1.6, 1.6],
          ].map(([a, b]) => [Math.min(46, cx + a * co), my + b * co]),
          mau,
        );
      hinh(1, ANH[1]);
      hinh(0.72, ANH[2]);
      hat(v, cx + 3, my, ANH[3], 1, true);
      hat(v, cx + 4, my, ANH[3], 1, true);
      hat(v, cx + 0.5, my - 1.5, loai.R[0], 1, true);
    }
    if (nam) {
      // chết: bóng bốc thành mảnh bay lên rồi tan
      for (let i = 0; i < 9; i++) {
        const t = (k - 2) / 4 + bam(i, 104) * 0.3;
        hat(
          v,
          8 + i * 3.6,
          27 - t * (6 + bam(i, 105) * 10),
          ANH[i % 2 ? 1 : 0],
          Math.max(0, 0.9 - t * 0.6),
        );
      }
    }
  },
};

export const TAN_ANH_LANG = {
  ma: "Q-45",
  // mã chưa từng có bản tự làm nên tự khai thẻ trang duyệt; `hien-tai.png` cắt một lần từ khung `mon-tan_anh_lang-0` của atlas
  the: {
    doi_tuong: "Tàn Ảnh Lang",
    nhom: "Q",
    hien_tai: {
      anh: "Q-45/hien-tai.png",
      chu_thich: "đang mượn hình Hắc Phong Lang đổi màu",
      co_goc: [48, 44],
    },
  },
  w: 48,
  h: 44,
  rieng: "Phân ảnh",
  chu_thich:
    "Tàn Ảnh Lang 48x44, 39 khung: thở, đi, chạy, nhả tàn ảnh đầu sói (đánh xa), trúng đòn, chết, phân ba bóng rồi nhập lại; sói bóng xám đá đen, tai dài, mông rách, luôn kéo tàn ảnh",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veSoi(loai, id, k),
};
