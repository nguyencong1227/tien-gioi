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
import { TRUNG_HE, VE_TRUNG } from "./vat-the/dan-trung.mjs";
import { DAN_NEO, DAN_QUAI, DH, DW } from "./vat-the/dan-quai.mjs";
import { DAN_HO } from "./vat-the/dan-ho.mjs";
import { BO_DON, catDan, catDon, catHo, catTap, DAN_RIENG, HE_DON_2, HE_LAO, heHo, toDan, toDon, toHo, toLao } from "./vat-the/dong-goi-don-quai.mjs"; // prettier-ignore
import { MAU_DON, veMau } from "./vat-the/don-quai-2.mjs";
import { DON, VH, VQ_NEO, VW } from "./vat-the/don-gan.mjs";
import { MELEE_MAX, MeleeLayer } from "../src/gfx/mon-fx/melee-layer";
import {
  BOLT_ART,
  BOLT_KINDS,
  BOLT_OWN,
  BOLT_FILE,
  BOLT_LOW,
  chargeHitShift,
  elementBolt,
  flyFrame,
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
  ownBolt,
  partBytes,
  partsOfKind,
} from "../src/gfx/mon-fx/mon-fx-art";
import { BITE_ART, BITE_ART_LOW, CHARGE_STYLES } from "../src/gfx/mon-fx/charge-art";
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
    const lao = { ...toLao(), ...toDan(), ...toHo() } as Record<string, { toPNG(): Buffer }>;
    const parts = [
      ...new Map(
        [...Object.values(CHARGE_STYLES).map((d) => d.kinds[0]!), ...Object.keys(BOLT_OWN)]
          .flatMap((k) => partsOfKind(k))
          .filter((p) => p.sheet in lao)
          .map((p) => [p.sheet, p]),
      ).values(),
      ...HE.flatMap((e) => [elementBolt(e)!.fly, elementBolt(e)!.hit]),
      ...Object.values(MELEE_SHEETS).map((s) => meleePart(s.kinds[0])!),
    ];
    expect(fs.readdirSync(dir).sort()).toEqual(parts.map((p) => `${p.sheet}.png`).sort());
    for (const p of parts) {
      const f = path.join(dir, `${p.sheet}.png`);
      if (p.sheet in lao) {
        // đường lao của sói, đạn riêng của loài (mục 144): dựng lại từ mã vẽ
        expect(lao[p.sheet]!.toPNG().equals(fs.readFileSync(f)), p.sheet).toBe(true);
        expect(size(f), p.sheet).toEqual([p.w * p.total, p.h]);
        continue;
      }
      if (p.sheet.toUpperCase() in HE_DON_2) {
        // bộ vẽ lại (mục 144): dựng lại từ mã vẽ
        expect(toDon(p.sheet.toUpperCase()).toPNG().equals(fs.readFileSync(f)), p.sheet).toBe(true);
        expect(size(f), p.sheet).toEqual([p.w * p.total, p.h]);
        continue;
      }
      const t = path.join(ROOT, "docs/art/tu-lam", p.sheet.toUpperCase(), "T.png");
      expect(fs.readFileSync(f).equals(fs.readFileSync(t)), p.sheet).toBe(true);
      expect(size(f), p.sheet).toEqual([p.w * p.total, p.h]);
    }
  });

  it("bảng loài, hệ, cỡ ô và điểm neo khớp mã vẽ đã duyệt", () => {
    // mọi loài của bảng vẽ đợt đầu (mục 106) đều đã chuyển sang đúng một bộ vẽ lại
    const moi = Object.values(MELEE_SHEETS).flatMap((x) => x.kinds);
    expect(new Set(moi).size).toBe(moi.length);
    for (const d of Object.values(DON as Record<string, { loai: string[] }>))
      for (const k of d.loai) expect(moi, k).toContain(k);
    expect(Object.keys(MELEE_SHEETS).sort()).toEqual(
      Object.keys(HE_DON_2)
        .map((ma) => ma.toLowerCase())
        .sort(),
    );
    for (const [ma, he] of Object.entries(HE_DON_2)) {
      const [p] = (BO_DON as Record<string, any>)[ma].phan;
      const s = MELEE_SHEETS[ma.toLowerCase()]!;
      expect([s.elements, s.reach, s.low], ma).toEqual([he, p.tam, p.thap]);
      const c = catDon(ma);
      const art = { w: c.w, h: c.h, ax: c.neo[0], ay: c.neo[1], count: p.khung, ms: p.ms };
      expect(s.art, ma).toMatchObject(art);
      expect(s.art!.ground, ma).toBe(p.cach);
    }
    const bay = BOLT_ART.fly;
    expect([bay.w, bay.h, bay.ax, bay.ay]).toEqual([DW, DH, ...DAN_NEO]);
    const { w, h, neo, khung, ms, thap } = TRUNG_HE;
    expect(BOLT_ART.hit).toEqual({ w, h, ax: neo[0], ay: neo[1], count: khung, ms });
    expect(BOLT_LOW.hit).toEqual(thap);
    expect(Object.keys(VE_TRUNG)).toEqual(HE);
    // đạn riêng: loài, khuôn hai pha và khung bậc Thấp như bản vẽ đã duyệt
    const rieng = Object.entries(BOLT_OWN).filter(([, o]) => DAN_RIENG.includes(o.sheet.toUpperCase())); // prettier-ignore
    expect(rieng.map(([, o]) => o.sheet.toUpperCase())).toEqual(DAN_RIENG);
    for (const [kind, o] of rieng) {
      const bo = (MAU_DON as Record<string, any>)[o.sheet.toUpperCase()];
      const khuon = (p: any, i: number) => {
        const c = catDan(o.sheet.toUpperCase(), i);
        return { w: c.w, h: c.h, ax: c.neo[0], ay: c.neo[1], count: p.khung, ms: p.ms };
      };
      expect([kind, o.art.fly, o.art.hit]).toEqual([bo.loai, ...bo.phan.map(khuon)]);
      expect([o.low.fly, o.low.hit]).toEqual(bo.phan.map((p: any) => p.thap));
      expect(o.art.flat).toBe(!bo.phan[1].xoay);
    }
    // họ đạn #3807: đúng loài, đúng hàng màu theo hệ đạn, khuôn đã cắt lề
    for (const [ma, b] of Object.entries(DAN_HO as Record<string, any>)) {
      const cua = Object.entries(BOLT_OWN).filter(([, o]) => o.sheet === ma.toLowerCase());
      expect(cua.map(([k]) => k).sort(), ma).toEqual(Object.keys(b.loai).sort());
      const khuon = b.phan.map((p: any) => {
        const c = catHo(ma, p);
        return { w: c.w, h: c.h, ax: c.neo[0], ay: c.neo[1], count: p.khung, ms: p.ms };
      });
      const he = heHo(ma) as string[];
      for (const [k, o] of cua) {
        expect([o.art.fly, o.art.hit], k).toEqual(khuon);
        expect([o.low.fly, o.low.hit], k).toEqual(b.phan.map((p: any) => p.thap));
        expect([o.art.flat, he[o.row[0]], o.row[1]], k).toEqual([true, b.loai[k], he.length]); // prettier-ignore
      }
    }
    expect(Object.keys(BOLT_OWN)).toHaveLength(DAN_RIENG.length + Object.values(DAN_HO as Record<string, any>).reduce((n, b) => n + Object.keys(b.loai).length, 0)); // prettier-ignore
    expect([MELEE_ART.w, MELEE_ART.h, MELEE_ART.ax, MELEE_ART.ay]).toEqual([VW, VH, ...VQ_NEO]);
    HE.forEach((he, i) => {
      const { fly, hit } = elementBolt(he)!;
      expect([fly.sheet, hit.sheet]).toEqual([`dq-0${i + 1}`, `dq-0${i + 1}-trung`]);
    });
    for (const v of Object.values(DAN_QUAI as Record<string, { dong_tac: { khung: number }[] }>)) {
      expect(v.dong_tac[0]).toMatchObject({ khung: BOLT_ART.fly.count, ms: BOLT_ART.fly.ms });
      expect(v.dong_tac.reduce((n, d) => n + d.khung, 0)).toBe(BOLT_FILE);
    }
  });

  it("cắt lề không đổi hình (#3834): mọi điểm của bản vẽ nằm đúng chỗ so với neo trong tờ của game, không mất, không thừa", () => {
    const so = (ten: string, to: any, art: any, p: any, he: string[], ve: (k: number, h: string) => any) => {
      // `Surface.blit` nhân màu của điểm bán trong suốt với độ đục
      const mau = (d: any, i: number, n: number) => (n === 3 ? d[i + 3] : Math.round((d[i + n] * d[i + 3]) / 255)); // prettier-ignore
      let [sai, diem, coTrongTo] = [0, 0, 0];
      for (let i = 3; i < to.data.length; i += 4) if (to.data[i]) coTrongTo++;
      he.forEach((h, j) => {
        for (let k = 0; k < p.khung; k++) {
          const { data } = ve(k, h);
          for (let y = 0; y < p.h; y++)
            for (let x = 0; x < p.w; x++) {
              const i = (y * p.w + x) * 4;
              if (!data[i + 3]) continue;
              diem++;
              const [u, v] = [x - p.neo[0] + art.ax, y - p.neo[1] + art.ay];
              const t = (v * to.w + (j * p.khung + k) * art.w + u) * 4;
              if (u < 0 || v < 0 || u >= art.w || v >= art.h) sai++;
              else if ([0, 1, 2, 3].some((n) => to.data[t + n] !== mau(data, i, n))) sai++;
            }
        }
      });
      expect(diem, ten).toBeGreaterThan(0);
      expect([sai, coTrongTo], ten).toEqual([0, diem]);
    }; // prettier-ignore
    const bo = BO_DON as Record<string, any>;
    for (const [ma, he] of Object.entries(HE_DON_2)) {
      const p = bo[ma].phan[0];
      so(ma, toDon(ma), MELEE_SHEETS[ma.toLowerCase()]!.art, p, he.length ? he : [bo[ma].he], (k, h) => veMau(ma, p, k, false, h)); // prettier-ignore
    }
    const dan = toDan() as Record<string, any>;
    for (const ma of DAN_RIENG) {
      const { art } = ownBolt(bo[ma].loai)!;
      [art.fly, art.hit].forEach((a, i) => {
        const p = bo[ma].phan[i];
        so(`${ma} ${i}`, dan[`${ma.toLowerCase()}-${["bay", "trung"][i]}`], a, p, [bo[ma].he], (k, h) => veMau(ma, p, k, false, h)); // prettier-ignore
      });
    }
    const tap = bo["VQ-09"].phan[1];
    so("táp", (toLao() as Record<string, any>)["vq-09"], BITE_ART, tap, HE_LAO, (k, h) => veMau("VQ-09", tap, k, false, h)); // prettier-ignore
    expect(BITE_ART.h).toBe(catTap().h);
    // so hàng triệu điểm ảnh: máy đông việc mất hơn 5 giây
  }, 20_000);

  it("mọi quái thường có hình cho đòn của nó: bắn thì có đạn đúng hệ, đánh gần thì có vệt đúng hệ", () => {
    for (const d of MONSTERS) {
      const el = d.boltElement ?? d.element;
      // mỗi loài bắn xa có đúng MỘT nguồn hình: riêng, hoặc theo hệ
      expect(BOLT_KINDS.get(d.id), d.id).toBe(isRanged(d) && !ownBolt(d.id) ? el : undefined);
      for (const low of [false, true]) {
        const o = ownBolt(d.id, low) ?? (isRanged(d) ? elementBolt(el, low) : null);
        if (o) expect([isRanged(d), partsOfKind(d.id, low)], d.id).toEqual([true, [o.fly, o.hit]]);
      }
      if (isRanged(d)) continue;
      if (!d.boss)
        expect(meleePart(d.id)?.key, d.id).toMatch(
          new RegExp(`:${d.element ?? "none"}$|^mf:vq-10$`),
        );
    }
    expect(ownBolt("constructor")).toBeNull();
    expect([meleePart("constructor"), elementBolt("constructor"), elementBolt(undefined)]).toEqual([
      null,
      null,
      null,
    ]);
    expect(partsOfKind("constructor")).toEqual([]);
  });

  it("bảng bộ nhớ từng bản đồ (`scripts/mon-fx-maps.json`) khớp bảng quái; bản đồ nào cũng dưới trần của kho", () => {
    const want: Record<string, { low: number; full: number }> = {};
    for (const m of mapKinds()) {
      const [low, full] = [true, false].map((l) => {
        const parts = new Map(
          m.kinds.flatMap((k) => partsOfKind(k, l)).map((p) => [p.key, partBytes(p)]),
        );
        return [...parts.values()].reduce((a, x) => a + x, 0);
      }) as [number, number];
      if (full > 0) want[m.id] = { low, full };
    }
    if (process.env.GHI_MON_FX)
      fs.writeFileSync(MON_FX_MAPS_FILE, `${JSON.stringify(want, null, 2)}\n`);
    expect(JSON.parse(fs.readFileSync(MON_FX_MAPS_FILE, "utf8"))).toEqual(want);
    expect(Math.max(...Object.values(want).map((b) => b.full))).toBeLessThanOrEqual(MON_FX_CAP);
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
    const b = want.uy_van!.full + ky + npc + nha + khu.dong.w * khu.dong.h * 4;
    expect(mapOnlyBytes(assets).uy_van).toEqual({
      low: nha + want.uy_van!.low,
      mid: b,
      high: b,
      ultra: b,
    });
    const names = calculateStaticTextureMemory(assets).items.map((i) => i.name);
    expect(names.some((n) => n.startsWith(`mon-fx${path.sep}`))).toBe(false);
  });

  it("khung: trúng chạy hết tờ rồi thôi; đòn gần chạy 0-4 rồi hết, giảm chuyển động thì đứng ở khung vung hết tầm", () => {
    expect([0, 49, 50, 299, 300].map((t) => hitFrame(t))).toEqual([0, 1, 1, 6, 6]);
    expect([359, 360].map((t) => hitFrame(t))).toEqual([7, null]);
    const [du, thap] = [ownBolt("huyen_ho")!.art, ownBolt("huyen_ho", true)!.art];
    expect([0, 55, 220, 440].map((t) => [flyFrame(t, du), flyFrame(t, thap)])).toEqual([[0, 0], [1, 0], [4, 1], [0, 0]]); // prettier-ignore
    expect([0, 119, 120, 300, 479, 480].map((t) => hitFrame(t, thap))).toEqual([0, 0, 1, 2, 3, null]); // prettier-ignore
    expect([0, 119, 120, 479, 480].map((t) => hitFrame(t, du))).toEqual([0, 1, 2, 7, null]);
    expect([0, 45, 224, 225].map((t) => meleeFrame(t, false))).toEqual([0, 1, 4, null]);
    expect([0, 200, 225].map((t) => meleeFrame(t, true))).toEqual([1, 1, null]);
    // bậc Thấp: số thứ tự trong texture rút gọn, hết đúng lúc như bản đủ
    for (const s of Object.values(MELEE_SHEETS).filter((x) => x.low)) {
      const [k, art] = [s.kinds[0]!, s.art!];
      const thap = meleeArt(k, true);
      const ms = Array.from({ length: art.count }, (_, i) => i * art.ms);
      const mong = ms.map((_, i) =>
        Math.max(
          0,
          s.low!.findLastIndex((f) => f <= i),
        ),
      );
      expect(
        ms.map((t) => meleeFrame(t, false, thap)),
        k,
      ).toEqual(mong);
      expect(meleeFrame(art.count * art.ms, false, thap), k).toBeNull();
      expect(s.low![meleeFrame(0, true, thap)!], k).toBeLessThanOrEqual(art.still);
    }
  });
});

describe("đòn gần của quái vẽ tới đúng tầm máy chủ xét (mục 128)", () => {
  it("tờ vệt: tầm vẽ của tờ + phần dời = tầm của từng loài; chỉ kéo lùi một chút, hình giáng vẫn rơi ngoài thân", () => {
    for (const [ma, s] of Object.entries(MELEE_SHEETS))
      for (const k of s.kinds) {
        const m = MONSTER_BY_ID[k]!;
        expect(s.reach + meleeShift(k), `${ma} ${k}`).toBe(m.attackRange + PLAYER_RADIUS);
        if (s.art?.ground) expect(s.art.ground + meleeShift(k), k).toBeGreaterThan(m.radius);
        else expect(meleeShift(k), k).toBeGreaterThanOrEqual(s.art ? -2 : 0);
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

  function gia(low = false) {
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
    const st = { low };
    return { store: new MonFxStore(scene as never, () => st.low), tex, urls, st };
  }
  const xong = () => new Promise((r) => setTimeout(r, 5));
  const cung = MONSTERS.filter((m) => meleePart(m.id)?.sheet === "vq-19" && m.element === "tho");

  it("nạp đúng hàng của hệ, mỗi tờ một lần dù nhiều con xuất hiện", async () => {
    const g = gia();
    const kind = cung[0]!.id;
    const p = meleePart(kind)!;
    expect(p.from).toBeGreaterThan(0);
    expect(g.store.ready(p)).toBeNull();
    for (let i = 0; i < 5; i++) g.store.want(kind);
    await xong();
    expect(g.urls.filter((u) => u.includes("vq-19"))).toHaveLength(1);
    expect(g.tex.get(p.key)).toEqual(Array.from({ length: 8 }, (_, i) => (p.from + i) * p.w));
    expect(g.store.ready(p)).toBe(p.key);
  });

  it("bậc Thấp: đạn và đòn gần chỉ nạp khung rút gọn đúng hàng của hệ; đổi bậc giữa chừng không dùng nhầm bộ", async () => {
    const g = gia(true);
    for (const k of ["lang", "huyet_anh", "ho_van"]) g.store.want(k);
    await xong();
    const p = meleePart("ho_van", true)!;
    // đường lao không có bụi to, không có tờ đáp của hổ; hàm táp ba khung
    expect(g.urls.map((u) => path.basename(u, ".png")).sort()).toEqual(["dq-16-bay", "dq-16-trung", "lao-ho-vet", "vq-08", "vq-09", "vq-09-bui-nho", "vq-09-cao", "vq-09-gio", "vq-15"]); // prettier-ignore
    expect(g.tex.get("mf:vq-09:none:thap")).toEqual([0, 1, 5].map((f) => f * BITE_ART.w));
    expect(g.store.bite("lang")).toEqual({
      key: "mf:vq-09:none:thap",
      art: BITE_ART_LOW,
      shift: 0,
    });
    expect([g.store.bite("han_lang"), g.store.bite("ho"), g.store.bite(undefined)]).toEqual([null, null, null]); // prettier-ignore
    expect(g.tex.get(p.key)).toEqual([1, 2, 4, 6].map((f) => (8 + f) * p.w));
    expect(g.store.melee("ho_van")).toEqual({ key: p.key, art: meleeArt("ho_van", true) });
    // hổ trúng cú vồ: tờ cào sẵn có, dời về đúng người
    expect(g.store.bite("ho_van")).toEqual({ key: p.key, art: meleeArt("ho_van", true), shift: chargeHitShift("ho_van") }); // prettier-ignore
    expect(g.store.melee("lang")!.art).toEqual(meleeArt("lang", true));
    expect(g.store.melee("huyet_anh")).toBeNull();
    g.store.want("huyet_nguyet_lang"); // hệ hoả: hàng thứ ba của tờ táp và tờ gió
    await xong();
    expect(g.tex.get("mf:vq-09:hoa:thap")).toEqual([14, 15, 19].map((f) => f * BITE_ART.w));
    expect(g.tex.get("mf:vq-09-gio:hoa")).toEqual([2 * 122]);
    g.st.low = false;
    expect(g.store.melee("ho_van")).toBeNull();
    g.store.want("ho_van");
    await xong();
    expect(g.store.melee("ho_van")).toEqual({
      key: meleePart("ho_van")!.key,
      art: meleeArt("ho_van"),
    });
  });

  it("đạn: hình riêng của loài khi cả hai tờ đã về, ở bậc Thấp là bộ rút gọn; không biết loài thì theo hệ, không có nữa thì vẽ nét", async () => {
    const g = gia();
    expect(g.store.bolt("huyen_ho", "hoa")).toBeNull();
    g.store.want("huyen_ho");
    await xong();
    const o = ownBolt("huyen_ho")!;
    expect(g.store.bolt("huyen_ho", "hoa")).toEqual({ fly: o.fly.key, hit: o.hit.key, art: o.art });
    // đạn theo hệ: hiện mọi loài đã có hình riêng nên đặt sẵn hai tờ như thể một loài mới chưa vẽ đã nạp
    const h = elementBolt("hoa")!;
    for (const p of [h.fly, h.hit]) g.tex.set(p.key, []);
    const he = { fly: h.fly.key, hit: h.hit.key, art: BOLT_ART };
    expect([g.store.bolt("loai_moi", "hoa"), g.store.bolt(undefined, "hoa")]).toEqual([he, he]);
    g.tex.delete(o.hit.key); // thiếu một tờ thì không dùng nửa bộ
    expect(g.store.bolt("huyen_ho", "hoa")).toEqual(he);
    g.tex.delete(h.hit.key);
    expect(g.store.bolt(undefined, "hoa")).toBeNull();
    expect(g.store.bolt(undefined, "thuy")).toBeNull();
    g.st.low = true;
    expect(g.store.bolt("huyen_ho", "hoa")).toBeNull();
    g.store.want("huyen_ho");
    await xong();
    const t = ownBolt("huyen_ho", true)!;
    expect(g.store.bolt("huyen_ho", "hoa")).toEqual({ fly: t.fly.key, hit: t.hit.key, art: t.art });
    expect(g.tex.get(t.hit.key)).toEqual([0, 2, 5, 6].map((f) => f * t.hit.w));
    const n = elementBolt("hoa", true)!;
    expect([n.fly.pick, n.hit.pick]).toEqual([BOLT_LOW.fly, BOLT_LOW.hit]);
  });

  it("họ đạn nhiều hệ màu: mỗi loài nạp đúng hàng của mình, cùng hệ thì dùng chung tờ; bậc Thấp cũng đúng hàng", async () => {
    const g = gia();
    for (const k of ["thinh_kinh_bach_vien", "huyet_mi", "huyet_sat_chan_truyen"]) g.store.want(k);
    await xong();
    const [vuon, mi] = [ownBolt("thinh_kinh_bach_vien")!, ownBolt("huyet_mi")!];
    expect(g.tex.get(vuon.fly.key)).toEqual(Array.from({ length: 8 }, (_, i) => (16 + i) * 54));
    expect(g.tex.get(mi.hit.key)).toEqual(Array.from({ length: 9 }, (_, i) => (9 + i) * 52));
    expect(ownBolt("huyet_sat_chan_truyen")).toEqual(mi);
    expect(ownBolt("huyet_anh")!.fly.key).not.toBe(mi.fly.key);
    expect(g.urls.filter((u) => u.includes("dq-16"))).toHaveLength(2);
    g.st.low = true;
    g.store.want("thinh_kinh_bach_vien");
    await xong();
    const thap = ownBolt("thinh_kinh_bach_vien", true)!;
    expect(g.tex.get(thap.hit.key)).toEqual([0, 2, 4, 7].map((f) => (18 + f) * 56));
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

  it("đánh sang trái là ảnh gương của đánh sang phải, dù neo không ở giữa ô (#3834)", () => {
    // chỗ hiện của hàng `v` trong ô: Phaser lật trong ô (`MultiPipeline.batchSprite`), rồi mới quay quanh neo
    const hang = (o: Record<string, unknown>, h: number, v: number) => {
      const goc = (o.Origin as number[])[1]! * h;
      const y = (o.FlipY as boolean[])[0] ? h - v - goc : v - goc;
      return y * Math.cos((o.Rotation as number[])[0]!);
    };
    const to = Object.entries(MELEE_SHEETS).map(([ten, s]) => [ten, s.art ?? MELEE_ART] as const);
    expect(to.some(([, a]) => a.ground === undefined && Math.abs(a.h - 2 * a.ay) > 10)).toBe(true);
    for (const [ten, art] of [...to, ["vq-09", BITE_ART] as const]) {
      const { l, made } = gia();
      l.play("a", 0, 0, 0, 0, 0, art);
      l.play("a", 0, 0, Math.PI, 0, 0, art);
      for (const v of [0, art.ay, art.h])
        expect(hang(made[1]!, art.h, v), `${ten} hàng ${v}`).toBeCloseTo(hang(made[0]!, art.h, v));
    }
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
