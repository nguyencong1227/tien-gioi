import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import { BOSSES, DROP_TABLES, KY_NGO_EVENTS, MONSTER_CAP, MONSTERS } from "@tien-gioi/shared";
import {
  SERVER_FIELD_TARGETS,
  fieldTargetOf,
  pruneServerFields,
  pruneZeroCaps,
  stripServerFields,
  type FieldTarget,
} from "./strip-server-fields";

// Cắt trường chỉ máy chủ dùng của `MONSTERS` / `BOSSES` khỏi gói client (#1702 lát 2/4). Ba lớp: (1) cắt đúng và còn hợp lệ trên NGUỒN THẬT của `shared/src`; (2) lưới an toàn BẰNG KIỂU: client và mã `shared/`
// trong gói KHÔNG đọc trường đã bỏ (quét bằng trình biên dịch TypeScript, không đoán bằng grep); (3) nguồn giả / hook của plugin (đột biến cách viết).

const ROOT = resolve(__dirname, "../..");
const SHARED_SRC = join(ROOT, "shared/src");
const read = (file: string) => readFileSync(join(SHARED_SRC, `${file}.ts`), "utf-8");
const target = (file: string): FieldTarget => SERVER_FIELD_TARGETS.find((t) => t.file === file)!;
const parse = (code: string) =>
  ts.createSourceFile("x.ts", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

/** Phần tử object literal của mảng khai báo `decl` trong `code`. */
function elementsOf(code: string, decl: string): ts.ObjectLiteralExpression[] {
  const sf = parse(code);
  for (const st of sf.statements)
    if (ts.isVariableStatement(st))
      for (const d of st.declarationList.declarations)
        if (ts.isIdentifier(d.name) && d.name.text === decl && d.initializer) {
          let init = d.initializer;
          while (ts.isAsExpression(init) || ts.isParenthesizedExpression(init))
            init = init.expression;
          if (ts.isArrayLiteralExpression(init))
            return init.elements.filter(ts.isObjectLiteralExpression);
        }
  throw new Error(`không thấy ${decl}`);
}
const keysOf = (o: ts.ObjectLiteralExpression): string[] =>
  o.properties.flatMap((p) =>
    ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p)
      ? [(p.name as ts.Identifier | ts.StringLiteral).text]
      : [],
  );
const child = (o: ts.ObjectLiteralExpression, key: string): ts.Expression | undefined => {
  const p = o.properties.find(
    (x): x is ts.PropertyAssignment =>
      ts.isPropertyAssignment(x) && (x.name as ts.Identifier).text === key,
  );
  return p?.initializer;
};

describe("pruneZeroCaps: bỏ dòng 0 của MONSTER_CAP", () => {
  const bang = (code: string): Record<string, number> => {
    const m = /export const MONSTER_CAP: Record<string, number> = (\{[^}]*\})/.exec(code)!;
    return Object.fromEntries(
      [...m[1]!.matchAll(/(\w+): (\d+)/g)].map((x) => [x[1]!, Number(x[2])] as const),
    );
  };

  it("nguồn thật: còn đúng các loài có trần khác 0, phần còn lại của tệp không đổi, mã hợp lệ", () => {
    const goc = read("game");
    const r = pruneZeroCaps(goc, "game.ts");
    const con = Object.entries(MONSTER_CAP).filter(([, n]) => n !== 0);
    expect(con.length).toBeGreaterThan(0);
    expect(bang(r.code)).toEqual(Object.fromEntries(con));
    expect(r.cuts).toBe(Object.keys(MONSTER_CAP).length - con.length);
    const dau = goc.indexOf("export const MONSTER_CAP");
    const cuoi = goc.slice(goc.indexOf("\n};", dau) + 2);
    expect(r.code.startsWith(goc.slice(0, dau))).toBe(true);
    expect(r.code.endsWith(cuoi)).toBe(true);
    expect((parse(r.code) as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics).toEqual(
      [],
    );
  });

  it("plugin áp cả hai phép cắt cho game.ts", () => {
    const p = stripServerFields() as unknown as {
      transform(code: string, id: string): { code: string };
    };
    const { code } = p.transform(read("game"), join(SHARED_SRC, "game.ts"));
    expect(Object.values(bang(code))).not.toContain(0);
    expect(code).not.toMatch(/^ {4}attackCd:/m);
  });

  it("hình lạ thì ném lỗi, không đoán", () => {
    for (const la of [
      "const A = 1;",
      "const MONSTER_CAP = [];",
      "const MONSTER_CAP = { ...X };",
      "const MONSTER_CAP = { a: N };",
    ])
      // prettier-ignore
      expect(() => pruneZeroCaps(la, "x.ts"), la).toThrow("MONSTER_CAP");
  });
});

describe("strip-server-fields: trên nguồn thật của shared/src", () => {
  const monsters = pruneServerFields(read("game"), "game.ts", target("game"));
  const bosses = pruneServerFields(read("bosses"), "bosses.ts", target("bosses"));

  it("mã sau khi cắt còn HỢP LỆ cú pháp và cắt được số trường đáng kể ở cả hai tệp", () => {
    for (const r of [monsters, bosses])
      expect(
        (parse(r.code) as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics,
      ).toEqual([]);
    expect(monsters.cuts).toBeGreaterThan(MONSTERS.length * 6); // mỗi loài mất >= 6 trường (có trường tuỳ chọn, vd `slam`, chỉ ở vài loài)
    expect(bosses.cuts).toBeGreaterThan(BOSSES.length * 20);
  });

  it("MONSTERS: số loài KHÔNG đổi; mọi loài mất đủ trường chỉ-máy-chủ và GIỮ trường client đọc (id, tên, máu, bán kính, cấp, màu, nguy hiểm tối thiểu)", () => {
    const els = elementsOf(monsters.code, "MONSTERS");
    expect(els).toHaveLength(MONSTERS.length);
    const dropped = new Set(target("game").drop[""]);
    for (const el of els) {
      const keys = keysOf(el);
      for (const k of keys) expect(dropped.has(k), `${keys[0]}: còn trường ${k}`).toBe(false);
      for (const must of ["id", "name", "hp", "radius", "level", "color", "minDanger"])
        expect(keys, `${keys[0]}: thiếu ${must}`).toContain(must);
    }
    // trường tuỳ chọn client đọc vẫn còn ở loài có khai: hệ và cờ trùm
    const el = new Map(els.map((e) => [(child(e, "id") as ts.StringLiteral).text, keysOf(e)]));
    expect(el.get("thien_han_vuong")).toContain("boss");
    expect(el.get("thien_han_vuong")).toContain("element");
  });

  it("BOSSES: số trùm / chiêu / giai đoạn KHÔNG đổi; chiêu chỉ còn id, tên, hệ, hình; hình chỉ còn `t` (và `interruptPct` của chiêu hồi); giai đoạn chỉ còn `fromHp`", () => {
    const els = elementsOf(bosses.code, "BOSSES");
    expect(els).toHaveLength(BOSSES.length);
    let abilities = 0;
    let phases = 0;
    let heals = 0;
    els.forEach((el, i) => {
      expect(keysOf(el).sort(), `trùm ${i}`).toEqual(["abilities", "kind", "phases"]);
      const abs = (child(el, "abilities") as ts.ArrayLiteralExpression)
        .elements as unknown as ts.ObjectLiteralExpression[];
      expect(abs).toHaveLength(BOSSES[i]!.abilities.length);
      for (const ab of abs) {
        abilities++;
        for (const k of keysOf(ab))
          expect(["id", "name", "element", "shape"], `chiêu có ${k}`).toContain(k);
        const shape = child(ab, "shape") as ts.ObjectLiteralExpression;
        for (const k of keysOf(shape)) expect(["t", "interruptPct"]).toContain(k);
        expect(keysOf(shape)).toContain("t");
        if (keysOf(shape).includes("interruptPct")) heals++;
      }
      const ph = (child(el, "phases") as ts.ArrayLiteralExpression)
        .elements as unknown as ts.ObjectLiteralExpression[];
      expect(ph).toHaveLength(BOSSES[i]!.phases.length);
      for (const p of ph) {
        phases++;
        expect(keysOf(p), `giai đoạn của trùm ${i}`).toEqual(["fromHp"]);
      }
    });
    expect(abilities).toBe(BOSSES.reduce((n, b) => n + b.abilities.length, 0));
    expect(phases).toBe(BOSSES.reduce((n, b) => n + b.phases.length, 0));
    // chiêu hồi máu giữ `interruptPct` (thanh trùm hiện tiến độ cắt hồi máu): số chiêu hồi trong dữ liệu gốc
    expect(heals).toBe(
      BOSSES.flatMap((b) => b.abilities).filter((a) => a.shape.t === "heal").length,
    );
    expect(heals).toBeGreaterThan(0);
  });

  it("DROP_TABLES: số loài và số dòng KHÔNG đổi; mỗi dòng mất `min` / `max`, giữ `itemId` và `chance`", () => {
    const r = pruneServerFields(read("items"), "items.ts", target("items"));
    const rows = Object.values(DROP_TABLES).flat().length;
    expect(r.cuts).toBe(rows * 2);
    const sf = parse(r.code);
    expect((sf as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics).toEqual([]);
    const decl = sf.statements
      .filter(ts.isVariableStatement)
      .flatMap((st) => [...st.declarationList.declarations])
      .find((d) => d.name.getText(sf) === "DROP_TABLES")!;
    const lists = (decl.initializer as ts.ObjectLiteralExpression).properties.map(
      (p) => (p as ts.PropertyAssignment).initializer as ts.ArrayLiteralExpression,
    );
    expect(lists).toHaveLength(Object.keys(DROP_TABLES).length);
    const els = lists.flatMap((l) => [...l.elements] as ts.ObjectLiteralExpression[]);
    expect(els).toHaveLength(rows);
    for (const el of els) expect(keysOf(el)).toEqual(["itemId", "chance"]);
    expect(r.code).toContain("min: number"); // khai báo kiểu giữ nguyên
  });

  it("khai báo KIỂU (`interface MonsterKind { atk: number ... }`, `BossAbility`...) giữ nguyên: chỉ DỮ LIỆU bị cắt", () => {
    expect(monsters.code).toContain("atk: number");
    expect(bosses.code).toContain("telegraphMs: number");
    expect(bosses.code).toContain("interface BossPhase");
  });

  it("bỏ khỏi mã nguồn >= 15 KB (đo thật 30/11: tổng JS gzip -2,4 KiB, khởi động -2,4)", () => {
    const saved =
      read("game").length - monsters.code.length + (read("bosses").length - bosses.code.length);
    expect(saved).toBeGreaterThan(15000);
  });
});

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// Lưới an toàn BẰNG KIỂU: không chỗ nào của client (và mã shared/ vào gói) đọc trường đã bỏ.

/** Kiểu -> trường đã bỏ của kiểu đó (suy từ `SERVER_FIELD_TARGETS`, không chép tay). `*` = mọi trường (toàn bộ kiểu con bị bỏ theo trường cha). */
const DROPPED_BY_TYPE: Record<string, readonly string[]> = {
  MonsterKind: target("game").drop[""]!,
  SlamDef: ["*"], // `slam` bỏ nguyên
  BossDef: target("bosses").drop[""]!,
  BossEnrage: ["*"], // `enrage` bỏ nguyên
  BossAbility: target("bosses").drop["abilities[]"]!,
  BossCond: ["*"], // `cond` bỏ nguyên
  BossPhase: target("bosses").drop["phases[]"]!,
  DropEntry: target("items").drop[""]!,
  // Kỳ ngộ: client chỉ giữ `id` + `title`; lựa chọn và kết cục bỏ theo `choices`
  SuKienKyNgo: target("ky-ngo-data").drop[""]!,
  LuaChonKyNgo: ["*"],
  KetCucKyNgo: ["*"],
};
/** Hàm của shared/ chỉ máy chủ / công cụ dùng (KHÔNG nằm trong gói client: `killExp` do máy chủ tính tu vi, `rollDrops` do máy chủ tung đồ rơi, `bossViolations` do test / kiểm dữ liệu): được phép đọc trường đã bỏ. */
const SERVER_ONLY_FUNCTIONS = new Set([
  "killExp",
  "rollDrops",
  "bossViolations",
  "kyNgoViolations",
  "doatXaViolations",
]);

function scanReads(): { key: string; where: string }[] {
  const cfgPath = join(ROOT, "client/tsconfig.json");
  const cfg = ts.readConfigFile(cfgPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, join(ROOT, "client"));
  const program = ts.createProgram(parsed.fileNames, parsed.options);
  const checker = program.getTypeChecker();
  const found: { key: string; where: string }[] = [];
  for (const sf of program.getSourceFiles()) {
    const f = sf.fileName;
    if (f.includes("node_modules") || /\.test\.ts$/.test(f) || !f.startsWith(ROOT)) continue;
    const visit = (n: ts.Node): void => {
      let nameNode: ts.Node | null = null;
      if (ts.isPropertyAccessExpression(n)) nameNode = n.name;
      else if (ts.isElementAccessExpression(n) && ts.isStringLiteralLike(n.argumentExpression))
        nameNode = n.argumentExpression;
      else if (ts.isBindingElement(n))
        nameNode = n.propertyName ?? (ts.isIdentifier(n.name) ? n.name : null);
      if (nameNode) {
        const text = (nameNode as ts.Identifier | ts.StringLiteral).text;
        const decls = checker.getSymbolAtLocation(nameNode)?.declarations ?? [];
        for (const d of decls) {
          const owner = d.parent;
          if (!owner || !ts.isInterfaceDeclaration(owner)) continue;
          const dropped = DROPPED_BY_TYPE[owner.name.text];
          if (!dropped || !(dropped.includes("*") || dropped.includes(text))) continue;
          let fn: ts.Node | undefined = n;
          while (fn && !(ts.isFunctionDeclaration(fn) && fn.name)) fn = fn.parent;
          if (fn && SERVER_ONLY_FUNCTIONS.has((fn as ts.FunctionDeclaration).name!.text)) continue;
          const line = sf.getLineAndCharacterOfPosition(n.getStart()).line + 1;
          found.push({ key: `${owner.name.text}.${text}`, where: `${relative(ROOT, f)}:${line}` });
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return found;
}

describe("client không đọc trường chỉ máy chủ dùng của quái / trùm (quét BẰNG KIỂU)", () => {
  it("không chỗ nào của client / shared (không kể test và hàm chỉ máy chủ) đọc trường đã bỏ của MonsterKind, BossDef, BossAbility, BossPhase, BossEnrage, BossCond, SlamDef, DropEntry", () => {
    expect(scanReads()).toEqual([]);
  }, 60000);

  it("các hàm ngoại lệ chỉ máy chủ (`killExp`, `rollDrops`, `bossViolations`, `kyNgoViolations`, `doatXaViolations`) KHÔNG được client / shared gọi, trừ chính các hàm ngoại lệ gọi nhau (test không tính)", () => {
    const files: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.ts$/.test(n) && !/\.test\.ts$/.test(n)) files.push(p);
      }
    };
    walk(join(ROOT, "client/src"));
    walk(SHARED_SRC);
    const bad: string[] = [];
    for (const f of files) {
      const sf = parse(readFileSync(f, "utf-8"));
      const visit = (n: ts.Node): void => {
        // gọi từ BÊN TRONG một hàm ngoại lệ khác (`doatXaViolations` dùng lại `kyNgoViolations`): cùng chỉ máy chủ / kiểm dữ liệu, không vào đường chạy của client
        let fn: ts.Node | undefined = n;
        while (fn && !(ts.isFunctionDeclaration(fn) && fn.name)) fn = fn.parent;
        const inside = fn && SERVER_ONLY_FUNCTIONS.has((fn as ts.FunctionDeclaration).name!.text);
        if (
          !inside &&
          ts.isCallExpression(n) &&
          ts.isIdentifier(n.expression) &&
          SERVER_ONLY_FUNCTIONS.has(n.expression.text)
        )
          bad.push(
            `${relative(ROOT, f)}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`,
          );
        ts.forEachChild(n, visit);
      };
      visit(sf);
    }
    expect(bad).toEqual([]);
  });

  it("hình chiêu trùm: client chỉ đọc `shape.t` và `shape.interruptPct` (kiểu con vô danh nên kiểm bằng văn bản)", () => {
    const names = new Set<string>();
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.ts$/.test(n) && !/\.test\.ts$/.test(n))
          for (const m of readFileSync(p, "utf-8").matchAll(/\bshape\??\.([A-Za-z0-9_]+)/g))
            names.add(m[1]!);
      }
    };
    walk(join(ROOT, "client/src"));
    expect([...names].sort()).toEqual(["interruptPct", "t"]);
  });

  it("đột biến: bộ quét BẮT được chỗ đọc `MonsterKind.atk` trong nguồn giả (không chỉ trả rỗng)", () => {
    const code = `interface MonsterKind { id: string; atk: number }\nfunction f(m: MonsterKind) { return m.atk; }\nfunction killExp(m: MonsterKind) { return m.atk; }\n`;
    const host = ts.createCompilerHost({});
    const orig = host.getSourceFile.bind(host);
    host.getSourceFile = (name, lang, ...rest) =>
      name === "/tmp/fake-scan.ts"
        ? ts.createSourceFile(name, code, lang, true)
        : orig(name, lang, ...rest);
    const prog = ts.createProgram(["/tmp/fake-scan.ts"], {}, host);
    const checker = prog.getTypeChecker();
    const sf = prog.getSourceFile("/tmp/fake-scan.ts")!;
    const hits: string[] = [];
    const visit = (n: ts.Node): void => {
      if (ts.isPropertyAccessExpression(n)) {
        const d = checker.getSymbolAtLocation(n.name)?.declarations?.[0];
        if (d && ts.isInterfaceDeclaration(d.parent) && d.parent.name.text === "MonsterKind") {
          let fn: ts.Node | undefined = n;
          while (fn && !ts.isFunctionDeclaration(fn)) fn = fn.parent;
          hits.push(`${n.name.text}@${(fn as ts.FunctionDeclaration).name!.text}`);
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
    expect(hits).toEqual(["atk@f", "atk@killExp"]);
  });
});

// ---------------------------------------------------------------------------------------------------------------------------------------------------

describe("strip-server-fields: kỳ ngộ dọc đường (client chỉ giữ id + title)", () => {
  const t = target("ky-ngo-data");
  const src = read("ky-ngo-data");
  const r = pruneServerFields(src, "ky-ngo-data.ts", t);
  const KEEP = ["id", "title"];

  it("mọi sự kiện viết thẳng trong tệp chỉ còn `id` + `title` (lời kể, lựa chọn, kết cục, luật chọn đều mất); số sự kiện KHÔNG đổi", () => {
    const before = elementsOf(src, "KY_NGO_EVENTS");
    const after = elementsOf(r.code, "KY_NGO_EVENTS");
    expect(after).toHaveLength(before.length);
    expect(before.length).toBeGreaterThan(10); // dữ liệu thật
    for (const el of after) expect(keysOf(el).sort()).toEqual(KEEP);
    // số thuộc tính đã bỏ = mọi thuộc tính trừ id / title
    const dropped = before.reduce(
      (n, el) => n + keysOf(el).filter((k) => !KEEP.includes(k)).length,
      0,
    );
    expect(r.cuts).toBe(dropped);
  });

  it("khớp dữ liệu thật: sự kiện viết thẳng + lô gộp bằng spread = KY_NGO_EVENTS; id và tên thứ tự giữ nguyên", () => {
    const literal = elementsOf(r.code, "KY_NGO_EVENTS");
    const realIds = KY_NGO_EVENTS.map((e) => e.id);
    expect(literal.map((el) => (child(el, "id") as ts.StringLiteral).text)).toEqual(
      realIds.slice(0, literal.length),
    );
    expect(literal.map((el) => (child(el, "title") as ts.StringLiteral).text)).toEqual(
      KY_NGO_EVENTS.slice(0, literal.length).map((e) => e.title),
    );
  });

  it("mã còn hợp lệ cú pháp, khai báo KIỂU `SuKienKyNgo` (ky-ngo.ts) không bị đụng, và bỏ được >= 15 KB mã nguồn", () => {
    expect((parse(r.code) as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics).toEqual(
      [],
    );
    const types = pruneServerFields(`export const T = [{ id: "a" }];`, "x.ts", {
      file: "x",
      decl: "T",
      drop: {},
    });
    expect(types.cuts).toBe(0);
    expect(src.length - r.code.length).toBeGreaterThan(15_000);
  });

  it("client/tsconfig: `gmKyNgoOptions` chỉ đọc `id` và `title` (đúng phần được giữ)", () => {
    const gm = readFileSync(join(ROOT, "client/src/gm-model.ts"), "utf-8");
    expect(gm).toMatch(
      /gmKyNgoOptions = \(\): GmOption\[\] => KY_NGO_EVENTS\.map\(\(e\) => opt\(e\.id, e\.title\)\)/,
    );
  });
});

describe("strip-server-fields: đích đủ (tệp dữ liệu kỳ ngộ mới không lọt lời kể vào gói)", () => {
  it("mọi tệp shared/src (không kể test) khai báo `<tên>: SuKienKyNgo[] = [...]` đều là một đích của SERVER_FIELD_TARGETS", () => {
    const targets = new Map(SERVER_FIELD_TARGETS.map((x) => [x.file, x.decl]));
    const stray: string[] = [];
    for (const name of readdirSync(SHARED_SRC)) {
      if (!name.endsWith(".ts") || name.endsWith(".test.ts")) continue;
      const code = readFileSync(join(SHARED_SRC, name), "utf-8");
      for (const m of code.matchAll(/export const ([A-Z0-9_]+): SuKienKyNgo\[\] =/g))
        if (targets.get(name.replace(/\.ts$/, "")) !== m[1])
          stray.push(
            `${name}: \`${m[1]}\` chưa nằm trong SERVER_FIELD_TARGETS (thêm đích, lời kể sẽ lọt vào gói client)`,
          );
    }
    expect(stray).toEqual([]);
  });

  it("đột biến: bộ quét BẮT được tệp khai báo SuKienKyNgo[] mà không có đích (không chỉ trả rỗng)", () => {
    const re = /export const ([A-Z0-9_]+): SuKienKyNgo\[\] =/g;
    expect(
      [...`export const KY_NGO_LO3: SuKienKyNgo[] = [];`.matchAll(re)].map((m) => m[1]),
    ).toEqual(["KY_NGO_LO3"]);
  });
});

describe("strip-server-fields: nguồn giả (đột biến cách viết)", () => {
  const T: FieldTarget = {
    file: "x",
    decl: "TABLE",
    drop: { "": ["a"], "kids[]": ["b"], "kids[].inner": ["c"] },
  };
  const run = (src: string) => pruneServerFields(src, "x.ts", T);

  it("bỏ trường ở gốc, trong mảng con và trong object lồng; trường khác giữ; có / không dấu phẩy cuối đều hợp lệ", () => {
    const r = run(
      `export const TABLE = [\n  { id: "p", a: 1, kids: [{ k: 1, b: 2, inner: { c: 3, d: 4 } }, { b: 5, k: 2 }], z: 9 },\n  { a: 7 },\n];`,
    );
    expect(r.cuts).toBe(5); // a (gốc) + b x2 (hai phần tử kids) + c + a của phần tử thứ hai
    expect(r.code).not.toMatch(/\ba:/);
    expect(r.code).not.toMatch(/\bb:/);
    expect(r.code).not.toMatch(/\bc:/);
    expect(r.code).toContain("d: 4");
    expect(r.code).toContain('id: "p"');
    expect(r.code).toContain("z: 9");
    expect((parse(r.code) as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics).toEqual(
      [],
    );
  });

  it('khoá viết dạng chuỗi (`"a": 1`) cũng bỏ; khai báo kiểu cùng tên KHÔNG bị đụng', () => {
    const r = run(`interface P { a: number }\nexport const TABLE: P[] = [{ "a": 1, id: 2 }];`);
    expect(r.cuts).toBe(1);
    expect(r.code).toContain("interface P { a: number }");
    expect(r.code).not.toContain('"a": 1');
  });

  it("hình lạ thì ném lỗi chứ không đoán: spread, khoá tính toán, phần tử không literal, giá trị cần đi vào không literal, không thấy khai báo, không phải mảng", () => {
    expect(() => run(`export const TABLE = [{ ...BASE, id: 1 }];`)).toThrow(
      /không phải `khoá: giá trị`/,
    );
    expect(() => run(`export const TABLE = [{ [K]: 1 }];`)).toThrow(/khoá tính toán/);
    expect(() => run(`export const TABLE = [mk(1)];`)).toThrow(/không phải object literal/);
    expect(() => run(`export const TABLE = [{ kids: SHARED_KIDS }];`)).toThrow(
      /không phải mảng \/ object literal/,
    );
    expect(() => run(`export const OTHER = [{ a: 1 }];`)).toThrow(/không thấy khai báo/);
    expect(() => run(`export const TABLE = { a: 1 };`)).toThrow(/không phải mảng literal/);
  });

  it("bảng theo khoá (`keyed`): cắt trong từng danh sách; spread, danh sách không literal, mảng thay cho object đều ném lỗi", () => {
    const K: FieldTarget = { file: "x", decl: "TABLE", keyed: true, drop: { "": ["a"] } };
    const go = (src: string) => pruneServerFields(src, "x.ts", K);
    const r = go(
      `export const TABLE = { p: [{ id: 1, a: 2 }, { a: 3, id: 4 }], q: [], "r": [{ a: 5 }] };`,
    );
    expect(r.cuts).toBe(3);
    expect(r.code).not.toMatch(/\ba:/);
    expect(r.code).toContain("id: 4");
    expect(() => go(`export const TABLE = { ...BASE };`)).toThrow(/không phải `khoá: \[...\]`/);
    expect(() => go(`export const TABLE = { p: SHARED };`)).toThrow(/không phải mảng literal/);
    expect(() => go(`export const TABLE = [{ a: 1 }];`)).toThrow(/không phải object literal/);
  });

  it("spread Ở GỐC mảng (`...KHAC`): mặc định ném lỗi; có `spread: true` thì bỏ qua đúng phần tử đó, vẫn cắt các phần tử literal, và giữ nguyên `...KHAC`", () => {
    const src = `export const TABLE = [{ id: 1, a: 1 }, ...REST, { id: 2, a: 2 }];`;
    expect(() => run(src)).toThrow(/phần tử không phải object literal/);
    const r = pruneServerFields(src, "x.ts", { ...T, spread: true });
    expect(r.cuts).toBe(2);
    expect(r.code).toContain("...REST");
    expect(r.code).not.toMatch(/\ba:/);
    // spread ở gốc KHÔNG nới cho spread BÊN TRONG object (vẫn ném lỗi)
    expect(() =>
      pruneServerFields(`export const TABLE = [{ ...BASE, id: 1 }];`, "x.ts", {
        ...T,
        spread: true,
      }),
    ).toThrow(/không phải `khoá: giá trị`/);
  });

  it("đổi tên trường (`a` -> `aa`) thì cắt được 0 trường (cổng 'cắt 0' của plugin sẽ làm build đỏ)", () => {
    expect(run(`export const TABLE = [{ aa: 1, id: 2 }];`).cuts).toBe(0);
  });
});

describe("strip-server-fields: plugin (hook của Vite)", () => {
  const plugin = stripServerFields();
  const transform = plugin.transform as (code: string, id: string) => { code: string } | null;
  const generate = (p: Plugin2) =>
    (p.generateBundle as (this: { error: (m: string) => never }) => void).call({
      error: (m: string) => {
        throw new Error(m);
      },
    });
  type Plugin2 = ReturnType<typeof stripServerFields>;

  it("chỉ chạy ở `vite build`, đứng trước các plugin khác", () => {
    expect(plugin.apply).toBe("build");
    expect(plugin.enforce).toBe("pre");
  });

  it("chỉ ba tệp của shared/src (kể cả kèm ?query hay dấu `\\`); tệp khác trùng tên ở thư mục khác KHÔNG bị đụng", () => {
    expect(fieldTargetOf("/r/shared/src/game.ts")?.decl).toBe("MONSTERS");
    expect(fieldTargetOf("/r/shared/src/bosses.ts?x=1")?.decl).toBe("BOSSES");
    expect(fieldTargetOf("/r/shared/src/items.ts")?.decl).toBe("DROP_TABLES");
    expect(fieldTargetOf("C:\\r\\shared\\src\\game.ts")?.decl).toBe("MONSTERS");
    expect(fieldTargetOf("/r/server/src/game.ts")).toBeUndefined();
    expect(fieldTargetOf("/r/shared/src/game.test.ts")).toBeUndefined();
    expect(transform("export const X = 1;", "/r/other/file.ts")).toBeNull();
  });

  it("đủ ba tệp đều cắt được thì build qua; thiếu một tệp (không vào gói) hoặc cắt 0 trường thì build ĐỎ", () => {
    const p = stripServerFields();
    const t = p.transform as typeof transform;
    expect(() => generate(p)).toThrow(/cắt được 0 trường ở shared\/src\/game\.ts/);
    t(read("game"), join(SHARED_SRC, "game.ts"));
    expect(() => generate(p)).toThrow(/cắt được 0 trường ở shared\/src\/bosses\.ts/);
    t(read("bosses"), join(SHARED_SRC, "bosses.ts"));
    expect(() => generate(p)).toThrow(/cắt được 0 trường ở shared\/src\/items\.ts/);
    t(read("items"), join(SHARED_SRC, "items.ts"));
    expect(() => generate(p)).toThrow(/cắt được 0 trường ở shared\/src\/ky-ngo-data\.ts/);
    t(read("ky-ngo-data"), join(SHARED_SRC, "ky-ngo-data.ts"));
    expect(() => generate(p)).not.toThrow(); // ky-ngo-dot2 là đích TUỲ CHỌN: chưa thấy thì không bắt buộc
    // tuỳ chọn nhưng ĐÃ thấy mà cắt 0 trường (đổi cách viết dữ liệu) thì vẫn ĐỎ
    t(`export const KY_NGO_DOT2 = [{ id: "x", title: "y" }];`, join(SHARED_SRC, "ky-ngo-dot2.ts"));
    expect(() => generate(p)).toThrow(/cắt được 0 trường ở shared\/src\/ky-ngo-dot2\.ts/);
    // generateBundle ném ca FIRST-zero theo thứ tự danh sách; muốn kiểm dot3 riêng thì cho dot2 cắt đủ (dữ liệu thật) trước
    t(read("ky-ngo-dot2"), join(SHARED_SRC, "ky-ngo-dot2.ts"));
    t(`export const KY_NGO_DOT3 = [{ id: "x", title: "y" }];`, join(SHARED_SRC, "ky-ngo-dot3.ts"));
    expect(() => generate(p)).toThrow(/cắt được 0 trường ở shared\/src\/ky-ngo-dot3\.ts/);
    // dot4 cũng TUỲ CHỌN: cho dot2 + dot3 cắt đủ (dữ liệu thật) trước rồi mới kiểm dot4 cắt 0 riêng
    t(read("ky-ngo-dot3"), join(SHARED_SRC, "ky-ngo-dot3.ts"));
    t(`export const KY_NGO_DOT4 = [{ id: "x", title: "y" }];`, join(SHARED_SRC, "ky-ngo-dot4.ts"));
    expect(() => generate(p)).toThrow(/cắt được 0 trường ở shared\/src\/ky-ngo-dot4\.ts/);
    const q = stripServerFields();
    (q.transform as typeof transform)(
      `export const MONSTERS = [{ id: "x" }];\nexport const MONSTER_CAP = { x: 0 };`,
      join(SHARED_SRC, "game.ts"),
    );
    (q.transform as typeof transform)(read("bosses"), join(SHARED_SRC, "bosses.ts"));
    (q.transform as typeof transform)(read("ky-ngo-data"), join(SHARED_SRC, "ky-ngo-data.ts"));
    expect(() => generate(q)).toThrow(/cắt được 0 trường ở shared\/src\/game\.ts/);
  });

  it("danh sách đích đúng các tệp đã chốt", () => {
    expect(SERVER_FIELD_TARGETS.map((t) => `${t.file}:${t.decl}`)).toEqual([
      "game:MONSTERS",
      "bosses:BOSSES",
      "items:DROP_TABLES",
      "ky-ngo-data:KY_NGO_EVENTS",
      "ky-ngo-dot2:KY_NGO_DOT2",
      "ky-ngo-dot3:KY_NGO_DOT3",
      "ky-ngo-dot4:KY_NGO_DOT4",
    ]);
  });
});
