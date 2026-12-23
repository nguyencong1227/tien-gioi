// Canh việc tách `shared/src/social.ts` (#2425, giảm gói KHỞI ĐỘNG): bảng thành tựu / bảng xếp hạng / lịch trùm thế giới chỉ panel Xã hội (nạp lười) cần,
// nên một gói chỉ dùng phần khởi động (`titleOf`, `TITLE_BY_ID`, `SOCIAL_MSG`) KHÔNG được mang chúng theo.
// Dựng THẬT bằng Vite / Rollup (cùng bộ tree-shake với gói production) thay vì đoán: Rollup coi `Object.fromEntries(...)` / `.map(...)` ở đầu tệp là có hiệu ứng phụ,
// nên thiếu chú thích `/* @__PURE__ */` ở `ACHIEVEMENT_BY_ID` thì cả bảng ~15 KB bị ép vào gói khởi động dù không ai ở đó dùng (đo 23/12/2026: -3,9 KiB gzip khi đúng).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build, type Plugin } from "vite";
import { describe, expect, it } from "vitest";

const CLIENT_DIR = fileURLToPath(new URL("..", import.meta.url));
const SHARED_SRC = fileURLToPath(new URL("../../shared/src/", import.meta.url));

/** Dựng một entry ảo (`code`) và trả về mã mọi chunk nối lại. Không minify để chuỗi chữ còn nguyên (tree-shake vẫn như bản thật). */
async function bundleOf(code: string): Promise<string> {
  const id = "virtual:social-split-entry";
  const plugin: Plugin = {
    name: "social-split-entry",
    resolveId: (s) => (s === id ? `\0${id}` : null),
    load: (s) => (s === `\0${id}` ? code : null),
  };
  const out = await build({
    configFile: false,
    root: CLIENT_DIR,
    logLevel: "silent",
    plugins: [plugin],
    build: {
      write: false,
      minify: false,
      reportCompressedSize: false,
      rollupOptions: { input: id },
    },
  });
  const outputs = Array.isArray(out) ? out : [out];
  const chunks = outputs.flatMap((o) => ("output" in o ? o.output : []));
  return chunks.map((c) => (c.type === "chunk" ? c.code : "")).join("\n");
}

// Chuỗi đặc trưng: một dòng của bảng thành tựu, của cột bảng xếp hạng, của lịch trùm thế giới
const ACH = '"kiep_2"';
const BOARD = '"Cảnh giới cao nhất"';
const WBOSS = '"han_van_trua"';

describe("tách social.ts: gói khởi động không mang bảng của panel Xã hội", () => {
  it("chỉ dùng titleOf / TITLE_BY_ID / SOCIAL_MSG: KHÔNG có bảng thành tựu, cột bảng xếp hạng, lịch trùm", async () => {
    const code = await bundleOf(
      `import { titleOf, TITLE_BY_ID, SOCIAL_MSG } from "@tien-gioi/shared";
       console.log(titleOf("lh2"), TITLE_BY_ID, SOCIAL_MSG.boards);`,
    );
    expect(code.includes('"Tái Sinh"'), "bảng danh hiệu phải có (khởi động cần)").toBe(true);
    expect(
      code.includes(ACH),
      "bảng thành tựu lọt vào gói khởi động (thiếu @__PURE__ ở ACHIEVEMENT_BY_ID?)",
    ).toBe(false);
    expect(code.includes(BOARD), "cột bảng xếp hạng lọt vào gói khởi động").toBe(false);
    expect(code.includes(WBOSS), "lịch trùm thế giới lọt vào gói khởi động").toBe(false);
  }, 300_000);

  it("ĐỐI CHỨNG: dùng ACHIEVEMENTS / BOARD_COLUMNS / WORLD_BOSS_SCHEDULE thì bảng CÓ trong gói (phép đo có răng)", async () => {
    const code = await bundleOf(
      `import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, BOARD_COLUMNS, WORLD_BOSS_SCHEDULE } from "@tien-gioi/shared";
       console.log(ACHIEVEMENTS, ACHIEVEMENT_BY_ID, BOARD_COLUMNS, WORLD_BOSS_SCHEDULE);`,
    );
    expect(code.includes(ACH), "bảng thành tựu phải có khi được dùng").toBe(true);
    expect(code.includes(BOARD), "cột bảng xếp hạng phải có khi được dùng").toBe(true);
    expect(code.includes(WBOSS), "lịch trùm phải có khi được dùng").toBe(true);
  }, 300_000);
});

describe("tách social.ts: cấu trúc tệp", () => {
  const read = (name: string): string => readFileSync(`${SHARED_SRC}${name}`, "utf8");

  it("social.ts chỉ còn là tệp XUẤT LẠI (không khai báo gì: bundler không có mã nào để ép vào gói khởi động)", () => {
    const code = read("social.ts")
      .split("\n")
      .filter((l) => l.trim() !== "" && !l.trim().startsWith("//"));
    expect(code.length).toBeGreaterThan(0);
    for (const l of code)
      expect(l, `social.ts chỉ được có export * from: "${l}"`).toMatch(
        /^export \* from "\.\/social-[a-z-]+";$/,
      );
  });

  it("ACHIEVEMENT_BY_ID có @__PURE__ ở CẢ Object.fromEntries và .map", () => {
    const src = read("social-achievements.ts");
    const at = src.indexOf("export const ACHIEVEMENT_BY_ID");
    expect(at).toBeGreaterThan(0);
    const decl = src.slice(at, src.indexOf(";", at) + 1).replace(/\s+/g, " ");
    expect(decl).toMatch(/\/\* @__PURE__ \*\/ Object\.fromEntries\(/);
    expect(decl).toMatch(/\/\* @__PURE__ \*\/ ACHIEVEMENTS\.map\(/);
  });
});
