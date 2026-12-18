import { describe, expect, it } from "vitest";
import { noiDungCheoViolations } from "./noi-dung-cheo";
import type { NpcDef } from "./npcs";
import type { QuestDef } from "./quests";

/** NPC tối thiểu hợp lệ (đủ trường bắt buộc của NpcDef). */
function npc(id: string, over: Partial<NpcDef> = {}): NpcDef {
  return {
    id,
    name: `Tên ${id}`,
    title: "Trạm",
    x: 0,
    y: 0,
    dialog: ["Chào đạo hữu."],
    color: 0,
    ...over,
  };
}

/** Nhiệm vụ tối thiểu hợp lệ (đủ trường bắt buộc của QuestDef). */
function quest(id: string, over: Partial<QuestDef> = {}): QuestDef {
  return {
    id,
    title: `Nhiệm vụ ${id}`,
    giver: "truong_tran",
    desc: "Mô tả.",
    steps: [],
    rewards: { exp: 10 },
    talk: { offer: ["A"], progress: ["B"], complete: ["C"] },
    ...over,
  };
}

describe("noiDungCheoViolations — dữ liệu thật", () => {
  it("bảng thật (NPCS / QUESTS) KHÔNG vi phạm luật nền (rỗng)", () => {
    expect(noiDungCheoViolations()).toEqual([]);
  });
});

describe("noiDungCheoViolations — răng từng luật với bảng hỏng", () => {
  it("luật 1: nhiệm vụ giver trỏ NPC KHÔNG thật → báo đúng id nhiệm vụ + tên giver", () => {
    const quests = [quest("viec_loyen", { giver: "nguo_khong_co" })];
    const errs = noiDungCheoViolations([npc("truong_tran")], quests);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("viec_loyen");
    expect(errs[0]).toContain("nguo_khong_co");
  });

  it("luật 2: bước talk trỏ NPC KHÔNG thật → báo đúng id nhiệm vụ + npcId", () => {
    const quests = [quest("viec_noi", { steps: [{ kind: "talk", npcId: "ma_khong_co" }] })];
    const errs = noiDungCheoViolations([npc("truong_tran")], quests);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("viec_noi");
    expect(errs[0]).toContain("ma_khong_co");
  });

  it("luật 3: NPC dialog rỗng → báo đúng id NPC", () => {
    const npcs = [npc("cam", { dialog: [] })];
    const errs = noiDungCheoViolations(npcs, []);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("cam");
  });

  it("bảng tối thiểu hợp lệ → KHÔNG lỗi (không dương tính giả)", () => {
    // Bao gồm `truong_tran` (giver mặc định của quest()) để bảng hợp lệ thực sự KHÔNG lỗi.
    const npcs = [npc("a"), npc("b"), npc("truong_tran")];
    const quests = [
      quest("q1", { steps: [{ kind: "talk", npcId: "a" }] }),
      quest("q2", { steps: [{ kind: "kill", monster: "tho", count: 1 }] }),
    ];
    expect(noiDungCheoViolations(npcs, quests)).toEqual([]);
  });

  it("đều bắt được: giver sai + talk sai + dialog rỗng → 3 lỗi riêng", () => {
    // Bao gồm `truong_tran` (giver mặc định của quest()) để ONLY các lỗi cố ý mới phát sinh.
    const npcs = [npc("a"), npc("truong_tran"), npc("cua", { dialog: [] })];
    const quests = [
      quest("q1", { giver: "khong_co" }),
      quest("q2", { steps: [{ kind: "talk", npcId: "loat_i" }] }),
    ];
    const errs = noiDungCheoViolations(npcs, quests);
    expect(errs).toHaveLength(3);
    expect(errs.some((e) => e.includes("q1") && e.includes("khong_co"))).toBe(true);
    expect(errs.some((e) => e.includes("q2") && e.includes("loat_i"))).toBe(true);
    expect(errs.some((e) => e.includes("cua"))).toBe(true);
  });
});
