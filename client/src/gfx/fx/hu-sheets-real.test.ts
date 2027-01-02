// Mọi tờ HU THẬT ở `assets/fx-hu/manifest.json` thuộc loại vật bền / chuỗi / đạn bay (vùng, bẫy, trụ, xích, bolt) đều cho kế hoạch phát hợp lệ với bán kính / tầm THẬT của chiêu (#2869 L2b):
// khi người dùng tick thêm tờ (HU-94..128, mục 106.1) mà tờ không khớp quy ước (thiếu `pha`, khung ngoài biên, tỉ lệ vô lý), test này đỏ trước khi vào game.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { LEARNABLE_SKILLS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { planHuBolt } from "./hu-bolt";
import { planHuChain } from "./hu-chain";
import {
  HU_PERSIST_SCALE_MAX,
  HU_PERSIST_SCALE_MIN,
  HU_TRAP_SCALE_MAX,
  HU_TRAP_SCALE_MIN,
  huPersistFrame,
  huPersistLifeEnd,
  planHuPersist,
} from "./hu-persist";
import { parseHuManifest } from "./hu-store";

const manifest = parseHuManifest(
  JSON.parse(
    fs.readFileSync(
      fileURLToPath(new URL("../../../public/assets/fx-hu/manifest.json", import.meta.url)),
      "utf8",
    ),
  ),
)!;
const byId = new Map(LEARNABLE_SKILLS.map((s) => [s.id, s]));
const sheets = Object.entries(manifest.sheets);
const of = (shape: string) => sheets.filter(([, e]) => e.shape === shape);

describe("tờ HU thật: vật bền (vùng / bẫy / trụ)", () => {
  it("có tờ cho mỗi loại (vùng, bẫy, trụ) và mọi tờ cho kế hoạch hợp lệ với bán kính thật của chiêu, ở cả hai độ phân giải", () => {
    for (const kind of ["zone", "trap", "totem", "aura"]) {
      expect(of(kind).length, kind).toBeGreaterThan(0);
      for (const [id, e] of of(kind)) {
        const def = byId.get(id)!;
        // máy chủ dựng vùng / bẫy / trụ với `r = range` của chiêu (objects.ts)
        const r = def.range ?? 100;
        for (const half of [false, true]) {
          const p = planHuPersist({ info: e, kind, r, half });
          expect(p, `${id} ${kind} half=${half}`).toBeDefined();
          const lin = half ? 0.5 : 1;
          const sc = p!.scale * lin;
          if (kind === "zone") {
            expect(sc, id).toBeGreaterThanOrEqual(HU_PERSIST_SCALE_MIN - 1e-9);
            expect(sc, id).toBeLessThanOrEqual(HU_PERSIST_SCALE_MAX + 1e-9);
          } else if (kind === "trap") {
            expect(sc, id).toBeGreaterThanOrEqual(HU_TRAP_SCALE_MIN - 1e-9);
            expect(sc, id).toBeLessThanOrEqual(HU_TRAP_SCALE_MAX + 1e-9);
          } else expect(sc, id).toBe(1); // tượng cỡ cố định; tờ hào quang vẽ đúng bán kính của chiêu
        }
      }
    }
  });

  it("khung phát ra LUÔN nằm trong tờ, ở mọi giờ, kể cả kết thúc sớm (`gone` / `pop`) và đời ngắn hơn pha ra", () => {
    for (const kind of ["zone", "trap", "totem", "aura"])
      for (const [id, e] of of(kind)) {
        const p = planHuPersist({ info: e, kind, r: byId.get(id)!.range ?? 100, half: false })!;
        for (const ms of [200, 3000, 12000])
          for (let t = 0; t <= ms + 800; t += 37) {
            for (const end of [
              null,
              { at: Math.min(t, ms), why: "gone" as const },
              { at: Math.min(t, ms), why: "pop" as const },
            ]) {
              const f = huPersistFrame(p, t, ms, end);
              expect(Number.isInteger(f), `${id} t=${t}`).toBe(true);
              expect(f, `${id} t=${t}`).toBeGreaterThanOrEqual(0);
              expect(f, `${id} t=${t}`).toBeLessThan(e.frames);
            }
          }
        // đời bẫy nổ hữu hạn và không vượt `ms`
        const pop = { at: 500, why: "pop" as const };
        expect(huPersistLifeEnd(p, 12000, pop), id).toBeLessThanOrEqual(12000);
        expect(huPersistLifeEnd(p, 12000, pop), id).toBeGreaterThan(500);
      }
  });

  it("bẫy: có ít nhất một khung nổ sau khung chờ (tờ bẫy phải có >= 2 khung)", () => {
    for (const [id, e] of of("trap")) expect(e.frames, id).toBeGreaterThanOrEqual(2);
  });
});

describe("tờ HU thật: chuỗi sét và đạn bay", () => {
  it("chuỗi sét: kế hoạch hợp lệ cho chuỗi ba điểm ở tầm thật", () => {
    expect(of("chain").length).toBeGreaterThan(0);
    for (const [id, e] of of("chain")) {
      const def = byId.get(id)!;
      const reach = def.chainReach ?? 160;
      const pts = [
        { x: 0, y: 0 },
        { x: def.range ?? 200, y: 0 },
        { x: (def.range ?? 200) + reach, y: 30 },
      ];
      for (const half of [false, true]) {
        const p = planHuChain({ info: e, pts, half });
        expect(p, `${id} half=${half}`).toBeDefined();
        expect(p!.segs.length, id).toBe(2);
      }
    }
  });

  it("đạn bay (bolt): tờ có `pha` bay + trúng (có thể phát), tờ không có thì CHỈ nằm ở danh sách ngoại lệ đã biết", () => {
    const khongPha: string[] = [];
    for (const [id, e] of of("bolt")) {
      const p = planHuBolt(e, { x: 0, y: 0, angle: 0, speed: 380, ms: 400 }, false);
      if (!p) khongPha.push(id);
      else {
        expect(p.flyTo, id).toBeLessThan(e.frames);
        expect(p.hitTo, id).toBeLessThan(e.frames);
        expect(p.totalMs, id).toBeGreaterThan(0);
      }
    }
    // HU-09 phi_kiem_tam_lien chưa khai `pha` (chờ I): đạn giữ hạt / Graphics hiện có
    expect(khongPha).toEqual(["phi_kiem_tam_lien"]);
  });
});
