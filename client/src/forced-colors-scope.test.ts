import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Màu hệ thống (`Canvas`, `ButtonText`...) chỉ có nghĩa khi trình duyệt ÉP MÀU (Windows High Contrast): ở bản MẶC ĐỊNH chúng là trắng / đen cứng, nên một luật dùng chúng mà nằm NGOÀI khối
// `@media (forced-colors: active)` sẽ làm bảng "Phiên bản đã cũ" thành nền trắng và nút chính có viền đen cho MỌI người chơi. Khe hở A tìm thấy khi duyệt #1960 (07/12): đổi `@media (forced-colors: active)`
// thành `@media all` vẫn xanh cả kịch bản Chrome (chỉ đo khi ép màu) lẫn mọi test khác. Test này canh NGUỒN CSS; hành vi thật ở chế độ thường đo trong `client/scripts/check-forced-colors.mjs`.

/** Từ khoá màu hệ thống (CSS Color 4). Viết HOA ĐẦU CHỮ đúng như spec: tên lớp / thuộc tính thường toàn chữ thường nên không trùng. */
const SYSTEM_COLORS = [
  "AccentColor",
  "AccentColorText",
  "ActiveText",
  "ButtonBorder",
  "ButtonFace",
  "ButtonText",
  "Canvas",
  "CanvasText",
  "Field",
  "FieldText",
  "GrayText",
  "Highlight",
  "HighlightText",
  "LinkText",
  "Mark",
  "MarkText",
  "SelectedItem",
  "SelectedItemText",
  "VisitedText",
];
const SYSTEM_COLOR_RE = new RegExp(`(?<![\\w-])(?:${SYSTEM_COLORS.join("|")})(?![\\w-])`);

/** Vỏ `@media` có giới hạn ĐÚNG chế độ ép màu: có `(forced-colors: active)`, không danh sách "hoặc" (dấu phẩy) và không `not` (hai dạng này rò sang bản mặc định). */
function isForcedColorsOnly(prelude: string): boolean {
  return (
    /^@media\b/i.test(prelude) &&
    /\(\s*forced-colors\s*:\s*active\s*\)/i.test(prelude) &&
    !prelude.includes(",") &&
    !/\bnot\b/i.test(prelude)
  );
}

interface ScopeScan {
  /** số khối lá (`selector { khai báo }`) có dùng màu hệ thống */
  withSystemColor: number;
  /** các khối dùng màu hệ thống mà KHÔNG nằm trong vỏ chỉ-ép-màu */
  outside: string[];
  /** ngoặc nhọn cân bằng (nếu lệch thì bộ quét không đáng tin) */
  balanced: boolean;
}

/** Quét CSS: bỏ chú thích, theo dõi chồng "đầu khối" (selector / at-rule) bằng đếm ngoặc nhọn. Đủ cho tệp của dự án (không có `{` trong chuỗi / `url()`; `balanced` canh điều đó). */
function scanSystemColorScope(css: string): ScopeScan {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const stack: string[] = [];
  const outside: string[] = [];
  let withSystemColor = 0;
  let buf = "";
  let balanced = true;
  for (const ch of src) {
    if (ch === "{") {
      stack.push(buf.trim());
      buf = "";
    } else if (ch === "}") {
      const prelude = stack.pop();
      if (prelude === undefined) {
        balanced = false;
      } else if (SYSTEM_COLOR_RE.test(buf)) {
        withSystemColor++;
        if (!stack.some(isForcedColorsOnly)) outside.push(`${prelude} { ${buf.trim()} }`);
      }
      buf = "";
    } else {
      buf += ch;
    }
  }
  if (stack.length > 0) balanced = false;
  return { withSystemColor, outside, balanced };
}

describe("scanSystemColorScope: bộ quét", () => {
  it("luật dùng màu hệ thống TRONG @media (forced-colors: active): đạt", () => {
    const s = scanSystemColorScope(
      `@media (forced-colors: active) { #a { background-color: Canvas; } .b, #c .b { border: 1px solid ButtonText; } }`,
    );
    expect(s).toEqual({ withSystemColor: 2, outside: [], balanced: true });
  });
  it("lồng thêm điều kiện bằng `and` vẫn đạt", () => {
    const s = scanSystemColorScope(
      `@media (forced-colors: active) and (max-width: 640px) { #a { color: CanvasText; } }`,
    );
    expect(s.outside).toEqual([]);
  });
  it("ĐỘT BIẾN `@media all` / không vỏ / vỏ khác: lộ ra là luật nằm ngoài", () => {
    for (const shell of ["@media all", "@media (pointer: coarse)", "@media screen"]) {
      const s = scanSystemColorScope(`${shell} { #a { background-color: Canvas; } }`);
      expect(s.outside, shell).toHaveLength(1);
    }
    expect(scanSystemColorScope(`#a { border: 1px solid ButtonText; }`).outside).toHaveLength(1);
  });
  it("danh sách 'hoặc' hay `not` rò sang bản mặc định: không tính là vỏ ép màu", () => {
    for (const shell of [
      "@media (forced-colors: active), print",
      "@media not (forced-colors: active)",
    ]) {
      expect(
        scanSystemColorScope(`${shell} { #a { color: Canvas; } }`).outside,
        shell,
      ).toHaveLength(1);
    }
  });
  it("chú thích nhắc `Canvas` / `ButtonText` không bị tính; tên chữ thường (canvas, button) không phải màu hệ thống", () => {
    const s = scanSystemColorScope(
      `/* nền Canvas, viền ButtonText */ canvas { color: red; } .button-text { color: blue; } #x { font: 12px Mark-up; }`,
    );
    expect(s.withSystemColor).toBe(0);
  });
  it("khối lá đứng SAU một khối lồng nhau vẫn được xét đúng vỏ", () => {
    const s = scanSystemColorScope(
      `@media (forced-colors: active) { #a { color: Canvas; } } #b { color: ButtonText; }`,
    );
    expect(s.withSystemColor).toBe(2);
    expect(s.outside).toHaveLength(1);
    expect(s.outside[0]).toContain("#b");
  });
});

describe("CSS của client: màu hệ thống chỉ nằm trong @media (forced-colors: active)", () => {
  const dir = new URL(".", import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith(".css"));
  const scans = files.map(
    (f) => [f, scanSystemColorScope(readFileSync(new URL(f, dir), "utf-8"))] as const,
  );

  it("có tệp CSS để quét (không đạt vì quét rỗng)", () => {
    expect(files).toContain("style.css");
  });
  it("mọi tệp: ngoặc nhọn cân bằng (bộ quét đáng tin)", () => {
    for (const [f, s] of scans) expect(s.balanced, f).toBe(true);
  });
  it("không luật nào dùng màu hệ thống ngoài khối ép màu (bản mặc định không đổi)", () => {
    for (const [f, s] of scans) expect(s.outside, f).toEqual([]);
  });
  it("style.css còn đúng các luật ép màu đã biết (không đạt vì xoá hết luật cho khỏi vi phạm)", () => {
    const style = scans.find(([f]) => f === "style.css")![1];
    // #outdated-modal (Canvas) + `.auth-btn-primary, #login .auth-btn-primary` (ButtonText)
    expect(style.withSystemColor).toBeGreaterThanOrEqual(2);
  });
});
