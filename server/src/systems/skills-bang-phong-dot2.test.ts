// CT9 lát 2 (#1054, Dev G): dữ liệu + hành vi THẬT của 6 chiêu Băng + Phong DẠNG MỚI qua `cast` + `tickWorld` thật trên dữ liệu thật `SKILL_BY_ID`.
// `skill-kit.test.ts` đã phủ chung MỌI chiêu (hình trúng / trạng thái / hồi chiêu / tầng / thiếu mp); ở đây chỉ lo những gì ca chung KHÔNG soi: bẫy chờ `armMs` rồi NỔ MỘT lần
// (ca chung chỉ kiểm "trong vùng bị đánh sau khi settle", KHÔNG kiểm thời điểm armMs), vùng / hào quang đánh theo nhịp, hào quang bám theo người, và GHIM dữ liệu đặc thù của đợt
// (hệ / hình / bậc / hiếm / hạng + nguồn VKTT so với GỐC) để sửa số hay đổi hình mà KHÔNG có test đỏ.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LEARNABLE_SKILLS, SKILL_BY_ID, SKILL_MULT_CAP } from "@tien-gioi/shared";
import type { PlayerCtrl } from "../world";
import { cast } from "./cast";
import { tickWorld } from "./tick";
import { monsterHasStatus } from "./status";
import { addMonster, addPlayer, makeWorld } from "./test-helpers";

afterEach(() => vi.restoreAllMocks());

const IDS = [
  "han_thi_chuong",
  "bang_tien_vu",
  "han_tiem_phuc",
  "phong_lam_phuc",
  "cuong_phong_vu",
  "phong_huyen_hao",
] as const;
type Id = (typeof IDS)[number];
const SHAPE: Record<Id, string> = {
  han_thi_chuong: "zone",
  bang_tien_vu: "bolt",
  han_tiem_phuc: "trap",
  phong_lam_phuc: "trap",
  cuong_phong_vu: "bolt",
  phong_huyen_hao: "aura",
};
const HE: Record<Id, string> = {
  han_thi_chuong: "bang",
  bang_tien_vu: "bang",
  han_tiem_phuc: "bang",
  phong_lam_phuc: "phong",
  cuong_phong_vu: "phong",
  phong_huyen_hao: "phong",
};
const REQ: Record<Id, number> = {
  han_thi_chuong: 4,
  bang_tien_vu: 3,
  han_tiem_phuc: 2,
  phong_lam_phuc: 2,
  cuong_phong_vu: 3,
  phong_huyen_hao: 4,
};
const RARITY: Record<Id, number> = {
  han_thi_chuong: 3,
  bang_tien_vu: 2,
  han_tiem_phuc: 2,
  phong_lam_phuc: 2,
  cuong_phong_vu: 2,
  phong_huyen_hao: 3,
};
const GRADE: Record<Id, number> = {
  han_thi_chuong: 2,
  bang_tien_vu: 1,
  han_tiem_phuc: 1,
  phong_lam_phuc: 1,
  cuong_phong_vu: 1,
  phong_huyen_hao: 2,
};
// Hiệu ứng có hại đặc thù của mỗi chiêu (gắn lên quái trúng): dùng để kiểm trạng thái sau đòn.
const EFFECT: Partial<Record<Id, string>> = {
  han_thi_chuong: "chill",
  han_tiem_phuc: "chill",
  phong_lam_phuc: "bleed",
  cuong_phong_vu: "bleed",
  phong_huyen_hao: "weaken",
};

/** Người dùng Kim Đan Hậu kỳ (realm 4, đủ `reqRealm` cả 6 chiêu; tier 2 mở đủ 4 ô) đứng ở (1000,1000), quay sang phải. */
function setup() {
  const t = makeWorld();
  const a = addPlayer(t.w, "a", 4, 2);
  a.p.x = 1000;
  a.p.y = 1000;
  a.p.mp = a.p.maxMp;
  vi.spyOn(Math, "random").mockReturnValue(0); // roll 0 < mọi chance > 0 -> luôn gắn hiệu ứng; không ảnh hưởng số lần trúng
  return { ...t, ...a };
}
function equip(c: PlayerCtrl, ...ids: string[]) {
  ids.forEach((id, i) => {
    c.skills.learned[id] = 1;
    c.skills.slots[i] = id;
  });
}
/** Quái "lang" đứng yên (aggro 0), máu cực lớn để KHÔNG chết giữa phép đo nhưng vẫn gắn được trạng thái. */
function mon(t: { w: ReturnType<typeof makeWorld>["w"] }, x: number, y: number) {
  const r = addMonster(t.w, "lang", x, y);
  r.m.hp = r.m.maxHp = 1e12;
  r.mc.def = { ...r.mc.def, aggro: 0, attackCd: 1e9 };
  return r;
}
const fire = (t: ReturnType<typeof setup>, slot: number) =>
  cast(t.w, "a", { slot: slot + 2, angle: 0 });
const dmgTo = (t: ReturnType<typeof setup>, id: string) => t.dmgs.filter((d) => d.target === id);
/** Trôi đồng hồ phòng `ms` theo bước tick thật 50 ms (chạy vật thể: bẫy / vùng / hào quang theo nhịp); ghim quái tại chỗ để AI KHÔNG đi khỏi vùng. */
function settle(t: ReturnType<typeof setup>, ms: number, monsters: ReturnType<typeof mon>[]) {
  const pins = monsters.map((r) => [r.m, r.m.x, r.m.y] as const);
  for (let left = ms; left > 0; left -= 50) {
    const dt = Math.min(50, left);
    t.w.now += dt;
    tickWorld(t.w, dt);
    for (const [m, x, y] of pins) {
      m.x = x;
      m.y = y;
    }
  }
}

describe("Băng + Phong DẠNG MỚI (CT9 lát 2 #1054): dữ liệu đặc thù của đợt", () => {
  it("đúng 6 chiêu, mỗi chiêu MỘT hình, đều trong LEARNABLE_SKILLS, đúng hệ / bậc / hiếm / hạng; mult trong trần khung", () => {
    for (const id of IDS) expect(SKILL_BY_ID[id], id).toBeDefined();
    for (const id of IDS) {
      const s = SKILL_BY_ID[id]!;
      expect(
        LEARNABLE_SKILLS.some((x) => x.id === id),
        id,
      ).toBe(true);
      expect(s.element, id).toBe(HE[id]);
      expect(s.shape, id).toBe(SHAPE[id]);
      expect(s.reqRealm, id).toBe(REQ[id]);
      expect(s.rarity, id).toBe(RARITY[id]);
      expect(s.grade, id).toBe(GRADE[id]);
      expect(s.mult, id).toBeLessThanOrEqual(SKILL_MULT_CAP[REQ[id]].hit);
    }
    // Ba hình mới của engine CT2-CT5 được phủ bởi đợt này: vùng / bẫy / hào quang (đạn bay đã có từ trước).
    const shapes = new Set(IDS.map((id) => SKILL_BY_ID[id]!.shape));
    for (const sh of ["zone", "trap", "aura"] as const)
      expect(shapes.has(sh), `thiếu hình ${sh}`).toBe(true);
  });

  it("nguồn: han_thi_chuong là chiêu Vạn Kiếp (có dòng NGUON_NOI_DUNG), 5 chiêu còn lại GỐC Tiên Giới (KHÔNG có dòng nguồn)", () => {
    const doc = readFileSync(
      resolve(dirname(fileURLToPath(import.meta.url)), "../../../docs/NGUON_NOI_DUNG.md"),
      "utf8",
    );
    for (const id of IDS) {
      const hasLine = doc
        .split("\n")
        .some((r) => r.includes(`\`shared/src/skills-khac.ts\` id \`${id}\``));
      if (id === "han_thi_chuong")
        expect(hasLine, `${id}: chiêu nguồn phải có dòng NGUON_NOI_DUNG`).toBe(true);
      else expect(hasLine, `${id}: chiêu gốc KHÔNG có dòng nguồn`).toBe(false);
    }
  });
});

describe("Bẫy Băng + Phong (Hàn Tiêm Phục / Phong Lâm Phục): chờ `armMs` rồi NỔ MỘT lần", () => {
  const TRAP: Array<{ id: Id; status: string }> = [
    { id: "han_tiem_phuc", status: "chill" },
    { id: "phong_lam_phuc", status: "bleed" },
  ];
  for (const { id, status } of TRAP) {
    it(`${id}: KHÔNG nổ trước armMs; qua armMs thì quái trong bán kính trúng + hiệu ứng; quái ngoài không; vật thể bị gỡ (cơ chế nổ MỘT lần)`, () => {
      const t = setup();
      equip(t.c, id);
      const d = SKILL_BY_ID[id]!;
      // Bẫy đặt cách `reach` px theo hướng đánh (angle 0): tâm ở (1000+reach, 1000).
      const near = mon(t, 1000 + d.reach!, 1000); // trong bán kính
      const far = mon(t, 1000 + d.reach! + d.range + 40, 1000); // xa hẳn bán kính
      fire(t, 0);
      expect(t.w.objs, `${id}: bẫy đã đặt`).toHaveLength(1);
      // Chưa tới armMs: bẫy đã đặt nhưng CHƯA hoạt động -> KHÔNG nổ, vật thể còn đó.
      settle(t, (d.armMs! ?? 0) - 100, [near, far]);
      expect(dmgTo(t, near.id), `${id}: chưa nổ trước armMs`).toEqual([]);
      expect(t.w.objs, `${id}: bẫy còn đó trước armMs`).toHaveLength(1);
      // Qua armMs + nhịp quét: nổ.
      settle(t, 600, [near, far]);
      expect(dmgTo(t, near.id).length, `${id}: quái trong bán kính trúng`).toBeGreaterThanOrEqual(
        1,
      );
      expect(dmgTo(t, far.id), `${id}: quái ngoài bán kính không trúng`).toEqual([]);
      expect(monsterHasStatus(t.w, near.id, status), `${id}: hiệu ứng khi nổ`).toBe(true);
      // Cơ chế "nổ MỘT lần": vật thể bị gỡ ngay khi nổ -> KHÔNG còn bẫy để nổ tiếp (kiểm độc lập với DoT: bleed cũng cộng đòn).
      expect(t.w.objs, `${id}: bẫy bị gỡ sau nổ`).toEqual([]);
      settle(t, 3000, [near, far]);
      expect(t.w.objs, `${id}: vẫn không có bẫy nổ tiếp`).toEqual([]);
    });
  }
});

describe("Vùng Hàn Thi Tỏa Mạch (han_thi_chuong): đánh theo nhịp, hàn khí làm chậm", () => {
  it("quái trong vùng bị đánh NHIỀU nhịp (vùng chạy theo tickMs); quái ngoài không; chill gắn", () => {
    const t = setup();
    equip(t.c, "han_thi_chuong");
    const d = SKILL_BY_ID["han_thi_chuong"]!;
    const inZone = mon(t, 1000 + d.reach!, 1000); // tâm vùng
    const out = mon(t, 1000 + d.reach! + d.range + 60, 1000); // xa tâm
    fire(t, 0);
    settle(t, d.durationMs!, [inZone, out]);
    // durationMs 5000 / tickMs 1000 = 5 nhịp -> ít nhất 3 đòn chứng tỏ đánh theo nhịp, KHÔNG một lần.
    expect(dmgTo(t, inZone.id).length, "vùng đánh nhiều nhịp").toBeGreaterThanOrEqual(3);
    expect(dmgTo(t, out.id), "quái ngoài vùng không bị đánh").toEqual([]);
    expect(monsterHasStatus(t.w, inZone.id, "chill"), "hàn khí làm chậm").toBe(true);
  });
});

describe("Hào quang Phong Huyền Hào (phong_huyen_hao): bám theo người, đánh theo nhịp, suy yếu", () => {
  it("tâm là chỗ người đứng LÚC NÀY: người đi đâu hào quang đánh quái ở đó; quái quanh chỗ cũ không; weaken gắn", () => {
    const t = setup();
    equip(t.c, "phong_huyen_hao");
    const d = SKILL_BY_ID["phong_huyen_hao"]!;
    const oldSpot = mon(t, 1000 + d.range * 0.5, 1000); // gần chỗ cũ
    fire(t, 0);
    t.p.x = 1800; // người đi chỗ khác trước khi hào quang nhịp đầu
    t.p.y = 1000;
    const newSpot = mon(t, 1800 + d.range * 0.5, 1000); // gần chỗ mới
    settle(t, d.durationMs!, [oldSpot, newSpot]);
    expect(dmgTo(t, newSpot.id).length, "hào quang bám theo người mới").toBeGreaterThanOrEqual(1);
    expect(dmgTo(t, oldSpot.id), "quái quanh chỗ cũ không bị đánh").toEqual([]);
    expect(monsterHasStatus(t.w, newSpot.id, "weaken"), "gió lốc suy yếu").toBe(true);
  });
});

describe("Đạn bay Băng + Phong (Băng Tiễn Vũ / Cuồng Phong Vũ): nhiều viên trúng nhiều quái", () => {
  const BOLT: Id[] = ["bang_tien_vu", "cuong_phong_vu"];
  for (const id of BOLT) {
    it(`${id}: hai quái trên đường bay đều trúng (count 3 + pierce); quái lệch khỏi đường không trúng`, () => {
      const t = setup();
      equip(t.c, id);
      const d = SKILL_BY_ID[id]!;
      const near = mon(t, 1000 + d.range * 0.3, 1000); // trên đường bay chính
      const far = mon(t, 1000 + d.range * 0.6, 1000); // xa hơn, nhận xuyên pierce
      const miss = mon(t, 1000 + d.range * 0.4, 400); // lệch hẳn khỏi các viên
      fire(t, 0);
      settle(t, 3000, [near, far, miss]);
      expect(dmgTo(t, near.id).length, `${id}: quái gần trúng`).toBeGreaterThanOrEqual(1);
      expect(dmgTo(t, far.id).length, `${id}: quái xa trúng nhờ xuyên`).toBeGreaterThanOrEqual(1);
      expect(dmgTo(t, miss.id), `${id}: quái ngoài đường không trúng`).toEqual([]);
      const status = EFFECT[id];
      if (status) expect(monsterHasStatus(t.w, near.id, status), `${id}: hiệu ứng`).toBe(true);
    });
  }
});
