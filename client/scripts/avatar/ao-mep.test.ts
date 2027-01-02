// Y phục, thân, hài, áo choàng trong gói THẬT của game không bị xén phẳng ở mép ô, ở mọi động tác, mọi hướng (#4007): tay áo rộng từng bị cắt thẳng khi vung tay hết cỡ.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { GOI_V2 } from "./goi-v2-du.mjs";
import { decodePNG } from "./surface.mjs";

const neo = JSON.parse(fs.readFileSync(`${GOI_V2}/anchors.json`, "utf8")) as {
  khung: [number, number];
  nhom: Record<string, string[]>;
  hoat_anh: Record<string, number>;
  cot: Record<string, number>;
  huong_ve: string[];
};
const [W, H] = neo.khung;
/** Từ chừng này điểm liền nhau trên cột mép là một vết cắt (đầu tròn chỉ chạm mép 1-2 điểm). */
const VET_CAT = 3;

describe.each(["outfit", "body", "boots", "cloak"])("lớp %s", (lop) => {
  it("không khung nào có vết cắt thẳng ở mép trái, phải, trên", () => {
    const loi: string[] = [];
    let soTo = 0;
    for (const tep of fs.readdirSync(GOI_V2).filter((f) => f.startsWith(`${lop}-`))) {
      soTo++;
      const nhom =
        Object.keys(neo.nhom).find((n) => n !== "co_ban" && tep.endsWith(`-${n}.png`)) ?? "co_ban";
      const to = decodePNG(fs.readFileSync(`${GOI_V2}/${tep}`)) as { w: number; data: Uint8Array };
      const dai = (x0: number, y0: number, dx: number, dy: number, n: number) => {
        let max = 0;
        for (let i = 0, c = 0; i < n; i++) {
          c = to.data[((y0 + i * dy) * to.w + x0 + i * dx) * 4 + 3] ? c + 1 : 0;
          max = Math.max(max, c);
        }
        return max;
      };
      for (const dt of neo.nhom[nhom]!)
        for (let k = 0; k < neo.hoat_anh[dt]!; k++)
          neo.huong_ve.forEach((huong, r) => {
            const x = (neo.cot[dt]! + k) * W;
            const y = r * H;
            const cham = Math.max(
              dai(x, y, 0, 1, H),
              dai(x + W - 1, y, 0, 1, H),
              dai(x, y, 1, 0, W),
            );
            if (cham >= VET_CAT) loi.push(`${tep} ${dt}:${k} ${huong}: ${cham} điểm`);
          });
    }
    expect(soTo).toBeGreaterThan(0);
    expect(loi).toEqual([]);
  });
});
