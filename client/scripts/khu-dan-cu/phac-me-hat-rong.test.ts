import { readFileSync } from "node:fs";
import { BLOCKING, T } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import {
  chanDo,
  CONG,
  DO,
  DUONG,
  H,
  luoi,
  luoiChan,
  ME_HAT_RONG,
  vungDoc,
  W,
} from "./phac-me-hat-rong";
import { buocTuTram, toiDuong } from "./phac-rong";

const g = luoi();
const chan = luoiChan(g);
const buoc = buocTuTram(ME_HAT_RONG, chan);
const o = ([x, y]: readonly [number, number]) => Math.floor(y) * W + Math.floor(x);

describe("bản phác Mê Hạt Hoang 192 x 168 (mục 134)", () => {
  it("viền kín và chạy lại ra đúng lưới cũ", () => {
    for (let x = 0; x < W; x++) expect([g[x], g[(H - 1) * W + x]]).toEqual([T.Rock, T.Rock]);
    for (let y = 0; y < H; y++) expect([g[y * W], g[y * W + W - 1]]).toEqual([T.Rock, T.Rock]);
    expect(luoi()).toEqual(g);
  });

  it("từ trạm đi bộ tới cổng, mọi khu và mọi điểm dịch chuyển, kể cả khi tính chân đồ cảnh", () => {
    for (const [ten, c] of [...ME_HAT_RONG.khu, ...ME_HAT_RONG.dichChuyen])
      expect(buoc[o(c)], ten).toBeGreaterThanOrEqual(0);
    expect(buoc[o(CONG)]).toBeGreaterThan(0);
  });

  it("gần hết ô trống liền nhau", () => {
    const thoang = [...chan.keys()].filter((i) => !BLOCKING.has(chan[i]!));
    expect(thoang.filter((i) => buoc[i]! >= 0).length / thoang.length).toBeGreaterThan(0.98);
  });

  it("đồ cảnh không đứng giữa đường, dưới nước hay đè chân nhau", () => {
    const dung = new Map<number, string>();
    for (const d of DO)
      for (const i of chanDo(d)) {
        expect([T.Dirt, T.Water], `${d[0]} ${d[2].join(",")}`).not.toContain(g[i]);
        expect(dung.get(i), `${d[0]} ${d[2].join(",")}`).toBeUndefined();
        dung.set(i, d[0]);
      }
  });

  it("đầu đường nào cũng tới một chỗ: cổng, đường khác, cửa hang, giếng, tháp hoặc bờ nước", () => {
    const nuoc = [...g.keys()].filter((i) => g[i] === T.Water);
    for (const [k, d] of DUONG.entries())
      for (const [x, y] of [d[0]!, d.at(-1)!]) {
        const khac = toiDuong(x, y, DUONG.filter((_, i) => i !== k)); // prettier-ignore
        const cong = Math.hypot(x - CONG[0], y - CONG[1]);
        const bo = Math.min(...nuoc.map((i) => Math.hypot((i % W) + 0.5 - x, Math.floor(i / W) + 0.5 - y))); // prettier-ignore
        // cửa hang, miệng giếng, cửa tháp quay về nam: đường phải dừng ở trước chân hình
        const cua = DO.some(([l, , [a, b]]) => ["hang_hat", "gieng_co", "thap_vui"].includes(l) && Math.abs(x - a) < 1.5 && y > b && y - b < 4.5); // prettier-ignore
        expect(khac < 1.5 || cong < 3 || bo < 3 || cua, `đầu đường ${x},${y}`).toBe(true);
      }
  });

  it("hồ nào cũng có cây CHẠM nước (luật `ven_nuoc`: xa hơn một ô thì bộ rải không đặt chà là, liễu hồng)", () => {
    const cham = (i: number) => [1, -1, W, -W, W + 1, W - 1, 1 - W, -1 - W].some((k) => g[i + k] === T.Water); // prettier-ignore
    const cay = [...g.keys()].filter((i) => g[i] === T.Tree && cham(i));
    // hồ lớn (ba vũng liền nhau), vũng rừng trụ, hai vũng giếng cũ ở rìa nam
    for (const [x, y, r] of [[68, 47, 18], [126, 94, 9], [18, 142, 9], [112, 150, 8]] as const) // prettier-ignore
      expect(cay.filter((i) => Math.hypot((i % W) - x, Math.floor(i / W) - y) < r).length, `hồ ${x},${y}`).toBeGreaterThanOrEqual(5); // prettier-ignore
  });

  it("tệp bản đồ trong `shared/maps` đúng lưới của bản phác này", () => {
    const tep = JSON.parse(readFileSync(new URL("../../../shared/maps/me_hat_hoang.json", import.meta.url), "utf8")) as { layers: { name: string; data: number[] }[] }; // prettier-ignore
    expect(tep.layers.find((l) => l.name === "logic")!.data).toEqual(Array.from(g, (t) => t + 1));
  });

  it("vũng độc gom quanh hang Hạt: mỗi hang một cụm, không lên đường, chừa lối vào", () => {
    const hang = DO.filter(([l]) => l === "hang_hat").map(([, , c]) => c);
    const gan = vungDoc(g).map(([, [x, y]]) => {
      expect([T.Grass, T.Stone], `${x},${y}`).toContain(g[o([x, y - 0.4])]);
      const d = hang.map(([a, b]) => Math.hypot(x - a, y - b));
      const i = d.indexOf(Math.min(...d));
      expect(d[i]).toBeLessThan(6.5);
      if (y > hang[i]![1]) expect(Math.abs(x - hang[i]![0])).toBeGreaterThan(1.5);
      return i;
    });
    for (const i of hang.keys())
      expect(gan.filter((v) => v === i).length).toBeGreaterThanOrEqual(4);
  });
});
