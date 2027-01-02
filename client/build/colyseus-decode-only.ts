import ts from "typescript";
import type { Plugin } from "vite";

/**
 * Client chỉ GIẢI MÃ state của `@colyseus/schema`; phần mã hoá (`Encoder`) và in gỡ lỗi chỉ máy chủ hoặc người viết thư viện dùng. Rollup không tự bỏ được vì chúng là phương thức tĩnh nằm trong lớp còn dùng
 * (`Reflection.encode` giữ cả lớp `Encoder`). Plugin gỡ đúng các phương thức dưới đây khỏi bản ESM, phần còn lại do Rollup tỉa.
 *
 * Chỉ `vite build`. Chống vô hiệu IM LẶNG: nâng phiên bản mà thiếu một phương thức, hoặc không gặp tệp, thì build ĐỎ (như `colyseus-no-h3`). Test `colyseus-decode-only.test.ts` canh việc không mã nào
 * còn lại trong gói gọi tới chúng và giải mã thật vẫn đúng.
 */
export const DROPPED_METHODS: Readonly<Record<string, readonly string[]>> = {
  Reflection: ["encode"],
  Schema: ["debugRefIds", "debugRefIdsFromDecoder", "debugChanges", "debugChangesDeep"],
  TypeContext: ["debug"],
};

const FILE_RE = /@colyseus[\\/]schema[\\/]build[\\/]esm[\\/]index\.mjs$/;

/** Gỡ `DROPPED_METHODS` khỏi mã nguồn; ném lỗi nếu thiếu cái nào. */
export function dropEncodeMethods(code: string): string {
  const sf = ts.createSourceFile(
    "schema.mjs",
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS,
  );
  const cuts: { start: number; end: number }[] = [];
  const missing = new Set(
    Object.entries(DROPPED_METHODS).flatMap(([c, ms]) => ms.map((m) => `${c}.${m}`)),
  );
  for (const st of sf.statements) {
    if (!ts.isClassDeclaration(st) || !st.name) continue;
    for (const m of st.members) {
      if (!ts.isMethodDeclaration(m)) continue;
      if (missing.delete(`${st.name.text}.${m.name.getText(sf)}`))
        cuts.push({ start: m.getStart(sf), end: m.end });
    }
  }
  if (missing.size > 0)
    throw new Error(
      `colyseus-decode-only: không thấy ${[...missing].join(", ")} trong @colyseus/schema (nâng phiên bản?). Cập nhật \`client/build/colyseus-decode-only.ts\` hoặc bỏ plugin.`,
    );
  let out = code;
  for (const c of cuts.sort((a, b) => b.start - a.start))
    out = out.slice(0, c.start) + out.slice(c.end);
  return out;
}

export function colyseusDecodeOnly(): Plugin {
  let hits = 0;
  return {
    name: "tg-colyseus-decode-only",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      if (!FILE_RE.test(id.split("?")[0]!)) return null;
      hits++;
      return { code: dropEncodeMethods(code), map: null };
    },
    buildEnd(error) {
      if (!error && hits === 0)
        throw new Error(
          "colyseus-decode-only: gói không còn nhập `@colyseus/schema/build/esm/index.mjs`. Cập nhật đường dẫn hoặc bỏ plugin.",
        );
    },
  };
}
