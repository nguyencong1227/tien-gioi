// Canh dự báo bộ nhớ quái nhiều khung theo bậc đồ hoạ (#2744): hàm thuần + dữ liệu thật của repo. Xem `motion-budget.ts` (hai cách tính: cộng dồn / theo bản đồ).
import { describe, expect, it } from "vitest";
import { CLOSED_MAPS, MONSTERS, WORLD_BOSS_SCHEDULE } from "@tien-gioi/shared";
import { QUAI_KHUNG } from "./quai-khung/gen-quai.mjs";
import { TONG_KHUNG } from "./quai-khung/dong-tac.mjs";
import {
  MOTION_PACK_OVERHEAD,
  MOTION_TIERS,
  currentProjection,
  drawnSpecies,
  formatProjection,
  fullProjection,
  mapKinds,
  motionProjection,
  summonedBy,
  speciesBytes,
} from "./motion-budget";
import { MOTION_PACKS } from "../src/gfx/anim/mon-motion-pack";

const BASE = { mid: 40, high: 50, ultra: 60 };
const LIM = { mid: 80, high: 256, ultra: 512 };

describe("motion-budget: hàm thuần", () => {
  it("bản đồ chưa mở cổng (`CLOSED_MAPS`) cũng có loài: đóng gói và cân ngân sách trước khi mở (#3434)", () => {
    const k = new Map(mapKinds().map((m) => [m.id, m.kinds]));
    expect(CLOSED_MAPS.length).toBeGreaterThan(0);
    for (const m of CLOSED_MAPS)
      for (const id of Object.keys(m.monsterCap ?? {})) expect(k.get(m.id), m.id).toContain(id);
  });

  it("speciesBytes = khung x w x h x 4 x hệ số đóng gói (làm tròn lên)", () => {
    expect(speciesBytes({ id: "a", w: 32, h: 48, frames: 39 }, 1)).toBe(39 * 32 * 48 * 4);
    expect(speciesBytes({ id: "a", w: 32, h: 48, frames: 39 }, 1.5)).toBe(
      Math.ceil(39 * 32 * 48 * 4 * 1.5),
    );
    expect(speciesBytes({ id: "a", w: 10, h: 10, frames: 1 })).toBe(
      Math.ceil(400 * MOTION_PACK_OVERHEAD),
    );
  });

  it("cộng dồn = MỌI loài (kể cả loài không nằm bản đồ nào); theo bản đồ = bản đồ nặng nhất chỉ gồm loài nó có", () => {
    const species = [
      { id: "a", w: 256, h: 256, frames: 16 }, // 4 MB thô
      { id: "b", w: 256, h: 256, frames: 8 }, // 2 MB
      { id: "c", w: 256, h: 256, frames: 4 }, // 1 MB, không bản đồ nào
    ];
    const maps = [
      { id: "m1", kinds: ["a", "x_khong_ve"] },
      { id: "m2", kinds: ["a", "b"] },
    ];
    const p = motionProjection({ species, maps, baseMb: BASE, limitsMb: LIM, overhead: 1 });
    expect(p.speciesCount).toBe(3);
    expect(p.rawMb).toBe(7);
    expect(p.worstMap).toEqual({ id: "m2", mb: 6, speciesCount: 2 });
    expect(p.tiers.mid.cumulativeMb).toBe(7);
    expect(p.tiers.mid.cumulativeTotalMb).toBe(47);
    expect(p.tiers.mid.perMapMb).toBe(6);
    expect(p.tiers.mid.perMapTotalMb).toBe(46);
    expect(Object.keys(p.tiers)).toEqual(["mid", "high", "ultra"]); // bậc Thấp KHÔNG có: giữ đường cũ, 0 byte nhiều khung
  });

  it("đúng ngưỡng thì ĐẠT, hơn một chút thì VƯỢT; mỗi cách tính một kết quả riêng", () => {
    const one = (mb: number) => [{ id: "a", w: 512, h: 512, frames: mb }]; // mỗi khung 1 MB thô
    const maps = [{ id: "m", kinds: ["a"] }];
    const at = motionProjection({
      species: one(40),
      maps,
      baseMb: BASE,
      limitsMb: LIM,
      overhead: 1,
    });
    expect(at.tiers.mid.cumulativeTotalMb).toBe(80);
    expect(at.tiers.mid.cumulativeOk).toBe(true);
    const over = motionProjection({
      species: one(41),
      maps,
      baseMb: BASE,
      limitsMb: LIM,
      overhead: 1,
    });
    expect(over.tiers.mid.cumulativeOk).toBe(false);
    expect(over.tiers.mid.perMapOk).toBe(false); // cùng một loài ở đúng một bản đồ
    expect(over.tiers.high.cumulativeOk).toBe(true);
    // nhiều bản đồ nhẹ: theo bản đồ đạt dù cộng dồn vượt
    const many = Array.from({ length: 50 }, (_, i) => ({ id: `s${i}`, w: 512, h: 512, frames: 1 }));
    const mapsMany = many.map((s, i) => ({ id: `m${i}`, kinds: [s.id] }));
    const q = motionProjection({
      species: many,
      maps: mapsMany,
      baseMb: BASE,
      limitsMb: LIM,
      overhead: 1,
    });
    expect(q.tiers.mid.cumulativeOk).toBe(false); // 40 + 50 = 90 > 80
    expect(q.tiers.mid.perMapOk).toBe(true); // 40 + 1
  });

  it("không có loài hoặc bản đồ: không ném lỗi, thêm 0 MB", () => {
    const p = motionProjection({ species: [], maps: [], baseMb: BASE, limitsMb: LIM });
    expect(p.worstMap).toBeNull();
    expect(p.tiers.mid.cumulativeTotalMb).toBe(BASE.mid);
    expect(p.tiers.mid.cumulativeOk && p.tiers.mid.perMapOk).toBe(true);
  });

  it("hệ số đóng gói lớn hơn thì số lớn hơn", () => {
    const species = [{ id: "a", w: 100, h: 100, frames: 39 }];
    const maps = [{ id: "m", kinds: ["a"] }];
    const lo = motionProjection({ species, maps, baseMb: BASE, limitsMb: LIM, overhead: 1 });
    const hi = motionProjection({ species, maps, baseMb: BASE, limitsMb: LIM, overhead: 2 });
    expect(hi.tiers.mid.cumulativeMb).toBeGreaterThan(lo.tiers.mid.cumulativeMb);
  });

  it("formatProjection in đủ ba bậc, dạng văn bản và Markdown", () => {
    const p = motionProjection({
      species: [{ id: "a", w: 64, h: 64, frames: 39 }],
      maps: [{ id: "m", kinds: ["a"] }],
      baseMb: BASE,
      limitsMb: LIM,
    });
    const txt = formatProjection(p);
    const md = formatProjection(p, true);
    for (const t of MOTION_TIERS) {
      expect(txt).toContain(t);
      expect(md).toContain(`| ${t} |`);
    }
    expect(md).toContain("|---|");
  });
});

describe("motion-budget: dữ liệu thật của repo", () => {
  it("mọi loài đã vẽ nhiều khung đều là loài có trong game, cỡ khung hợp lệ", () => {
    // Hàn Giao Lĩnh (mục 127): 5 quái thường (#3478 PR 1) + 5 trùm (#3478 PR 2) ĐÃ có dữ liệu trong `MONSTERS` nên đã gỡ khỏi danh sách chờ; hai giao con (mục 132) có hình trước, còn chờ dữ liệu; Độc Giác Trùng, Xương Rồng Tinh, Quỷ Diện Chu, Sa Giác Xà, Hủ Cốt Thứu (Mê Hạt Hoang, mục 134, đã duyệt) cũng vậy. Dữ liệu vào `MONSTERS` thì gỡ id khỏi đây và chạy `quai-khung:dong-goi`.
    const choDuLieu: string[] = [
      "tieu_han_giao",
      "thanh_lan_giao",
      "doc_giac_trung",
      "xuong_rong_tinh",
      "quy_dien_chu",
      "sa_giac_xa",
      "hu_cot_thuu",
    ];
    const ids = new Set(MONSTERS.map((m) => m.id));
    expect(
      choDuLieu.filter((id) => ids.has(id) || !(id in QUAI_KHUNG)),
      "đã có dữ liệu (hoặc không còn hình): gỡ khỏi danh sách chờ rồi đóng gói",
    ).toEqual([]);
    for (const id of choDuLieu) ids.add(id);
    for (const [id, v] of Object.entries(QUAI_KHUNG as Record<string, { w: number; h: number }>)) {
      expect(ids.has(id), `${id} có bản nhiều khung nhưng không có trong MONSTERS`).toBe(true);
      expect(v.w).toBeGreaterThan(0);
      expect(v.h).toBeGreaterThan(0);
    }
  });

  it("drawnSpecies: mỗi loài TONG_KHUNG khung, không đếm lại loài đã có gói thật; mapKinds phủ bản đồ thường + bí cảnh", () => {
    const d = drawnSpecies();
    const packed = MOTION_PACKS.flatMap((p) => p.kinds);
    expect(d.length + packed.length).toBeGreaterThan(50);
    expect(d.filter((s) => packed.includes(s.id))).toEqual([]);
    for (const s of d) expect(s.frames).toBe(TONG_KHUNG);
    const maps = mapKinds().map((m) => m.id);
    expect(maps).toContain("lac_ha");
    expect(maps.length).toBeGreaterThanOrEqual(15);
  });

  it("mapKinds gồm quái con do trùm triệu hồi (không sinh ngoài hoang) và trùm thế giới theo lịch (A, review #2748)", () => {
    expect(summonedBy("mang")).toContain("ran_con");
    expect(summonedBy("khong_phai_trum")).toEqual([]);
    const maps = mapKinds();
    const withMang = maps.filter((m) => m.kinds.includes("mang"));
    expect(withMang.length).toBeGreaterThan(0);
    for (const m of withMang)
      expect(m.kinds, `${m.id} có trùm mang mà thiếu ran_con`).toContain("ran_con");
    for (const slot of WORLD_BOSS_SCHEDULE) {
      const m = maps.find((x) => x.id === slot.mapId);
      expect(m, `bản đồ ${slot.mapId} của trùm thế giới ${slot.boss}`).toBeDefined();
      expect(m!.kinds).toContain(slot.boss);
      for (const add of summonedBy(slot.boss)) expect(m!.kinds).toContain(add);
    }
  });

  it("trùm thế giới theo lịch được cộng vào ĐÚNG bản đồ của lịch (lịch giả: bản đồ mà trùm không sinh thường), kèm quái con của nó", () => {
    const base = mapKinds([]).find((m) => m.id === "lac_ha")!;
    expect(base.kinds).not.toContain("thien_han_vuong");
    const withSlot = mapKinds([{ boss: "thien_han_vuong", mapId: "lac_ha" }]).find(
      (m) => m.id === "lac_ha",
    )!;
    expect(withSlot.kinds).toContain("thien_han_vuong");
    expect(withSlot.kinds).toContain("han_lang"); // quái con triệu hồi của nó
    const other = mapKinds([{ boss: "thien_han_vuong", mapId: "lac_ha" }]).find(
      (m) => m.id === "hac_phong",
    )!;
    expect(other.kinds).not.toContain("thien_han_vuong");
  });

  it("THEO BẢN ĐỒ: ca xấu nhất (kể cả khi vẽ nốt mọi loài, ước) vẫn nằm trong ngân sách ở MỌI bậc: đỏ nếu một bản đồ đơn lẻ đã vượt (khi đó A phải chốt trước khi tick thêm)", () => {
    for (const p of [currentProjection(), fullProjection()]) {
      for (const t of MOTION_TIERS) {
        const r = p.tiers[t];
        expect(
          r.perMapOk,
          `bậc ${t}: ${r.baseMb} MB hiện có + bản đồ nặng nhất ${p.worstMap?.id} ${r.perMapMb} MB = ${r.perMapTotalMb} MB > ${r.limitMb} MB`,
        ).toBe(true);
      }
    }
  }, 30_000); // lần đầu cân mọi gói mất 6 giây khi máy bận

  it("CỘNG DỒN (client KHÔNG gỡ texture): bậc Cao và Rất cao đạt kể cả khi vẽ nốt mọi loài; bậc Vừa là chỗ chật (số ở báo cáo, A chốt cách xử lý)", () => {
    const f = fullProjection();
    expect(f.tiers.high.cumulativeOk).toBe(true);
    expect(f.tiers.ultra.cumulativeOk).toBe(true);
    // Bậc Vừa: ghi số để người đọc CI thấy (không đỏ: việc xử lý do A chốt ở #2744)
    const mid = f.tiers.mid;
    if (!mid.cumulativeOk)
      console.warn(
        `[quai-khung] bậc Vừa cộng dồn mọi loài: ${mid.cumulativeTotalMb} MB > ${mid.limitMb} MB (hiện có ${mid.baseMb} + ${mid.cumulativeMb}); theo bản đồ chỉ ${mid.perMapTotalMb} MB`,
      );
  });
});
