// `check:budget` tính gói quái nhiều khung THEO BẢN ĐỒ (#2762, A chốt #2744), không cộng dồn như gói `atlas` khác.
import { AMBUSH_FOES, arenaMapIdOf } from "@tien-gioi/shared";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { MOTION_PACKS } from "../src/gfx/anim/mon-motion-pack";
import {
  checkPerfBudget,
  checkWorstCaseTextureMemoryByTier,
  motionVramWorstMap,
  readMotionPackList,
} from "./check-perf-budget.mjs";
import { mapKinds } from "./motion-budget";

const MB = 1024 * 1024;
const goi = (name: string, mb: number) => ({
  id: `atlas:${name}`,
  kind: "atlas",
  vramBytes: mb * MB,
});
const PACKS = [goi("khac", 5), goi("mot_a", 10), goi("mot_b", 20), goi("mot_c", 4)];
const MOTION = [
  { name: "mot_a", maps: ["m1", "m2"], kinds: [] },
  { name: "mot_b", maps: ["m2"], kinds: [] },
  { name: "mot_c", maps: ["m3"], kinds: [] },
];

it("bản đồ nặng nhất cộng NGUYÊN các gói của nó; gói không khai bản đồ luôn cộng", () => {
  expect(motionVramWorstMap(PACKS, MOTION)).toMatchObject({ bytes: 30 * MB, mapId: "m2" });
  const r = motionVramWorstMap(PACKS, [...MOTION.slice(0, 2), { ...MOTION[2]!, maps: [] }]);
  expect(r.bytes).toBe(34 * MB);
  expect(motionVramWorstMap(PACKS, [])).toMatchObject({ bytes: 0, mapId: null });
});

it("theo bậc: Thấp 0 byte chuyển động, bậc khác + bản đồ nặng nhất; gói atlas khác vẫn cộng dồn; thiếu danh sách thì cộng dồn hết", () => {
  const tinh = (motionPacks?: typeof MOTION) =>
    checkWorstCaseTextureMemoryByTier({
      staticTextureBytes: MB,
      packs: PACKS,
      tierLimits: { low: 48, mid: 36, high: 256, ultra: 512 },
      ...(motionPacks ? { motionPacks } : {}),
    });
  const r = tinh(MOTION);
  expect(Object.values(r.tiers).map((t: any) => t.totalMb)).toEqual([6, 36, 36, 36]);
  expect(r.ok).toBe(true);
  expect(tinh().tiers.mid!.totalMb).toBe(40);
  expect(tinh().ok).toBe(false);
});

it("checkPerfBudget đọc danh sách gói: cùng gói, cùng bản đồ thì cộng cả hai, khác bản đồ thì chỉ lấy gói nặng hơn", () => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), "tg-motion-vram-"));
  try {
    const packsDir = path.join(tam, "packs");
    const src = path.resolve(import.meta.dirname, "../public/packs/atlas-hoa_than");
    for (const n of ["mot_a", "mot_b"])
      fs.cpSync(src, path.join(packsDir, `atlas-${n}`), { recursive: true });
    const manifestPath = path.join(tam, "manifest.json");
    fs.mkdirSync(path.join(tam, "assets"));
    fs.writeFileSync(path.join(tam, "assets/index-thu.js"), "1;");
    const files = ["atlas.json", "atlas.png"];
    fs.writeFileSync(
      manifestPath,
      JSON.stringify({
        packs: ["mot_a", "mot_b"].map((n) => ({
          id: `atlas:${n}`,
          kind: "atlas",
          files: files.map((f) => ({ path: `atlas-${n}/${f}`, bytes: 1, sha256: "0" })),
          bytes: 2,
        })),
      }),
    );
    const mid = (b: string[]) => {
      const motionListPath = path.join(tam, "ds.json");
      fs.writeFileSync(
        motionListPath,
        JSON.stringify([
          { name: "mot_a", maps: ["m1"], kinds: [] },
          { name: "mot_b", maps: b, kinds: [] },
        ]),
      );
      return checkPerfBudget({ packsDir, manifestPath, motionListPath, distDir: tam })
        .worstCaseTexture.tiers;
    };
    const cung = mid(["m1"]);
    const khac = mid(["m2"]);
    const motGoi = (640 * 688 * 4) / MB;
    expect(cung.mid.totalMb - khac.mid.totalMb).toBeCloseTo(motGoi, 1);
    expect(cung.low.totalMb).toBe(khac.low.totalMb);
  } finally {
    fs.rmSync(tam, { recursive: true, force: true });
  }
});

it("client và check:budget đọc CÙNG danh sách; đấu trường gồm kẻ chặn đường của vùng gốc", () => {
  expect(readMotionPackList().map((p: any) => p.name)).toEqual(MOTION_PACKS.map((p) => p.name));
  const maps = new Map(mapKinds().map((m) => [m.id, m.kinds]));
  expect(AMBUSH_FOES.length).toBeGreaterThan(0);
  for (const g of AMBUSH_FOES)
    for (const f of g.foes) expect(maps.get(arenaMapIdOf(g.mapId)), g.id).toContain(f.kind);
});
