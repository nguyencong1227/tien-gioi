// Thệ Ấn Trạm ở U Hùng Lĩnh (#2943): nơi ghi lời thề với Hùng tộc. Cọc treo thẻ thề, bàn sổ, hoả đàn; tuyết mỏng. Bộ vẽ chung ở `do-tran.mjs`.
import { bam } from "../canh-quan/net.mjs";
import { hop, vien } from "./net-chung.mjs";
import {
  banViet,
  coPhuon,
  DA,
  denLong,
  DO,
  DONG,
  GO,
  hoaDan,
  khung,
  MUC,
  N,
  TAU,
  to,
  tuyetPhu as phu,
} from "./do-tran.mjs";

const THAN = [0x202c40, 0x36486a, 0x5c7698, 0xb4c8dc];

/** Dấu móng: ba vệt cào chéo. */
const vetMong = (x, y) =>
  y > 10 &&
  y < 30 &&
  [-4, 0, 4].some((o) => Math.abs(x - 6 - o + (y - 20) * 0.18) < 0.9 - Math.abs(y - 20) * 0.05);

/** Cọc thề: thân gỗ lớn quấn thừng, bốn tầng thẻ gỗ treo lắc theo gió; đỉnh khắc đầu gấu. */
function cocThe(k) {
  const t = to(52, 80);
  hop(t, 14, 71, 37, 76, (x, y) => DA[y === 71 ? 4 : x < 21 ? 3 : x < 31 ? 2 : 1]);
  hop(
    t,
    21,
    18,
    30,
    71,
    (x, y) => GO[Math.max(0, (x < 23 ? 3 : x < 27 ? 2 : 1) - (bam(x, y >> 3, 2) > 0.8 ? 1 : 0))],
  );
  for (const y of [26, 41, 56]) {
    for (let i = 0; i < 4; i++)
      hop(t, 20, y + i, 31, y + i, (x) => ((x + i) % 3 ? 0xe4d4a4 : 0xa88c58));
    // đòn ngang và thẻ
    hop(t, 5, y + 5, 46, y + 6, (x, b) => GO[b === y + 5 ? 4 : 1]);
    for (let j = 0; j < 6; j++) {
      const x0 = 5 + j * 7 + (j > 2 ? 3 : 0);
      if (x0 > 17 && x0 < 32) continue;
      const g = Math.sin((k / N) * TAU + j * 1.1 + y) * 1.5;
      t.px(x0 + 2, y + 7, DO[2]);
      for (let b = 0; b < 7; b++)
        for (let a = 0; a < 5; a++)
          t.px(
            x0 + a + (g * b) / 7,
            y + 8 + b,
            b === 0
              ? DO[2]
              : a === 0
                ? GO[4]
                : a === 4
                  ? GO[2]
                  : bam(j, y) > 0.5
                    ? 0xe0bc84
                    : 0xc89c64,
          );
    }
  }
  // đầu gấu
  for (const x of [18, 33])
    t.khoi([[x, 7, 3.4]], (a, b, s) => GO[Math.min(4, Math.floor(s * 4))], { day: 3 });
  t.khoi([[25.5, 13, 9.5]], (a, b, s) => GO[Math.min(4, Math.floor(0.6 + s * 4))], { day: 8 });
  t.khoi([[25.5, 17, 4]], (a, b, s) => (s > 0.4 ? 0xe8c898 : GO[4]), { day: 3 });
  for (const x of [21, 29]) hop(t, x, 11, x + 1, 12, MUC);
  hop(t, 24, 14, 27, 15, MUC);
  return vien(phu(t), MUC);
}

const DEN = { MAI: THAN, VO: [0x6a4a14, 0xa87420, 0xe0a840, 0xfce08c], phu };
export const VAT = {
  den_long: { khung: khung((k) => denLong(k, DEN)), neo: [10, 59] },
  co_phuon: {
    khung: khung((k) => coPhuon(k, { R: THAN, van: vetMong, VAN: DONG[4], phu })),
    neo: [6, 71],
  },
  coc_the: { khung: khung(cocThe), neo: [25, 76] },
  ban_so: { khung: khung((k) => banViet(k, { R: THAN })), neo: [26, 44] },
  hoa_dan: { khung: khung((k) => hoaDan(k, { gio: -0.3, phu })), neo: [17, 55] },
};
