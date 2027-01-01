// `check:budget` tính gói quái nhiều khung THEO BẢN ĐỒ (#2762, A chốt #2744), không cộng dồn như gói `atlas` khác.
import { AMBUSH_FOES, arenaMapIdOf } from "@tien-gioi/shared";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it, vi } from "vitest";
import { MOTION_PACKS } from "../src/gfx/anim/mon-motion-pack";
import {
  checkPerfBudget,
  checkWorstCaseTextureMemoryByTier,
  motionVramByMap,
  readMotionPackList,
} from "./check-perf-budget.mjs";
import { mapKinds } from "./motion-budget";

// Lần gọi `checkPerfBudget` đầu tiên giải mã cả gói ngoại hình (hàng trăm tờ): runner CI chậm vượt hạn chung 15 giây.
vi.setConfig({ testTimeout: 60_000 });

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

it("mỗi bản đồ cộng NGUYÊN các gói của nó; gói không khai bản đồ luôn cộng", () => {
  const r = motionVramByMap(PACKS, MOTION);
  expect(Object.fromEntries(r.byMap)).toEqual({ m1: 10 * MB, m2: 30 * MB, m3: 4 * MB });
  expect(r.always).toBe(0);
  const k = motionVramByMap(PACKS, [...MOTION.slice(0, 2), { ...MOTION[2]!, maps: [] }]);
  expect(k.always).toBe(4 * MB);
  expect(motionVramByMap(PACKS, []).byMap.size).toBe(0);
});

it("cộng mọi thứ ở TỪNG bản đồ rồi mới lấy bản đồ nặng nhất, không ghép cái nặng nhất của các bản đồ khác nhau", () => {
  const map = (id: string, mb: number) => ({
    id: `map:${id}`,
    kind: "map",
    mapId: id,
    vramBytes: mb * MB,
  });
  const packs = [...PACKS, map("m1", 9), map("m2", 1), map("m3", 2)];
  const tren = (low: number, mid: number) => ({ low: low * MB, mid: mid * MB });
  const tinh = (extra: Record<string, Record<string, number>>, limit = 80) =>
    checkWorstCaseTextureMemoryByTier({
      packs,
      motionPacks: MOTION,
      tierLimits: { low: 48, mid: limit, high: 256, ultra: 512 },
      mapExtraBytes: extra,
    });
  // mid, cộng 5 của gói atlas thường: m1 = 9 + 10; m2 = 1 + 30; m3 = 2 + 4
  expect(tinh({}).tiers.mid).toMatchObject({ mapId: "m2", totalMb: 36 });
  // m1 thêm 3 vẫn nhẹ hơn m2; m1 thêm 15 thì nặng nhất
  expect(tinh({ m1: tren(0, 3) }).tiers.mid).toMatchObject({ mapId: "m2", totalMb: 36 });
  expect(tinh({ m1: tren(0, 15) }).tiers.mid).toMatchObject({
    mapId: "m1",
    totalMb: 39,
    mapOnlyMb: 15,
  });
  // bậc Thấp không có gói quái: bản đồ nặng nhất khác bậc Vừa
  expect(tinh({ m3: tren(8, 0) }).tiers.low).toMatchObject({ mapId: "m3", totalMb: 15 });
  // bản đồ không có gói cảnh riêng: tính gói cảnh lớn nhất
  expect(tinh({ la: tren(0, 40) }).tiers.mid).toMatchObject({ mapId: "la", totalMb: 54 });
  const over = tinh({ m1: tren(0, 15) }, 38);
  expect(over.errors).toEqual([expect.stringMatching(/bậc mid \(39 MB, bản đồ m1\)/)]);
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
  // gói không khai bản đồ: vẫn là gói quái nhiều khung nên bậc Thấp không nạp
  const le = tinh([...MOTION.slice(0, 2), { ...MOTION[2]!, maps: [] }]);
  expect([le.tiers.low!.totalMb, le.tiers.mid!.totalMb]).toEqual([6, 40]);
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
    const mid = (a: string[], b: string[]) => {
      const motionListPath = path.join(tam, "ds.json");
      fs.writeFileSync(
        motionListPath,
        JSON.stringify([
          { name: "mot_a", maps: a, kinds: [] },
          { name: "mot_b", maps: b, kinds: [] },
        ]),
      );
      return checkPerfBudget({ packsDir, manifestPath, motionListPath, distDir: tam })
        .worstCaseTexture.tiers;
    };
    // gói A đặt ở bản đồ có thứ riêng nặng nhất (cửa, đòn quái, đồ trấn, khu dân cư) để hai ca cùng
    // cộng phần đó; hỏi bộ kiểm chứ không ghi cứng tên: thêm hình cho bản đồ khác là đổi (#3203).
    // Hỏi RIÊNG từng bậc: bậc Thấp không có đòn quái nên bản đồ nặng nhất có thể khác bậc Trung (#3710)
    const trong = mid([], []);
    const nang = trong.mid.mapId;
    const nangThap = trong.low.mapId;
    expect(nang).toBeTruthy();
    expect(nangThap).toBeTruthy();
    const cung = mid([nang], [nang]);
    const khac = mid([nang], ["m2"]);
    const motGoi = (640 * 688 * 4) / MB;
    expect(cung.mid.totalMb - khac.mid.totalMb).toBeCloseTo(motGoi, 1);
    expect(cung.low.totalMb).toBe(khac.low.totalMb);
    // bậc Thấp không có gói quái: đặt cả hai gói ngay bản đồ nặng nhất của bậc này cũng không đổi
    expect(mid([nangThap], [nangThap]).low).toEqual(trong.low);
    // hình riêng của bản đồ có vào phép tính, kể cả bậc Thấp
    expect(cung.low.mapId).toBe(nangThap);
    expect(cung.low.mapOnlyMb).toBeGreaterThan(0);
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

it("gói khung tĩnh bậc Thấp (#3720): chỉ cộng ở bậc Thấp, theo bản đồ; bậc khác không cộng", () => {
  const t = (lowPacks?: typeof MOTION) =>
    checkWorstCaseTextureMemoryByTier({
      packs: [...PACKS, goi("thap_a", 3), goi("thap_b", 2)],
      motionPacks: MOTION,
      ...(lowPacks ? { lowPacks } : {}),
    }).tiers;
  const co = t([
    { name: "thap_a", maps: ["m1"], kinds: [] },
    { name: "thap_b", maps: ["m2"], kinds: [] },
  ]);
  expect(co.low).toMatchObject({ mapId: "m1", totalMb: 8 });
  expect(co.mid).toMatchObject({ mapId: "m2", totalMb: 35 });
  // thiếu bảng thì coi như gói thường, cộng dồn mọi bậc
  expect(t().low!.totalMb).toBe(10);
});
