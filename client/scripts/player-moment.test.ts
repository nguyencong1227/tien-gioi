// Khoảnh khắc của nhân vật trong game (#2895, KN-01..12): tệp, bảng khung, luật chọn, vòng đời texture và chỗ nối ở WorldScene.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  KN,
  KN_LIVE,
  knFrame,
  lifeMoment,
  PlayerMoments,
} from "../src/gfx/player-moment/player-moments";
import { MOMENT_WAIT_MS, MomentQueue, pickupMoment } from "../src/gfx/player-moment/moment-queue";
import { ITEMS } from "@tien-gioi/shared";
import main from "../src/main.ts?raw";
import scene from "../src/scenes/WorldScene.ts?raw";
import {
  calculateStaticTextureMemory,
  PLAYER_MOMENT_LIVE,
  playerMomentBytesByTier,
} from "./check-perf-budget.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { KHOANH_KHAC_NHAN_VAT } from "./hieu-ung/kn.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const ASSETS = path.join(ROOT, "client/public/assets");

describe("dữ liệu", () => {
  it("tệp giống từng byte tờ đã duyệt, đủ và không thừa; bảng khung khớp bộ vẽ", () => {
    const ds = Object.values(KN);
    expect(fs.readdirSync(path.join(ASSETS, "kn")).sort()).toEqual(ds.map((s) => `${s.file}.png`));
    for (const s of ds) {
      const ma = s.file.toUpperCase();
      const a = fs.readFileSync(path.join(ASSETS, "kn", `${s.file}.png`));
      expect(a.equals(fs.readFileSync(path.join(ROOT, "docs/art/tu-lam", ma, "T.png"))), ma).toBe(
        true,
      );
      expect([a.readUInt32BE(16), a.readUInt32BE(20)], ma).toEqual([s.w * s.count, s.h]);
      const v = KHOANH_KHAC_NHAN_VAT[ma];
      expect([v.w, v.h, ...v.neo, v.so_khung, v.ms], ma).toEqual([s.w, s.h, s.ax, s.ay, s.count, ma === "KN-07" ? 90 : s.ms]); // prettier-ignore
    }
  });

  it("khung chạy một lượt rồi hết", () => {
    expect([0, 109, 110, 989, 990].map((t) => knFrame(KN.breakthrough, t))).toEqual([0, 0, 1, 8, null]); // prettier-ignore
  });

  it("gục / sống lại: chỉ khi thấy đổi; mới gặp người đang nằm hoặc trong thách đấu thì không", () => {
    expect(lifeMoment(false, true, false)).toBe("death");
    expect(lifeMoment(true, false, false)).toBe("revive");
    expect(lifeMoment(undefined, true, false)).toBeNull();
    expect(lifeMoment(undefined, false, false)).toBeNull();
    expect(lifeMoment(true, true, false)).toBeNull();
    expect([lifeMoment(false, true, true), lifeMoment(true, false, true)]).toEqual([null, null]);
  });

  it("ngân sách: không phải texture tĩnh; đủ cho khung lớn nhất nhân số phát cùng lúc", () => {
    expect(PLAYER_MOMENT_LIVE).toEqual(KN_LIVE);
    const lon = Math.max(...Object.values(KN).map((s) => s.w * s.h * 4));
    const b = playerMomentBytesByTier(ASSETS);
    for (const t of ["low", "mid", "high", "ultra"] as const)
      expect(b[t], t).toBeGreaterThanOrEqual(lon * KN_LIVE[t]);
    const names = calculateStaticTextureMemory(ASSETS).items.map((i) => i.name);
    expect(names.some((n) => /(^|\/)kn/.test(n))).toBe(false);
  });
});

describe("PlayerMoments", () => {
  afterEach(() => vi.unstubAllGlobals());

  function gia(tier: keyof typeof KN_LIVE = "mid") {
    const files: { src: string; complete: boolean; naturalWidth: number }[] = [];
    vi.stubGlobal(
      "Image",
      class {
        complete = true;
        naturalWidth = 0;
        #src = "";
        constructor() {
          files.push(this as never);
        }
        get src() {
          return this.#src;
        }
        set src(v: string) {
          this.#src = v;
          const s = Object.values(KN).find((k) => v === `/assets/kn/${k.file}.png`);
          this.naturalWidth = s ? s.w * s.count : 0;
        }
      },
    );
    const tex = new Map<string, number[]>();
    const imgs: Record<string, unknown>[] = [];
    const q = { tier, reducedMotion: false };
    const sc = {
      textures: {
        createCanvas: (k: string) => {
          const ve: number[] = []; // hoành độ khung đã vẽ; -1 = xoá khung cũ
          tex.set(k, ve);
          const context = {
            clearRect: () => ve.push(-1),
            drawImage: (_: unknown, x: number) => ve.push(x),
          };
          return { context, refresh() {} };
        },
        remove: (k: string) => tex.delete(k),
      },
      add: {
        image: () => {
          const o: Record<string, unknown> = {};
          for (const f of ["Origin", "Position", "Depth", "Alpha"])
            o[`set${f}`] = (...a: unknown[]) => ((o[f] = a), o);
          o.destroy = () => (o.dead = true);
          imgs.push(o);
          return o;
        },
      },
    };
    const pm = new PlayerMoments(sc as never, () => q, 8);
    return { pm, files, tex, imgs, q };
  }

  it("đặt đúng chỗ chân, bám theo người đang đi, mỗi khung vẽ một lần, hết thì gỡ", () => {
    const { pm, tex, imgs } = gia();
    const b = { x: 10, y: 20, depth: 50 };
    pm.want();
    expect(pm.play("tier", b, true, 1000)).toBe(true);
    expect(imgs[0]).toMatchObject({ Position: [10, 28], Depth: [51], Origin: [36 / 72, 92 / 108] });
    b.x = 40;
    pm.update(1085);
    pm.update(1090);
    expect(imgs[0]!.Position).toEqual([40, 28]);
    expect([...tex.values()][0]).toEqual([-1, 0, -1, 72]);
    pm.update(1640);
    expect([pm.count, tex.size, imgs[0]!.dead]).toEqual([0, 0, true]);
  });

  it("động tác đột phá còn chạy thì hình nằm sau người, xong thì về trước", () => {
    const { pm, imgs } = gia();
    let chay = true;
    pm.want();
    pm.play("breakthrough", { x: 0, y: 20, depth: 20 }, true, 0, () => chay);
    expect(imgs[0]!.Depth).toEqual([19]);
    chay = false;
    pm.update(100);
    expect(imgs[0]!.Depth).toEqual([21]);
  });

  it("qua cổng giấu người đúng khung, nhiệm vụ ẩn bảng tên; hết lượt thì hiện lại, không đụng người khác", () => {
    const { pm } = gia();
    const [b, khac] = [
      { x: 0, y: 0, depth: 0 },
      { x: 1, y: 0, depth: 0 },
    ];
    const an = (t: number) => (pm.update(t), pm.veil(b).body);
    pm.want();
    pm.play("portalIn", b, true, 0);
    expect([0, 274, 275, 439, 440].map(an)).toEqual([false, false, true, true, false]);
    expect(KN.portalIn.hide[0] * KN.portalIn.ms).toBeLessThan(400); // giấu xong trước khi màn chuyển cảnh khép
    pm.play("portalOut", b, true, 1000);
    expect([1000, 1089, 1090].map(an)).toEqual([true, true, false]);
    pm.play("questTake", b, true, 2000);
    expect([pm.veil(b), pm.veil(khac)]).toEqual([
      { body: false, label: true },
      { body: false, label: false },
    ]);
    expect([pm.busy(b), pm.busy(khac)]).toEqual([true, false]);
    pm.update(3000);
    expect([pm.busy(b), pm.veil(b).label]).toEqual([false, false]);
  });

  it("mỗi người một cái; hết chỗ thì của mình lấy chỗ người khác, của người khác bị bỏ", () => {
    const { pm, tex, imgs } = gia("mid");
    const [a, b, c, d] = [1, 2, 3, 4].map((x) => ({ x, y: 0, depth: 0 }));
    pm.want();
    pm.play("tier", a!, true, 0);
    pm.play("breakthrough", a!, true, 0);
    expect([pm.count, imgs[0]!.dead]).toEqual([1, true]);
    pm.play("death", b!, false, 0);
    pm.play("death", c!, false, 0);
    expect(pm.play("tier", d!, false, 0)).toBe(false);
    expect(pm.play("tier", d!, true, 0)).toBe(true);
    expect(imgs[1]!.dead).toBeUndefined(); // cái của mình còn nguyên
    expect(imgs[2]!.dead).toBe(true);
    expect(tex.size).toBe(3);
    pm.clear();
    expect([pm.count, tex.size]).toEqual([0, 0]);
  });

  it("trả false để giữ hạt cũ: chưa tải, tệp hỏng (tải lại lần sau)", () => {
    const { pm, files, tex } = gia();
    const go = () => pm.play("revive", { x: 0, y: 0, depth: 0 }, true, 0);
    expect(go()).toBe(false);
    pm.want();
    pm.want();
    expect(files).toHaveLength(12);
    for (const f of files) f.complete = false;
    expect(go()).toBe(false);
    pm.want();
    expect(files).toHaveLength(12); // đang tải thì không xin lại
    for (const f of files) Object.assign(f, { complete: true, naturalWidth: 0 });
    expect(go()).toBe(false);
    pm.want();
    expect(files).toHaveLength(24);
    expect(tex.size).toBe(0);
    expect(go()).toBe(true);
  });

  it("bậc Thấp, giảm chuyển động (#3998): vẽ đúng một khung giữa rồi mờ dần, không giấu người; bậc Thấp mỗi lúc một hình", () => {
    for (const giam of [false, true]) {
      const { pm, q, tex, imgs } = gia(giam ? "high" : "low");
      q.reducedMotion = giam;
      const b = { x: 0, y: 0, depth: 0 };
      pm.want();
      for (const id of Object.keys(KN) as (keyof typeof KN)[]) {
        const s = KN[id];
        const dai = s.ms * s.count;
        expect(pm.play(id, b, true, 0), id).toBe(true);
        const mo = [0, 0.5, 0.75, 0.999].map((t) => {
          pm.update(dai * t);
          expect(pm.veil(b).body, id).toBe(false);
          return (imgs.at(-1)!.Alpha as number[])[0]!;
        });
        expect(mo[0]).toBe(1);
        expect(mo[1]).toBe(1);
        expect(mo[2]).toBeCloseTo(0.5, 5);
        expect(mo[3]).toBeLessThan(0.01);
        expect([...tex.values()], id).toEqual([[-1, (s.count >> 1) * s.w]]);
        pm.update(dai);
        expect(pm.count, id).toBe(0);
      }
      pm.play("tier", b, true, 0);
      expect(pm.play("death", { x: 9, y: 0, depth: 0 }, false, 0)).toBe(giam);
    }
  });
});

describe("hàng chờ của chính mình", () => {
  it("bị che thì đợi, hết che thì phát theo thứ tự, không trùng, quá hạn thì bỏ", () => {
    const q = new MomentQueue();
    q.push("questDone", 0);
    q.push("questDone", 10);
    q.push("questTake", 20);
    expect(q.take(100, true)).toBeNull();
    expect([q.take(200, false), q.take(201, false), q.take(202, false)]).toEqual([
      "questDone",
      "questTake",
      null,
    ]);
    q.push("questDone", 300, 300);
    expect([q.take(599, false), q.take(600, false)]).toEqual([null, "questDone"]);
    q.push("rebirth", 0);
    expect(q.has("rebirth")).toBe(true);
    expect(q.take(MOMENT_WAIT_MS, false)).toBeNull();
    expect(q.has("rebirth")).toBe(false);
  });

  it("nhặt nhiều món: theo món bậc cao nhất; dưới bậc tím hoặc id lạ thì không", () => {
    const mon = (r: number) => ({ itemId: ITEMS.find((i) => i.rarity === r)!.id });
    expect(pickupMoment([mon(0), mon(2)])).toBeNull();
    expect(pickupMoment([mon(3), mon(1)])).toBe("lootPurple");
    expect(pickupMoment([mon(3), mon(4), mon(0)])).toBe("lootOrange");
    expect(pickupMoment([{ itemId: "constructor" }, { itemId: "khong_co" }])).toBeNull();
  });
});

describe("chỗ nối ở WorldScene", () => {
  it("#3998: bậc Thấp và giảm chuyển động vẫn nạp bộ hình; tên và thanh máu theo quan hệ, chỉ đặt màu khi đổi", () => {
    for (const d of [
      /private startPlayerMoments\(\) \{\s*void import\("\.\.\/gfx\/player-moment\/player-moments"\)/,
      /const doiThu = ui\.isDuelActive\(\) \? ui\.getDuelOpponent\(\) : "";\s*const doi = ui\.getParty\(\)\.members;/,
      /e\.quanHe = quanHeCua\(isMe, p\.name, doiThu, doi\);\s*const \[mauTen, mauMau\] = MAU_QUAN_HE\[e\.quanHe\]/,
      /if \(e\.label!\.style\.color !== mauTen\) e\.label!\.setColor\(mauTen\);/,
      /p\.hp \/ p\.maxHp,\s*mauMau,/,
    ])
      expect(scene).toMatch(d);
  });

  it("KN-06..12: đúng tin, đợi hết che, giấu người và bảng tên, không phát khi đổi phòng cùng bản đồ", () => {
    for (const d of [
      /this\.pickedAt = this\.time\.now;\n {4}this\.room\.send\("pickup"/,
      /this\.time\.now - this\.pickedAt > PICKUP_WINDOW_MS\) return;\s*const id = pickupMoment\(m\.gained\);\s*if \(id\) this\.playPlayerMoment\(id, this\.sid\);/,
      /this\.questAsked = action\.questId;\s*this\.room\.send\("questAccept"/,
      /if \(!m\.active\.some\(\(a\) => a\.id === this\.questAsked\)\) return;\s*this\.questAsked = null;\s*this\.momentQueue\.push\("questTake"/,
      /if \(ui\.onQuestReward\(m\)\)\s*this\.momentQueue\.push\("questDone", this\.time\.now, QUEST_DONE_DELAY_MS\)/,
      /ui\.showReborn\(m\.kiep\);\s*this\.momentQueue\.push\("rebirth"/,
      /if \(!samePack && !this\.momentQueue\.has\("rebirth"\)\)\s*this\.momentQueue\.push\("portalOut"/,
      /this\.momentQueue\.take\(\s*now,\s*busy \|\| this\.isReconnecting \|\| ui\.isWorldCovered\(\),?\s*\);\s*if \(waiting === "portalOut"\) this\.aimTransition\(\);\s*if \(waiting\) this\.playPlayerMoment\(waiting, this\.sid\);/,
      /playPortalIn\(to: GameMap\) \{\s*this\.aimTransition\(\);/,
      /e\.root\.setAlpha\(veil\?\.body \? 0 : p\.dead \? this\.corpseAlpha\(e\) : 1\);/,
      /!veil\?\.label && labelVisible\(/,
    ])
      expect(scene).toMatch(d);
    expect(main).toMatch(
      /activeScene\?\.playPortalIn\(targetMap\);[\s\S]*?ui\.showTransition\(targetMap/,
    );
  });

  it("có hình thì thay hạt, không thì giữ hạt; vòng cập nhật và dọn đủ chỗ", () => {
    for (const d of [
      /if \(this\.playPlayerMoment\(major \? "breakthrough" : "tier", by\)\) \{[^}]*\} else if \(mine \|\| this\.inView\(x, y, 160\)\)/,
      /if \(this\.playPlayerMoment\("breakFail", by\)\) return;\n {4}const plan = planBreakFail/,
      /this\.syncLifeMoment\(e, id, Boolean\(p\.dead\), Boolean\(p\.duel\)\);/,
      /\n {4}this\.playerMoments\?\.update\(now\);/,
      /this\.playerMoments\?\.clear\(\);\s*this\.playerMoments = undefined;/,
      /e\.wasDead = undefined;/,
    ])
      expect(scene).toMatch(d);
    expect(scene.match(/this\.playerMoments\?\.clear\(\);/g)).toHaveLength(2); // đóng cảnh, đổi bản đồ
  });
});
