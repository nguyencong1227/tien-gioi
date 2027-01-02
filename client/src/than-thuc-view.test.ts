import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { THAN_THUC_NOTE, thanThucLines } from "./than-thuc-view";

const src = (f: string) => readFileSync(new URL(f, import.meta.url), "utf-8");

describe("thanThucLines (đoạt xá X6)", () => {
  it("chưa có tin → không hiện gì", () => {
    expect(thanThucLines(null, 3)).toEqual([]);
  });
  it("tổng = nền theo cảnh giới + phần cộng", () => {
    expect(thanThucLines({ thanThuc: 4, daoTam: 3 }, 2)).toEqual([
      "Thần thức: 24 / 100",
      "Đạo tâm: 23 / 100",
      THAN_THUC_NOTE,
    ]);
  });
  it("không vượt trần", () => {
    const [than, tam] = thanThucLines({ thanThuc: 100, daoTam: 100 }, 9);
    expect(than).toBe("Thần thức: 100 / 100");
    expect(tam).toBe("Đạo tâm: 100 / 100");
  });
});

describe("nối dây (canh mã nguồn)", () => {
  it("cảnh đăng ký tin, ui đọc qua parseThanThucSyncMsg, bảng nhân vật đổ vào #char-thuc-hai", () => {
    expect(src("./scenes/WorldScene.ts")).toMatch(
      /reg\(THAN_THUC_MSG, \(m: unknown\) => ui\.onThanThuc\(m\)\)/,
    );
    expect(src("./ui.ts")).toMatch(/currentThanThuc = parseThanThucSyncMsg\(raw\) \?\? /);
    // bảng Đạo thể kiểu mới tự đổ Thần thức / Đạo tâm (`lifeSections` gọi `thanThucLines`)
    expect(src("./panels/dao-the-moi.ts")).toMatch(
      /lifeSections\(deps!\.life\(\), deps!\.thanThuc\(\), deps!\.realm\(\)\)/,
    );
    expect(src("./dao-the-model.ts")).toMatch(/thuc: thanThucLines\(thanThuc, realm\)/);
  });
});
