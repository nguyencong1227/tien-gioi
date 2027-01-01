import type { KhuDanCuData } from "../src/gfx/khu-dan-cu/data";
import fs from "node:fs";
import path from "node:path";
import { MONSTER_BY_ID, MONSTERS, PLAYER_RADIUS, SKILLS } from "@tien-gioi/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isRanged } from "../../server/src/systems/bolt";
import {
  calculateStaticTextureMemory,
  MON_FX_MAPS_FILE,
  mapOnlyBytes,
  NPC_DT_MAPS_FILE,
} from "./check-perf-budget.mjs";
import { mapKinds } from "./motion-budget";
import { DAN_NEO, DAN_QUAI, DH, DW } from "./vat-the/dan-quai.mjs";
import { DON, HE_DON, VH, VQ_NEO, VW } from "./vat-the/don-gan.mjs";
import { MELEE_MAX, MeleeLayer } from "../src/gfx/mon-fx/melee-layer";
import {
  BOLT_ART,
  BOLT_KINDS,
  boltPart,
  hitFrame,
  MELEE_ART,
  meleeArt,
  MELEE_SHEETS,
  meleeFrame,
  meleePart,
  meleeReach,
  meleeShift,
  MON_SLASH_SCALE,
  monSlash,
  partBytes,
  partsOfKind,
} from "../src/gfx/mon-fx/mon-fx-art";
import { MON_FX_CAP, MonFxStore } from "../src/gfx/mon-fx/mon-fx-store";

const ROOT = path.resolve(import.meta.dirname, "../..");
const HE = ["kim", "moc", "thuy", "hoa", "tho", "phong", "bang", "am"];
const size = (f: string) => {
  const b = fs.readFileSync(f);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

describe("đòn quái thường: dữ liệu (#2942)", () => {
  it("tệp trong game giống từng byte tờ đã duyệt, không thừa tệp, đúng số khung", () => {
    const dir = path.join(ROOT, "client/public/assets/mon-fx");
    const parts = [
      ...HE.map((e) => boltPart(e)!),
      ...Object.values(MELEE_SHEETS).map((s) => meleePart(s.kinds[0])!),
    ];
    expect(fs.readdirSync(dir).sort()).toEqual(parts.map((p) => `${p.sheet}.png`).sort());
    for (const p of parts) {
      const f = path.join(dir, `${p.sheet}.png`);
      const t = path.join(ROOT, "docs/art/tu-lam", p.sheet.toUpperCase(), "T.png");
      expect(fs.readFileSync(f).equals(fs.readFileSync(t)), p.sheet).toBe(true);
      expect(size(f), p.sheet).toEqual([p.w * p.total, p.h]);
    }
  });

  it("bảng loài, hệ, cỡ ô và điểm neo khớp mã vẽ đã duyệt", () => {
    for (const [ma, d] of Object.entries(DON as Record<string, { loai: string[] }>))
      expect(MELEE_SHEETS[ma.toLowerCase()], ma).toEqual({
        elements: HE_DON[ma],
        kinds: d.loai,
      });
    expect(Object.keys(MELEE_SHEETS)).toHaveLength(Object.keys(DON).length);
    expect([BOLT_ART.w, BOLT_ART.h, BOLT_ART.ax, BOLT_ART.ay]).toEqual([DW, DH, ...DAN_NEO]);
    expect([MELEE_ART.w, MELEE_ART.h, MELEE_ART.ax, MELEE_ART.ay]).toEqual([VW, VH, ...VQ_NEO]);
    HE.forEach((he, i) => expect(boltPart(he)!.sheet).toBe(`dq-0${i + 1}`));
    for (const v of Object.values(DAN_QUAI as Record<string, { dong_tac: object[] }>))
      expect(v.dong_tac).toMatchObject([
        { khung: BOLT_ART.fly, ms: BOLT_ART.flyMs },
        { khung: BOLT_ART.hit, ms: BOLT_ART.hitMs },
      ]);
  });

  it("mọi quái thường có hình cho đòn của nó: bắn thì có đạn đúng hệ, đánh gần thì có vệt đúng hệ", () => {
    for (const d of MONSTERS) {
      const el = d.boltElement ?? d.element;
      const bolts = Object.keys(BOLT_KINDS).filter((e) => BOLT_KINDS[e]!.includes(d.id));
      expect(bolts, d.id).toEqual(isRanged(d) ? [el] : []);
      if (isRanged(d)) expect(partsOfKind(d.id), d.id).toContainEqual(boltPart(el));
      else if (!d.boss)
        expect(meleePart(d.id)?.key, d.id).toMatch(new RegExp(`:${d.element ?? "none"}$`));
    }
    expect([meleePart("constructor"), boltPart("constructor"), boltPart(undefined)]).toEqual([
      null,
      null,
      null,
    ]);
    expect(partsOfKind("constructor")).toEqual([]);
  });

  it("bảng bộ nhớ từng bản đồ (`scripts/mon-fx-maps.json`) khớp bảng quái; bản đồ nào cũng dưới trần của kho", () => {
    const want: Record<string, number> = {};
    for (const m of mapKinds()) {
      const parts = new Map(m.kinds.flatMap(partsOfKind).map((p) => [p.key, partBytes(p)]));
      const b = [...parts.values()].reduce((a, x) => a + x, 0);
      if (b > 0) want[m.id] = b;
    }
    if (process.env.GHI_MON_FX)
      fs.writeFileSync(MON_FX_MAPS_FILE, `${JSON.stringify(want, null, 2)}\n`);
    expect(JSON.parse(fs.readFileSync(MON_FX_MAPS_FILE, "utf8"))).toEqual(want);
    expect(Math.max(...Object.values(want))).toBeLessThanOrEqual(MON_FX_CAP);
    // `check:budget` có cộng chúng (Uy Vân: đòn quái + tờ kỳ cảnh + tờ đồ trấn + khu dân cư), và không đếm lần nữa ở phần tĩnh
    const assets = path.join(ROOT, "client/public/assets");
    const ky = ["uy_van", "uy_van-tran"].reduce((a, to) => {
      const o = JSON.parse(fs.readFileSync(path.join(assets, `ky-canh/${to}.json`), "utf8")) as {
        w: number;
        h: number;
      };
      return a + o.w * o.h * 4;
    }, 0);
    const npc = JSON.parse(fs.readFileSync(NPC_DT_MAPS_FILE, "utf8")).uy_van as number; // NPC nhiều khung (#3114)
    // khu dân cư (#3175): bậc Thấp cũng nạp tờ chính, từ bậc Vừa thêm tờ chuyển động
    const khu = JSON.parse(
      fs.readFileSync(path.join(assets, "khu-dan-cu/uy_van.json"), "utf8"),
    ) as KhuDanCuData;
    const nha = khu.w * khu.h * 4;
    const b = want.uy_van! + ky + npc + nha + khu.dong.w * khu.dong.h * 4;
    expect(mapOnlyBytes(assets).uy_van).toEqual({ low: nha, mid: b, high: b, ultra: b });
    const names = calculateStaticTextureMemory(assets).items.map((i) => i.name);
    expect(names.some((n) => n.startsWith(`mon-fx${path.sep}`))).toBe(false);
  });

  it("khung: trúng chạy 8-13 rồi hết; đòn gần chạy 0-4 rồi hết, giảm chuyển động thì đứng ở khung vung hết tầm", () => {
    expect([0, 49, 50, 299, 300].map(hitFrame)).toEqual([8, 8, 9, 13, null]);
    expect([0, 45, 224, 225].map((t) => meleeFrame(t, false))).toEqual([0, 1, 4, null]);
    expect([0, 200, 225].map((t) => meleeFrame(t, true))).toEqual([1, 1, null]);
  });
});

describe("đòn gần của quái vẽ tới đúng tầm máy chủ xét (mục 128)", () => {
  it("tờ vệt: tầm vẽ của tờ + phần đẩy ra = tầm của từng loài; không loài nào bị kéo lùi", () => {
    for (const [ma, d] of Object.entries(DON as Record<string, { loai: string[]; tam: number }>))
      for (const k of d.loai) {
        const toi = MONSTER_BY_ID[k]!.attackRange + PLAYER_RADIUS;
        expect(meleeShift(k), k).toBeGreaterThanOrEqual(0);
        expect(d.tam + meleeShift(k), `${ma} ${k}`).toBe(toi);
      }
  });

  it("cung vẽ bằng nét (mọi trùm): bán kính đúng tầm, ra ngoài thân, bề dài cung không quá bản cũ", () => {
    const { range, arc } = SKILLS.slash;
    for (const m of MONSTERS) {
      const s = monSlash(m.id);
      const R = s.range * MON_SLASH_SCALE;
      expect(R, m.id).toBeCloseTo(m.attackRange + PLAYER_RADIUS, 6);
      expect(R, m.id).toBeGreaterThan(m.radius + PLAYER_RADIUS);
      expect(R * s.arc, m.id).toBeLessThanOrEqual(range * MON_SLASH_SCALE * arc + 1e-6);
      expect(s.arc, m.id).toBeGreaterThan(0.5);
    }
  });

  it("loài lạ: không đẩy, cung như nhát chém thường", () => {
    for (const k of [undefined, "constructor", "khong_co"]) {
      expect([meleeReach(k), meleeShift(k)]).toEqual([undefined, 0]);
      expect(monSlash(k)).toEqual({ range: SKILLS.slash.range, arc: SKILLS.slash.arc });
    }
  });
});

describe("MonFxStore: nạp theo loài đang có mặt", () => {
  afterEach(() => vi.unstubAllGlobals());

  function gia(allowed = true) {
    const urls: string[] = [];
    vi.stubGlobal(
      "Image",
      class {
        src = "";
        width = 0;
        height = 0;
        async decode() {
          urls.push(this.src);
          [this.width, this.height] = size(path.join(ROOT, "client/public", this.src)) as [
            number,
            number,
          ];
        }
      },
    );
    const tex = new Map<string, number[]>();
    const scene = {
      sys: { isActive: () => true },
      textures: {
        exists: (k: string) => tex.has(k),
        remove: (k: string) => tex.delete(k),
        createCanvas: (k: string) => {
          const from: number[] = [];
          tex.set(k, from);
          return {
            context: { drawImage: (_: unknown, x: number) => from.push(x) },
            add() {},
            refresh() {},
          };
        },
      },
    };
    const st = { allowed };
    return { store: new MonFxStore(scene as never, () => st.allowed), tex, urls, st };
  }
  const xong = () => new Promise((r) => setTimeout(r, 5));
  const cung = MONSTERS.filter((m) => meleePart(m.id)?.sheet === "vq-06" && m.element === "tho");

  it("nạp đúng hàng của hệ, mỗi tờ một lần dù nhiều con xuất hiện", async () => {
    const g = gia();
    const kind = cung[0]!.id;
    const p = meleePart(kind)!;
    expect(p.from).toBeGreaterThan(0);
    expect(g.store.ready(p)).toBeNull();
    for (let i = 0; i < 5; i++) g.store.want(kind);
    await xong();
    expect(g.urls.filter((u) => u.includes("vq-06"))).toHaveLength(1);
    expect(g.tex.get(p.key)).toEqual([0, 1, 2, 3, 4].map((i) => (p.from + i) * 60));
    expect(g.store.ready(p)).toBe(p.key);
  });

  it("bậc Thấp không nạp, và đổi xuống bậc Thấp giữa chừng thì về hình cũ", async () => {
    const g = gia(false);
    g.store.want("ho");
    await xong();
    expect(g.urls).toEqual([]);
    g.st.allowed = true;
    g.store.want("ho");
    await xong();
    expect(g.store.ready(meleePart("ho"))).not.toBeNull();
    g.st.allowed = false;
    expect(g.store.ready(meleePart("ho"))).toBeNull();
  });

  it("không bao giờ vượt trần bộ nhớ dù mọi loài cùng xuất hiện", async () => {
    const g = gia();
    for (const m of MONSTERS) g.store.want(m.id);
    await xong();
    const parts = new Map(MONSTERS.flatMap((m) => partsOfKind(m.id)).map((p) => [p.key, p]));
    const used = [...g.tex.keys()].reduce((a, k) => a + partBytes(parts.get(k)!), 0);
    expect(used).toBeGreaterThan(MON_FX_CAP / 2);
    expect(used).toBeLessThanOrEqual(MON_FX_CAP);
  });

  it("đổi bản đồ: gỡ hết texture, tờ đang tải dở không hiện lại, xin lại thì có", async () => {
    const g = gia();
    g.store.want("ho");
    await xong();
    g.store.want("lang");
    g.store.release();
    await xong();
    expect(g.tex.size).toBe(0);
    // qua nhiều bản đồ: chỗ đã giải phóng dùng lại được, không hết dần
    for (let i = 0; i < 3; i++) {
      for (const m of MONSTERS) g.store.want(m.id);
      await xong();
      expect(g.tex.size, `lượt ${i}`).toBeGreaterThan(5);
      g.store.release();
    }
    g.store.want("ho");
    await xong();
    expect(g.store.ready(meleePart("ho"))).not.toBeNull();
  });
});

describe("MeleeLayer", () => {
  function gia() {
    const made: Record<string, unknown>[] = [];
    const image = () => {
      const o: Record<string, unknown> = {};
      for (const f of [
        "Texture",
        "Origin",
        "Position",
        "Depth",
        "Rotation",
        "FlipY",
        "Visible",
        "Frame",
      ])
        o[`set${f}`] = (...a: unknown[]) => {
          o[f] = a;
          return o;
        };
      made.push(o);
      return o;
    };
    const st = { still: false };
    const l = new MeleeLayer({ add: { image } } as never, () => st.still);
    return { l, made, st };
  }

  it("chạy hết năm khung rồi ẩn; hình cũ được dùng lại; đánh sang trái thì lật dọc", () => {
    const { l, made } = gia();
    l.play("a", 100, 200, 0, 0);
    expect(made[0]).toMatchObject({ Position: [100, 192], Depth: [201], FlipY: [false] });
    l.update(100);
    expect(made[0]!.Frame).toEqual([2]);
    l.update(225);
    expect([l.count, made[0]!.Visible]).toEqual([0, [false]]);
    l.play("b", 0, 0, Math.PI, 300);
    expect(made).toHaveLength(1);
    expect(made[0]).toMatchObject({ Texture: ["b", 0], FlipY: [true], Visible: [true] });
    l.clear();
    expect([l.count, made[0]!.Visible]).toEqual([0, [false]]);
  });

  it("đẩy vệt ra theo hướng đánh, độ sâu vẫn theo chân quái", () => {
    const { l, made } = gia();
    l.play("a", 100, 200, Math.PI / 2, 0, 20);
    const [x, y] = made[0]!.Position as [number, number];
    expect([Math.round(x), Math.round(y), made[0]!.Depth]).toEqual([100, 212, [201]]);
  });

  it("tờ có khuôn riêng: neo, số khung, nhịp và khung đứng yên lấy theo khuôn, không theo mặc định", () => {
    const art = { w: 52, h: 58, ax: 1, ay: 29, count: 8, ms: 40, still: 2 };
    const { l, made, st } = gia();
    l.play("a", 0, 0, 0, 0, 0, art);
    l.play("b", 0, 0, 0, 0);
    expect([made[0]!.Origin, made[1]!.Origin]).toEqual([
      [1 / 52, 0.5],
      [0.1, 0.5],
    ]);
    l.update(230); // tờ mặc định hết ở 225 ms, tờ riêng còn chạy
    expect([l.count, made[0]!.Frame]).toEqual([1, [5]]);
    st.still = true;
    l.update(240);
    expect(made[0]!.Frame).toEqual([2]);
    l.update(320);
    expect(l.count).toBe(0);
  });

  it("đòn nằm trên mặt đất: đặt ở chỗ rơi theo hướng đánh, không quay, không lật", () => {
    const { l, made } = gia();
    l.play("a", 100, 200, Math.PI, 0, 5, { ...MELEE_ART, ground: 29 });
    const [x, y] = made[0]!.Position as [number, number];
    expect([Math.round(x), Math.round(y)]).toEqual([66, 208]);
    expect(made[0]).toMatchObject({ Rotation: [0], FlipY: [false] });
  });

  it("quá đông thì dùng lại vệt cũ nhất, không tạo thêm ảnh", () => {
    const { l, made } = gia();
    for (let i = 0; i < MELEE_MAX + 5; i++) l.play("a", i, 0, 0, i);
    expect([l.count, made.length]).toEqual([MELEE_MAX, MELEE_MAX]);
  });
});

it("khuôn của loài: tờ chưa khai riêng dùng khuôn mặc định; loài lạ cũng vậy; khung đứng yên nằm trong tờ", () => {
  for (const s of Object.values(MELEE_SHEETS))
    for (const k of s.kinds) {
      expect(meleeArt(k), k).toBe(s.art ?? MELEE_ART);
      expect(meleeArt(k).still, k).toBeLessThan(meleeArt(k).count);
      expect(meleePart(k), k).toMatchObject({ w: meleeArt(k).w, count: meleeArt(k).count });
    }
  for (const k of [undefined, "constructor", "khong_co"]) expect(meleeArt(k)).toBe(MELEE_ART);
});

it("quái có trong bảng đòn gần đều còn trong game", () => {
  for (const s of Object.values(MELEE_SHEETS))
    for (const k of s.kinds) expect(Object.hasOwn(MONSTER_BY_ID, k), k).toBe(true);
});
