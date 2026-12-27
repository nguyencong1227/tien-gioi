import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { ISLAND_SHADOW_DEPTH } from "../ground/sky-island";
import { DAT_DEPTH } from "../ky-canh/ky-canh-layer";
import { KY_CANH_MAPS, kyCanhWanted } from "../ky-canh/ky-canh-gate";
import { occludes } from "../scenery/occlusion";
import type { KhuDanCuData } from "./data";
import {
  KHU_DAN_CU_APPROVED,
  KHU_DAN_CU_CHO,
  KHU_DAN_CU_MAPS,
  khuDanCuWanted,
  taiLai,
} from "./khu-dan-cu-gate";
import { hopChe, khungLuc, KhuDanCuLayer, taiKhuDanCu } from "./khu-dan-cu-layer";

const data: KhuDanCuData = {
  map: "lac_ha",
  w: 256,
  h: 256,
  khung: {
    nha: { neo: [40, 70], o: [[0, 0, 80, 70]] },
    tuong: { neo: [7, 130], o: [[80, 0, 14, 130]] },
    cay: { neo: [10, 60], o: [[100, 0, 30, 60]] },
    cau: { neo: [20, 20], o: [[0, 80, 40, 20]] },
  },
  vat: [
    { v: "cau", x: 300, y: 300, z: "dat" },
    { v: "nha", x: 500, y: 502, z: 500, che: true, bong: [506, 496, 88, 12] },
    { v: "tuong", x: 700, y: 760, z: 500 },
    { v: "cay", x: 900, y: 500, z: 500, che: true, cap: 4, pha: 0.5, lat: true },
  ],
  dong: {
    w: 128,
    h: 64,
    khung: {
      cay: {
        neo: [12, 62],
        o: [
          [0, 0, 32, 64],
          [32, 0, 32, 64],
          [64, 0, 32, 64],
          [96, 0, 32, 64],
        ],
      },
    },
  },
};

type Im = Record<string, any>;
function canh() {
  const ims: Im[] = [];
  const kho = new Map<string, Set<string>>();
  const cam = { worldView: { x: 0, y: 0, right: 2000, bottom: 2000 } };
  const them = (k: string) => {
    const f = new Set<string>();
    kho.set(k, f);
    return { add: (ten: string) => f.add(ten) };
  };
  const scene = {
    cameras: { main: cam },
    textures: {
      exists: (k: string) => kho.has(k),
      remove: (k: string) => kho.delete(k),
      addImage: them,
      createCanvas: (k: string) => {
        them(k);
        return { context: { ellipse: vi.fn(), fill: vi.fn() }, refresh: vi.fn() };
      },
    },
    add: {
      image: (x: number, y: number, key: string, frame?: string) => {
        const im: Im = { x, y, key, frame, visible: true, alpha: 1, huy: false };
        const dat = (f: string, g: (...a: any[]) => void) =>
          (im[f] = vi.fn((...a: any[]) => (g(...a), im)));
        dat("setOrigin", (a, b) => Object.assign(im, { ox: a, oy: b }));
        dat("setScale", (a, b = a) => Object.assign(im, { sx: a, sy: b }));
        dat("setFlipX", (b) => (im.flip = b));
        dat("setDepth", (z) => (im.depth = z));
        dat("setAlpha", (a) => (im.alpha = a));
        dat("setVisible", (b) => (im.visible = b));
        dat("setFrame", (f) => (im.frame = f));
        dat("setTexture", (k, f) => Object.assign(im, { key: k, frame: f }));
        dat("destroy", () => (im.huy = true));
        im.getBounds = () => ({ x: x - 50, y: y - 100, right: x + 50, bottom: y });
        ims.push(im);
        return im;
      },
    },
  };
  return { scene: scene as never, ims, kho, cam };
}
const anh = (w: number, h: number) => ({ width: w, height: h }) as HTMLImageElement;
const xong = () => new Promise((r) => setTimeout(r, 0));

function dung(taiDong = () => Promise.resolve(anh(128, 64))) {
  const c = canh();
  (c.scene as any).textures.addImage("k");
  const tai = vi.fn(taiDong);
  const l = new KhuDanCuLayer(c.scene, "k", data, tai);
  const cua = (v: string) => c.ims.find((i) => String(i.frame).startsWith(`${v}:`))!;
  return { ...c, l, tai, cua };
}

it("đồ hai chân (#3363): hai bóng cùng ẩn khi ra khỏi khung nhìn, cùng bị huỷ khi gỡ", () => {
  const c = canh();
  (c.scene as any).textures.addImage("k");
  const vat = [{ ...data.vat[1]!, bong: [440, 500, 15, 6], bong2: [580, 500, 15, 6] } as const];
  const l = new KhuDanCuLayer(c.scene, "k", { ...data, vat }, () => Promise.reject());
  const bong = c.ims.filter((i) => i.depth === ISLAND_SHADOW_DEPTH);
  expect(bong.map((b) => [b.x, b.sx * 128])).toEqual([
    [440, 30],
    [580, 30],
  ]);
  c.cam.worldView = { x: 2000, y: 0, right: 2100, bottom: 100 };
  l.step(0, false);
  expect(bong.map((b) => b.visible)).toEqual([false, false]);
  l.destroy();
  expect(bong.every((b) => b.huy)).toBe(true);
});

it("hình gắn trên nhà (đèn treo, ống khói): mờ và rõ lại theo nhà, không tự thành vật che", () => {
  const c = canh();
  (c.scene as any).textures.addImage("k");
  const vat = [...data.vat, { v: "cau", x: 480, y: 440, z: 500, theo: 1 }];
  const l = new KhuDanCuLayer(c.scene, "k", { ...data, vat }, () => Promise.reject());
  const nha = c.ims.find((i) => i.frame === "nha:0")!;
  const den = c.ims.filter((i) => i.frame === "cau:0").at(-1)!;
  expect(l.che.map((o) => o.im)).not.toContain(den);
  for (const a of [0.35, 1]) {
    nha.alpha = a;
    l.step(0, false);
    expect(den.alpha).toBe(a);
  }
});

describe("cổng", () => {
  it("đã duyệt thì ai cũng thấy, chưa thì không; `?khudancu=1` xem thử, `=0` tắt; bản đồ khác không bao giờ", () => {
    for (const id of KHU_DAN_CU_MAPS) {
      expect(khuDanCuWanted("", id), id).toBe(KHU_DAN_CU_APPROVED.includes(id));
      expect(khuDanCuWanted("?khudancu=1", id)).toBe(true);
      expect(khuDanCuWanted("?khudancu=0", id)).toBe(false);
    }
    expect(khuDanCuWanted("?khudancu=1", "linh_hu")).toBe(false);
    for (const id of KHU_DAN_CU_APPROVED) expect(KHU_DAN_CU_MAPS).toContain(id);
  });
  it("khu hiện thì tờ đồ trấn cũ của đúng bản đồ đó nhường chỗ, kỳ cảnh khác giữ nguyên", () => {
    const mat = (q: string) => KY_CANH_MAPS.filter((id) => !kyCanhWanted(q, id, "high"));
    expect(mat("?kycanh=1&khudancu=0")).toEqual([]);
    // cả 15 nơi mặc định là khu dân cư; kỳ cảnh ngoài trấn (vd tượng sói ở tờ `lang_hoang`) vẫn vẽ
    expect(mat("?kycanh=1")).toEqual([
      "am_suong",
      "hac_phong",
      "han_van",
      "ho_lam_hai",
      "kiem_trach-tran",
      "lac_ha",
      "lang_hoang-tran",
      "liet_ho_hoang",
      "linh_vien_son",
      "ma_xa_hoang",
      "thien_mon_ha-tran",
      "trieu_khu-tran",
      "u_hon_dien-tran",
      "u_hung_linh",
      "uy_van-tran",
    ]);
  });
  it("bản đồ trong danh sách có đủ ba tệp hình", () => {
    for (const id of KHU_DAN_CU_MAPS)
      for (const d of [".json", ".png", "-dong.png"])
        expect(
          fs.existsSync(new URL(`../../../public/assets/khu-dan-cu/${id}${d}`, import.meta.url)),
          id + d,
        ).toBe(true);
  });
});

describe("lớp vẽ", () => {
  it("độ sâu theo `z`, vật sát đất và bóng nằm dưới; lật thì neo lật theo", () => {
    const { ims, cua } = dung();
    expect(cua("nha").depth).toBe(500);
    expect(cua("tuong").depth).toBe(500); // không phải y = 760
    expect(cua("cau").depth).toBe(DAT_DEPTH);
    expect(cua("cay").ox).toBeCloseTo(20 / 30);
    const bong = ims.find((i) => i.depth === ISLAND_SHADOW_DEPTH)!;
    expect([bong.x, bong.y, bong.sx * 128, bong.sy * 32]).toEqual([506, 496, 176, 24]);
    expect(DAT_DEPTH).toBeLessThan(ISLAND_SHADOW_DEPTH);
  });

  it("đứng sau nhà thì bị che, đứng trước thì không; đứng cạnh tường dọc không bị coi là khuất", () => {
    const nha = hopChe(data.vat[1]!, data)!;
    expect(nha).toEqual({ x: 500, baseY: 500, w: 160, h: 138 });
    const nguoi = (x: number, y: number) => ({ x, y, w: 24, h: 40 });
    expect(occludes(nha, nguoi(500, 440))).toBe(true);
    expect(occludes(nha, nguoi(500, 510))).toBe(false);
    const tuong = hopChe(data.vat[2]!, data)!;
    expect(tuong.h).toBe(0);
    expect(occludes(tuong, nguoi(700, 640))).toBe(false);
    expect(hopChe(data.vat[0]!, data)).toBeNull();
    // cây lật: tâm hộp lệch về phía ngược lại
    expect(hopChe(data.vat[3]!, data)!.x).toBe(900 + (15 - 20) * 2);
  });

  it("chỉ vật đánh dấu `che` mới mờ; vật đứng thấp vẫn có mặt để nâng đồ rơi", () => {
    const { l } = dung();
    expect(l.che.map((c) => c.mo)).toEqual([true, false, true]);
  });

  it("bậc Thấp / giảm chuyển động: không tải tờ chuyển động, hình vẫn đủ", async () => {
    const { l, tai, ims, cua } = dung();
    l.step(1000, false);
    await xong();
    expect(tai).not.toHaveBeenCalled();
    expect(l.count).toBe(4);
    expect(ims.every((i) => i.visible)).toBe(true);
    expect(cua("cay").key).toBe("k");
  });

  it("được chạy hình: tải MỘT lần, đổi tờ kèm neo của tờ mới, chạy khung; tắt giữa chừng thì về tờ chính và gỡ texture", async () => {
    const { l, tai, cua, kho } = dung();
    const cay = cua("cay");
    l.step(0, true);
    l.step(16, true);
    await xong();
    expect(tai).toHaveBeenCalledTimes(1);
    expect(cay.key).toBe("k:dong");
    expect(cay.ox).toBeCloseTo(20 / 32);
    expect(cay.oy).toBeCloseTo(62 / 64);
    l.step(0, true);
    expect(cay.frame).toBe("cay:2"); // lệch nhịp nửa vòng
    l.step(250, true);
    expect(cay.frame).toBe("cay:3");
    expect(cua("nha").key).toBe("k");
    l.step(300, false);
    expect([cay.key, cay.frame]).toEqual(["k", "cay:0"]);
    expect(cay.ox).toBeCloseTo(20 / 30);
    expect(kho.has("k:dong")).toBe(false);
    l.step(400, true);
    await xong();
    expect(cay.key).toBe("k:dong"); // bật lại được
  });

  it("tờ chuyển động lỗi hoặc sai cỡ: đứng yên, không thử lại mỗi khung", async () => {
    for (const tai of [() => Promise.reject(new Error("mạng")), () => Promise.resolve(anh(9, 9))]) {
      const d = dung(tai);
      d.l.step(0, true);
      await xong();
      d.l.step(500, true);
      await xong();
      expect(d.tai).toHaveBeenCalledTimes(1);
      expect(d.cua("cay").key).toBe("k");
    }
  });

  it("ngoài khung nhìn thì ẩn cả hình lẫn bóng, vào lại thì hiện; không bao giờ đụng alpha của hình đang mờ", () => {
    const { l, ims, cam, cua } = dung();
    const bong = ims.find((i) => i.depth === ISLAND_SHADOW_DEPTH)!;
    cua("nha").alpha = 0.45;
    cam.worldView = { x: 850, y: 300, right: 1200, bottom: 600 };
    l.step(0, false);
    expect([cua("nha").visible, bong.visible, cua("cay").visible]).toEqual([false, false, true]);
    cam.worldView = { x: 0, y: 0, right: 2000, bottom: 2000 };
    l.step(16, false);
    expect([cua("nha").visible, bong.visible]).toEqual([true, true]);
    expect(cua("nha").alpha).toBe(0.45);
  });

  it("gỡ: huỷ hết hình, bóng, texture; tờ chuyển động về muộn thì bỏ", async () => {
    const { l, ims, kho } = dung();
    l.step(0, true);
    l.destroy();
    await xong();
    expect(ims.every((i) => i.huy)).toBe(true);
    expect([...kho.keys()]).toEqual([]);
  });

  it("khung chạy vòng, không `cap` thì đứng yên", () => {
    const m = { v: "a", x: 0, y: 0, z: 0 };
    expect(khungLuc(m, 8, 5)).toBe(0);
    for (let t = 0; t < 5; t += 0.3)
      expect(khungLuc({ ...m, cap: 6, pha: 0.9 }, 8, t)).toBeLessThan(8);
  });
});

describe("tải", () => {
  async function tai(con: () => boolean, ok = true, cao = 256) {
    vi.stubGlobal("fetch", async () => ({ ok, json: async () => data }));
    vi.stubGlobal(
      "Image",
      class {
        src = "";
        width = 256;
        height = cao;
        async decode() {}
      },
    );
    const c = canh();
    try {
      return { l: await taiKhuDanCu(c.scene, "lac_ha", con), ...c };
    } finally {
      vi.unstubAllGlobals();
    }
  }
  it("dựng lớp khi còn ở bản đồ; đã đi, thiếu tệp hoặc ảnh sai cỡ thì không để lại gì", async () => {
    expect((await tai(() => true)).l?.count).toBe(4);
    for (const r of [
      await tai(() => false),
      await tai(() => true, false),
      await tai(() => true, true, 99),
    ]) {
      expect(r.l).toBeNull();
      expect(r.ims).toHaveLength(0);
      expect(r.kho.size).toBe(0);
    }
  });
});

describe("tải lại khi hỏng", () => {
  async function chay(ketQua: (string | null | Error)[], roi = Infinity) {
    vi.useFakeTimers();
    try {
      const luc: number[] = [];
      const t0 = Date.now();
      const hong = vi.fn();
      const p = taiLai(
        async () => {
          luc.push(Date.now() - t0);
          const k = ketQua[luc.length - 1] ?? null;
          if (k instanceof Error) throw k;
          return k;
        },
        () => Date.now() - t0 < roi,
        hong,
      );
      await vi.runAllTimersAsync();
      return { l: await p, luc, hong: hong.mock.calls.length };
    } finally {
      vi.useRealTimers();
    }
  }
  it("tải được ngay thì không báo hỏng; hỏng thì báo đúng một lần rồi thử lại cho tới khi được", async () => {
    expect(await chay(["a"])).toEqual({ l: "a", luc: [0], hong: 0 });
    expect(await chay([null, new Error("mạng"), "a"])).toEqual({
      l: "a",
      luc: [0, 2000, 6000],
      hong: 1,
    });
  });
  it("hỏng mãi thì thôi; rời bản đồ giữa chừng thì không tải nữa", async () => {
    const r = await chay([]);
    expect([r.l, r.luc.length, r.hong]).toEqual([null, KHU_DAN_CU_CHO.length + 1, 1]);
    expect(await chay([], 3000)).toEqual({ l: null, luc: [0, 2000], hong: 1 });
    // cảnh đang dựng thì `con()` còn sai: lần đầu vẫn phải tải
    expect(await chay(["a"], 0)).toEqual({ l: "a", luc: [0], hong: 0 });
    expect(await chay([], 0)).toEqual({ l: null, luc: [0], hong: 0 });
  });
});

describe("nối ở WorldScene", () => {
  const src = fs.readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");
  const than = (ten: string) => {
    const i = src.indexOf(`  private ${ten}(`);
    expect(i, ten).toBeGreaterThan(0);
    return src.slice(i, src.indexOf("\n  }\n", i));
  };
  it("dựng lúc vào cảnh và lúc đổi bản đồ, gỡ khi rời bản đồ, chunk nạp lười", () => {
    expect(src.match(/this\.refreshMapProps\(\);\s+this\.startKhuDanCu\(\);/g)).toHaveLength(2);
    expect(than("dropMapProps")).toMatch(
      /this\.khuSeq\+\+;\s+this\.khuDanCu\?\.destroy\(\);\s+this\.khuDanCu = undefined;\s+this\.nenNha\?\.destroy\(\);\s+this\.nenNha = undefined;/,
    );
    expect(src).toContain('import("../gfx/khu-dan-cu/khu-dan-cu-layer")');
    expect(src).not.toMatch(/import \{[^}]*\} from "\.\.\/gfx\/khu-dan-cu\/khu-dan-cu-layer"/);
  });
  it("nhà vào bộ mờ che người và độ sâu đồ rơi, kể cả khi tắt cảnh kiểu mới; không kẹt ở mức mờ", () => {
    expect(than("startKhuDanCu")).toContain("this.buildOccluders();");
    expect(than("startKhuDanCu")).not.toMatch(/mapVisualEnabled|visualLayers|tier/);
    expect(than("buildMapVisuals")).toContain("if (this.khuDanCu) this.buildOccluders();");
    const b = than("buildOccluders");
    expect(b).toContain("...nha.map((c) => c.o)");
    expect(b).toMatch(/if \(!c\.mo\) continue;\s+images\.push\(c\.im\);/);
    for (const t of ["buildOccluders", "destroyTiledVisual"])
      expect(than(t)).toMatch(/this\.occ\?\.fader\.reset\(\);[\s\S]*this\.occ = undefined;/);
  });
  it("bậc Thấp vẫn vẽ, chỉ không chạy hình", () => {
    expect(src).toContain(
      'this.khuDanCu.step(this.time.now, q.tier !== "low" && !q.reducedMotion);',
    );
  });
});
