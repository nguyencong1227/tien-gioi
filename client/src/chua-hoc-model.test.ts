// Mục gập "Chưa học" (A giao 02/01/2027, Refs #3879): danh sách chiêu chưa học + nơi lấy kinh quyển. Thuần, đọc dữ liệu thật của `shared/`.
import { LEARNABLE_SKILLS, SHOPS, bookIdOf } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { SOURCE_SHOWN, bookSources, sourceLine, unlearnedRows } from "./chua-hoc-model";

const none = new Set<string>();
const NEWBIE = { realm: 1, tier: 1 };

describe("unlearnedRows", () => {
  it("không học gì: đủ MỌI chiêu học được, mỗi chiêu một hàng", () => {
    const rows = unlearnedRows(none, NEWBIE);
    expect(rows).toHaveLength(LEARNABLE_SKILLS.length);
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  });

  it("chiêu đã học không còn trong danh sách", () => {
    const [a, b] = LEARNABLE_SKILLS;
    const rows = unlearnedRows(new Set([a.id, b.id]), NEWBIE);
    expect(rows).toHaveLength(LEARNABLE_SKILLS.length - 2);
    expect(rows.some((r) => r.id === a.id || r.id === b.id)).toBe(false);
  });

  it("học hết thì danh sách rỗng (mục gập tự ẩn)", () => {
    expect(unlearnedRows(new Set(LEARNABLE_SKILLS.map((d) => d.id)), NEWBIE)).toEqual([]);
  });

  it("chiêu đủ cảnh giới lên trước; chiêu thiếu có câu 'Cần đạt ...', chiêu đủ không có", () => {
    const rows = unlearnedRows(none, NEWBIE);
    const firstLocked = rows.findIndex((r) => !r.reachable);
    expect(firstLocked).toBeGreaterThan(0);
    expect(rows.slice(0, firstLocked).every((r) => r.reachable && r.need === null)).toBe(true);
    expect(
      rows.slice(firstLocked).every((r) => !r.reachable && /^Cần đạt /.test(r.need ?? "")),
    ).toBe(true);
  });

  it("nhóm chưa đủ cảnh giới xếp theo bậc yêu cầu tăng dần", () => {
    const rows = unlearnedRows(none, NEWBIE);
    const req = (id: string) => {
      const d = LEARNABLE_SKILLS.find((x) => x.id === id)!;
      return d.reqRealm * 100 + d.reqTier;
    };
    const locked = rows.filter((r) => !r.reachable).map((r) => req(r.id));
    expect(locked).toEqual([...locked].sort((x, y) => x - y));
  });

  it("lên cảnh giới thì chiêu chuyển từ 'thiếu' sang 'học được ngay'", () => {
    const low = unlearnedRows(none, { realm: 1, tier: 1 }).filter((r) => r.reachable).length;
    const high = unlearnedRows(none, { realm: 4, tier: 9 }).filter((r) => r.reachable).length;
    expect(high).toBeGreaterThan(low);
  });
});

describe("bookSources / sourceLine", () => {
  it("MỌI chiêu học được đều tra ra ít nhất một nơi lấy (không có sách 'mồ côi')", () => {
    for (const d of LEARNABLE_SKILLS) {
      expect(bookSources(bookIdOf(d.id)).length, d.id).toBeGreaterThan(0);
      expect(sourceLine(d.id), d.id).not.toBe("");
    }
  });

  it("sách bán ở cửa hàng: câu 'Bán ở <NPC>' đứng TRƯỚC câu quái rơi", () => {
    const shopBook = SHOPS.flatMap((s) => s.itemIds).find((id) => id.startsWith("kinh_"));
    expect(shopBook).toBeDefined();
    const src = bookSources(shopBook!);
    expect(src[0]).toMatch(/^Bán ở /);
    const firstDrop = src.findIndex((t) => t.startsWith("Rơi từ "));
    if (firstDrop >= 0)
      expect(src.slice(0, firstDrop).every((t) => t.startsWith("Bán ở "))).toBe(true);
  });

  it("sách chỉ rơi từ quái: câu 'Rơi từ <quái> · <bản đồ>', không lộ id thô", () => {
    const shopIds = new Set(SHOPS.flatMap((s) => s.itemIds));
    const def = LEARNABLE_SKILLS.find((d) => !shopIds.has(bookIdOf(d.id)))!;
    const src = bookSources(bookIdOf(def.id));
    expect(src.length).toBeGreaterThan(0);
    for (const t of src) {
      expect(t).toMatch(/^Rơi từ .+ · .+$/);
      expect(t).not.toMatch(/undefined|\[object/);
    }
  });

  it("dòng nguồn chỉ ghi SOURCE_SHOWN nơi, phần dư gộp 'và N nơi khác'", () => {
    const many = LEARNABLE_SKILLS.find((d) => bookSources(bookIdOf(d.id)).length > SOURCE_SHOWN);
    expect(many).toBeDefined();
    const total = bookSources(bookIdOf(many!.id)).length;
    const line = sourceLine(many!.id);
    expect(line).toContain(`và ${total - SOURCE_SHOWN} nơi khác`);
    expect(line.split("; ")).toHaveLength(SOURCE_SHOWN + 1);
    const few = LEARNABLE_SKILLS.find((d) => bookSources(bookIdOf(d.id)).length <= SOURCE_SHOWN)!;
    expect(sourceLine(few.id)).not.toContain("nơi khác");
  });

  it("id lạ: không ném lỗi, trả rỗng", () => {
    expect(bookSources("kinh_khong_co")).toEqual([]);
    expect(sourceLine("constructor")).toBe("");
  });
});
