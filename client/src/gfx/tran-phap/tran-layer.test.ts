import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { HU_GROUND_DEPTH } from "../fx/hu-layer";
import { WARN_DEPTH } from "../fx/telegraph-layer";
import { ISLAND_SHADOW_DEPTH } from "../ground/sky-island";
import { TRAN_DAT_DEPTH, TranLayer, tranMo } from "./tran-layer";
import { TRAN_TEP_BY_TIER, TRAN_VAT_URL, tranToUrl, type TranTier } from "./tran-tep";
import { TRAN_SAP_HET_MS, TRAN_TAN_MS, TranZones } from "./tran-zones";

const PUB = new URL("../../../public", import.meta.url).pathname;
const MF = JSON.parse(fs.readFileSync(`${PUB}/assets/fx-tran/manifest.json`, "utf8"));
type Im = Record<string, any>;

function canh(hong: (url: string) => boolean = () => false) {
  const song = new Set<Im>();
  const kho = new Map<string, Set<string>>();
  const vong: string[] = [];
  const view = { x: 0, y: 0, right: 1000, bottom: 800 };
  const scene = {
    cameras: { main: { worldView: view } },
    textures: {
      exists: (k: string) => kho.has(k),
      remove: (k: string) => {
        // xoá texture khi còn hình dùng nó thì Phaser vẽ ô lỗi
        for (const im of song) expect(im.texture?.key, "hình còn dùng texture bị xoá").not.toBe(k);
        kho.delete(k);
      },
      addImage: (k: string) => {
        const f = new Set<string>();
        kho.set(k, f);
        return { add: (ten: string) => f.add(ten) };
      },
    },
    add: {
      image: (x: number, y: number, key: string, frame: string) => {
        const im: Im = { x, y, texture: { key }, frame: { name: frame }, alpha: 1 };
        const co = (f: string) => expect(kho.get(key)?.has(f), `${key} khung ${f}`).toBe(true);
        co(frame);
        im.setOrigin = () => im;
        im.setDepth = (d: number) => ((im.depth = d), im);
        im.setAlpha = (a: number) => ((im.alpha = a), im);
        im.setPosition = (a: number, b: number) => (Object.assign(im, { x: a, y: b }), im);
        im.setFrame = (f: string) => (co(f), (im.frame = { name: f }), im);
        im.destroy = () => song.delete(im);
        song.add(im);
        return im;
      },
      graphics: () => {
        const g: Im = {};
        g.setDepth = (d: number) => ((g.depth = d), g);
        g.clear = () => ((vong.length = 0), g);
        g.lineStyle = () => g;
        g.strokeCircle = (x: number, y: number, r: number) => (vong.push(`${x},${y},${r}`), g);
        g.destroy = () => (vong.length = 0);
        return g;
      },
    },
  };
  const anh = vi.fn(async (url: string) => {
    if (hong(url)) throw new Error("hỏng");
    if (url === TRAN_VAT_URL) return { width: 4096, height: 64 } as HTMLImageElement;
    return { width: url.endsWith("-1.png") ? MF.w : MF.w * 16, height: MF.h } as HTMLImageElement;
  });
  const so = new TranZones(0);
  const l = new TranLayer(scene as never, so, { anh, json: async () => structuredClone(MF) });
  const dat = () => [...song].filter((i) => i.texture.key !== "fx-tran:vat");
  const vat = () => [...song].filter((i) => i.texture.key === "fx-tran:vat");
  return { l, so, kho, vong, view, anh, dat, vat };
}
const cho = () => new Promise((r) => setTimeout(r, 0));
const z = (loai: string, x: number, ms = 60_000) => ({ loai, owner: loai + x, x, y: 400, ms });
const T0 = 10_000;
/** Tải lười hai nhịp (gói rồi tờ): chạy vài bước ở cùng một giờ. */
async function chay(c: ReturnType<typeof canh>, tier: TranTier, now = T0 + 1000, px = 300, it = false) {
  for (let i = 0; i < 4; i++) {
    c.l.step(now, tier, it, px, 400);
    await cho();
  }
} // prettier-ignore

describe("lớp vẽ trận pháp", () => {
  it("nằm trên bóng vật, dưới vùng chiêu và vùng báo đòn", () => {
    expect(TRAN_DAT_DEPTH).toBeGreaterThan(ISLAND_SHADOW_DEPTH);
    expect(TRAN_DAT_DEPTH + 0.1).toBeLessThan(Math.min(WARN_DEPTH, HU_GROUND_DEPTH));
  });

  it("chưa có trận thì không tải gì; có trận thì vòng mép trước, tờ hình thay vào khi tải xong", async () => {
    const c = canh();
    await chay(c, "high");
    expect(c.anh).not.toHaveBeenCalled();
    c.so.nhan({ zones: [z("tu_linh", 300)] }, T0);
    c.l.step(T0, "high", false, 300, 400);
    expect(new Set(c.vong)).toEqual(new Set(["300,400,88"]));
    await chay(c, "high");
    expect(c.vong).toEqual([]);
    expect(c.dat()).toMatchObject([{ x: 300 - MF.neo[0], y: 400 - MF.neo[1], depth: TRAN_DAT_DEPTH, alpha: 1 }]); // prettier-ignore
    expect(c.vat()).toHaveLength(6);
  });

  it("vật đứng xếp lớp theo chân, trận bàn nằm sát đất", async () => {
    const c = canh();
    c.so.nhan({ zones: [z("ho_tran", 300)] }, T0);
    await chay(c, "high");
    const sau = c.vat().map((v) => v.depth);
    expect(sau.filter((d) => d < 0)).toEqual([TRAN_DAT_DEPTH + 0.1]);
    expect(sau.filter((d) => d > 0).sort()).toEqual([340, 340, 464, 464]);
  });

  it("bậc Cao đổi khung theo giờ; giảm chuyển động thì đứng yên", async () => {
    const c = canh();
    c.so.nhan({ zones: [z("tu_linh", 300)] }, T0);
    await chay(c, "high");
    const khung = (it: boolean) =>
      new Set(Array.from({ length: 16 }, (_, i) => (c.l.step(T0 + 2000 + i * 140, "high", it, 300, 400), c.dat()[0]!.frame.name))); // prettier-ignore
    expect(khung(false).size).toBe(8);
    expect(khung(true).size).toBe(1);
  });

  it("bậc Vừa: một tờ một khung cho trận gần nhất, trận loại khác còn vòng mép; sắp hết hạn thì nhấp nháy", async () => {
    const c = canh();
    c.so.nhan({ zones: [z("khon_tran", 700), z("tu_linh", 300)] }, T0);
    await chay(c, "mid");
    expect(c.dat().map((d) => d.texture.key)).toEqual([tranToUrl("tu_linh", "mid")]);
    expect(new Set(c.vong)).toEqual(new Set(["700,400,88"]));
    expect(c.vat().length).toBe(6 + 7);
    const mo = [0, 1].map((i) => {
      c.l.step(T0 + 60_000 - TRAN_SAP_HET_MS + 1000 + i * TRAN_TAN_MS, "mid", false, 300, 400);
      return c.dat()[0]!.alpha;
    });
    expect([...mo].sort()).toEqual([0.4, 0.8]);
  });

  it("bậc Vừa: đi sang trận kia không đổi tờ khi trận cũ còn thấy; khuất rồi thì nhường, không vượt trần", async () => {
    const c = canh();
    c.so.nhan({ zones: [z("khon_tran", 900), z("tu_linh", 100)] }, T0);
    await chay(c, "mid", T0 + 1000, 100);
    await chay(c, "mid", T0 + 2000, 900);
    expect(c.dat().map((d) => d.texture.key)).toEqual([tranToUrl("tu_linh", "mid")]);
    c.view.x = 400;
    await chay(c, "mid", T0 + 3000, 900);
    expect(c.dat().map((d) => d.texture.key)).toEqual([tranToUrl("khon_tran", "mid")]);
    expect(c.kho.has(tranToUrl("tu_linh", "mid"))).toBe(false);
  });

  it("đổi bậc lúc đang chơi: bỏ tờ bậc cũ, số tờ luôn trong trần", async () => {
    const c = canh();
    c.so.nhan({ zones: [z("tu_linh", 100), z("ho_tran", 400), z("khon_tran", 700)] }, T0);
    for (const t of ["high", "low", "ultra", "mid"] as const) {
      await chay(c, t);
      const to = [...c.kho.keys()].filter((k) => k !== "fx-tran:vat");
      expect(to, t).toHaveLength(TRAN_TEP_BY_TIER[t].tran);
      expect(
        to.every((u) => u.endsWith("-1.png") !== TRAN_TEP_BY_TIER[t].khung),
        t,
      ).toBe(true);
      expect(c.l.thongKe()).toEqual({ dat: to.length, vong: 3 - to.length, to: to.length });
    }
  });

  it("một trận, đổi từ bậc Thấp lên Cao: tờ của bậc Thấp được trả lại dù còn suất", async () => {
    const c = canh();
    c.so.nhan({ zones: [z("tu_linh", 300)] }, T0);
    await chay(c, "low");
    await chay(c, "high");
    expect([...c.kho.keys()].sort()).toEqual(["fx-tran:vat", tranToUrl("tu_linh", "high")].sort());
  });

  it("tải hỏng: giữ vòng mép, không thử lại mỗi khung", async () => {
    for (const hong of [(u: string) => u === TRAN_VAT_URL, (u: string) => u !== TRAN_VAT_URL]) {
      const c = canh(hong);
      c.so.nhan({ zones: [z("tu_linh", 300)] }, T0);
      await chay(c, "high");
      const n = c.anh.mock.calls.length;
      await chay(c, "high");
      expect(c.anh.mock.calls.length).toBe(n);
      expect(new Set(c.vong)).toEqual(new Set(["300,400,88"]));
    }
  });

  it("ngoài khung nhìn thì gỡ hình; hết trận thì trả hết texture; lần tải dở của đợt cũ bị bỏ", async () => {
    const c = canh();
    c.so.nhan({ zones: [z("tu_linh", 300)] }, T0);
    await chay(c, "high");
    c.view.x = 2000;
    c.view.right = 3000;
    c.l.step(T0 + 2000, "high", false, 2500, 400);
    expect([c.dat().length, c.vat().length]).toEqual([0, 0]);
    c.so.nhan({ zones: [] }, T0 + 3000);
    c.l.step(T0 + 3000, "high", false, 2500, 400);
    expect([...c.kho.keys()]).toEqual([]);
    c.view.x = 0;
    c.so.nhan({ zones: [z("tu_linh", 300)] }, T0 + 4000);
    c.l.step(T0 + 4000, "high", false, 300, 400);
    c.l.destroy();
    await cho();
    expect([...c.kho.keys()]).toEqual([]);
  });

  it("độ rõ: hiện dần lúc đặt, rõ hẳn lúc sống", () => {
    expect([0, 1, 2, 3].map((k) => tranMo("dat", k))).toEqual([0.25, 0.5, 0.75, 1]);
    expect(tranMo("song", 5)).toBe(1);
  });
});
