// Bộ chiêu ĐÚNG BẬC của bot quest-walk (#1757): chọn từ `LEARNABLE_SKILLS`, xếp vào đúng ô 2-5 đã mở, bấm theo hồi chiêu / tầm / linh lực.
// Lỗi cũ cần canh: bot nạp bốn chiêu Luyện Khí cố định và gửi `cast {slot: 1}` (ô 1 là Kiếm chém: máy chủ bỏ qua vì `slotOpen(1)` sai),
// nên ở Hóa Thần trở lên chỉ có đúng một chiêu Luyện Khí chạy thật.
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client } from "colyseus.js";
import { describe, expect, it } from "vitest";
import {
  LEARNABLE_SLOTS,
  SKILL_BY_ID,
  skillMpCost,
  slotOpen,
  QUEST_BY_ID,
  type QuestDef,
  type SkillDef,
  type SkillSlot,
} from "@tien-gioi/shared";
import {
  BOT_SKILL_LEVEL,
  botKitStats,
  buildBotKit,
  pickKitCast,
  walkSingleQuest,
  type BotKitSlot,
} from "./quest-walk";
import { defineRooms } from "../src/rooms/WorldRoom";
import { freePort } from "../src/test-port";
import { assertNotProd } from "./assert-not-prod";

const SHAPES_OK = new Set(["cone", "line", "fan", "nova", "bolt", "chain"]);

describe("quest-walk: buildBotKit (bộ chiêu đúng bậc)", () => {
  it("cảnh giới thấp hơn Luyện Khí: chưa có ô nào mở nên bộ chiêu rỗng", () => {
    const k = buildBotKit(0);
    expect(k.plan).toEqual([]);
    expect(k.book.slots).toEqual(["", "", "", ""]);
    expect(k.book.learned).toEqual({});
  });

  it("số ô dùng được tăng theo cảnh giới đúng bảng mở ô (Luyện Khí 1, Trúc Cơ 2, Kim Đan 3, Nguyên Anh trở lên 4)", () => {
    const want: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 4, 9: 4 };
    for (const [realm, n] of Object.entries(want)) {
      expect(buildBotKit(Number(realm)).plan.length, `cảnh giới ${realm}`).toBe(n);
    }
  });

  it("mọi ô gắn chiêu ĐÚNG ô máy chủ nhận (2-5, KHÔNG BAO GIỜ ô 1), ô đã mở, sổ chiêu khớp kế hoạch", () => {
    for (let realm = 0; realm <= 9; realm++) {
      const { book, plan } = buildBotKit(realm);
      plan.forEach((k, i) => {
        expect(LEARNABLE_SLOTS as readonly number[], `cảnh giới ${realm}`).toContain(k.slot);
        expect(k.slot, `cảnh giới ${realm}`).toBe(LEARNABLE_SLOTS[i]);
        expect(slotOpen(k.slot, realm), `cảnh giới ${realm} ô ${k.slot}`).toBe(true);
        expect(book.slots[i]).toBe(k.id);
        expect(book.learned[k.id]).toBe(BOT_SKILL_LEVEL);
      });
      // ô không có trong kế hoạch phải trống
      for (let i = plan.length; i < 4; i++) expect(book.slots[i]).toBe("");
      expect(Object.keys(book.learned).sort()).toEqual(plan.map((k) => k.id).sort());
    }
  });

  it("chỉ chọn chiêu gây sát thương hướng được, đã học được ở cảnh giới đó, không trùng, tầm và linh lực hợp lý", () => {
    for (let realm = 1; realm <= 9; realm++) {
      const { plan } = buildBotKit(realm);
      expect(new Set(plan.map((k) => k.id)).size).toBe(plan.length);
      for (const k of plan) {
        const d = SKILL_BY_ID[k.id]!;
        expect(d, k.id).toBeDefined();
        expect(d.reqRealm, `${k.id} ở cảnh giới ${realm}`).toBeLessThanOrEqual(realm);
        expect(d.mult, k.id).toBeGreaterThan(0);
        expect(SHAPES_OK.has(d.shape), `${k.id}: hình ${d.shape}`).toBe(true);
        expect(k.range).toBeGreaterThanOrEqual(60);
        expect(k.range).toBeLessThanOrEqual(260);
        expect(k.cooldownMs).toBeGreaterThan(0);
        expect(k.mpPct).toBeLessThanOrEqual(0.3);
      }
    }
  });

  it("ô đứng trước mạnh hơn ô sau (hệ số công x số tia / hồi chiêu giảm dần)", () => {
    const score = (k: BotKitSlot) => {
      const d = SKILL_BY_ID[k.id]!;
      return (d.mult * Math.max(1, d.count ?? 1)) / k.cooldownMs;
    };
    for (let realm = 2; realm <= 9; realm++) {
      const { plan } = buildBotKit(realm);
      for (let i = 1; i < plan.length; i++) {
        expect(score(plan[i - 1]!), `cảnh giới ${realm} ô ${plan[i]!.slot}`).toBeGreaterThanOrEqual(
          score(plan[i]!),
        );
      }
    }
  });

  it("từ Nguyên Anh trở lên bộ chiêu KHÔNG còn là bốn chiêu Luyện Khí cũ (hồi quy lỗi nạp cố định)", () => {
    const old = ["hoa_van_kiem", "thanh_tung_phi_cham", "van_thach_tran"];
    const ids = buildBotKit(5).plan.map((k) => k.id);
    expect(ids.filter((id) => old.includes(id))).toEqual([]);
  });
});

describe("quest-walk: pickKitCast (chọn ô bấm)", () => {
  const plan: BotKitSlot[] = [
    { slot: 2, id: "a", range: 200, cooldownMs: 3000, mpPct: 0.1 },
    { slot: 3, id: "b", range: 100, cooldownMs: 2000, mpPct: 0.1 },
    { slot: 4, id: "c", range: 200, cooldownMs: 1000, mpPct: 0.3 },
  ];
  const ready = (m: Record<number, number> = {}) =>
    new Map<number, number>(Object.entries(m).map(([k, v]) => [Number(k), v]));

  it("tất cả sẵn sàng: chọn ô đứng đầu kế hoạch", () => {
    expect(pickKitCast(plan, ready(), 1000, 50, 1000, 1000)?.slot).toBe(2);
  });

  it("ô đầu còn hồi chiêu: nhảy sang ô kế; hết hồi chiêu đúng mốc thì dùng lại", () => {
    const r = ready({ 2: 5000 });
    expect(pickKitCast(plan, r, 4999, 50, 1000, 1000)?.slot).toBe(3);
    expect(pickKitCast(plan, r, 5000, 50, 1000, 1000)?.slot).toBe(2);
  });

  it("quái ngoài tầm của ô thì bỏ ô đó, ô tầm xa hơn vẫn dùng được", () => {
    const r = ready({ 2: 1e9 });
    expect(pickKitCast(plan, r, 0, 150, 1000, 1000)?.slot).toBe(4); // ô 3 tầm 100 không với tới
    expect(pickKitCast(plan, r, 0, 100, 1000, 1000)?.slot).toBe(3);
  });

  it("thiếu linh lực thì bỏ ô đắt, vẫn dùng ô rẻ; hết sạch thì null", () => {
    const r = ready({ 2: 1e9, 3: 1e9 });
    const cost = skillMpCost({ mpPct: 0.3 }, 1000); // 300
    expect(pickKitCast(plan, r, 0, 50, cost - 1, 1000)).toBeNull();
    expect(pickKitCast(plan, r, 0, 50, cost, 1000)?.slot).toBe(4);
  });

  it("không có ô nào dùng được thì null; kế hoạch rỗng thì null", () => {
    expect(pickKitCast(plan, ready({ 2: 9, 3: 9, 4: 9 }), 0, 50, 1000, 1000)).toBeNull();
    expect(pickKitCast([], ready(), 0, 0, 1000, 1000)).toBeNull();
  });

  it("ô trả về luôn là ô máy chủ nhận (SkillSlot)", () => {
    const k = pickKitCast(buildBotKit(5).plan, ready(), 0, 10, 1400, 1400);
    expect(k).not.toBeNull();
    expect((LEARNABLE_SLOTS as readonly number[]).includes(k!.slot as SkillSlot)).toBe(true);
  });
});

describe("quest-walk: buildBotKit với bảng chiêu giả (lọc hình / tầm / cảnh giới)", () => {
  const mk = (id: string, over: Partial<SkillDef>): SkillDef =>
    ({
      id,
      name: id,
      shape: "cone",
      cooldown: 2000,
      mpPct: 0.1,
      range: 150,
      mult: 2,
      reqRealm: 1,
      reqTier: 0,
      effects: [],
      ...over,
    }) as SkillDef;

  it("bỏ chiêu hình không ngắm được dù hệ số công rất cao (ground / zone / trap / self / dash / totem / aura)", () => {
    const bad = ["ground", "zone", "trap", "self", "dash", "totem", "aura"].map((shape) =>
      mk(`bad_${shape}`, { shape: shape as SkillDef["shape"], mult: 99 }),
    );
    const good = mk("good", { mult: 1 });
    const { plan } = buildBotKit(4, [...bad, good]);
    expect(plan.map((k) => k.id)).toEqual(["good"]);
  });

  it("bỏ chiêu không gây sát thương và chiêu tốn quá 30% linh lực", () => {
    const { plan } = buildBotKit(4, [
      mk("heal", { mult: 0 }),
      mk("dat", { mpPct: 0.31, mult: 50 }),
      mk("ok", { mpPct: 0.3 }),
    ]);
    expect(plan.map((k) => k.id)).toEqual(["ok"]);
  });

  it("kẹp tầm vào 60..260 px", () => {
    const { plan } = buildBotKit(4, [
      mk("gan", { range: 5, mult: 3 }),
      mk("xa", { range: 900, mult: 2 }),
    ]);
    expect(plan.map((k) => [k.id, k.range])).toEqual([
      ["gan", 60],
      ["xa", 260],
    ]);
  });

  it("chiêu cần cảnh giới cao hơn thì không được chọn", () => {
    const { plan } = buildBotKit(2, [mk("cao", { reqRealm: 3, mult: 99 }), mk("thap", {})]);
    expect(plan.map((k) => k.id)).toEqual(["thap"]);
  });

  it("nhiều tia (fan count) tính vào điểm: ít hệ số công nhưng nhiều tia thắng", () => {
    const { plan } = buildBotKit(4, [
      mk("don", { mult: 2 }),
      mk("quat", { shape: "fan", mult: 1, count: 5 }),
    ]);
    expect(plan[0]!.id).toBe("quat");
  });
});

describe("quest-walk: dòng nối bộ chiêu vào vòng đánh (máy chủ thật)", () => {
  it("bot Luyện Khí săn thỏ ở Lạc Hà thật sự bấm chiêu của bộ chiêu (botKitStats.casts > 0) và hoàn thành nhiệm vụ", async () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-kit-"));
    process.env.DATA_DIR = path.join(tempDir, "players");
    const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    defineRooms(server);
    const port = await freePort();
    assertNotProd(port, "quest-walk-kit-test");
    await server.listen(port);
    const client = new Client(`ws://127.0.0.1:${port}`);
    // Cùng nhiệm vụ thật `tru_tho` (máy chủ chỉ nhận id thật) nhưng bot nạp ở Luyện Khí để có ô chiêu mở (Phàm Nhân: mọi ô còn khoá)
    const q: QuestDef = { ...QUEST_BY_ID.tru_tho, minRealm: { realm: 1, tier: 0 } };
    botKitStats.casts = 0;
    botKitStats.sites.tiep_can = 0;
    botKitStats.sites.tu_ve = 0;
    botKitStats.confirmed = 0;
    let result;
    try {
      result = await walkSingleQuest(client, q, { silent: true, timeoutSec: 90 });
    } finally {
      await server.gracefullyShutdown(false);
      rmSync(tempDir, { recursive: true, force: true });
    }
    expect(result.error).toBeUndefined();
    expect(result.success).toBe(true);
    expect(botKitStats.sites.tiep_can).toBeGreaterThan(0);
    // máy chủ thật sự NHẬN cast (đặt hồi chiêu ở ô 2-5 và báo lại), không chỉ bot gửi đi (cast ô 1 bị máy chủ bỏ qua)
    expect(botKitStats.confirmed).toBeGreaterThan(0);
  }, 120_000);
});
