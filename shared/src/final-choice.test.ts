// Hợp đồng ba lựa chọn cuối (chương 10, #1703 lát 10-E, `shared/src/final-choice.ts`): dữ liệu khớp bảng danh hiệu / thành tựu / bộ đếm, đọc file lưu không tin, luật "mỗi kiếp một lần",
// lời thoại NPC phản ứng theo lựa chọn. Chốt chặn: đột biến dữ liệu hoặc luật phải làm đỏ ít nhất một ca.
import { describe, expect, it } from "vitest";
import {
  ACHIEVEMENT_BY_ID,
  FINAL_CHOICES,
  FINAL_CHOICE_DEFS,
  FINAL_CHOICE_KIEP_MAX,
  FINAL_CHOICE_MSG,
  FINAL_CHOICE_NPC_LINES,
  FINAL_CHOICE_QUEST_ID,
  DROP_TABLES,
  ITEM_BY_ID,
  ITEM_VALUE,
  NPC_BY_ID,
  RECIPES,
  SHOPS,
  TRADES,
  sellPrice,
  NPCS,
  QUESTS,
  QUEST_BY_ID,
  TITLE_ID_RE,
  TITLE_TEXT_MAX,
  achievementViolations,
  canFinalChoose,
  finalChoiceLine,
  finalChoiceOf,
  isFinalChoice,
  newSoul,
  sanitizeFinalChoice,
  sanitizeSoul,
  socialCounterMode,
  titleOf,
  titleViolations,
  type FinalChoiceId,
} from "./index";

/** Chữ Hán (CJK): chữ hiển thị Tiên Giới tiếng Việt, KHÔNG được có. */
const CJK = new RegExp(
  "[" + String.fromCharCode(92) + "u4e00-" + String.fromCharCode(92) + "u9fff]",
);

describe("dữ liệu ba lựa chọn", () => {
  it("đúng ba lựa chọn theo thứ tự lời sấm (phong tiếp, mở ra, đứng nhìn); mỗi id có định nghĩa cùng id", () => {
    expect([...FINAL_CHOICES]).toEqual(["phong_tiep", "mo_ra", "dung_nhin"]);
    for (const id of FINAL_CHOICES) expect(FINAL_CHOICE_DEFS[id].id).toBe(id);
  });

  it("nút / mô tả ngắn, không chữ Hán, không xưng 'bạn'; danh hiệu có thật (`TITLES`, id ngắn, chữ <= giới hạn), thành tựu có thật cấp ĐÚNG danh hiệu đó bằng ĐÚNG bộ đếm `choice:<id>` hợp lệ", () => {
    const titles = new Set<string>();
    for (const id of FINAL_CHOICES) {
      const d = FINAL_CHOICE_DEFS[id];
      expect(d.label.length, `${id}: nút`).toBeLessThanOrEqual(14);
      expect(d.blurb.length, `${id}: mô tả`).toBeLessThanOrEqual(120);
      for (const t of [d.label, d.blurb]) {
        expect(CJK.test(t), `${id}: chữ Hán`).toBe(false);
        expect(t.toLowerCase().includes("bạn"), `${id}: xưng 'bạn'`).toBe(false);
      }
      expect(TITLE_ID_RE.test(d.titleId), `${id}: id danh hiệu`).toBe(true);
      const title = titleOf(d.titleId);
      expect(title, `${id}: danh hiệu có thật`).toBeDefined();
      expect(title!.text.length).toBeLessThanOrEqual(TITLE_TEXT_MAX);
      titles.add(d.titleId);
      const a = ACHIEVEMENT_BY_ID[d.achievementId];
      expect(a, `${id}: thành tựu có thật`).toBeDefined();
      expect(a.reward?.titleId, `${id}: thành tựu cấp danh hiệu`).toBe(d.titleId);
      expect(a.reward?.duyen, `${id}: không thưởng Duyên`).toBeUndefined();
      expect(a.cond, `${id}: điều kiện`).toEqual({ counter: d.counter, atLeast: 1 });
      expect(d.counter).toBe(`choice:${id}`);
      expect(socialCounterMode(d.counter), `${id}: bộ đếm hợp lệ`).toBe("max");
    }
    expect(titles.size, "ba danh hiệu khác nhau").toBe(3);
    expect(titleViolations()).toEqual([]);
    expect(achievementViolations()).toEqual([]);
  });

  it("họ bộ đếm `choice` có kiểu `max` (không giảm) và chỉ nhận đúng dạng `choice:<id>`; khoá trần `choice` không hợp lệ", () => {
    expect(socialCounterMode("choice:mo_ra")).toBe("max");
    expect(socialCounterMode("choice")).toBeNull();
    expect(socialCounterMode("choices:mo_ra")).toBeNull();
  });

  it("tra bằng id lạ KHÔNG ăn nhầm thuộc tính của Object (constructor / __proto__ / toString)", () => {
    for (const bad of ["constructor", "__proto__", "toString", "hasOwnProperty", 1, null, {}]) {
      expect(isFinalChoice(bad), String(bad)).toBe(false);
      expect(finalChoiceOf(bad), String(bad)).toBeUndefined();
      expect(finalChoiceLine("lao_do_ben_cuoi", bad), String(bad)).toBeUndefined();
      expect(finalChoiceLine(bad, "mo_ra"), String(bad)).toBeUndefined();
    }
    expect(finalChoiceOf("mo_ra")?.label).toBe("Mở ra");
  });
});

describe("lưu theo chân linh: không tin file", () => {
  it("sanitizeFinalChoice: hợp lệ giữ nguyên; lựa chọn lạ / không phải object -> undefined; kiep kẹp [1, trần]; at cắt 40 ký tự", () => {
    expect(sanitizeFinalChoice({ choice: "mo_ra", kiep: 3, at: "2026-12-01T00:00:00Z" })).toEqual({
      choice: "mo_ra",
      kiep: 3,
      at: "2026-12-01T00:00:00Z",
    });
    for (const bad of [
      null,
      undefined,
      5,
      "mo_ra",
      [],
      { choice: "constructor" },
      { choice: "lạ" },
      {},
    ])
      expect(sanitizeFinalChoice(bad), JSON.stringify(bad)).toBeUndefined();
    expect(sanitizeFinalChoice({ choice: "phong_tiep", kiep: -5 })!.kiep).toBe(1);
    expect(sanitizeFinalChoice({ choice: "phong_tiep", kiep: 2.9 })!.kiep).toBe(2);
    expect(sanitizeFinalChoice({ choice: "phong_tiep", kiep: 1e12 })!.kiep).toBe(
      FINAL_CHOICE_KIEP_MAX,
    );
    expect(sanitizeFinalChoice({ choice: "phong_tiep", kiep: NaN })!.kiep).toBe(1);
    expect(
      sanitizeFinalChoice({ choice: "phong_tiep", kiep: 1, at: "x".repeat(100) })!.at.length,
    ).toBe(40);
    expect(sanitizeFinalChoice({ choice: "phong_tiep", kiep: 1, at: 7 })!.at).toBe("");
  });

  it("sanitizeSoul giữ `finalChoice` hợp lệ, bỏ cái hỏng; linh hồn mới KHÔNG có trường này (file cũ chạy như trước)", () => {
    expect(newSoul("abc", "2026-12-01").finalChoice).toBeUndefined();
    const a = sanitizeSoul({
      id: "abc",
      kiep: 4,
      finalChoice: { choice: "dung_nhin", kiep: 4, at: "t" },
    });
    expect(a!.finalChoice).toEqual({ choice: "dung_nhin", kiep: 4, at: "t" });
    const b = sanitizeSoul({ id: "abc", kiep: 4, finalChoice: { choice: "xyz", kiep: 4 } });
    expect(b!.finalChoice).toBeUndefined();
    expect(sanitizeSoul({ id: "abc", kiep: 4 })!.finalChoice).toBeUndefined();
  });
});

describe("luật chọn: mỗi kiếp một lần, sau khi trả nhiệm vụ cuối chương 10", () => {
  it("nhiệm vụ cuối có thật, là nhiệm vụ chính KHÔNG có next", () => {
    const q = QUEST_BY_ID[FINAL_CHOICE_QUEST_ID];
    expect(q).toBeDefined();
    expect(q.next).toBeUndefined();
  });

  it("canFinalChoose: cần đã trả nhiệm vụ; chưa chọn bao giờ thì được; chọn ở kiếp trước thì được lại; chọn ở kiếp này (hoặc kiếp 'tương lai' lệch) thì KHÔNG; kiếp không hợp lệ thì KHÔNG", () => {
    const ch = (kiep: number) => ({ choice: "mo_ra" as FinalChoiceId, kiep, at: "" });
    expect(canFinalChoose(false, undefined, 3)).toBe(false); // chưa trả nhiệm vụ
    expect(canFinalChoose(true, undefined, 3)).toBe(true);
    expect(canFinalChoose(true, ch(2), 3)).toBe(true); // kiếp trước đã chọn
    expect(canFinalChoose(true, ch(3), 3)).toBe(false); // kiếp này đã chọn
    expect(canFinalChoose(true, ch(4), 3)).toBe(false); // lưu lệch kiếp (file sửa tay): không cho chọn thêm
    for (const k of [0, -1, 1.5, NaN, Infinity])
      expect(canFinalChoose(true, undefined, k), String(k)).toBe(false);
    expect(canFinalChoose(false, ch(1), 3)).toBe(false);
  });
});

describe("vật phẩm kỷ niệm của ba lựa chọn (#1703 lát 10-E)", () => {
  const ids = FINAL_CHOICES.map((c) => FINAL_CHOICE_DEFS[c].keepsakeId);

  it("mỗi lựa chọn một món riêng: có thật, `material`, độ hiếm 3, xếp chồng 1, màu khác nhau, tên / mô tả không chữ Hán, không xưng 'bạn', mô tả khác nhau", () => {
    expect(new Set(ids).size).toBe(3);
    expect(ids).toEqual(["an_phong_tiep", "an_mo_ra", "an_dung_nhin"]);
    const colors = new Set<number>();
    for (const id of ids) {
      const it = ITEM_BY_ID[id];
      expect(it, id).toBeDefined();
      expect(it.type, id).toBe("material");
      expect(it.rarity, id).toBe(3);
      expect(it.stack, id).toBe(1);
      colors.add(it.color);
      for (const text of [it.name, it.desc]) {
        expect(CJK.test(text), id).toBe(false);
        expect(text.toLowerCase().includes("bạn"), id).toBe(false);
      }
      expect(it.desc.length, id).toBeGreaterThan(40);
    }
    expect(colors.size).toBe(3);
    expect(new Set(ids.map((id) => ITEM_BY_ID[id].desc)).size).toBe(3);
  });

  it("KHÔNG bán được (giá trị 0), KHÔNG rơi từ quái, KHÔNG nằm trong cửa hàng / công thức rèn / đổi đồ / thưởng nhiệm vụ: chỉ máy chủ trao khi chọn", () => {
    for (const id of ids) {
      expect(ITEM_VALUE[id], id).toBe(0);
      expect(sellPrice(id), id).toBe(0);
      for (const [mon, rows] of Object.entries(DROP_TABLES))
        expect(
          rows.some((d) => d.itemId === id),
          `${id} rơi từ ${mon}`,
        ).toBe(false);
      for (const sh of SHOPS) expect(sh.itemIds.includes(id), `${id} ở cửa hàng`).toBe(false);
      for (const r of RECIPES)
        expect(
          r.output.itemId === id || r.inputs.some((g) => g.itemId === id),
          `${id} trong công thức ${r.id}`,
        ).toBe(false);
      for (const t of TRADES)
        expect(
          t.get.itemId === id || t.give.some((g) => g.itemId === id),
          `${id} trong đổi đồ`,
        ).toBe(false);
      for (const q of QUESTS)
        expect(
          q.rewards.items?.some((g) => g.itemId === id) ||
            q.steps.some((st) => st.kind === "collect" && st.itemId === id),
          `${id} trong nhiệm vụ ${q.id}`,
        ).toBe(false);
    }
  });
});

describe("tên tin trên dây", () => {
  it("hai tên cố định `finalChoice` (client -> server) và `finalChoiceState` (server -> chủ), khác nhau và không đụng tên tin sẵn có", () => {
    expect(FINAL_CHOICE_MSG).toEqual({ choose: "finalChoice", state: "finalChoiceState" });
    expect(FINAL_CHOICE_MSG.choose).not.toBe(FINAL_CHOICE_MSG.state);
    for (const san of ["quests", "dialog", "soul", "toast", "achievements", "titleSet"])
      expect(Object.values(FINAL_CHOICE_MSG) as string[]).not.toContain(san);
  });
});

describe("lời thoại NPC phản ứng theo lựa chọn", () => {
  const NPC_IDS = ["lao_do_ben_cuoi", "ninh_tam_sinh", "phong_chu_tam_thien", "nguoi_dem_nam"];

  it("đúng bốn NPC ở Bến Cuối (có thật, đứng ở Thiên Môn Hạ), mỗi NPC đủ ba câu", () => {
    expect(Object.keys(FINAL_CHOICE_NPC_LINES).sort()).toEqual([...NPC_IDS].sort());
    for (const id of NPC_IDS) {
      expect(NPC_BY_ID[id], id).toBeDefined();
      expect(NPC_BY_ID[id].mapId, id).toBe("thien_mon_ha");
      for (const c of FINAL_CHOICES)
        expect(finalChoiceLine(id, c), `${id}/${c}`).toBeTypeOf("string");
    }
  });

  it("mỗi câu 25-170 ký tự, không chữ Hán, không xưng 'bạn', KHÔNG lộ tên thật Lão Đò, KHÔNG trùng câu nào khác (kể cả lời thoại NPC cũ); ba câu của một NPC khác nhau", () => {
    const cu = new Set(NPCS.flatMap((n) => n.dialog));
    const thay = new Set<string>();
    for (const id of NPC_IDS)
      for (const c of FINAL_CHOICES) {
        const line = finalChoiceLine(id, c)!;
        expect(line.length, `${id}/${c}`).toBeGreaterThanOrEqual(25);
        expect(line.length, `${id}/${c}`).toBeLessThanOrEqual(170);
        expect(CJK.test(line), `${id}/${c}: chữ Hán`).toBe(false);
        expect(line.toLowerCase().includes("bạn"), `${id}/${c}: xưng 'bạn'`).toBe(false);
        expect(line.includes("Thích Không"), `${id}/${c}: tên thật`).toBe(false);
        expect(cu.has(line), `${id}/${c}: trùng lời thoại cũ`).toBe(false);
        expect(thay.has(line), `${id}/${c}: trùng câu phản ứng khác`).toBe(false);
        thay.add(line);
      }
  });

  it("NPC không có câu / chưa chọn / id lạ -> undefined", () => {
    expect(finalChoiceLine("tho_ren_ben_cuoi", "mo_ra")).toBeUndefined();
    expect(finalChoiceLine("lao_do_ben_cuoi", undefined)).toBeUndefined();
    expect(finalChoiceLine("khong_co", "mo_ra")).toBeUndefined();
  });
});
