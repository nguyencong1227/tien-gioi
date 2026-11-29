import ts from "typescript";
import type { Plugin } from "vite";

/**
 * Lời thoại CHỈ MÁY CHỦ dùng (`QuestDef.talk`, `NpcDef.dialog`, `SectQuestTemplate.talk`) không vào gói client (#1658, P1 của `docs/BAO_CAO_NGAN_SACH_GOI_TAI.md`):
 * máy chủ đọc chúng để gửi tin `dialog` (`server/src/systems/npc.ts`), client chỉ nhận chữ đã dựng sẵn. Đo ngày 30/11/2026: bỏ khỏi gói -15,77 KiB gzip tổng mã,
 * gói khởi động 216,70 -> ~200,93 KiB (trần 220); mỗi nhiệm vụ / NPC mới của chương 7-10 thêm phần lớn là chữ loại này.
 *
 * Plugin chỉ chạy ở `vite build` của client (`apply: "build"`): dev, test, server và dữ liệu nguồn KHÔNG đổi. Cắt bằng AST TypeScript (không biểu thức chính quy: chuỗi
 * chứa `{`, `[` hay `talk:` không làm lệch ranh giới, và khai báo KIỂU `talk: {...}` là `PropertySignature` nên không bị đụng, khác `PropertyAssignment` của dữ liệu).
 * Giá trị bị thay bằng khung rỗng CÙNG HÌNH (`{ offer: [], progress: [], complete: [] }`, `[]`) chứ không xoá thuộc tính, để mã chạy ở client (`SECT_QUEST_BY_ID` chép
 * `talk: t.talk`) không bao giờ gặp `undefined`.
 *
 * Hai lớp chống vô hiệu IM LẶNG: (1) build ĐỎ nếu một tệp đích cắt được 0 khối (ai đó đổi cách viết dữ liệu, đổi tên tệp...); (2) sau khi gói xong, build ĐỎ nếu một
 * đoạn chữ của khối đã cắt vẫn còn trong bất kỳ chunk JS nào (đường nhập khác lách qua plugin, hoặc chữ bị chép sang chỗ client dùng).
 */
export const SERVER_TEXT_TARGETS = [
  { file: "quests", key: "talk" },
  { file: "npcs", key: "dialog" },
  { file: "sect-depth", key: "talk" },
] as const;

export interface CutResult {
  code: string;
  /** Số khối `key: <literal>` đã thay bằng khung rỗng */
  cuts: number;
  /** Mọi chuỗi nằm trong các khối đã cắt (để kiểm "không còn trong gói") */
  texts: string[];
}

const nameOf = (n: ts.PropertyName): string | null =>
  ts.isIdentifier(n) || ts.isStringLiteral(n) ? n.text : null;

/** Mọi chuỗi (kể cả mẫu `...${}...`) trong một nhánh cú pháp. */
function stringsIn(node: ts.Node, out: string[]): void {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) out.push(node.text);
  else if (ts.isTemplateExpression(node)) {
    out.push(node.head.text);
    for (const s of node.templateSpans) out.push(s.literal.text);
  }
  ts.forEachChild(node, (c) => stringsIn(c, out));
}

/**
 * Thay giá trị của mọi `PropertyAssignment` tên `key` trong `code` mà giá trị là mảng / object literal bằng khung rỗng cùng hình. Giá trị khác (vd `talk: t.talk`) và
 * khai báo kiểu giữ nguyên. Object literal có thuộc tính KHÔNG phải mảng literal thì ném lỗi (hình dữ liệu lạ: dừng build chứ không đoán).
 */
export function cutServerText(code: string, fileName: string, key: string): CutResult {
  const sf = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits: { start: number; end: number; text: string }[] = [];
  const texts: string[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isPropertyAssignment(n) && nameOf(n.name) === key) {
      const init = n.initializer;
      if (ts.isArrayLiteralExpression(init)) {
        stringsIn(init, texts);
        edits.push({ start: init.getStart(sf), end: init.end, text: "[]" });
        return;
      }
      if (ts.isObjectLiteralExpression(init)) {
        const names = init.properties.map((p) => {
          if (!ts.isPropertyAssignment(p) || !ts.isArrayLiteralExpression(p.initializer))
            throw new Error(
              `${fileName}: khối \`${key}\` có thuộc tính không phải mảng literal (\`${p.getText(sf).slice(0, 40)}\`): hình dữ liệu lạ, plugin không biết thay bằng khung rỗng`,
            );
          return p.name.getText(sf);
        });
        stringsIn(init, texts);
        edits.push({
          start: init.getStart(sf),
          end: init.end,
          text: `{ ${names.map((k) => `${k}: []`).join(", ")} }`,
        });
        return;
      }
      // giá trị khác (biến, lời gọi): không phải dữ liệu literal để cắt
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  let out = code;
  for (const e of [...edits].sort((a, b) => b.start - a.start))
    out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return { code: out, cuts: edits.length, texts };
}

/**
 * Đoạn chữ dùng để dò trong gói: đoạn dài nhất của chuỗi không chứa ký tự mà trình nén có thể viết khác (ngoặc kép / đơn, gạch chéo ngược, xuống dòng, dấu mẫu), lấy NGUYÊN
 * đoạn (không cắt đầu: client có bản chữ riêng bắt đầu giống hệt, vd `client/src/dungeon.ts` chép nửa đầu câu của NPC cổng bí cảnh rồi viết tiếp khác; dò theo 40 ký tự đầu
 * báo nhầm). Dưới 16 ký tự thì quá ngắn để khẳng định (có thể trùng chỗ khác một cách hợp lệ): bỏ.
 */
export function probeOf(text: string): string | null {
  let best = "";
  for (const run of text.split(/["'\\\n\r\t`]/)) if (run.length > best.length) best = run;
  return best.length >= 16 ? best : null;
}

/** Đường dẫn module (có thể kèm `?query`, dấu `\` của Windows) khớp tệp đích nào của `shared/src`? */
export function targetOf(id: string): (typeof SERVER_TEXT_TARGETS)[number] | undefined {
  const p = id.split("?")[0].replace(/\\/g, "/");
  return SERVER_TEXT_TARGETS.find((t) => p.endsWith(`/shared/src/${t.file}.ts`));
}

/** Kiểm sau dựng: chunk nào còn chứa đoạn chữ đã cắt (trả `[tên chunk, đoạn chữ]`, tối đa 5). */
export function leaksIn(chunks: Record<string, string>, probes: Iterable<string>): string[][] {
  const found: string[][] = [];
  const list = [...new Set(probes)];
  for (const [name, code] of Object.entries(chunks))
    for (const p of list) if (code.includes(p) && found.length < 5) found.push([name, p]);
  return found;
}

export function stripServerText(): Plugin {
  const cuts = new Map<string, number>();
  const probes: string[] = [];
  return {
    name: "tien-gioi:strip-server-text",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      const target = targetOf(id);
      if (!target) return null;
      const r = cutServerText(code, id, target.key);
      cuts.set(target.file, (cuts.get(target.file) ?? 0) + r.cuts);
      for (const t of r.texts) {
        const p = probeOf(t);
        if (p) probes.push(p);
      }
      return { code: r.code, map: null };
    },
    generateBundle(_options, bundle) {
      for (const t of SERVER_TEXT_TARGETS) {
        if ((cuts.get(t.file) ?? 0) <= 0)
          this.error(
            `strip-server-text: cắt được 0 khối \`${t.key}\` ở shared/src/${t.file}.ts (đổi cách viết dữ liệu / tên tệp? hay tệp không vào gói?): lời thoại chỉ máy chủ dùng sẽ lọt vào gói client`,
          );
      }
      const chunks: Record<string, string> = {};
      for (const [name, item] of Object.entries(bundle))
        if (item.type === "chunk") chunks[name] = item.code;
      const leaks = leaksIn(chunks, probes);
      if (leaks.length)
        this.error(
          `strip-server-text: lời thoại đã cắt vẫn còn trong gói client: ${leaks.map(([c, p]) => `${c}: "${p}"`).join("; ")}`,
        );
    },
  };
}
