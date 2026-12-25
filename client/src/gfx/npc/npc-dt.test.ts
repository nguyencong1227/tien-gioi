// NPC nhiều khung (#3114): đọc manifest THẬT của gói `npc-dt`, nhịp đứng thở / động tác, và lớp nối sprite (nạp lười theo bản đồ, bậc Thấp / giảm chuyển động giữ hình đứng, lượt nạp muộn của bản đồ cũ).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { NPCS } from "@tien-gioi/shared";
import type { HuTextureIo } from "../fx/hu-textures";
import {
  NPC_DT_FRAMES_PER_MOVE,
  NPC_DT_MANIFEST_URL,
  NPC_DT_THO_LOOPS,
  npcDtCycleMs,
  npcDtFrameAt,
  npcDtHash,
  npcDtPhaseMs,
  npcDtUrl,
  parseNpcDtManifest,
  type NpcDtSheet,
} from "./npc-dt";
import {
  NPC_DT_RETRY_MS,
  NPC_DT_VIEW_PAD,
  NpcDtLayer,
  resetNpcDtSeqForTest,
  type NpcDtBinding,
} from "./npc-dt-layer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const RAW = JSON.parse(
  fs.readFileSync(path.join(ROOT, "client/public/assets/npc-dt/manifest.json"), "utf8"),
);
const REAL = parseNpcDtManifest(RAW);

const sheet = (over: Partial<NpcDtSheet> = {}): NpcDtSheet => ({
  id: "truong_tran",
  tep: "npc-01.png",
  w: 36,
  h: 42,
  frames: 12,
  neo: [18, 21],
  tho: { khung: [0, 0, 0, 1, 2, 3, 4, 0], ms: 190 },
  nghe: { khung: [0, 5, 6, 7, 8, 9, 10, 11], ms: 150 },
  ...over,
});

describe("manifest THẬT của gói npc-dt", () => {
  it("đọc đủ 68 NPC, mỗi mục hợp lệ (tên tệp đúng dạng, neo trong khung, 8 khung mỗi động tác trong dải)", () => {
    expect(Object.keys(RAW.sheets)).toHaveLength(68);
    expect(REAL.size).toBe(68); // không mục nào bị bỏ
    for (const s of REAL.values()) {
      expect(npcDtUrl(s.tep), s.id).toBe(`/assets/npc-dt/${s.tep}`);
      expect(s.neo[0]).toBeLessThanOrEqual(s.w);
      expect(s.neo[1]).toBeLessThanOrEqual(s.h);
      expect(s.tho.khung).toHaveLength(NPC_DT_FRAMES_PER_MOVE);
      expect(s.nghe.khung).toHaveLength(NPC_DT_FRAMES_PER_MOVE);
      expect(Math.max(...s.tho.khung, ...s.nghe.khung)).toBeLessThan(s.frames);
      // khung 0 của cả hai là hình đứng: chuyển qua lại không giật
      expect(s.tho.khung[0], s.id).toBe(0);
      expect(s.nghe.khung[0], s.id).toBe(0);
    }
  });

  it("mọi NPC trong bảng là NPC CÓ THẬT ở `shared` (id khớp `NPCS`, kể cả hai NPC ngoại trang), và mọi tệp ảnh có mặt đúng cỡ `w * frames` x `h`", () => {
    const ids = new Set(NPCS.map((n) => n.id));
    const la = [...REAL.keys()].filter((id) => !ids.has(id));
    expect(la, `id không có ở NPCS: ${la.join(", ")}`).toEqual([]);
    for (const s of REAL.values()) {
      const f = path.join(ROOT, "client/public/assets/npc-dt", s.tep);
      const b = fs.readFileSync(f);
      expect([b.readUInt32BE(16), b.readUInt32BE(20)], s.id).toEqual([s.w * s.frames, s.h]);
    }
  });

  it("manifest hỏng / mục sai: bỏ mục sai, giữ mục đúng, không ném", () => {
    const ok = RAW.sheets.truong_tran;
    expect(parseNpcDtManifest(null).size).toBe(0);
    expect(parseNpcDtManifest({ sheets: [] }).size).toBe(0);
    const bad: Record<string, unknown> = {
      "../x": ok,
      Hoa: ok, // chữ hoa không hợp lệ
      tep_la: { ...ok, tep: "duoc_su.png" },
      tep_duong: { ...ok, tep: "../npc-01.png" },
      co_lon: { ...ok, w: 500 },
      neo_ngoai: { ...ok, neo: [999, 5] },
      thieu_nghe: { ...ok, nghe: undefined },
      khung_ngoai: { ...ok, tho: { khung: [0, 0, 0, 0, 0, 0, 0, 99], ms: 100 } },
      ms_la: { ...ok, tho: { khung: ok.tho.khung, ms: 1 } },
      it_khung: { ...ok, tho: { khung: [0, 1], ms: 100 } },
      tot: ok,
    };
    const m = parseNpcDtManifest({ sheets: bad });
    expect([...m.keys()]).toEqual(["tot"]);
  });

  it("`npcDtUrl` chỉ nhận npc-NN.png / nt-NN.png", () => {
    expect(npcDtUrl("npc-07.png")).toBe("/assets/npc-dt/npc-07.png");
    expect(npcDtUrl("nt-01.png")).toBe("/assets/npc-dt/nt-01.png");
    for (const x of ["duoc_su.png", "../npc-01.png", "npc-1.png", "npc-01.png?x", "", "npc-01.PNG"])
      expect(npcDtUrl(x), x).toBeUndefined();
  });
});

describe("nhịp: đứng thở rồi động tác theo nghề, lệch pha theo id", () => {
  const s = sheet();
  const cycle = npcDtCycleMs(s);

  it("chu kỳ = THO_LOOPS vòng đứng thở + một vòng động tác", () => {
    expect(cycle).toBe(NPC_DT_THO_LOOPS * 8 * 190 + 8 * 150);
  });

  it("trong một chu kỳ: đúng số khung đứng thở trước rồi đúng 8 khung động tác; mọi khung nằm trong dải", () => {
    const so = new Map<number, number>();
    const phase = npcDtPhaseMs(s);
    const t0 = cycle - phase; // lúc chu kỳ bắt đầu (t = 0 trong chu kỳ)
    const seq: number[] = [];
    for (let t = 0; t < cycle; t += 10) {
      const f = npcDtFrameAt(s, t0 + t);
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThan(s.frames);
      seq.push(f);
      so.set(f, (so.get(f) ?? 0) + 1);
    }
    // khung 5..11 chỉ có ở động tác nghề (cuối chu kỳ); khung 1..4 chỉ có ở đứng thở (đầu chu kỳ)
    const firstNghe = seq.findIndex((f) => f >= 5);
    const lastTho = seq.map((f) => f >= 1 && f <= 4).lastIndexOf(true);
    expect(firstNghe).toBeGreaterThan(lastTho);
    expect(seq.slice(0, 3)).toEqual([0, 0, 0]); // chu kỳ mở bằng hình đứng
  });

  it("lệch pha RIÊNG theo id, tất định: hai id khác nhau gần như không cùng khung cùng lúc; cùng id luôn cùng kết quả", () => {
    const a = sheet({ id: "truong_tran" });
    const b = sheet({ id: "duoc_su" });
    expect(npcDtPhaseMs(a)).not.toBe(npcDtPhaseMs(b));
    expect(npcDtHash("a")).toBe(npcDtHash("a"));
    expect(npcDtHash("a")).not.toBe(npcDtHash("b"));
    let khac = 0;
    for (let t = 0; t < 20_000; t += 50) if (npcDtFrameAt(a, t) !== npcDtFrameAt(b, t)) khac++;
    expect(khac).toBeGreaterThan(100);
    for (let t = 0; t < 5000; t += 77) expect(npcDtFrameAt(a, t)).toBe(npcDtFrameAt(a, t));
  });

  it("giờ hỏng (NaN, âm, vô cực): khung 0 (hình đứng), không ném", () => {
    for (const t of [NaN, -1, Infinity, -Infinity]) expect(npcDtFrameAt(s, t)).toBe(0);
  });

  it("65 NPC thật: mọi khung trả về nằm trong dải ở mọi lúc", () => {
    for (const x of REAL.values())
      for (let t = 0; t < 12_000; t += 331) {
        const f = npcDtFrameAt(x, t);
        expect(f, `${x.id} t=${t}`).toBeGreaterThanOrEqual(0);
        expect(f, `${x.id} t=${t}`).toBeLessThan(x.frames);
      }
  });
});

class FakeSprite {
  calls: [string, ...unknown[]][] = [];
  setTexture(k: string, f?: string | number) { this.calls.push(["tex", k, f]); return this; } // prettier-ignore
  setFrame(f: string | number) { this.calls.push(["frame", f]); return this; } // prettier-ignore
  setOrigin(x: number, y?: number) { this.calls.push(["origin", x, y]); return this; } // prettier-ignore
  n(k: string) { return this.calls.filter((c) => c[0] === k).length; } // prettier-ignore
  last(k: string) {
    return [...this.calls]
      .reverse()
      .find((c) => c[0] === k)
      ?.slice(1);
  }
}

function dung(
  over: {
    tier?: "low" | "mid" | "high" | "ultra";
    reduced?: boolean;
    manifest?: unknown;
    manifestFails?: boolean;
    inView?: boolean;
  } = {},
) {
  const st = {
    tier: over.tier ?? "high",
    reduced: over.reduced ?? false,
    inView: over.inView ?? true,
    now: 10_000,
    manifestFails: over.manifestFails ?? false,
  };
  const fetched: string[] = [];
  const added: { key: string; url: string }[] = [];
  const removed: string[] = [];
  const pending: (() => void)[] = [];
  let hold = false;
  const io: HuTextureIo = {
    fetchJson: async (url) => {
      fetched.push(url);
      if (st.manifestFails) throw new Error("mạng đứt");
      return over.manifest ?? RAW;
    },
    addSheet: (a) =>
      new Promise<void>((resolve) => {
        const done = () => {
          added.push({ key: a.key, url: a.url });
          resolve();
        };
        if (hold) pending.push(done);
        else done();
      }),
    removeTexture: (k) => void removed.push(k),
  };
  const layer = new NpcDtLayer({
    io,
    tier: () => st.tier,
    reduced: () => st.reduced,
    now: () => st.now,
    inView: () => st.inView,
  });
  const bindings = (ids: string[]): (NpcDtBinding & { sprite: FakeSprite })[] =>
    ids.map((id, i) => ({
      id,
      sprite: new FakeSprite(),
      staticKey: `npc-${id}`,
      x: 100 * i,
      y: 50,
    }));
  const flush = async () => {
    for (let i = 0; i < 8; i++) await Promise.resolve();
    await new Promise((r) => setTimeout(r, 0));
  };
  return {
    layer,
    st,
    fetched,
    added,
    removed,
    bindings,
    flush,
    hold: (v: boolean) => (hold = v),
    release: () => {
      for (const f of pending.splice(0)) f();
    },
  };
}

describe("NpcDtLayer: nối sprite", () => {
  it("bind: tải manifest MỘT lần, nạp dải của NPC có trong bảng; xong thì đổi texture sang dải khung 0 và đặt gốc theo `neo`; NPC không có trong bảng giữ hình đứng", async () => {
    resetNpcDtSeqForTest();
    const h = dung();
    const bs = h.bindings(["truong_tran", "duoc_su", "khong_co_npc_nay"]);
    h.layer.bind(bs);
    await h.flush();
    expect(h.fetched).toEqual([NPC_DT_MANIFEST_URL]);
    expect(h.added.map((a) => a.url)).toEqual([
      "/assets/npc-dt/npc-01.png",
      `/assets/npc-dt/${REAL.get("duoc_su")!.tep}`,
    ]);
    const tt = REAL.get("truong_tran")!;
    expect(bs[0]!.sprite.last("tex")).toEqual([h.added[0]!.key, 0]);
    expect(bs[0]!.sprite.last("origin")).toEqual([tt.neo[0] / tt.w, tt.neo[1] / tt.h]);
    expect(bs[2]!.sprite.calls).toEqual([]); // không có dải: không đụng
    expect(h.layer.stats()).toMatchObject({ bound: 3, ready: 2, failed: 1 });
    h.layer.bind(h.bindings(["truong_tran"]));
    await h.flush();
    expect(h.fetched).toHaveLength(1); // manifest không tải lại
  });

  it("update: đổi khung theo giờ, CHỈ khi khung đổi; NPC ngoài tầm nhìn không bị đổi", async () => {
    const h = dung();
    const bs = h.bindings(["truong_tran"]);
    h.layer.bind(bs);
    await h.flush();
    const sh = REAL.get("truong_tran")!;
    h.st.now = 10_000;
    h.layer.update();
    const f0 = npcDtFrameAt(sh, 10_000);
    const sets = () => bs[0]!.sprite.n("frame");
    const before = sets();
    h.layer.update(); // cùng giờ: không gọi lại
    expect(sets()).toBe(before);
    for (let t = 10_000; t < 14_000; t += 40) {
      h.st.now = t;
      h.layer.update();
    }
    expect(bs[0]!.sprite.last("frame")).toEqual([npcDtFrameAt(sh, 13_960)]);
    expect(sets()).toBeGreaterThan(before + 5);
    expect(f0).toBeGreaterThanOrEqual(0);
    // ngoài tầm nhìn
    h.st.inView = false;
    const n1 = sets();
    for (let t = 14_000; t < 20_000; t += 40) {
      h.st.now = t;
      h.layer.update();
    }
    expect(sets()).toBe(n1);
    expect(NPC_DT_VIEW_PAD).toBeGreaterThan(0);
  });

  it("bậc Thấp và giảm chuyển động: KHÔNG xin tải gì, sprite giữ nguyên", async () => {
    for (const over of [{ tier: "low" as const }, { reduced: true }]) {
      const h = dung(over);
      const bs = h.bindings(["truong_tran"]);
      h.layer.bind(bs);
      await h.flush();
      h.layer.update();
      expect(h.fetched, JSON.stringify(over)).toEqual([]);
      expect(h.added).toEqual([]);
      expect(bs[0]!.sprite.calls).toEqual([]);
    }
  });

  it("đổi bậc về Thấp / bật giảm chuyển động giữa chừng: sprite về HÌNH ĐỨNG (khoá + gốc 0,5) RỒI gỡ texture; bật lại thì nạp lại", async () => {
    const h = dung();
    const bs = h.bindings(["truong_tran"]);
    h.layer.bind(bs);
    await h.flush();
    const key = h.added[0]!.key;
    h.st.tier = "low";
    h.layer.syncTier();
    expect(bs[0]!.sprite.calls.slice(-2)).toEqual([["tex", "npc-truong_tran", undefined], ["origin", 0.5, 0.5]]); // prettier-ignore
    expect(h.removed).toEqual([key]);
    h.layer.update();
    expect(h.layer.stats()).toMatchObject({ ready: 0 });
    h.st.tier = "high";
    h.layer.syncTier();
    await h.flush();
    expect(h.added).toHaveLength(2);
    expect(h.layer.stats()).toMatchObject({ ready: 1 });
    // bật giảm chuyển động qua `update` (không có `syncTier`)
    h.st.reduced = true;
    h.layer.update();
    expect(h.layer.stats()).toMatchObject({ ready: 0 });
    expect(h.removed).toHaveLength(2);
  });

  it("đổi bản đồ (`bind` lại): gỡ texture của bản đồ cũ; lượt nạp về MUỘN của bản đồ cũ bị gỡ, không đổi sprite của bản đồ mới", async () => {
    const h = dung();
    h.hold(true);
    const bsCu = h.bindings(["truong_tran"]);
    h.layer.bind(bsCu);
    await h.flush(); // manifest về, addSheet đang treo
    h.layer.bind(h.bindings(["duoc_su"])); // sang bản đồ mới trước khi dải cũ về
    h.release(); // dải cũ + (dải mới nếu đã xin) về
    await h.flush();
    h.hold(false);
    // dải của bản đồ cũ phải bị gỡ và không chạm sprite cũ
    expect(bsCu[0]!.sprite.calls).toEqual([]);
    expect(h.removed.length).toBeGreaterThanOrEqual(1);
    expect(h.layer.stats().bound).toBe(1);
  });

  it("manifest lỗi: giữ hình đứng, không ném, thử lại sau NPC_DT_RETRY_MS (không gõ cửa mỗi khung)", async () => {
    const h = dung({ manifestFails: true });
    const bs = h.bindings(["truong_tran"]);
    h.layer.bind(bs);
    await h.flush();
    h.layer.bind(bs.length ? h.bindings(["truong_tran"]) : []);
    await h.flush();
    expect(h.fetched).toHaveLength(1);
    h.st.manifestFails = false;
    h.st.now += NPC_DT_RETRY_MS + 1;
    h.layer.bind(h.bindings(["truong_tran"]));
    await h.flush();
    expect(h.fetched).toHaveLength(2);
    expect(h.layer.stats()).toMatchObject({ ready: 1 });
  });

  it("`clear` (đổi bản đồ khi sprite còn): trả sprite về hình đứng rồi gỡ mọi texture; `destroy` (đóng cảnh, sprite sắp bị huỷ): chỉ gỡ texture, KHÔNG chạm sprite", async () => {
    const h = dung();
    const bs = h.bindings(["truong_tran", "duoc_su"]);
    h.layer.bind(bs);
    await h.flush();
    const n0 = bs[0]!.sprite.calls.length;
    h.layer.destroy();
    expect(h.removed).toHaveLength(2);
    expect(bs[0]!.sprite.calls).toHaveLength(n0); // không chạm sprite lúc đóng cảnh
    expect(h.layer.stats().bound).toBe(0);
    const g = dung();
    const bg = g.bindings(["truong_tran"]);
    g.layer.bind(bg);
    await g.flush();
    g.layer.clear();
    expect(g.removed).toHaveLength(1);
    expect(bg[0]!.sprite.last("tex")).toEqual(["npc-truong_tran", undefined]);
    expect(bg[0]!.sprite.last("origin")).toEqual([0.5, 0.5]);
  });
});
