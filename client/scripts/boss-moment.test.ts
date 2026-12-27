import fs from "node:fs";
import path from "node:path";
import { MONSTERS } from "@tien-gioi/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BossMoments } from "../src/gfx/boss-moment/boss-moments";
import {
  BACK_SHEETS,
  FAMILIES,
  justSpawned,
  MOMENT_FRAME,
  MOMENT_LIVE,
  momentArt,
  momentFrame,
  revealFrame,
} from "../src/gfx/boss-moment/moment-art";
import scene from "../src/scenes/WorldScene.ts?raw";
import {
  BOSS_MOMENT_LIVE,
  bossMomentBytesByTier,
  calculateStaticTextureMemory,
} from "./check-perf-budget.mjs";
import { HO_TRUM } from "./hieu-ung/khoanh-khac-ho.mjs";
import { KHOANH_KHAC } from "./hieu-ung/khoanh-khac.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const ASSETS = path.join(ROOT, "client/public/assets");
const DIR = path.join(ASSETS, "boss-moment");
/** Rồng / rắn vẽ lại, duyệt phương án U (QUYET_DINH_M3 mục 115.4). */
const BAN_U = ["KT-01", "KT-02", "KT-03", "KT-06"];
const { w, h, ax, ay, count, ms } = MOMENT_FRAME;

describe("khoảnh khắc trùm: dữ liệu (#2900)", () => {
  it("tệp trong game giống từng byte tờ đã duyệt (rồng / rắn là bản U), không thiếu, không thừa tệp", () => {
    const ma = Object.keys(KHOANH_KHAC);
    expect(ma).toHaveLength(36);
    expect(fs.readdirSync(DIR).sort()).toEqual(ma.map((m) => `${m.toLowerCase()}.png`).sort());
    for (const m of ma) {
      const a = fs.readFileSync(path.join(DIR, `${m.toLowerCase()}.png`));
      expect(
        a.equals(
          fs.readFileSync(
            path.join(ROOT, "docs/art/tu-lam", m, BAN_U.includes(m) ? "U.png" : "T.png"),
          ),
        ),
        m,
      ).toBe(true);
      expect([a.readUInt32BE(16), a.readUInt32BE(20)], m).toEqual([w * count, h]);
      const v = KHOANH_KHAC[m]!;
      expect([v.w, v.h, ...v.neo, v.so_khung, v.ms], m).toEqual([w, h, ax, ay, count, ms]);
      expect(BACK_SHEETS.has(m.toLowerCase()), m).toBe(v.lop === "sau");
    }
  });

  it("bảng trùm khớp bảng họ của bộ vẽ; mọi trùm có đủ ba lúc", () => {
    for (const v of Object.values(HO_TRUM))
      for (const [kind, t] of Object.entries(v.trum))
        (["appear", "phase", "fall"] as const).forEach((m, i) => {
          const ma = v.the[i]!;
          const sheet = ma.toLowerCase();
          const want = { sheet, zoom: t.phong, back: KHOANH_KHAC[ma]!.lop === "sau" };
          expect(momentArt(kind, m), `${kind} ${m}`).toEqual(want);
          if (m === "appear") expect(revealFrame(sheet), sheet).toBe(v.lo_dien);
        });
    const co = Object.values(HO_TRUM).flatMap((v) => Object.keys(v.trum));
    for (const f of FAMILIES) for (const k of Object.keys(f.bosses)) expect(co).toContain(k);
    for (const m of MONSTERS) if (!m.boss) expect(momentArt(m.id, "fall"), m.id).toBeNull();
    expect([momentArt("constructor", "fall"), momentArt(undefined, "fall")]).toEqual([null, null]);
  });

  it("tám khung chạy một lượt rồi hết", () => {
    expect([0, 94, 95, 759, 760].map(momentFrame)).toEqual([0, 0, 1, 7, null]);
  });

  it("chỉ coi là vừa sinh ra khi ở gần, đầy máu, và người chơi đã yên trong phòng", () => {
    expect(justSpawned(300, 100, 100, 5000)).toBe(true);
    expect(justSpawned(1050, 100, 100, 5000)).toBe(false); // đi tới gần trùm có sẵn
    expect(justSpawned(300, 99, 100, 5000)).toBe(false); // đang bị người khác đánh
    expect(justSpawned(300, 100, 100, 2900)).toBe(false); // vừa vào phòng / nối lại / sống lại
  });

  it("ngân sách: không phải texture tĩnh, tính theo số tờ phát cùng lúc", () => {
    expect(BOSS_MOMENT_LIVE).toEqual(MOMENT_LIVE);
    const one = w * h * 4;
    expect(bossMomentBytesByTier(ASSETS)).toEqual({
      low: 0,
      mid: one,
      high: 2 * one,
      ultra: 2 * one,
    });
    const names = calculateStaticTextureMemory(ASSETS).items.map((i) => i.name);
    expect(names.some((n) => n.startsWith("boss-moment"))).toBe(false);
  });
});

describe("BossMoments", () => {
  afterEach(() => vi.unstubAllGlobals());

  function gia(tier: keyof typeof MOMENT_LIVE = "high") {
    const files: { src: string; complete: boolean; naturalWidth: number }[] = [];
    vi.stubGlobal(
      "Image",
      class {
        src = "";
        complete = true;
        naturalWidth = w * count;
        constructor() {
          files.push(this);
        }
      },
    );
    const tex = new Set<string>();
    const ve: number[] = []; // khung đã vẽ; -1 = xoá khung cũ
    const imgs: Record<string, unknown>[] = [];
    const q = { tier, reducedMotion: false };
    const sc = {
      textures: {
        createCanvas: (k: string, cw: number, ch: number) => {
          expect([cw, ch]).toEqual([w, h]);
          tex.add(k);
          const context = {
            clearRect: () => ve.push(-1),
            drawImage: (_: unknown, x: number) => ve.push(x / w),
          };
          return { context, refresh() {} };
        },
        remove: (k: string) => tex.delete(k),
      },
      add: {
        image: (x: number, y: number) => {
          const o: Record<string, unknown> = { Position: [x, y] };
          for (const f of ["Origin", "Scale", "Position", "Depth"])
            o[`set${f}`] = (...a: unknown[]) => {
              o[f] = a;
              return o;
            };
          o.destroy = () => (o.dead = true);
          imgs.push(o);
          return o;
        },
      },
    };
    const body = (x = 10, y = 20) => {
      const b = { x, y, depth: y, alpha: 1, setAlpha: (a: number) => (b.alpha = a) };
      return b;
    };
    return { bm: new BossMoments(sc as never, () => q), files, tex, imgs, q, body, ve };
  }

  it("xuất hiện: trùm ẩn tới khung lộ diện, tờ chạy hết thì gỡ texture; chỉ phát khi vừa sinh ra", () => {
    const { bm, tex, imgs, body, ve } = gia();
    const b = body();
    const m = { dist: 300, hp: 9, maxHp: 9, settledMs: 9999 };
    bm.want("yeu_vuong", ["appear"]);
    expect(bm.appear("yeu_vuong", b, { ...m, dist: 1000 }, 0)).toBe(false);
    expect(b.alpha).toBe(1);
    expect(bm.appear("yeu_vuong", b, m, 0)).toBe(true);
    expect([b.alpha, tex.size]).toEqual([0, 1]);
    bm.update(379);
    expect(b.alpha).toBe(0);
    bm.update(380);
    bm.update(390);
    expect(b.alpha).toBe(1);
    expect(ve).toEqual([-1, 0, -1, 3, -1, 4]); // mỗi khung vẽ đúng một lần, xoá khung cũ trước
    bm.update(760);
    expect([bm.count, tex.size, imgs[0]!.dead]).toEqual([0, 0, true]);
  });

  it("họ Xà hiện sớm hơn một khung: đôi mãng đã rời miệng hang", () => {
    const { bm, body } = gia();
    const b = body();
    bm.want("mang");
    bm.play("mang", "appear", b, 0);
    bm.update(284);
    expect(b.alpha).toBe(0);
    bm.update(285);
    expect(b.alpha).toBe(1);
  });

  it("chuyển pha bám theo trùm đang đi; tờ sau lưng nằm dưới thân; trùm to thì phóng", () => {
    const { bm, imgs, body } = gia();
    const b = body(100, 200);
    bm.want("tan_hon_yeu_hoang");
    bm.want("van_kiem_oan_hon");
    bm.play("tan_hon_yeu_hoang", "phase", b, 0);
    b.x = 130;
    b.depth = 260; // trùm đứng sau cây: thân được nâng lên trên cây, hình đi theo
    bm.update(100);
    expect(imgs[0]).toMatchObject({ Position: [130, 200], Depth: [259], Scale: [1] });
    expect(b.alpha).toBe(1);
    bm.play("van_kiem_oan_hon", "fall", b, 0);
    expect(imgs[1]).toMatchObject({ Depth: [261], Scale: [1.5] });
  });

  it("neo của tờ đặt đúng CHÂN trùm (gốc của thân là giữa hình), cả lúc đi lẫn khi gục", () => {
    const { bm, imgs, body } = gia("high");
    const b = body(100, 200);
    bm.want("yeu_vuong");
    const m = { dist: 300, hp: 9, maxHp: 9, settledMs: 9999 };
    expect(bm.appear("yeu_vuong", b, m, 0, 21)).toBe(true);
    expect(imgs[0]).toMatchObject({ Position: [100, 221], Depth: [201] });
    b.y = 240;
    bm.update(100);
    expect(imgs[0]).toMatchObject({ Position: [100, 261] });
    // cảnh đưa vị trí chân (bóng) vào cả ba khoảnh khắc
    const goi = scene.match(/bossMoments\?\.(?:play|appear)\([^;]*?shadow\?\.y/g) ?? [];
    expect(goi).toHaveLength(3);
  });

  it("quá số tờ cùng lúc thì bỏ tờ cũ nhất, và trùm đang ẩn của nó hiện lại ngay", () => {
    const { bm, tex, body } = gia("mid");
    const [a, b] = [body(), body()];
    bm.want("yeu_vuong");
    bm.play("yeu_vuong", "appear", a, 0);
    bm.play("yeu_vuong", "fall", b, 10);
    expect([bm.count, tex.size, a.alpha]).toEqual([1, 1, 1]);
  });

  it("trả false để giữ hiệu ứng cũ: tệp chưa về / hỏng, bậc Thấp, giảm chuyển động, loài không phải trùm", () => {
    const { bm, files, q, body, tex } = gia();
    const go = () => bm.play("yeu_vuong", "fall", body(), 0);
    expect(go()).toBe(false); // chưa xin
    bm.want("yeu_vuong");
    bm.want("yeu_vuong");
    expect(files).toHaveLength(3);
    for (const f of files) f.complete = false;
    expect(go()).toBe(false);
    for (const f of files) Object.assign(f, { complete: true, naturalWidth: 0 });
    expect(go()).toBe(false);
    for (const f of files) f.naturalWidth = w * count;
    q.tier = "low";
    expect(go()).toBe(false);
    Object.assign(q, { tier: "high", reducedMotion: true });
    expect(go()).toBe(false);
    q.reducedMotion = false;
    bm.want("soi");
    expect(bm.play("soi", "fall", body(), 0)).toBe(false);
    expect(tex.size).toBe(0);
    expect(go()).toBe(true);
  });

  it("dọn: gỡ mọi texture, trùm đang ẩn hiện lại; đổi bản đồ thì bỏ cả tệp", () => {
    const { bm, tex, body } = gia();
    const b = body();
    bm.want("yeu_vuong");
    bm.play("yeu_vuong", "appear", b, 0);
    bm.clear();
    expect([bm.count, tex.size, b.alpha]).toEqual([0, 0, 1]);
    expect(bm.play("yeu_vuong", "appear", b, 0)).toBe(true);
    bm.clear(true);
    expect(bm.play("yeu_vuong", "appear", b, 0)).toBe(false);
  });
});

describe("canh nối mã ở WorldScene.ts", () => {
  const co = (...ds: RegExp[]) => {
    for (const d of ds) expect(scene).toMatch(d);
  };
  it("ba lúc đều gọi, gục không có tờ thì giữ hạt cũ", () => {
    co(
      /if \(def\.boss\) \{[^}]*const settledMs = this\.time\.now - this\.momentsFrom;\s*this\.bossMoments\?\.appear\(/,
      /if \(!this\.bossMoments\?\.play\(e\.monKind, "fall", e\.root, this\.time\.now, e\.shadow\?\.y\)\)\s*this\.fx\.play\(death\.recipe/,
      /this\.bossMoments\?\.play\(boss\.monKind, "phase", boss\.root, this\.time\.now, boss\.shadow\?\.y\)/,
      /\n {4}this\.bossMoments\?\.update\(now\);/,
    );
  });
  it("mốc yên ổn đặt lại khi dựng cảnh, vào phòng khác và lúc chết; tải trước và dọn đúng chỗ", () => {
    expect(scene.match(/this\.momentsFrom = this\.time\.now;/g)).toHaveLength(3);
    co(
      /if \(me\.dead\) \{[^}]*this\.momentsFrom = this\.time\.now;/,
      /this\.monFx\.release\(\);.*\n {4}this\.bossMoments\?\.clear\(true\);\n {4}this\.startBossMoments\(\);/,
      /this\.wantBossMoments\(\[m\.kind\]\);/,
      /\n {4}this\.bossMoments\?\.clear\(\);\s*this\.melee\.clear\(\);/,
      /this\.bossMoments\?\.clear\(true\);\s*this\.bossMoments = undefined;/,
      /this\.telegraphs\.dropSkins\(\);\s*this\.bossMoments\?\.clear\(true\);/,
    );
  });
});
