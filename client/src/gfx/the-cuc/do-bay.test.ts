import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAP_ID,
  getMap,
  NPCS,
  T,
  THE_CUC_EVENTS,
  TILE,
  type TheCucMsg,
} from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../../../shared/src/map-files";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { decodePNG } from "../../../scripts/avatar/surface.mjs";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { THE_CUC_TO, theCucBytesByMap } from "../../../scripts/check-perf-budget.mjs";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { DICH, kiemGoi, TO } from "../../../scripts/the-cuc/dong-goi.mjs";
import { VIEW_MAX_H, VIEW_MAX_W } from "../scale";
import { boDatCan, CHO_DAT } from "./cho-dat";
import {
  DO_BAY_DAT,
  DO_BAY_HIEN_MS,
  DO_BAY_NUOC,
  DoBay,
  QUANG_KEY,
  type DoBayKhung,
} from "./do-bay";
import { PHU_DAT_DEPTH } from "./phu-troi";
import { canhGia, doi } from "./test-canh";
import { KHUNG_MS, khoaTo, khungCua, TO_HINH, type TenTo } from "./to-hinh";

adoptTiledMapFiles();
const TENS = Object.keys(TO_HINH) as TenTo[];
const tin = (loai: string, o: object = {}): TheCucMsg => ({ id: "x", loai, title: "", bao: "", mapId: "lac_ha", phase: "dang_dien", leftMs: 1, ...o }) as TheCucMsg; // prettier-ignore

describe("gói hình thế cục", () => {
  it("khớp mã vẽ; cỡ khung và số khung khớp tệp thật; chân nằm trong nửa dưới khung", () => {
    expect(kiemGoi()).toEqual([]);
    expect(Object.keys(TO)).toEqual(TENS);
    for (const t of TENS) {
      const { w, h, count, neo } = TO_HINH[t];
      const s = decodePNG(fs.readFileSync(path.join(DICH, `${t}.png`)));
      expect([s.w, s.h], t).toEqual([w * count, h]);
      expect(TO[t].so, t).toBe(count);
      expect(neo[1], t).toBeGreaterThan(h / 2);
    }
  });

  it("ngân sách VRAM: tính ở đúng bản đồ có sự kiện, một sự kiện một lúc, bậc Thấp một khung", () => {
    const bang = Object.entries(THE_CUC_TO as Record<string, [TenTo, number][]>);
    expect(bang.flatMap(([loai, ds]) => ds.map(([t, n]) => [t, loai, n])).sort()).toEqual(
      TENS.map((t) => [t, TO_HINH[t].loai, TO_HINH[t].count]).sort(),
    );
    const b = theCucBytesByMap(path.dirname(DICH));
    expect(Object.keys(b).sort()).toEqual([...new Set(THE_CUC_EVENTS.map((e) => e.mapId))].sort());
    const cua = (loai: string, du: boolean) =>
      TENS.filter((t) => TO_HINH[t].loai === loai).reduce((a, t) => a + TO_HINH[t].w * TO_HINH[t].h * 4 * (du ? TO_HINH[t].count : 1), 0); // prettier-ignore
    expect(b.uy_van).toMatchObject({ low: cua("le_hoi", false), mid: cua("le_hoi", true) + 64 * 64 * 4 }); // prettier-ignore
    expect(b.hac_phong.high).toBe(cua("huyet_nguyet", true));
    expect(b.lac_ha.high).toBe(Math.max(cua("le_hoi", true) + 64 * 64 * 4, cua("thu_trieu", true)));
  });

  it("khung chạy hết vòng, vật lệch nhịp; đứng yên thì khung đầu", () => {
    expect(Array.from({ length: 8 }, (_, i) => khungCua("co-hoi", i * KHUNG_MS, 0, false))).toEqual([0, 1, 2, 3, 4, 5, 6, 7]); // prettier-ignore
    expect(khungCua("co-hoi", 0, 3, false)).toBe(3);
    expect(khungCua("co-hoi", 999, 3, true)).toBe(0);
    expect(khungCua("cu-ma", 999, 3, false)).toBe(0);
  });
});

describe("chỗ đặt", () => {
  it("sự kiện lễ hội / thú triều / huyết nguyệt nào cũng có chỗ đặt, đủ các món của loại đó", () => {
    const can = THE_CUC_EVENTS.filter((e) => e.loai !== "bao_vat").map((e) => `${e.loai}:${e.mapId}`); // prettier-ignore
    expect(Object.keys(CHO_DAT).sort()).toEqual([...new Set(can)].sort());
    for (const [k, bo] of Object.entries(CHO_DAT))
      expect([...new Set(bo.vat.map((d) => d.to))].sort(), k).toEqual(
        TENS.filter((t) => TO_HINH[t].loai === k.split(":")[0] && t !== "sat-khi").sort(),
      );
  });

  it("vật đứng ở chỗ trống, xa NPC và cổng; hoa đăng trên ô chặn (nước)", () => {
    for (const [k, bo] of Object.entries(CHO_DAT)) {
      const map = getMap(k.split(":")[1])!;
      const npc = NPCS.filter((n) => (n.mapId ?? DEFAULT_MAP_ID) === map.def.id);
      expect(npc.length, k).toBeGreaterThan(0);
      for (const { to, x, y, lop } of bo.vat) {
        const [px, py] = [x * TILE, y * TILE];
        const ten = `${k} ${to} ${x},${y}`;
        if (lop === "cao") continue;
        if (lop === "nuoc") {
          expect(map.isBlockedPx(px, py - 8), ten).toBe(true);
          continue;
        }
        expect(map.isBlockedPx(px, py - 4), ten).toBe(false);
        for (const n of npc) expect(Math.hypot(n.x - px, n.y - py), `${ten} / ${n.id}`).toBeGreaterThan(48); // prettier-ignore
        // hình đứng trước không được che người của trấn (thân ~40 px trên chân)
        const { w, h } = TO_HINH[to];
        if (!lop) for (const n of npc) expect(n.y < py && n.y > py - h * 1.8 && Math.abs(n.x - px) < w + 8, `${ten} che ${n.id}`).toBe(false); // prettier-ignore
        for (const p of map.portals) expect(Math.hypot(p.x - px, p.y - py), ten).toBeGreaterThan(p.r + 40); // prettier-ignore
      }
    }
  });

  it("thú triều dựng từ lúc báo trước, lễ hội chỉ khi đang mở; đúng bản đồ", () => {
    expect(boDatCan(tin("thu_trieu", { phase: "bao_truoc" }), "lac_ha")).toBe("thu_trieu:lac_ha");
    expect(boDatCan(tin("thu_trieu"), "lac_ha")).toBe("thu_trieu:lac_ha");
    expect(boDatCan(tin("le_hoi", { phase: "bao_truoc" }), "lac_ha")).toBeNull();
    expect(boDatCan(tin("le_hoi"), "lac_ha")).toBe("le_hoi:lac_ha");
    expect(boDatCan(tin("le_hoi"), "uy_van")).toBeNull();
    expect(boDatCan(tin("huyet_nguyet"), "lac_ha")).toBeNull();
    expect(boDatCan(tin("huyet_nguyet", { mapId: "hac_phong" }), "hac_phong")).toBe("huyet_nguyet:hac_phong"); // prettier-ignore
    expect(boDatCan(null, "lac_ha")).toBeNull();
  });

  it("bóng trăng nằm trọn trên nước, không bao giờ thấy hai bóng trong một màn hình", () => {
    const map = getMap("hac_phong")!;
    const ds = CHO_DAT["huyet_nguyet:hac_phong"]!.vat;
    const { w, h } = TO_HINH["trang-nuoc"];
    for (const { x, y } of ds)
      for (let a = -w; a <= w; a += 16)
        for (let b = -h * 2; b <= 0; b += 13)
          expect(map.tileAt(Math.floor((x * TILE + a) / TILE), Math.floor((y * TILE + b) / TILE)), `${x},${y}`).toBe(T.Water); // prettier-ignore
    for (const [i, p] of ds.entries())
      for (const q of ds.slice(i + 1))
        expect(Math.abs(p.x - q.x) * TILE > VIEW_MAX_W + w * 2 || Math.abs(p.y - q.y) * TILE > VIEW_MAX_H + h * 2, `${p.x} / ${q.x}`).toBe(true); // prettier-ignore
  });
});

describe("lớp đồ bày", () => {
  const k = (msg: TheCucMsg, o: Partial<DoBayKhung> = {}): DoBayKhung => ({ msg, mapId: "lac_ha", now: KHUNG_MS, deltaMs: DO_BAY_HIEN_MS, depth: 900, thap: false, itDong: false, ...o }); // prettier-ignore
  const le = CHO_DAT["le_hoi:lac_ha"]!;

  it("lễ hội: đủ vật và quầng đèn, độ sâu đúng lớp, hiện dần rồi mờ dần, hết thì trả bộ nhớ", async () => {
    const { scene, taiGia, kho, ims, o, nap } = canhGia();
    const l = new DoBay(scene, taiGia);
    l.step(k(null));
    expect(nap).toHaveLength(0);
    l.step(k(tin("le_hoi")));
    expect(ims.size).toBe(0);
    await doi();
    l.step(k(tin("le_hoi"), { deltaMs: DO_BAY_HIEN_MS / 2 }));
    expect(ims.size).toBe(le.vat.length + le.quang.length);
    const thap = o("the-cuc:thap-den")[0]!;
    expect([thap.x, thap.y, thap.Depth, thap.Scale, thap.Alpha]).toEqual([47.9 * TILE, 50.6 * TILE, 50.6 * TILE, 2, 0.5]); // prettier-ignore
    expect(o("the-cuc:hoa-dang")[0]!.Depth).toBe(DO_BAY_NUOC);
    expect(o("the-cuc:thien-dang")[0]!.Depth).toBeLessThan(900);
    const q = o(QUANG_KEY)[0]!;
    expect([q.BlendMode, q.Depth > 900 && q.Depth < 900.5, q.Alpha < 0.3]).toEqual([
      "ADD",
      true,
      true,
    ]);
    expect([DO_BAY_NUOC > PHU_DAT_DEPTH, DO_BAY_NUOC < -4.5, DO_BAY_DAT < -7]).toEqual([true, true, true]); // prettier-ignore
    l.step(k(tin("le_hoi")));
    expect(thap.Alpha).toBe(1);
    l.step(k(null, { deltaMs: DO_BAY_HIEN_MS / 2 }));
    expect(thap.Alpha).toBe(0.5);
    l.step(k(null));
    expect([ims.size, kho.size]).toEqual([0, 0]);
  });

  it("chạy khung và đung đưa; giảm chuyển động hoặc bậc Thấp thì đứng yên; bậc Thấp không có quầng, một khung mỗi tờ", async () => {
    const { scene, taiGia, o, nap, kho } = canhGia();
    const l = new DoBay(scene, taiGia);
    l.step(k(tin("le_hoi")));
    await doi();
    l.step(k(tin("le_hoi")));
    const khung = () => new Set(o("the-cuc:co-hoi").map((i) => i.frame.name)).size;
    const yDat = new Set(le.vat.map((d) => d.y * TILE));
    const troi = () => o("the-cuc:thien-dang").some((i) => !yDat.has(i.y));
    expect([khung() > 1, troi()]).toEqual([true, true]);
    l.step(k(tin("le_hoi"), { itDong: true }));
    expect([khung(), troi(), o(QUANG_KEY).length]).toEqual([1, false, le.quang.length]);
    l.step(k(tin("le_hoi"), { thap: true }));
    await doi();
    l.step(k(tin("le_hoi"), { thap: true }));
    expect(nap.at(-1)!.pick).toEqual([0]);
    expect([o(QUANG_KEY).length, khung(), o(khoaTo("co-hoi", true)).length]).toEqual([0, 1, 4]);
    expect([...kho].every((t) => t.endsWith(":nhe"))).toBe(true);
  });

  it("chuyển thẳng từ thú triều sang lễ hội: đồ cũ mờ hết rồi mới dựng đồ mới; đóng lúc đang tải thì không để sót tờ", async () => {
    const { scene, taiGia, o, kho } = canhGia();
    const l = new DoBay(scene, taiGia);
    l.step(k(tin("thu_trieu")));
    await doi();
    l.step(k(tin("thu_trieu")));
    expect([o("the-cuc:phong-hoa-dai").length, o("the-cuc:dau-chan")[0]!.Depth, o(QUANG_KEY).length]).toEqual([1, DO_BAY_DAT, 0]); // prettier-ignore
    l.step(k(tin("le_hoi"), { deltaMs: 1 }));
    expect([o("the-cuc:phong-hoa-dai").length, kho.has(khoaTo("day-den", false))]).toEqual([1, false]); // prettier-ignore
    l.step(k(tin("le_hoi")));
    expect(o("the-cuc:")).toEqual([]);
    l.destroy();
    await doi();
    expect(kho.size).toBe(0);
  });
});
