// Nước CHẶN đường nên phải nhìn ra ngay trên nền cỏ (#2777: nước Uy Vân từng gần trùng màu nền). Tính từ BẢNG MÀU trong mã + ánh sáng môi trường của bản đồ, không dựa ảnh chụp.
// Hai bảng: `PALETTES` (tileset đang dùng trong gói) và `BANG_VUNG` (địa hình tự làm, vào game khi được duyệt).
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { styleOf } from "./map-style";

const PY = fs.readFileSync(
  new URL("../../scripts/art/dung-tileset-world.py", import.meta.url),
  "utf8",
);
const VUNG_URL = new URL("../../scripts/art/dia-hinh-vung.mjs", import.meta.url).href;
const { BANG_VUNG } = (await import(/* @vite-ignore */ VUNG_URL)) as {
  BANG_VUNG: Record<string, Record<"grass" | "nuoc", { base: number }>>;
};

/** Chênh màu tối thiểu (CIE76) giữa nước và nền sau khi phủ ánh sáng: Uy Vân cũ 7,8; bản đồ thấp nhất còn lại (Triều Khư) 10,5. */
const CHENH_TOI_THIEU = 10;

const kenh = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
function lab(rgb: number[]): number[] {
  const [r, g, b] = rgb.map((v) => {
    const u = v / 255;
    return u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function chenh(mapId: string, nuoc: number, nen: number): number {
  const { color, alpha } = styleOf(mapId).ambient;
  const anh = kenh(color);
  const phu = (c: number) => lab(kenh(c).map((v, i) => v * (1 - alpha) + anh[i]! * alpha));
  const [a, b] = [phu(nuoc), phu(nen)];
  return Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
}

const dangDung = [...PY.matchAll(/^ {4}"(\w+)": \{\n([\s\S]*?)^ {4}\},/gm)].flatMap(
  ([, id, than]) => {
    const mau = (k: string) => new RegExp(`"${k}": \\["#(\\w{6})"`).exec(than!)?.[1];
    const [nuoc, nen] = [mau("water"), mau("grass")];
    return nuoc && nen ? [[id!, parseInt(nuoc, 16), parseInt(nen, 16)] as const] : [];
  },
);

describe("nước chặn đường tách khỏi nền cỏ", () => {
  it("đọc đủ bảng màu mọi bản đồ có gói tileset", () => {
    const packs = new URL("../../public/packs/", import.meta.url);
    // gói vùng ẩn chỉ có tờ vật, ô nền mượn của vùng khác
    const goi = fs
      .readdirSync(packs)
      .filter(
        (d) => d.startsWith("map-") && fs.existsSync(new URL(`${d}/tileset_world.png`, packs)),
      )
      .map((d) => d.slice(4));
    expect(goi.length).toBeGreaterThanOrEqual(15);
    expect(dangDung.map((d) => d[0]).sort()).toEqual(goi.sort());
  });

  it.each(dangDung)("%s: tileset đang dùng", (id, nuoc, nen) => {
    expect(chenh(id, nuoc, nen)).toBeGreaterThanOrEqual(CHENH_TOI_THIEU);
  });

  it.each(Object.entries(BANG_VUNG))("%s: địa hình tự làm", (id, b) => {
    expect(chenh(id, b.nuoc.base, b.grass.base)).toBeGreaterThanOrEqual(CHENH_TOI_THIEU);
  });

  it("Uy Vân tách hẳn: chênh gấp đôi ngưỡng ở cả hai bảng", () => {
    const [, nuoc, nen] = dangDung.find((d) => d[0] === "uy_van")!;
    expect(chenh("uy_van", nuoc, nen)).toBeGreaterThanOrEqual(2 * CHENH_TOI_THIEU);
    const b = BANG_VUNG.uy_van!;
    expect(chenh("uy_van", b.nuoc.base, b.grass.base)).toBeGreaterThanOrEqual(2 * CHENH_TOI_THIEU);
  });
});
