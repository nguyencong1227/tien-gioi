// Lô ngoại hình mười lăm (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 77-80, mặt 75-78, phụ kiện 59-62, ngoại hình vũ khí 64-67. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-14.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { chamMat, dong } from "./lo-13.mjs";

const { MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

/** Phụ kiện 59-62: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_15 = {
  // rồng con mập bay cạnh đầu, vỗ cánh
  59: {
    ten: "Ấu long tuỳ thân",
    id: "acc_au_long",
    ve({ S, J, k, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      // cánh nâng / cánh hạ
      const THAN = ["..g.g........", "..kgkgk......", ".kmmmmmk.....", "kmmkmmmk.....", "kmmmmmmmk...k", ".kkkwwmmmk.kg", "...kwwmmmnkmk", "...kwwmmnnmk.", "....kwwnnkk..", "....kmkmk...."]; // prettier-ignore
      const LEN = [".....k...", "....ksk..", "..kksSk..", "..ksSSk..", "..ksSk...", "...kk...."]; // prettier-ignore
      const XUONG = ["..kkkkkk.", "..ksssSSk", "...ksSSk.", "....kkk.."];
      const X = canhDau(S, J, k, benBay(J, sau ? -1 : 1), 13);
      const Y = Math.max(5, J.headAnchor.y - 6 * k + (phat > 0.5 ? -1 : 0));
      // mặt rồng luôn quay về phía người
      const lat = X + 6 < J.headAnchor.x;
      const g = (h) => (lat ? h.map((r) => [...r].reverse().join("")) : h);
      dong(cham, S, g(THAN), B, X, Y, 300);
      const canh = phat > 0 ? LEN : XUONG;
      dong(cham, S, g(canh), B, lat ? X - 1 : X + 5, Y + (phat > 0 ? 0 : 4), 301);
      return 0;
    },
  },
  // vòng lửa quanh chân
  60: {
    ten: "Hoả hoàn hộ túc",
    id: "acc_hoa_hoan",
    ve({ S, J, k, hong, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], w: [WHITE, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const CAO = ["..m...", "..mm..", ".mmm..", ".msmm.", "mssmmn", "msgsmn", "mggsnn", ".mgsn."]; // prettier-ignore
      const THAP = ["...m..", "..mm..", ".mmmm.", "mmssmn", "msggsn", ".msgn."];
      const rx = Math.min(15 * k, S.W / 2 - 5);
      const cx = Math.max(rx + 4, Math.min(S.W - rx - 4, hong.x));
      const cy = S.ground - 5 * k;
      // ba ngọn trước, hai ngọn sau đặt xen kẽ để không ngọn nào chồng lên ngọn nào
      for (const [i, goc] of [20, 90, 160, 233, 307].entries()) {
        const g = (goc * Math.PI) / 180;
        const [a, b] = [Math.cos(g), Math.sin(g)];
        const h = (i % 2 === 0) === phat > 0 ? CAO : THAP;
        const [x, y] = [cx + a * rx, cy + b * 2.6 * k];
        // nằm gục thì ngọn nào rơi vào mặt sẽ ẩn đi
        if (chamMat(S, J, x, y - h.length / 2, h.length / 2 + 1)) continue;
        dong(cham, S, h, B, x - 3, y - h.length + 1, b > 0 ? 300 + i : 40);
      }
      return 0;
    },
  },
};
export const PHU_KIEN_15_MAU = {
  59: [0x68c878, 0xf0a048],
  60: [0xf07030, 0xf8b840],
};
export const MA_PHU_KIEN_15 = Object.keys(PHU_KIEN_15);
