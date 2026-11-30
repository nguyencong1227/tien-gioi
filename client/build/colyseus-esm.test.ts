// Canh bản ESM của Colyseus trong gói production (#1702): `exports` của `@colyseus/schema` / `colyseus.js` đặt "browser" trước "import" nên mặc định Vite lấy bản UMD / CJS (-8 KiB gzip khi dùng ESM).
// Không có test này thì ai đó xoá alias (hoặc nâng phiên bản đổi thư mục) cũng chỉ làm gói tải phình lặng lẽ tới khi `check:budget` chạm trần.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import config, { esmEntry } from "../vite.config";

type Alias = { find: RegExp; replacement: string };
type ConfigFn = (env: { mode: string; command: string }) => {
  resolve?: { alias?: Alias[] };
  plugins?: { name?: string }[];
};
const configOf = (mode: string) =>
  (config as unknown as ConfigFn)({ mode, command: mode === "production" ? "build" : "serve" });
const resolveOf = (mode: string) => configOf(mode).resolve;

describe("alias ESM của Colyseus ở bản production", () => {
  it("hai gói được trỏ vào tệp ESM CÓ THẬT", () => {
    const alias = resolveOf("production")?.alias ?? [];
    for (const pkg of ["@colyseus/schema", "colyseus.js"]) {
      const a = alias.find((x) => x.find.test(pkg));
      expect(a, `thiếu alias cho ${pkg}`).toBeDefined();
      expect(a!.replacement).toMatch(/build\/esm\/index\.mjs$/);
      expect(existsSync(a!.replacement), a!.replacement).toBe(true);
    }
  });

  it("alias chỉ khớp ĐÚNG tên gói (không nuốt đường dẫn con)", () => {
    const alias = resolveOf("production")?.alias ?? [];
    const schema = alias.find((x) => x.find.test("@colyseus/schema"))!;
    expect(schema.find.test("@colyseus/schema/decorators")).toBe(false);
    expect(schema.find.test("@colyseus/schema-extra")).toBe(false);
  });

  it("dev / test KHÔNG đổi (không alias Colyseus)", () => {
    const alias = resolveOf("development")?.alias ?? [];
    expect(alias.some((x) => x.find.test("colyseus.js") || x.find.test("@colyseus/schema"))).toBe(
      false,
    );
  });

  it("plugin bỏ H3Transport được nối vào cấu hình dựng (#1702)", () => {
    expect(configOf("production").plugins?.some((p) => p?.name === "tg-colyseus-no-h3")).toBe(true);
  });

  it("thiếu tệp ESM thì ném lỗi rõ chứ không im lặng quay về UMD", () => {
    expect(() => esmEntry("khong-co-goi-nay/build/esm/index.mjs")).toThrow(/không thấy/);
  });
});
