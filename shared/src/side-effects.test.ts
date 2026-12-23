// Canh cờ `"sideEffects": false` của `shared/package.json` (#2488, báo cáo `docs/BAO_CAO_SHARED_JS_23_12.md` §4.1).
//
// Cờ này cho Rollup / Vite (bản dựng client) quyền BỎ mọi module `shared/` mà không ai dùng giá trị xuất ra, thay vì giữ lại cả module chỉ vì có thể có tác dụng phụ lúc nạp
// (đo: `bosses.ts` rời gói khởi động, `recipes.ts` rời gói khởi động khi `main.ts` không còn neo, khởi động -5,96 KB, tổng JS -3,31 KB). Cờ chỉ ĐÚNG khi mọi module `shared/src` là
// "dữ liệu + hàm thuần": nạp xong chỉ có khai báo. Test này giữ điều kiện đó; nếu cần module có tác dụng phụ lúc nạp (đăng ký vào bảng module khác, sửa đối tượng import, đọc giờ / ngẫu
// nhiên lúc nạp, import thuần `import "./x"`), PHẢI thêm tên tệp vào `sideEffects` của `shared/package.json` (dạng mảng) thay vì nới test này.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const here = path.dirname(fileURLToPath(import.meta.url));

/** Dấu hiệu khởi tạo cấp module GHI vào trạng thái ngoài / đọc môi trường (không thuần). */
const IMPURE_INIT =
  /\.(push|unshift|splice|set|add|delete|clear|sort|reverse|fill)\(|Object\.(assign|defineProperty|defineProperties|setPrototypeOf)\(|globalThis|\bwindow\b|\bdocument\b|localStorage|Math\.random|Date\.now|performance\.|\bprocess\b/;

/** Mọi lý do một tệp nguồn có tác dụng phụ lúc nạp ("dòng:loại"); rỗng = thuần. */
function sideEffectViolations(fileName: string, source: string): string[] {
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.ES2022, true);
  const out: string[] = [];
  const at = (n: ts.Node) => sf.getLineAndCharacterOfPosition(n.getStart()).line + 1;
  const hasCall = (n: ts.Node): boolean => {
    let found = false;
    const visit = (x: ts.Node) => {
      if (ts.isCallExpression(x) || ts.isNewExpression(x) || ts.isTaggedTemplateExpression(x))
        found = true;
      if (!found) ts.forEachChild(x, visit);
    };
    visit(n);
    return found;
  };
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st)) {
      if (!st.importClause) out.push(`${at(st)}: import thuần (chỉ để chạy tác dụng phụ)`);
      continue;
    }
    if (
      ts.isExportDeclaration(st) ||
      ts.isInterfaceDeclaration(st) ||
      ts.isTypeAliasDeclaration(st) ||
      ts.isFunctionDeclaration(st) ||
      ts.isEnumDeclaration(st) ||
      ts.isModuleDeclaration(st) ||
      ts.isEmptyStatement(st)
    )
      continue;
    if (ts.isExportAssignment(st)) continue;
    if (ts.isClassDeclaration(st)) {
      if (st.members.some((m) => ts.isClassStaticBlockDeclaration(m)))
        out.push(`${at(st)}: khối static trong class`);
      continue;
    }
    if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) {
        const init = d.initializer;
        if (init && hasCall(init) && IMPURE_INIT.test(init.getText()))
          out.push(
            `${at(st)}: khởi tạo "${d.name.getText()}" ghi trạng thái ngoài / đọc môi trường`,
          );
      }
      continue;
    }
    // còn lại (lệnh biểu thức, for, if, try...) = chạy mã lúc nạp
    out.push(`${at(st)}: lệnh cấp module (${ts.SyntaxKind[st.kind]})`);
  }
  return out;
}

const srcFiles = fs
  .readdirSync(here, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith(".ts") && !e.name.endsWith(".test.ts"))
  .map((e) => path.join(e.parentPath, e.name));

describe("shared/: cờ sideEffects:false còn đúng (#2488)", () => {
  it('shared/package.json khai "sideEffects": false (bản dựng client nhờ đó bỏ module không dùng)', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(here, "..", "package.json"), "utf8"));
    expect(pkg.sideEffects).toBe(false);
  });

  it("có tệp nguồn để quét (không quét rỗng)", () => {
    expect(srcFiles.length).toBeGreaterThan(50);
  });

  it("MỌI module shared/src chỉ có khai báo lúc nạp: không lệnh cấp module, không import thuần, không khởi tạo ghi trạng thái ngoài", () => {
    const bad: string[] = [];
    for (const f of srcFiles)
      for (const v of sideEffectViolations(f, fs.readFileSync(f, "utf8")))
        bad.push(`${path.relative(here, f)}:${v}`);
    expect(bad, bad.join("\n")).toEqual([]);
  });

  it("bộ kiểm có răng: bắt từng kiểu tác dụng phụ lúc nạp", () => {
    const v = (src: string) => sideEffectViolations("x.ts", src);
    expect(v('export const A = Object.fromEntries([["a", 1]]);')).toEqual([]);
    expect(
      v("export const B = new Map<string, number>();\nexport function f() { B.set('a', 1); }"),
    ).toEqual([]);
    expect(v('import "./dang-ky";')).toHaveLength(1);
    expect(v("register('x');")).toHaveLength(1);
    expect(v("for (const m of [1]) console.log(m);")).toHaveLength(1);
    expect(v("export const T = Date.now();")).toHaveLength(1);
    expect(v("import { X } from './x';\nexport const Y = X.push(1);")).toHaveLength(1);
    expect(v("export class C { static { C.n = 1; } static n = 0; }")).toHaveLength(1);
  });
});
