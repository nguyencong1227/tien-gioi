import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  CLOSED_MAPS,
  type GameMap,
  getMap,
  MAPS,
  npcsOfMap,
  PLAYER_RADIUS,
} from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { decodePNG } from "../../../scripts/avatar/surface.mjs";
import { KHU_DAN_CU_SCALE, type KhuDanCuData } from "../khu-dan-cu/data";
import { TRU_TO, type TruTo } from "./tru-art";

interface Anh {
  w: number;
  h: number;
  data: Uint8Array;
}
const GOC = path.resolve(__dirname, "../../../public/assets");
const doc = (tep: string): Anh => decodePNG(fs.readFileSync(path.join(GOC, tep)));
const duc = (a: Anh, x: number, y: number) => a.data[(y * a.w + x) * 4 + 3]! > 128;

/** Phần (0..1) của hình trụ (khung đầu) bị nhà, cổng, tường vẽ đè, khi đặt trụ ở (x, y). */
function khuat(anh: Anh, to: TruTo, d: KhuDanCuData, s: Anh, x: number, y: number): number {
  const { w, h, neo } = TRU_TO[to];
  const truoc = d.vat.filter((v) => v.z !== "dat" && v.z > y);
  let tong = 0;
  let che = 0;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (!duc(anh, i, j)) continue;
      tong++;
      const px = x - neo[0] + i;
      const py = y - neo[1] + j;
      const bi = truoc.some((v) => {
        const { neo: n, o } = d.khung[v.v]!;
        const [fx, fy, fw, fh] = o[0]!;
        const gx = Math.floor((px - v.x) / KHU_DAN_CU_SCALE + (v.lat ? fw - n[0] : n[0]));
        const gy = Math.floor((py - v.y) / KHU_DAN_CU_SCALE + n[1]);
        return gx >= 0 && gy >= 0 && gx < fw && gy < fh && duc(s, fx + (v.lat ? fw - 1 - gx : gx), fy + gy); // prettier-ignore
      });
      if (bi) che++;
    }
  return che / tong;
}

describe("chỗ đặt trụ dịch chuyển trên mọi bản đồ (#3910)", () => {
  let maps: GameMap[] = [];
  beforeAll(() => {
    adoptTiledMapFiles();
    maps = [...MAPS, ...CLOSED_MAPS].map((m) => getMap(m.id)!).filter((m) => m.waypoints.length > 0); // prettier-ignore
  });

  it("có đủ bản đồ để kiểm", () => {
    expect(maps.reduce((n, m) => n + m.waypoints.length, 0)).toBeGreaterThanOrEqual(24);
  });

  it("không đứng trên ô chặn, không đè cổng chuyển bản đồ hay NPC, chỗ tới nơi đi lại được", () => {
    for (const m of maps)
      for (const p of m.waypoints) {
        if (!(m.def.fileOnly && !m.def.tiles)) {
          expect(m.circleBlocked(p.x, p.y, 28), p.id).toBe(false);
          expect(m.circleBlocked(p.x, p.y + 24, PLAYER_RADIUS), p.id).toBe(false);
        }
        for (const c of m.portals) expect(Math.hypot(c.x - p.x, c.y - p.y), `${p.id} / ${c.id}`).toBeGreaterThan(c.r + 60); // prettier-ignore
        for (const n of npcsOfMap(m.def.id)) expect(Math.hypot(n.x - p.x, n.y - p.y), `${p.id} / ${n.id}`).toBeGreaterThanOrEqual(72); // prettier-ignore
      }
  });

  it("chỉ trụ ở khu dân cư nằm trong khu an toàn (mở sẵn cho mọi người), các trụ khác phải tự đi tới mở", () => {
    const trong = maps.flatMap((m) => m.waypoints.filter((p) => m.inTown(p.x, p.y)).map((p) => p.id));
    expect(trong).toEqual(["lac_ha_tran", "hac_phong_tram", "am_suong_tram", "me_hat_tram"]);
  }); // prettier-ignore

  it("nhà, cổng, tường không vẽ đè lên trụ", () => {
    const tos: TruTo[] = ["tru-chua", "tru-mo", "be"];
    const anh = tos.map((t) => doc(`dich-chuyen/${t}.png`));
    for (const m of maps) {
      const tep = path.join(GOC, `khu-dan-cu/${m.def.id}.json`);
      expect(fs.existsSync(tep), m.def.id).toBe(true);
      const d = JSON.parse(fs.readFileSync(tep, "utf8")) as KhuDanCuData;
      const s = doc(`khu-dan-cu/${m.def.id}.png`);
      for (const p of m.waypoints)
        tos.forEach((t, i) => {
          // cổng được chạm mép bệ (đá phẳng dưới đất), không được che thân trụ
          const toiDa = t === "be" ? 0.1 : 0;
          expect(khuat(anh[i]!, t, d, s, p.x, p.y), `${p.id} / ${t}`).toBeLessThanOrEqual(toiDa);
        });
    }
  });

  it("phép đo có răng: bốn chỗ đặt cũ đều bị cổng che ít nhất 40 % thân trụ", () => {
    const cu = [["lac_ha", 1520, 1840], ["am_suong", 1968, 3280], ["han_giao_linh", 4368, 4912], ["han_giao_linh", 784, 1520]] as const; // prettier-ignore
    const anh = doc("dich-chuyen/tru-mo.png");
    for (const [id, x, y] of cu) {
      const d = JSON.parse(fs.readFileSync(path.join(GOC, `khu-dan-cu/${id}.json`), "utf8")) as KhuDanCuData; // prettier-ignore
      expect(khuat(anh, "tru-mo", d, doc(`khu-dan-cu/${id}.png`), x, y), `${id} ${x},${y}`).toBeGreaterThan(0.4); // prettier-ignore
    }
  });
});
