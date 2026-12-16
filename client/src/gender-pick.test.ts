// Chọn giới tính nhân vật (NV-02): hàm thuần ở gender-pick.ts + canh nối dây ở main.ts / auth-ui.ts / index.html / WorldScene.ts.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GENDERS, GENDER_NAMES } from "@tien-gioi/shared";
import {
  GENDER_ANIM_SUFFIX,
  PENDING_GENDER_KEY,
  clearPendingGender,
  genderOfPlayer,
  genderPickHtml,
  playerLook,
  readPendingGender,
  writePendingGender,
  type GenderStorage,
} from "./gender-pick";

class MemStorage implements GenderStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

/** Bộ nhớ bị chặn (chế độ riêng tư / hết dung lượng): mọi thao tác ném. */
const blocked: GenderStorage = {
  getItem() {
    throw new Error("blocked");
  },
  setItem() {
    throw new Error("blocked");
  },
  removeItem() {
    throw new Error("blocked");
  },
};

describe("tg.pendingGender: giữ lựa chọn tới lần vào phòng đầu", () => {
  it("khoá đúng như hợp đồng của A", () => {
    expect(PENDING_GENDER_KEY).toBe("tg.pendingGender");
  });

  it("chưa chọn = undefined (KHÔNG gửi gender), đã chọn thì đọc lại đúng", () => {
    const s = new MemStorage();
    expect(readPendingGender(s)).toBeUndefined();
    writePendingGender(s, "nu");
    expect(readPendingGender(s)).toBe("nu");
    writePendingGender(s, "nam"); // chọn lại Nam: ghi đè, vẫn là lựa chọn rõ ràng (gửi "nam")
    expect(readPendingGender(s)).toBe("nam");
  });

  it.each(["NU", "nữ", "", "constructor", "__proto__", "1", " nu", "nu "])(
    "giá trị lạ trong bộ nhớ (%j) bị bỏ, không đoán",
    (raw) => {
      const s = new MemStorage();
      s.setItem(PENDING_GENDER_KEY, raw);
      expect(readPendingGender(s)).toBeUndefined();
    },
  );

  it("ghi giá trị không hợp lệ thì bỏ qua và KHÔNG đè lựa chọn cũ", () => {
    const s = new MemStorage();
    writePendingGender(s, "nu");
    for (const bad of [undefined, null, 1, {}, "NU", "constructor"]) writePendingGender(s, bad);
    expect(readPendingGender(s)).toBe("nu");
  });

  it("xoá sau lần vào đầu thành công", () => {
    const s = new MemStorage();
    writePendingGender(s, "nu");
    clearPendingGender(s);
    expect(readPendingGender(s)).toBeUndefined();
    expect(s.data.size).toBe(0);
  });

  it("bộ nhớ bị chặn: không ném (vẫn vào game được), đọc ra undefined", () => {
    expect(() => writePendingGender(blocked, "nu")).not.toThrow();
    expect(() => clearPendingGender(blocked)).not.toThrow();
    expect(readPendingGender(blocked)).toBeUndefined();
  });
});

describe("genderOfPlayer: đọc state công khai Player.gender (uint8)", () => {
  it("0 = nam, 1 = nữ", () => {
    expect(genderOfPlayer({ gender: 0 })).toBe("nam");
    expect(genderOfPlayer({ gender: 1 })).toBe("nu");
  });
  it.each([undefined, null, 2, -1, 1.5, Number.NaN, "nu", "1", {}, []])(
    "thiếu / lạ (%j) = nam (máy chủ cũ không gửi trường này)",
    (g) => {
      expect(genderOfPlayer({ gender: g })).toBe("nam");
    },
  );
  it("không có người chơi = nam", () => {
    expect(genderOfPlayer(undefined)).toBe("nam");
    expect(genderOfPlayer(null)).toBe("nam");
  });
});

/** Tập khoá hoạt ảnh đang "có" -> hàm `animExists`. */
const has =
  (...prefixes: string[]) =>
  (key: string) =>
    prefixes.some((p) => key === `${p}-idle-down`);

describe("playerLook: chọn bộ hoạt ảnh theo giới tính + pháp bào, thiếu ảnh nữ thì lùi về nam", () => {
  it("nam: giữ nguyên hành vi cũ (pháp bào vẽ sẵn nếu có, không thì thân nhuộm màu)", () => {
    expect(playerLook("me", "", "nam", has())).toEqual({ prefix: "me", bespokeRobe: false });
    expect(playerLook("other", "x", "nam", has())).toEqual({ prefix: "other", bespokeRobe: false });
    expect(playerLook("me", "x", "nam", has("robe-x"))).toEqual({
      prefix: "robe-x",
      bespokeRobe: true,
    });
    // ảnh nữ có sẵn cũng KHÔNG đổi gì cho nam
    expect(playerLook("me", "x", "nam", has("me-nu", "robe-x-nu"))).toEqual({
      prefix: "me",
      bespokeRobe: false,
    });
  });

  it("nữ nhưng chưa có ảnh nữ nào: lùi về dáng nam, y như nam", () => {
    expect(playerLook("me", "", "nu", has())).toEqual({ prefix: "me", bespokeRobe: false });
    expect(playerLook("me", "x", "nu", has())).toEqual({ prefix: "me", bespokeRobe: false });
    expect(playerLook("me", "x", "nu", has("robe-x"))).toEqual({
      prefix: "robe-x",
      bespokeRobe: true,
    });
  });

  it("nữ có thân nữ: dùng me-nu / other-nu", () => {
    expect(playerLook("me", "", "nu", has("me-nu"))).toEqual({
      prefix: "me-nu",
      bespokeRobe: false,
    });
    expect(playerLook("other", "", "nu", has("other-nu"))).toEqual({
      prefix: "other-nu",
      bespokeRobe: false,
    });
  });

  it("nữ có pháp bào nữ vẽ sẵn: ưu tiên nó trước thân nữ", () => {
    expect(playerLook("me", "x", "nu", has("me-nu", "robe-x-nu", "robe-x"))).toEqual({
      prefix: "robe-x-nu",
      bespokeRobe: true,
    });
  });

  it("nữ mặc pháp bào mà gói áo nữ CHƯA về: thân nữ gốc (không nhuộm), KHÔNG ra pháp bào nam (giữ dáng)", () => {
    expect(playerLook("me", "x", "nu", has("me-nu", "robe-x"))).toEqual({
      prefix: "me-nu",
      bespokeRobe: false,
    });
  });

  it("chưa có thân nữ nhưng có pháp bào nữ vẽ sẵn: dùng pháp bào nữ (thân nữ không bắt buộc)", () => {
    expect(playerLook("me", "x", "nu", has("robe-x-nu"))).toEqual({
      prefix: "robe-x-nu",
      bespokeRobe: true,
    });
  });

  it("thân nam Xianxia (cờ bật): nam ưu tiên robe-x-nam > me-nam > chibi; cờ TẮT thì ảnh nam Xianxia có sẵn cũng KHÔNG đổi gì", () => {
    expect(playerLook("me", "", "nam", has("me-nam"), true)).toEqual({
      prefix: "me-nam",
      bespokeRobe: false,
    });
    expect(playerLook("me", "x", "nam", has("me-nam", "robe-x"), true)).toEqual({
      prefix: "me-nam",
      bespokeRobe: false,
    });
    expect(playerLook("me", "x", "nam", has("me-nam", "robe-x-nam", "robe-x"), true)).toEqual({
      prefix: "robe-x-nam",
      bespokeRobe: true,
    });
    // thiếu gói nam: lùi về chibi như cũ
    expect(playerLook("me", "", "nam", has(), true)).toEqual({ prefix: "me", bespokeRobe: false });
    expect(playerLook("me", "x", "nam", has("robe-x"), true)).toEqual({
      prefix: "robe-x",
      bespokeRobe: true,
    });
    // cờ tắt (mặc định)
    expect(playerLook("me", "", "nam", has("me-nam"))).toEqual({
      prefix: "me",
      bespokeRobe: false,
    });
    expect(playerLook("me", "", "nam", has("me-nam"), false)).toEqual({
      prefix: "me",
      bespokeRobe: false,
    });
    // cờ nam KHÔNG ảnh hưởng người nữ
    expect(playerLook("me", "", "nu", has("me-nam", "me-nu"), true)).toEqual({
      prefix: "me-nu",
      bespokeRobe: false,
    });
    expect(playerLook("me", "", "nu", has("me-nam"), true)).toEqual({
      prefix: "me",
      bespokeRobe: false,
    });
  });

  it("hậu tố của mọi giới tính khai đủ (thêm giới tính ở shared/ mà quên hậu tố ảnh thì đỏ)", () => {
    for (const g of GENDERS) expect(typeof GENDER_ANIM_SUFFIX[g]).toBe("string");
    expect(GENDER_ANIM_SUFFIX.nam).toBe("");
    expect(GENDER_ANIM_SUFFIX.nu).toBe("-nu");
  });
});

describe("genderPickHtml: ô chọn Nam / Nữ", () => {
  it("mỗi giới tính một radio đúng nhóm, nhãn lấy từ GENDER_NAMES, đúng MỘT ô được chọn", () => {
    const html = genderPickHtml("g1", "nu");
    const radios = [
      ...html.matchAll(/<input type="radio" name="g1" value="([^"]+)"( checked)? \/>/g),
    ];
    expect(radios.map((m) => m[1])).toEqual([...GENDERS]);
    expect(radios.filter((m) => m[2]).map((m) => m[1])).toEqual(["nu"]);
    for (const g of GENDERS) expect(html).toContain(`<span>${GENDER_NAMES[g]}</span>`);
  });

  it.each([undefined, null, "NU", "constructor", 7, {}])(
    "giá trị chọn sẵn lạ (%j) = nam được chọn",
    (sel) => {
      const html = genderPickHtml("g2", sel);
      expect(html.match(/ checked/g)).toHaveLength(1);
      expect(html).toMatch(/value="nam" checked/);
    },
  );
});

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");

describe("nối dây (canh mã nguồn; hành vi thật cần Chrome: e2e sau khi có ảnh nữ)", () => {
  const main = read("./main.ts");
  const authUi = read("./auth-ui.ts");
  const html = read("../index.html");
  const scene = read("./scenes/WorldScene.ts");

  it("index.html: đúng hai ô chọn (tạo đạo hiệu + vào game chế độ cũ), mỗi ô có chú thích", () => {
    expect([...html.matchAll(/data-gender-pick="([^"]+)"/g)].map((m) => m[1])).toEqual([
      "auth-char-gender",
      "login-gender",
    ]);
    expect(html).toContain("chỉ áp dụng khi tạo nhân vật mới");
    expect(html).toContain("không đổi được sau này");
  });

  it("main.ts: hai lần vào đầu (token / chế độ cũ) gửi gender đang chờ rồi xoá; lần qua cổng KHÔNG gửi", () => {
    const calls = [...main.matchAll(/joinWithRedirect\(\{[\s\S]*?\}\);/g)].map((m) => m[0]);
    expect(calls).toHaveLength(3);
    const [tokenJoin, legacyJoin, travelJoin] = calls;
    expect(tokenJoin).toContain("gender: readPendingGender(localStorage)");
    expect(legacyJoin).toContain("gender: readPendingGender(localStorage)");
    expect(travelJoin).not.toContain("gender");
    expect([...main.matchAll(/clearPendingGender\(localStorage\)/g)]).toHaveLength(2);
    // xoá SAU khi vào thành công (dòng clear đứng sau dòng joinWithRedirect tương ứng)
    for (const join of [tokenJoin, legacyJoin]) {
      const at = main.indexOf(join);
      expect(main.indexOf("clearPendingGender(localStorage)", at)).toBeGreaterThan(at);
    }
  });

  it("main.ts: ngoại hình khởi tạo (#2000) đi cùng gender ở hai lần vào đầu và bị xoá cùng lúc; lần qua cổng KHÔNG gửi", () => {
    const calls = [...main.matchAll(/joinWithRedirect\(\{[\s\S]*?\}\);/g)].map((m) => m[0]);
    const [tokenJoin, legacyJoin, travelJoin] = calls;
    expect(tokenJoin).toContain("look: pendingLook()");
    expect(legacyJoin).toContain("look: pendingLook()");
    expect(travelJoin).not.toContain("look");
    expect([...main.matchAll(/clearPendingLook\(localStorage\)/g)]).toHaveLength(2);
    for (const join of [tokenJoin, legacyJoin]) {
      const at = main.indexOf(join);
      expect(main.indexOf("clearPendingLook(localStorage)", at)).toBeGreaterThan(at);
    }
    // làm sạch theo GIỚI đang chờ (không phải giới mặc định) để bản xem trước và thứ gửi đi cùng một luật
    expect(main).toMatch(
      /readPendingLook\(localStorage, readPendingGender\(localStorage\) \?\? DEFAULT_GENDER\)/,
    );
  });

  it("auth-ui.ts: ghi lựa chọn TRƯỚC khi tạo nhân vật / vào game chế độ cũ", () => {
    const create = authUi.indexOf("await authClient.createCharacter(");
    const commitChar = authUi.indexOf('commitPickedGender("auth-char-gender")');
    expect(commitChar).toBeGreaterThan(0);
    expect(commitChar).toBeLessThan(create);
    const legacy = authUi.indexOf("await callbacks.onLegacyAuth(");
    const commitLegacy = authUi.indexOf('commitPickedGender("login-gender")');
    expect(commitLegacy).toBeGreaterThan(0);
    expect(commitLegacy).toBeLessThan(legacy);
    expect(authUi).toContain("initGenderPicks();");
  });

  it("WorldScene: ngoại hình đi qua playerLook theo Player.gender và khoá trang bị gồm giới tính (đổi dáng thì vẽ lại)", () => {
    expect(scene).toContain("playerLook(who, robe, gender,");
    expect(scene).toContain("genderOfPlayer(p)");
    expect(scene).toContain("const equipKey = `${weapon}|${robe}|${talisman}|${gender}`;");
  });
});
