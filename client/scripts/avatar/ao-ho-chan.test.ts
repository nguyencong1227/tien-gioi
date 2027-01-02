// Gấu áo và hài phải liền nhau (#4007): thân của bộ động tác mới không có ống chân, nên y phục vạt ngắn phải tự vẽ quần.
// Soi tờ THẬT trong gói: chồng thân + hài + y phục, mỗi khung không được có hàng trống hẳn nằm giữa người.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { tenTo } from "./goi-v2.mjs";
import { decodePNG } from "./surface.mjs";

const GOI = fileURLToPath(new URL("../../public/assets/avatar-v2/40x52/", import.meta.url));
const neo = JSON.parse(fs.readFileSync(`${GOI}anchors.json`, "utf8")) as {
  khung: [number, number];
  nhom: Record<string, string[]>;
  cot: Record<string, number>;
  hoat_anh: Record<string, number>;
  huong_ve: string[];
};
const [W, H] = neo.khung;
const ao = fs
  .readdirSync(GOI)
  .map((t) => /^(outfit-.+)-(nam|nu)\.png$/.exec(t))
  .filter((m) => m !== null);
const doc = (ten: string, nhom: string) => decodePNG(fs.readFileSync(GOI + tenTo(ten, nhom)));
const nen = new Map<string, ReturnType<typeof doc>[]>();

function dut(ten: string, gioi: string): string[] {
  const ra: string[] = [];
  for (const [nhom, ds] of Object.entries(neo.nhom)) {
    const k = `${gioi}-${nhom}`;
    if (!nen.has(k)) nen.set(k, [doc(`body-${gioi}`, nhom), doc(`boots-1-${gioi}`, nhom)]);
    const to = [doc(`${ten}-${gioi}`, nhom), ...nen.get(k)!];
    for (const a of ds)
      for (let f = 0; f < neo.hoat_anh[a]!; f++)
        neo.huong_ve.forEach((h, r) => {
          const x0 = (neo.cot[a]! + f) * W;
          const co = (y: number) =>
            to.some((t) => {
              for (let x = x0; x < x0 + W; x++)
                if (t.data[((r * H + y) * t.w + x) * 4 + 3]) return true;
              return false;
            });
          let [dau, cuoi] = [0, H - 1];
          while (dau < H && !co(dau)) dau++;
          while (cuoi > dau && !co(cuoi)) cuoi--;
          for (let y = dau; y < cuoi; y++)
            if (!co(y)) {
              ra.push(`${a}:${f}:${h}`);
              break;
            }
        });
  }
  return ra;
}

describe("gấu áo liền với hài trong gói v2", () => {
  it("có đủ y phục để soi", () => expect(ao.length).toBeGreaterThan(100));
  it.each(ao.map((m) => [m[1]!, m[2]!]))("%s %s", (ten, gioi) => {
    expect(dut(ten, gioi)).toEqual([]);
  });
});
