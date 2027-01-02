import ts from "typescript";
import type { Plugin } from "vite";

/**
 * Trường CHỈ MÁY CHỦ dùng của bảng quái `MONSTERS` (`shared/src/game.ts`), bảng trùm `BOSSES` (`shared/src/bosses.ts`) và bảng rơi đồ `DROP_TABLES` (`shared/src/items.ts`) không vào gói client (#1702 lát 2/4, quyết định của A 30/11/2026;
 * cùng cách `strip-server-text.ts` của #1658): máy chủ đọc chúng để mô phỏng (đòn đánh, hồi chiêu, tầm phát hiện, bộ chiêu trùm), client chỉ cần tên / máu / bán kính / cấp / màu /
 * hệ / ngưỡng nguy hiểm của quái và tên chiêu / giai đoạn / hệ của trùm (`boss-bar.ts`). Đo 30/11/2026 trên `main`: tổng JS gzip -1,8 KiB (khởi động -1,8) so với giữ đủ trường.
 *
 * Danh sách BỎ chứ không phải danh sách GIỮ: trường mới thêm vào dữ liệu mặc định ĐƯỢC GIỮ (client không bao giờ thấy `undefined` cho trường chưa ai cân nhắc). Đổi lại, thêm trường chỉ-máy-chủ
 * mới thì nên thêm vào đây để khỏi phình gói (không bắt buộc). KHÔNG bỏ trường nào mà client / mã `shared/` trong gói còn đọc: test `strip-server-fields.test.ts` quét BẰNG KIỂU
 * (trình biên dịch TypeScript: mọi chỗ đọc thuộc tính của `MonsterKind`, `BossDef`, `BossAbility`, `BossPhase`) và ĐỎ nếu client đọc trường đã bỏ, trừ các hàm chỉ máy chủ dùng ghi rõ ở `SERVER_ONLY_FUNCTIONS`.
 *
 * Plugin chỉ chạy ở `vite build` của client (`apply: "build"`): dev, test, server và dữ liệu nguồn KHÔNG đổi. Cắt bằng AST (không biểu thức chính quy), theo ĐƯỜNG DẪN lồng nhau từ phần tử của
 * mảng (vd `abilities[].shape`); phần tử không phải object literal, thuộc tính spread hay khoá tính toán thì ném lỗi (hình dữ liệu lạ: dừng build chứ không đoán). Build ĐỎ nếu một tệp đích cắt được 0 trường.
 */
export interface FieldTarget {
  /** Tên tệp trong `shared/src` (không đuôi) */
  file: string;
  /** Tên hằng mảng cần cắt (`export const <decl>: ... = [ {...}, ... ]`) */
  decl: string;
  /**
   * Trường bỏ theo đường dẫn từ MỖI phần tử của mảng: khoá "" là chính phần tử; `abilities[]` là mỗi phần tử của mảng `abilities` của nó; `abilities[].shape` là object `shape` của mỗi chiêu.
   */
  drop: Readonly<Record<string, readonly string[]>>;
  /** Bảng dạng `{ khoá: [ {...}, ... ] }` (vd `DROP_TABLES`) thay vì mảng; đường dẫn của `drop` vẫn tính từ mỗi phần tử. */
  keyed?: boolean;
  /** Cho phép phần tử `...KHAC` ở GỐC mảng (bỏ qua: mảng được gộp từ tệp khác; tệp đó phải có đích riêng). Mặc định KHÔNG: hình lạ thì ném lỗi. */
  spread?: boolean;
  /** Tệp có thể chưa tồn tại / chưa vào gói (vd lô dữ liệu thêm sau): không thấy tệp thì cổng "cắt 0" KHÔNG đỏ; đã thấy mà cắt 0 thì vẫn ĐỎ. */
  optional?: boolean;
}

/**
 * Kỳ ngộ dọc đường (`SuKienKyNgo`, `shared/src/ky-ngo-data.ts`): client chỉ cần `id` + `title` (danh sách chọn của bảng nút GM, `gm-model.ts` `gmKyNgoOptions`); lời kể, dấu hiệu, gợi ý, lựa chọn
 * và kết cục chỉ máy chủ dùng (gửi tin `kyNgoOffer` đã dựng sẵn) mà phình theo từng lô sự kiện (lô 2 của G làm chunk `gm-panel-ui` 10,16 -> 13,19 KB / trần 12). Danh sách BỎ, gồm cả luật chọn / hồi chiêu.
 */
const KY_NGO_SERVER_ONLY = [
  "noi",
  "minRealm",
  "maxRealm",
  "weight",
  "cooldownPlayMs",
  "oncePerLife",
  "requiresFlag",
  "signs",
  "hint",
  "text",
  "choices",
] as const;

export const SERVER_FIELD_TARGETS: readonly FieldTarget[] = [
  {
    file: "game",
    decl: "MONSTERS",
    drop: {
      "": [
        "atk",
        "speed",
        "aggro",
        "attackCd",
        "exp",
        "windupMs",
        "boltSpeed",
        "boltRange",
        "slam",
        "behavior",
        "boltElement",
      ],
    },
  },
  {
    file: "bosses",
    decl: "BOSSES",
    drop: {
      "": ["enrage", "maxAdds"],
      "abilities[]": [
        "telegraphMs",
        "recoverMs",
        "cooldownMs",
        "weight",
        "dmgMult",
        "effect",
        "cond",
      ],
      // client chỉ đọc `shape.t` và `shape.interruptPct` (ngưỡng cắt hồi máu của thanh trùm)
      "abilities[].shape": [
        "at",
        "r",
        "r0",
        "arc",
        "len",
        "w",
        "count",
        "spreadPx",
        "gapMs",
        "pullPx",
        "blastR",
        "ttlMs",
        "tickMs",
        "landR",
        "kind",
        "dmgTakenMult",
        "ms",
        "pct",
      ],
      // client chỉ đọc `phases[].fromHp` (mốc giai đoạn trên thanh trùm)
      "phases[]": ["id", "speedMult", "atkMult", "cdMult", "castGapMs", "abilities", "onEnter"],
    },
  },
  {
    // client chỉ đọc `itemId` và `chance` (`quest-nav.ts` tìm quái rơi đồ); số lượng do máy chủ tung (`rollDrops`)
    file: "items",
    decl: "DROP_TABLES",
    keyed: true,
    drop: { "": ["min", "max"] },
  },
  // `KY_NGO_EVENTS` gộp lô 2 bằng `...KY_NGO_DOT2` (spread ở gốc mảng): lô 2 có đích riêng, chưa có trên main nên `optional`
  { file: "ky-ngo-data", decl: "KY_NGO_EVENTS", spread: true, drop: { "": KY_NGO_SERVER_ONLY } },
  { file: "ky-ngo-dot2", decl: "KY_NGO_DOT2", optional: true, drop: { "": KY_NGO_SERVER_ONLY } },
  { file: "ky-ngo-dot3", decl: "KY_NGO_DOT3", optional: true, drop: { "": KY_NGO_SERVER_ONLY } },
  { file: "ky-ngo-dot4", decl: "KY_NGO_DOT4", optional: true, drop: { "": KY_NGO_SERVER_ONLY } },
];

/**
 * Bỏ các dòng `loài: 0` của bảng trần quái mặc định `MONSTER_CAP` (`shared/src/game.ts`): vắng mặt và 0 là như nhau với mọi chỗ đọc ở client (`monsterCapOf`, `WILD_MONSTERS`), mà mỗi loài
 * mới lại thêm một dòng (#3746: bớt ~0,27 KB gzip). Dòng khác 0 và mọi bảng khác giữ nguyên; hình lạ hoặc không thấy bảng thì ném lỗi.
 */
export function pruneZeroCaps(code: string, fileName: string): PruneResult {
  const sf = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const decl = sf.statements
    .filter(ts.isVariableStatement)
    .flatMap((st) => [...st.declarationList.declarations])
    .find((d) => ts.isIdentifier(d.name) && d.name.text === "MONSTER_CAP");
  if (!decl?.initializer || !ts.isObjectLiteralExpression(decl.initializer))
    throw new Error(`${fileName}: không thấy bảng \`MONSTER_CAP\` dạng object literal`);
  const giu = decl.initializer.properties.filter((p) => {
    if (!ts.isPropertyAssignment(p) || !ts.isNumericLiteral(p.initializer))
      throw new Error(`${fileName}: MONSTER_CAP có dòng lạ (\`${p.getText(sf).slice(0, 40)}\`)`);
    return Number(p.initializer.text) !== 0;
  });
  const { initializer } = decl;
  const bang = `{ ${giu.map((p) => p.getText(sf)).join(", ")} }`;
  return {
    code: code.slice(0, initializer.getStart(sf)) + bang + code.slice(initializer.end),
    cuts: initializer.properties.length - giu.length,
  };
}

export interface PruneResult {
  code: string;
  /** Số thuộc tính đã bỏ */
  cuts: number;
}

const propName = (n: ts.PropertyName): string | null =>
  ts.isIdentifier(n) || ts.isStringLiteral(n) ? n.text : null;

/** Bỏ khỏi `object` (một object literal) các trường của đường dẫn `path`, rồi đệ quy vào thuộc tính mảng / object có đường dẫn con trong luật. */
function pruneObject(
  obj: ts.ObjectLiteralExpression,
  path: string,
  drop: FieldTarget["drop"],
  sf: ts.SourceFile,
  edits: { start: number; end: number }[],
  where: string,
): void {
  const here = new Set(drop[path] ?? []);
  for (const p of obj.properties) {
    if (!ts.isPropertyAssignment(p) && !ts.isShorthandPropertyAssignment(p))
      throw new Error(
        `${where}: thuộc tính không phải \`khoá: giá trị\` (\`${p.getText(sf).slice(0, 40)}\`): hình dữ liệu lạ, plugin không biết cắt`,
      );
    const name = propName(p.name);
    if (name === null)
      throw new Error(`${where}: khoá tính toán (\`${p.name.getText(sf).slice(0, 40)}\`)`);
    if (here.has(name)) {
      // bỏ cả dấu phẩy theo sau (nếu có) để mã còn hợp lệ
      const text = sf.text;
      let end = p.end;
      const m = /^\s*,/.exec(text.slice(end));
      if (m) end += m[0].length;
      edits.push({ start: p.getStart(sf), end });
      continue;
    }
    if (!ts.isPropertyAssignment(p)) continue;
    const arrPath = `${path ? `${path}.` : ""}${name}[]`.replace(/^\./, "");
    const objPath = `${path ? `${path}.` : ""}${name}`;
    const init = p.initializer;
    if (ts.isArrayLiteralExpression(init) && hasRuleUnder(drop, arrPath)) {
      for (const el of init.elements) {
        if (!ts.isObjectLiteralExpression(el))
          throw new Error(
            `${where}: phần tử của \`${name}\` không phải object literal (\`${el.getText(sf).slice(0, 40)}\`)`,
          );
        pruneObject(el, arrPath, drop, sf, edits, where);
      }
    } else if (ts.isObjectLiteralExpression(init) && hasRuleUnder(drop, objPath)) {
      pruneObject(init, objPath, drop, sf, edits, where);
    } else if (hasRuleUnder(drop, arrPath) || hasRuleUnder(drop, objPath)) {
      throw new Error(
        `${where}: giá trị của \`${name}\` không phải mảng / object literal (\`${init.getText(sf).slice(0, 40)}\`) mà luật cắt cần đi vào`,
      );
    }
  }
}

/** Có luật cắt nào bắt đầu đúng ở `path` (hoặc sâu hơn)? */
function hasRuleUnder(drop: FieldTarget["drop"], path: string): boolean {
  return Object.keys(drop).some(
    (k) => k === path || k.startsWith(`${path}.`) || k.startsWith(`${path}[]`),
  );
}

/**
 * Bỏ trường chỉ-máy-chủ khỏi mảng `decl` trong `code`. Ném lỗi nếu không thấy khai báo `decl` là mảng literal, hoặc phần tử / thuộc tính có hình lạ (xem đầu tệp).
 */
export function pruneServerFields(
  code: string,
  fileName: string,
  target: FieldTarget,
): PruneResult {
  const sf = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits: { start: number; end: number }[] = [];
  let found = false;
  const where = `${fileName} (${target.decl})`;
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const d of st.declarationList.declarations) {
      if (!ts.isIdentifier(d.name) || d.name.text !== target.decl || !d.initializer) continue;
      let init: ts.Expression = d.initializer;
      while (ts.isAsExpression(init) || ts.isParenthesizedExpression(init)) init = init.expression;
      const lists: ts.Expression[] = [];
      if (!target.keyed) lists.push(init);
      else if (ts.isObjectLiteralExpression(init))
        for (const p of init.properties) {
          if (!ts.isPropertyAssignment(p))
            throw new Error(
              `${where}: dòng không phải \`khoá: [...]\` (\`${p.getText(sf).slice(0, 40)}\`)`,
            );
          lists.push(p.initializer);
        }
      else
        throw new Error(
          `${where}: không phải object literal (\`${init.getText(sf).slice(0, 40)}\`)`,
        );
      found = true;
      for (const list of lists) {
        if (!ts.isArrayLiteralExpression(list))
          throw new Error(
            `${where}: không phải mảng literal (\`${list.getText(sf).slice(0, 40)}\`)`,
          );
        for (const el of list.elements) {
          if (target.spread && ts.isSpreadElement(el)) continue;
          if (!ts.isObjectLiteralExpression(el))
            throw new Error(
              `${where}: phần tử không phải object literal (\`${el.getText(sf).slice(0, 40)}\`)`,
            );
          pruneObject(el, "", target.drop, sf, edits, where);
        }
      }
    }
  }
  if (!found) throw new Error(`${where}: không thấy khai báo \`${target.decl}\``);
  let out = code;
  for (const e of [...edits].sort((a, b) => b.start - a.start))
    out = out.slice(0, e.start) + out.slice(e.end);
  return { code: out, cuts: edits.length };
}

/** Đường dẫn module (có thể kèm `?query`, dấu `\` của Windows) khớp tệp đích nào của `shared/src`? */
export function fieldTargetOf(id: string): FieldTarget | undefined {
  const p = id.split("?")[0].replace(/\\/g, "/");
  return SERVER_FIELD_TARGETS.find((t) => p.endsWith(`/shared/src/${t.file}.ts`));
}

export function stripServerFields(): Plugin {
  const cuts = new Map<string, number>();
  const seen = new Set<string>();
  return {
    name: "tien-gioi:strip-server-fields",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      const target = fieldTargetOf(id);
      if (!target) return null;
      const r = pruneServerFields(code, id, target);
      if (target.file === "game") r.code = pruneZeroCaps(r.code, id).code;
      seen.add(target.file);
      cuts.set(target.file, (cuts.get(target.file) ?? 0) + r.cuts);
      return { code: r.code, map: null };
    },
    generateBundle() {
      for (const t of SERVER_FIELD_TARGETS) {
        if (t.optional && !seen.has(t.file)) continue; // tệp chưa có / chưa vào gói: không bắt buộc
        if ((cuts.get(t.file) ?? 0) <= 0)
          this.error(
            `strip-server-fields: cắt được 0 trường ở shared/src/${t.file}.ts (đổi cách viết dữ liệu / tên tệp? hay tệp không vào gói?): trường chỉ máy chủ dùng sẽ lọt vào gói client`,
          );
      }
    },
  };
}
