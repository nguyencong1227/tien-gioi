// Hà lão (`duoc_su`, NPC-02) là NỮ (QUYET_DINH_M3 mục 89, 21/12/2026: "giữ chân dung bà lão, sửa lời thoại thành nữ"; issue #2373, từ điển xưng hô ở
// `docs/TU_DIEN_TIEN_GIOI.md`). Test này canh LỜI: bà tự xưng "lão thân" (không "lão phu", không "lão" trơn như nam), lời NPC khác nói về bà dùng "bà ấy" (không "ông ấy").
// Chỉ canh chữ; id, chỉ số, phần thưởng, thứ tự nhiệm vụ không đổi (các test dữ liệu khác giữ).
import { describe, expect, it } from "vitest";
import { NPC_BY_ID } from "./npcs";
import { QUESTS } from "./quests";

const ID = "duoc_su";
/** Đại từ NAM không được dùng cho Hà lão. */
// (\b của JS không hiểu chữ có dấu: "lông" khớp nhầm "ông": dùng lookaround theo Unicode)
const MALE = /lão phu|(?<!\p{L})(?:ông ấy|ông|ngài|hắn)(?!\p{L})/iu;
/** "lão" tự xưng mà không phải "lão thân" (và không phải danh xưng "Lão dược sư"). */
const BARE_LAO =
  /(?<![A-Za-zÀ-ỹ])[Ll]ão(?!\s+(?:thân|dược|đan|phù|nhân|bà|Đò|tổ|Tổ))(?![A-Za-zÀ-ỹ])/u;

/** Mọi dòng lời của một nhiệm vụ (mô tả + chào / tiến độ / trả). */
function linesOf(q: (typeof QUESTS)[number]): string[] {
  const t = (q as { talk?: { offer?: string[]; progress?: string[]; complete?: string[] } }).talk;
  return [q.desc, ...(t?.offer ?? []), ...(t?.progress ?? []), ...(t?.complete ?? [])];
}

describe("Hà lão là NỮ: lời của bà (#2373, mục 89)", () => {
  const npc = NPC_BY_ID[ID]!;

  it("NPC đúng người: id duoc_su, tên Hà lão (không đổi id / tên / chức danh)", () => {
    expect(npc.name).toBe("Hà lão");
    expect(npc.title).toBe("Lão dược sư");
  });

  it("lời thoại bình thường của bà: không đại từ nam, có xưng 'lão thân', không 'lão' trơn", () => {
    for (const line of npc.dialog) {
      expect(line, line).not.toMatch(MALE);
      expect(line, line).not.toMatch(BARE_LAO);
    }
    expect(npc.dialog.some((l) => l.includes("lão thân"))).toBe(true);
  });

  it("lời nhiệm vụ DO bà giao (chào / tiến độ / trả): không đại từ nam, không 'lão' trơn, có 'lão thân'", () => {
    const mine = QUESTS.filter((q) => q.giver === ID);
    expect(mine.length).toBeGreaterThanOrEqual(3); // tinh_toa, nanh_soi_ren_kiem (mục 173) và việc phụ lông thỏ
    let thân = 0;
    for (const q of mine)
      for (const line of linesOf(q).slice(1)) {
        expect(line, `${q.id}: ${line}`).not.toMatch(MALE);
        expect(line, `${q.id}: ${line}`).not.toMatch(BARE_LAO);
        if (line.includes("lão thân")) thân++;
      }
    expect(thân).toBeGreaterThanOrEqual(5);
  });

  it("lời NPC KHÁC nói về Hà lão: không gọi bà bằng 'ông' (dùng 'bà ấy')", () => {
    let nhacToi = 0;
    for (const q of QUESTS)
      for (const line of linesOf(q))
        if (line.includes("Hà lão")) {
          nhacToi++;
          expect(line, `${q.id}: ${line}`).not.toMatch(/(?<!\p{L})ông(?!\p{L})/iu);
        }
    expect(nhacToi).toBeGreaterThanOrEqual(5);
    // câu chỉ đường ở nhiệm vụ nhập môn đã đổi sang "bà ấy"
    const intro = QUESTS.flatMap(linesOf).find((l) => l.includes("Đi gặp Hà lão"));
    expect(intro).toContain("bà ấy sẽ chỉ cho ngươi");
  });
});
