import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { SHADOW_KEY } from "../anim/entity-lod";
import { khoaTo, LinhThuCanh, THU_LAI_MS, TRAN_THU } from "./linh-thu-canh";
import { boCuc, gocHinh, HOP, LOAI_THU } from "./to-linh-thu";

const goi = await import(new URL("../../../scripts/linh-thu/dong-goi.mjs", import.meta.url).href);
const { LINH_THU } = await import(
  new URL("../../../scripts/linh-thu/linh-thu.mjs", import.meta.url).href
);

/** Cảnh Phaser giả: ảnh chỉ ghi lại giá trị đặt sau cùng. */
function canh() {
  const ims = new Set<any>();
  const to = new Map<string, Map<string, number[]>>();
  const ve: number[][] = [];
  const scene: any = {
    textures: {
      exists: (k: string) => to.has(k),
      remove: (k: string) => {
        if ([...ims].some((i) => i.key === k)) throw new Error(`gỡ ${k} khi còn ảnh dùng`);
        to.delete(k);
      },
      createCanvas: (k: string) => {
        const o = new Map<string, number[]>();
        to.set(k, o);
        return {
          context: { drawImage: (_: unknown, ...a: number[]) => ve.push(a) },
          add: (ten: string, _s: number, ...a: number[]) => o.set(ten, a),
          refresh() {},
        };
      },
    },
    add: {
      image: (x: number, y: number, key: string, ten?: string) => {
        if (key !== SHADOW_KEY && !to.get(key)?.has(ten!)) throw new Error(`thiếu ${key} ${ten}`);
        const im: any = { key, frame: { name: ten }, Position: [x, y], Visible: true };
        for (const f of ["Origin", "FlipX", "Position", "Depth", "Visible", "Alpha", "DisplaySize"])
          im[`set${f}`] = (...a: unknown[]) => ((im[f] = a.length > 1 ? a : a[0]), im);
        im.setFrame = (n: string) => {
          if (!to.get(key)!.has(n)) throw new Error(`thiếu khung ${n}`);
          im.frame = { name: n };
          return im;
        };
        im.destroy = () => ims.delete(im);
        ims.add(im);
        return im;
      },
    },
  };
  const { w, h } = boCuc(false);
  const nap = vi.fn(async () => ({ width: w, height: h }) as HTMLImageElement);
  const hinh = () => [...ims].filter((i) => i.key !== SHADOW_KEY);
  const bong = () => [...ims].filter((i) => i.key === SHADOW_KEY);
  return { scene, nap, to, ve, hinh, bong };
}
const doi = () => new Promise((r) => setTimeout(r));
const Q = { tier: "high", blobShadows: true, reducedMotion: false } as const;
const chu = (x: number, visible = true, alpha = 1) => ({ root: { x, y: 300, visible, alpha } });
type Chu = ReturnType<typeof chu>;
const chay = (l: LinhThuCanh, ds: Record<string, [Chu, unknown]>, now = 0, q: Parameters<LinhThuCanh["step"]>[5] = Q) =>
  l.step(new Map(Object.entries(ds).map(([k, v]) => [k, v[0]])), (id) => ds[id]?.[1], "toi", now, 16, q, () => false); // prettier-ignore

describe("tờ hình linh thú", () => {
  it("tệp trong game khớp mã vẽ, đủ sáu loài, khung không đè nhau", () => {
    expect(goi.khopMa()).toBe(true);
    expect(LOAI_THU).toEqual(LINH_THU.map((l: { id: string }) => l.id));
    for (const nua of [false, true]) {
      const { w, h, o } = boCuc(nua);
      expect(o).toHaveLength(nua ? 90 : 216);
      const dem = new Uint8Array(w * h);
      for (const k of o) {
        expect(k.x + k.w <= w && k.y + k.h <= h).toBe(true);
        for (let y = k.y; y < k.y + k.h; y++) for (let x = k.x; x < k.x + k.w; x++) dem[y * w + x]!++;
      }
      expect(Math.max(...dem)).toBe(1);
      if (nua) expect(o.every((k) => k.i % 2 === 0 && (k.dt === "di" || k.i === 0))).toBe(true);
    }
  }); // prettier-ignore
});

describe("linh thú trên cảnh", () => {
  it("không ai có thú (hoặc loài lạ) thì không tải; có thì một hình cạnh chủ, đúng loài, đúng điểm chân", async () => {
    const { scene, nap, hinh, bong, ve } = canh();
    const l = new LinhThuCanh(scene, nap);
    for (const pet of ["", undefined, "rong_vang", "constructor"])
      chay(l, { toi: [chu(100), pet] });
    expect(nap).not.toHaveBeenCalled();
    const ds: Record<string, [Chu, unknown]> = { toi: [chu(100), "kim_mao_thu"], a: [chu(400), "bach_hac_linh"], b: [chu(500), ""] }; // prettier-ignore
    chay(l, ds);
    chay(l, ds, 1);
    expect(nap).toHaveBeenCalledTimes(1);
    await doi();
    chay(l, ds, 2);
    expect(ve).toHaveLength(216);
    expect(hinh().map((i) => i.frame.name)).toEqual(["kim_mao_thu:nghi:down:0", "bach_hac_linh:nghi:down:0"]); // prettier-ignore
    expect(hinh().map((i) => i.Position)).toEqual([[73, 304], [373, 304]]); // prettier-ignore
    expect(hinh()[0].Origin).toEqual(gocHinh("kim_mao_thu", "down"));
    const [x, y, w, h] = HOP.kim_mao_thu!.down;
    expect(hinh()[0].Origin).toEqual([(24 - x) / w, (39 - y) / h]);
    expect(hinh()[0].Depth).toBe(304);
    expect(bong()[0].Depth).toBeLessThan(304);
    // chủ chạy sang trái: quay ngang và lật
    for (let i = 0; i < 40; i++) {
      ds.toi![0].root.x -= 3;
      chay(l, ds, 1000 + i * 16);
    }
    expect(hinh()[0].frame.name).toMatch(/^kim_mao_thu:di:ngang:/);
    expect([hinh()[0].FlipX, hinh()[0].Origin]).toEqual([true, gocHinh("kim_mao_thu", "ngang")]);
    expect(hinh()[0].Depth).toBe(hinh()[0].Position[1]);
    // đổi con, thôi dắt, rời phòng
    ds.toi![1] = "bach_linh_ho";
    chay(l, ds, 3000);
    expect(hinh().map((i) => i.frame.name.split(":")[0]).sort()).toEqual(["bach_hac_linh", "bach_linh_ho"]); // prettier-ignore
    ds.toi![1] = "";
    chay(l, ds, 3001);
    delete ds.a;
    chay(l, ds, 3002);
    expect([hinh().length, bong().length]).toEqual([0, 0]);
  });

  it("chủ khuất hoặc ẩn hẳn thì thú cũng ẩn; bóng theo cấu hình", async () => {
    const { scene, nap, hinh, bong } = canh();
    const l = new LinhThuCanh(scene, nap);
    const thu = "bach_linh_ho";
    chay(l, { a: [chu(1), thu] });
    await doi();
    chay(l, { a: [chu(1), thu], b: [chu(1, false), thu], c: [chu(1, true, 0), thu] });
    expect(hinh()).toHaveLength(1);
    expect(bong()[0].Visible).toBe(true);
    chay(l, { a: [chu(1), thu] }, 1, { ...Q, blobShadows: false });
    expect(bong()[0].Visible).toBe(false);
    chay(l, { a: [chu(1, false), thu] }, 2);
    expect(hinh()).toHaveLength(0);
  });

  it("đông người thì có trần, thú của mình luôn được vẽ", async () => {
    const { scene, nap, hinh } = canh();
    const l = new LinhThuCanh(scene, nap);
    const ds: Record<string, [Chu, unknown]> = {};
    for (let i = 0; i < 40; i++) ds[`n${i}`] = [chu(i), "bach_linh_ho"];
    ds.toi = [chu(900), "kim_mao_thu"];
    for (const tier of ["low", "mid", "high", "ultra"] as const) {
      chay(l, ds, 0, { ...Q, tier });
      await doi();
      chay(l, ds, 0, { ...Q, tier });
      expect(hinh()).toHaveLength(TRAN_THU[tier] + 1);
      expect(hinh().filter((i) => i.frame.name.startsWith("kim_mao_thu"))).toHaveLength(1);
    }
  });

  it("đổi bậc thì thay tờ và trả tờ cũ; đóng cảnh thì trả hết, mở lại vẫn chạy", async () => {
    const { scene, nap, to, hinh } = canh();
    const l = new LinhThuCanh(scene, nap);
    const ds: Record<string, [Chu, unknown]> = { toi: [chu(1), "bach_linh_ho"] };
    chay(l, ds);
    await doi();
    chay(l, ds);
    expect([...to.keys()]).toEqual([khoaTo(false)]);
    chay(l, ds, 1, { ...Q, tier: "mid" });
    await doi();
    chay(l, ds, 300, { ...Q, tier: "mid" });
    expect([...to.keys()]).toEqual([khoaTo(true)]);
    expect([to.get(khoaTo(true))!.size, hinh().length]).toEqual([90, 1]);
    l.clear();
    expect([hinh().length, to.size]).toEqual([0, 1]);
    l.destroy();
    expect(to.size).toBe(0);
    chay(l, ds);
    l.destroy(); // đóng lúc đang tải: hình về muộn không dựng tờ
    await doi();
    expect(to.size).toBe(0);
    chay(l, ds);
    await doi();
    expect(to.size).toBe(1);
  });

  it("tải hỏng hoặc sai cỡ thì nghỉ rồi mới thử lại", async () => {
    for (const hong of [async () => Promise.reject(new Error("mạng")), async () => ({ width: 1, height: 1 })]) {
      const { scene, to } = canh();
      const nap = vi.fn(hong as never) as any;
      const l = new LinhThuCanh(scene, nap);
      const ds: Record<string, [Chu, unknown]> = { toi: [chu(1), "bach_linh_ho"] };
      chay(l, ds, 100);
      await doi();
      chay(l, ds, 200);
      await doi();
      expect([nap.mock.calls.length, to.size]).toEqual([1, 0]);
      chay(l, ds, 100 + THU_LAI_MS);
      expect(nap).toHaveBeenCalledTimes(2);
    }
  }); // prettier-ignore

  it("cảnh thật gọi đủ: chạy mỗi khung sau người chơi, gỡ khi đổi bản đồ, đóng cảnh thì huỷ", () => {
    const ma = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(ma).toMatch(/this\.syncPlayers\(k, deltaMs\);\s+this\.linhThuCanh\.step\(/);
    expect(ma).toMatch(/this\.fxShown\.clear\(\);.*\s+this\.linhThuCanh\.clear\(\);/);
    expect(ma).toMatch(/this\.critters\.destroy\(\);\s+this\.linhThuCanh\.destroy\(\);/);
  });
});
