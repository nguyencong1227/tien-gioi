import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import ts from "typescript";
import { NPCS, QUESTS, SECT_QUESTS } from "@tien-gioi/shared";
import {
  SERVER_TEXT_TARGETS,
  cutServerText,
  leaksIn,
  probeOf,
  stripServerText,
  targetOf,
} from "./strip-server-text";

// Cắt lời thoại chỉ máy chủ dùng khỏi gói client (#1658). Test chạy CHÍNH plugin trên NGUỒN THẬT của `shared/src` (không chép mẫu), đối chiếu với số khối dữ liệu thật
// (`QUESTS.length`, `NPCS.length`, `SECT_QUESTS.length`: mỗi phần tử có đúng một khối), rồi các ca đột biến bằng nguồn giả.

const ROOT = resolve(__dirname, "../..");
const SHARED_SRC = join(ROOT, "shared/src");
const read = (file: string) => readFileSync(join(SHARED_SRC, `${file}.ts`), "utf-8");

/** Số khối `key: <literal>` còn NỘI DUNG (mảng / object có chữ) trong mã. */
function nonEmptyBlocks(code: string, key: string): number {
  const sf = ts.createSourceFile("x.ts", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  let n = 0;
  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) &&
      node.name.text === key
    ) {
      const init = node.initializer;
      if (ts.isArrayLiteralExpression(init) && init.elements.length > 0) n++;
      if (
        ts.isObjectLiteralExpression(init) &&
        init.properties.some(
          (p) =>
            ts.isPropertyAssignment(p) &&
            ts.isArrayLiteralExpression(p.initializer) &&
            p.initializer.elements.length > 0,
        )
      )
        n++;
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return n;
}

/** Số khai báo KIỂU (`PropertySignature`) tên `key` trong mã. */
function typeDecls(code: string, key: string): number {
  const sf = ts.createSourceFile("x.ts", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  let n = 0;
  const visit = (node: ts.Node): void => {
    if (ts.isPropertySignature(node) && ts.isIdentifier(node.name) && node.name.text === key) n++;
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return n;
}

const ORACLE: Record<string, number> = {
  quests: QUESTS.length,
  npcs: NPCS.length,
  "sect-depth": SECT_QUESTS.length,
};

describe("strip-server-text: trên nguồn thật của shared/src", () => {
  for (const { file, key } of SERVER_TEXT_TARGETS) {
    const code = read(file);
    const r = cutServerText(code, join(SHARED_SRC, `${file}.ts`), key);

    it(`${file}.ts: cắt đúng số khối dữ liệu thật (${ORACLE[file]}), không thừa không thiếu`, () => {
      expect(ORACLE[file]).toBeGreaterThan(10); // dữ liệu thật, không phải mảng rỗng
      expect(r.cuts).toBe(ORACLE[file]);
    });

    it(`${file}.ts: không còn khối \`${key}\` nào có chữ; mọi chuỗi của khối đã cắt biến mất khỏi mã`, () => {
      expect(nonEmptyBlocks(code, key)).toBeGreaterThan(0); // nguồn gốc CÓ chữ (kiểm không rỗng giả)
      expect(nonEmptyBlocks(r.code, key)).toBe(0);
      expect(r.texts.length).toBeGreaterThan(r.cuts);
      for (const p of r.texts.map(probeOf).filter((x): x is string => x !== null))
        expect(r.code.includes(p)).toBe(false);
    });

    it(`${file}.ts: khai báo KIỂU \`${key}\` (PropertySignature) giữ nguyên, mã còn đọc được`, () => {
      expect(typeDecls(r.code, key)).toBe(typeDecls(code, key));
      const out = ts.transpileModule(r.code, {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
        reportDiagnostics: true,
      });
      expect(out.diagnostics ?? []).toEqual([]);
      expect(r.code.length).toBeLessThan(code.length);
    });
  }

  it("cắt giữ NGUYÊN HÌNH (khung rỗng, không `undefined`): nhiệm vụ đầu có `talk` đủ ba khoá, NPC đầu có `dialog` là mảng", () => {
    const q = cutServerText(read("quests"), "quests.ts", "talk").code;
    expect(q).toContain("talk: { offer: [], progress: [], complete: [] }");
    const n = cutServerText(read("npcs"), "npcs.ts", "dialog").code;
    expect(n).toContain("dialog: []");
  });

  it("tổng cộng bỏ khỏi mã nguồn >= 20 KB (đo thật 30/11: ~-15,77 KiB gzip)", () => {
    let saved = 0;
    for (const { file, key } of SERVER_TEXT_TARGETS) {
      const code = read(file);
      saved += code.length - cutServerText(code, `${file}.ts`, key).code.length;
    }
    expect(saved).toBeGreaterThan(20_000);
  });
});

describe("strip-server-text: danh sách tệp đích đủ (không để lời thoại của tệp dữ liệu mới lọt vào gói)", () => {
  it("danh sách đích đúng ba tệp đã chốt", () => {
    expect(SERVER_TEXT_TARGETS.map((t) => `${t.file}:${t.key}`)).toEqual([
      "quests:talk",
      "npcs:dialog",
      "sect-depth:talk",
    ]);
  });

  it("mọi tệp shared/src (không kể test) có khối `talk` / `dialog` literal CÓ chữ đều nằm trong danh sách đích", () => {
    const targets = new Map<string, string>(SERVER_TEXT_TARGETS.map((t) => [t.file, t.key]));
    const stray: string[] = [];
    for (const name of readdirSync(SHARED_SRC)) {
      if (!name.endsWith(".ts") || name.endsWith(".test.ts")) continue;
      const code = readFileSync(join(SHARED_SRC, name), "utf-8");
      for (const key of ["talk", "dialog"])
        if (nonEmptyBlocks(code, key) > 0 && targets.get(name.replace(/\.ts$/, "")) !== key)
          stray.push(`${name}: khối \`${key}\` có chữ nhưng không nằm trong SERVER_TEXT_TARGETS`);
    }
    expect(stray).toEqual([]);
  });
});

describe("strip-server-text: nguồn giả (đột biến cách viết)", () => {
  it("khai báo kiểu `talk: {...}` KHÔNG bị đụng, dữ liệu thì bị cắt", () => {
    const src = `interface Q { talk: { offer: string[] } }\nconst a: Q[] = [{ talk: { offer: ["một câu thoại đủ dài để dò"] } }];\n`;
    const r = cutServerText(src, "x.ts", "talk");
    expect(r.cuts).toBe(1);
    expect(r.code).toContain("interface Q { talk: { offer: string[] } }");
    expect(r.code).toContain("{ talk: { offer: [] } }");
  });

  it("giá trị không phải literal (`talk: t.talk`) giữ nguyên, không tính là đã cắt", () => {
    const r = cutServerText(`const q = { talk: t.talk, dialog: lines };`, "x.ts", "talk");
    expect(r.cuts).toBe(0);
    expect(r.code).toBe(`const q = { talk: t.talk, dialog: lines };`);
  });

  it("chuỗi chứa `{`, `[`, `talk: {` không làm lệch ranh giới khối (lý do dùng AST thay biểu thức chính quy)", () => {
    const src = `const a = { talk: { offer: ["gặp ta: talk: { ] [ } ngoài trấn", 'còn \\'}\\' nữa'], progress: [], complete: [\`ok\`] }, id: "giữ" };`;
    const r = cutServerText(src, "x.ts", "talk");
    expect(r.cuts).toBe(1);
    expect(r.code).toBe(
      `const a = { talk: { offer: [], progress: [], complete: [] }, id: "giữ" };`,
    );
    expect(r.texts).toContain("gặp ta: talk: { ] [ } ngoài trấn");
  });

  it('khoá viết dạng chuỗi (`"dialog": [...]`) cũng cắt', () => {
    const r = cutServerText(
      `const n = { "dialog": ["một câu chào dài hơn mười sáu"] };`,
      "x.ts",
      "dialog",
    );
    expect(r.cuts).toBe(1);
    expect(r.code).toBe(`const n = { "dialog": [] };`);
  });

  it("hình lạ: object `talk` có thuộc tính không phải mảng literal thì ném lỗi (không đoán)", () => {
    expect(() =>
      cutServerText(`const a = { talk: { offer: "một chuỗi" } };`, "x.ts", "talk"),
    ).toThrow(/không phải mảng literal/);
  });

  it("đổi tên thuộc tính (`talk` -> `lines`) thì cắt được 0 khối (cổng 'cắt 0 khối' sẽ làm build đỏ)", () => {
    expect(cutServerText(`const a = { lines: { offer: ["x"] } };`, "x.ts", "talk").cuts).toBe(0);
  });
});

describe("strip-server-text: plugin (hook của Vite)", () => {
  /** Chạy hook `generateBundle` với bối cảnh giả; trả thông báo lỗi (hoặc null nếu qua). */
  function runGenerate(
    plugin: ReturnType<typeof stripServerText>,
    chunks: Record<string, string>,
  ): string | null {
    const bundle = Object.fromEntries(
      Object.entries(chunks).map(([k, code]) => [k, { type: "chunk", code }]),
    );
    let err: string | null = null;
    const ctx = {
      error(msg: string) {
        err = msg;
        throw new Error(msg);
      },
    };
    try {
      (plugin.generateBundle as (this: unknown, o: unknown, b: unknown) => void).call(
        ctx,
        {},
        bundle,
      );
    } catch {
      /* lỗi đã ghi vào err */
    }
    return err;
  }
  const transform = (plugin: ReturnType<typeof stripServerText>, code: string, id: string) =>
    (plugin.transform as (this: unknown, c: string, i: string) => { code: string } | null).call(
      {},
      code,
      id,
    );
  const idOf = (file: string) => join(SHARED_SRC, `${file}.ts`);

  /** Cho plugin "thấy" cả ba tệp đích với nguồn thật. */
  function fed(skip: string[] = []) {
    const p = stripServerText();
    for (const t of SERVER_TEXT_TARGETS)
      if (!skip.includes(t.file)) transform(p, read(t.file), idOf(t.file));
    return p;
  }

  it("chỉ chạy ở `vite build`, đứng trước các plugin khác", () => {
    const p = stripServerText();
    expect(p.apply).toBe("build");
    expect(p.enforce).toBe("pre");
  });

  it("tệp khác (kể cả trùng tên ở thư mục khác, hay kèm ?query) xử lý đúng: chỉ ba tệp của shared/src", () => {
    const p = stripServerText();
    expect(transform(p, "const talk = { talk: { a: [] } }", "/x/client/src/quests.ts")).toBeNull();
    expect(transform(p, "export {}", join(SHARED_SRC, "items.ts"))).toBeNull();
    expect(targetOf(`${idOf("npcs")}?v=1`)?.file).toBe("npcs");
    expect(targetOf(idOf("quests").replace(/\//g, "\\"))?.file).toBe("quests");
    expect(targetOf("/x/shared/src/quests.test.ts")).toBeUndefined();
  });

  it("đủ ba tệp đều cắt được và gói sạch: build qua", () => {
    expect(runGenerate(fed(), { "index.js": "console.log('gói sạch')" })).toBeNull();
  });

  it("đột biến: một tệp đích KHÔNG qua plugin (vd không vào gói) => build ĐỎ", () => {
    for (const t of SERVER_TEXT_TARGETS)
      expect(runGenerate(fed([t.file]), { "index.js": "x" })).toMatch(
        new RegExp(`cắt được 0 khối .* shared/src/${t.file}\\.ts`),
      );
  });

  it("đột biến: tệp đích đổi cách viết nên cắt được 0 khối => build ĐỎ", () => {
    const p = fed(["npcs"]);
    transform(p, `export const NPCS = [{ lines: ["x"] }];`, idOf("npcs"));
    expect(runGenerate(p, { "index.js": "x" })).toMatch(/cắt được 0 khối `dialog`/);
  });

  it("đột biến: đoạn chữ đã cắt vẫn còn trong một chunk => build ĐỎ, nêu chunk và đoạn chữ", () => {
    const real = cutServerText(read("npcs"), "npcs.ts", "dialog").texts.map(probeOf).find(Boolean)!;
    const err = runGenerate(fed(), { "index.js": "a", "game.js": `x="${real}";` });
    expect(err).toMatch(/vẫn còn trong gói client: game\.js/);
    expect(err).toContain(real.slice(0, 20));
  });

  it("leaksIn / probeOf: đoạn quá ngắn bỏ, tối đa 5 báo cáo, lấy đoạn dài nhất không chứa ký tự dễ viết khác", () => {
    expect(probeOf("ngắn")).toBeNull();
    expect(probeOf('một "câu" dài hơn mười sáu ký tự nhưng có dấu ngoặc kép')).toBe(
      " dài hơn mười sáu ký tự nhưng có dấu ngoặc kép",
    );
    const many = Array.from({ length: 9 }, (_, i) => `đoạn chữ số ${i} đủ dài để dò`);
    expect(leaksIn({ a: many.join("|") }, many)).toHaveLength(5);
    expect(leaksIn({ a: "sạch" }, many)).toEqual([]);
  });
});

// ---- Tiền đề của việc cắt: client KHÔNG đọc `.talk` / `.dialog` của dữ liệu (chỉ máy chủ dùng) ----
const MARK = "ngoại-lệ-talk-dialog";
function clientSources(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) clientSources(p, out);
    else if (name.endsWith(".ts") && !name.endsWith(".test.ts")) out.push(p);
  }
  return out;
}
/** Dòng đọc `.talk` / `.dialog` (hoặc bóc `{ talk }` / `{ dialog }`) không có chú thích ngoại lệ. */
export function readsServerText(src: string): string[] {
  const bad: string[] = [];
  src.split("\n").forEach((line, i) => {
    if (line.includes(MARK)) return;
    if (/\.(talk|dialog)\b/.test(line) || /\{[^{}]*\b(talk|dialog)\b[^{}]*\}\s*=[^=]/.test(line))
      bad.push(`${i + 1}: ${line.trim().slice(0, 100)}`);
  });
  return bad;
}

describe("client không đọc lời thoại chỉ máy chủ dùng (`QuestDef.talk`, `NpcDef.dialog`)", () => {
  it("client/src (không kể test): không chỗ nào đọc `.talk` / `.dialog` ngoài ngoại lệ có chú thích", () => {
    const bad: string[] = [];
    for (const f of clientSources(join(ROOT, "client/src")))
      for (const b of readsServerText(readFileSync(f, "utf-8")))
        bad.push(`${f.replace(ROOT, "")}:${b}`);
    expect(bad).toEqual([]);
  });

  it("đột biến: thêm `q.talk.offer` / `npc.dialog` / `const { talk } = q` vào client thì kiểm ĐỎ; chú thích ngoại lệ cho qua", () => {
    expect(readsServerText("const t = quest.talk.offer[0];")).toHaveLength(1);
    expect(readsServerText("const l = npc.dialog;")).toHaveLength(1);
    expect(readsServerText("const { talk } = def;")).toHaveLength(1);
    expect(readsServerText("const { a, dialog } = def;")).toHaveLength(1);
    expect(readsServerText(`ambushDlg = r.dialog; // ${MARK}: phục kích`)).toEqual([]);
    expect(readsServerText("const { a } = def; // không liên quan")).toEqual([]);
  });

  it("các ngoại lệ hiện có đều là `dialog` của hộp thoại phục kích (panels/ambush-modal.ts, trước #2383 ứng viên 5 ở ui.ts), không phải NpcDef", () => {
    const hits = clientSources(join(ROOT, "client/src")).flatMap((f) =>
      readFileSync(f, "utf-8")
        .split("\n")
        .filter((l) => l.includes(MARK))
        .map((l) => `${f.replace(ROOT, "")}: ${l.trim()}`),
    );
    expect(hits).toHaveLength(2);
    for (const h of hits) {
      expect(h).toContain("client/src/panels/ambush-modal.ts");
      expect(h).toMatch(/[Aa]mbush|phục kích/);
    }
  });
});
