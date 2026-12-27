import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { compactMapModule } from "./compact-map-tiles";

const DIR = fileURLToPath(new URL("../../shared/maps/", import.meta.url));
const TEP = readdirSync(DIR).filter((f) => f.endsWith(".logic.json"));
/** Chạy mô-đun sinh ra và lấy `export default`. */
const chay = async (ma: string) =>
  (
    (await import(/* @vite-ignore */ `data:text/javascript,${encodeURIComponent(ma)}`)) as {
      default: unknown;
    }
  ).default;

describe("lớp ô bản đồ gọn trong gói client", () => {
  it("mọi bản đồ thật: giải ra đúng từng byte JSON cũ, và lớp ô thật sự được nén", async () => {
    expect(TEP.length).toBeGreaterThan(10);
    for (const f of TEP) {
      const goc = readFileSync(DIR + f, "utf8");
      const ma = compactMapModule(goc);
      expect(JSON.stringify(await chay(ma)), f).toBe(JSON.stringify(JSON.parse(goc)));
      expect(ma, f).toContain("Array.from(");
      expect(ma.length, f).toBeLessThan(JSON.stringify(JSON.parse(goc)).length * 0.65);
    }
  });
  it("ô hai chữ số, số lẻ, số âm: giữ nguyên mảng, không cắt nhầm", async () => {
    for (const data of [[1, 10, 2], [1.5], [-1], ["3"], []]) {
      const m = { layers: [{ name: "a" }, { data, x: 1 }] };
      expect(await chay(compactMapModule(JSON.stringify(m)))).toEqual(m);
    }
  });
});
