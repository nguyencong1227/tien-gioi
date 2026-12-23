// Canh lớp lỗi "dịch chuyển người chơi phía máy chủ mà quên `syncPublicPos`" trong kịch bản E2E (#2563):
// `Player.x` / `Player.y` chỉ gửi cho chủ (`@view(TAG_OWNER)`), còn người khác vẽ theo `px` / `py`. Kịch bản gán thẳng `p.x` / `p.y` trên `world.state.players` mà không gọi
// `syncPublicPos(p)` ngay sau đó khiến `px` / `py` chậm tới 1-2 tick và bước chờ kiểu `Math.abs((p.px ?? p.x) - ...)` kiểm yếu (từng gặp ở #2562 / `e2e-tong-mon.ts`).
// Test này đỏ với MỌI kịch bản `e2e*.ts` gán thẳng `.x` / `.y` cho thực thể người chơi máy chủ mà không gọi `syncPublicPos(<người chơi>)` ngay trong cùng nhịp đồng bộ.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));

/** Bỏ chú thích (/* ... *\/ và // ...) và chuỗi mẫu backtick (giữ nguyên số dòng) để không bắt nhầm mã eval chạy trong trình duyệt. */
function stripCommentsAndTemplates(src: string): string[] {
  const noBlock = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  const noTpl = noBlock.replace(/`(?:\\[\s\S]|[^`])*`/g, (m) => m.replace(/[^\n]/g, " "));
  return noTpl.split("\n").map((l) => l.replace(/\/\/.*$/, ""));
}

/** Tập tên biến thực thể người chơi máy chủ được gắn từ `state.players` hoặc helper `playerOf(...)` trong tệp. */
function findServerPlayerExprs(lines: string[]): Set<string> {
  const vars = new Set<string>();
  const joined = lines.join("\n");
  // Trực tiếp: const me = world.state.players.get(...), const pa = playerOf(...)
  for (const m of joined.matchAll(
    /\b(?:const|let|var)\s+(\w+)\s*=\s*(?:[^;\n]*\bstate\??\.players\??\.get\s*\(|playerOf\s*\()/g,
  )) {
    vars.add(m[1]);
  }
  // Tham số forEach: state.players.forEach((p: any) => ...)
  for (const m of joined.matchAll(/\bstate\??\.players\??\.forEach\s*\(\s*\(\s*(\w+)/g)) {
    vars.add(m[1]);
  }
  // Đặt tên bí danh từ biến người chơi đã biết: const mate = p2!;
  let changed = true;
  while (changed) {
    changed = false;
    for (const m of joined.matchAll(/\b(?:const|let|var)\s+(\w+)\s*=\s*(\w+)!?\s*;/g)) {
      if (vars.has(m[2]) && !vars.has(m[1])) {
        vars.add(m[1]);
        changed = true;
      }
    }
  }
  // Bọc trả `{ p: room?.state?.players?.get(...) }` (như `serverPlayer()` của `e2e-chan-duong.ts`: `sp.p`, `s1.p`)
  if (/\bstate\??\.players\??\.get\s*\(/.test(joined)) {
    for (const m of joined.matchAll(/\b(\w+\.p)\.(?:x|y)\s*=/g)) {
      vars.add(m[1]);
    }
  }
  return vars;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Số dòng (1-based) của mọi chỗ gán `.x =` hoặc `.y =` cho thực thể người chơi máy chủ mà KHÔNG có lệnh `syncPublicPos(<người chơi>)`
 * trong cùng nhịp đồng bộ (trước khi gặp `await`, `return`, `}` hoặc sang cấu trúc điều khiển khác).
 */
export function unsyncedPlayerMoves(src: string): number[] {
  const lines = stripCommentsAndTemplates(src);
  const players = findServerPlayerExprs(lines);
  if (players.size === 0) return [];

  const exprAlt = [...players]
    .sort((a, b) => b.length - a.length)
    .map(escapeRe)
    .join("|");
  const assignRe = new RegExp(`\\b(${exprAlt})!?\\.(?:x|y)\\s*(?:[+\\-*/]?=)(?!=)`, "g");
  const syncCall = (expr: string) =>
    new RegExp(`\\bsyncPublicPos\\s*\\(\\s*${escapeRe(expr)}!?\\s*\\)`);

  const bad: number[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const assigned = new Set<string>();
    for (const m of line.matchAll(assignRe)) assigned.add(m[1]);
    if (assigned.size === 0) continue;

    for (const expr of assigned) {
      const reSync = syncCall(expr);
      let synced = reSync.test(line);
      for (let j = i + 1; !synced && j < lines.length; j++) {
        const next = lines[j].trim();
        if (next === "") continue;
        if (reSync.test(next)) {
          synced = true;
          break;
        }
        // Ra khỏi nhịp đồng bộ hiện tại thì dừng quét (không để `syncPublicPos` ở bước sau che giùm)
        if (/^(?:await\b|return\b|for\b|while\b|if\b|\})/.test(next) || /\bawait\b/.test(next)) {
          break;
        }
      }
      if (!synced) bad.push(i + 1);
    }
  }
  return [...new Set(bad)].sort((a, b) => a - b);
}

describe("unsyncedPlayerMoves: bộ kiểm có răng (mẫu nguồn tổng hợp)", () => {
  it("gán `.x` / `.y` rồi gọi `syncPublicPos` ngay trong cùng nhịp: hợp lệ", () => {
    const src = [
      "const pa = playerOf(A.name);",
      "const pb = playerOf(B.name);",
      "pa.x = 100;",
      "pb.x = 180;",
      "pa.y = pb.y = 200;",
      "syncPublicPos(pa);",
      "syncPublicPos(pb);",
      "await tab.waitFor('1', 'x');",
    ].join("\n");
    expect(unsyncedPlayerMoves(src)).toEqual([]);
  });

  it("đồng bộ `pa` nhưng QUÊN `pb` (lỗi gốc #2562 / #2563): bị bắt đúng dòng gán `pb`", () => {
    const src = [
      "const pa = playerOf(A.name);",
      "const pb = playerOf(B.name);",
      "pa.x = 100;",
      "pb.x = 180;",
      "pa.y = pb.y = 200;",
      "syncPublicPos(pa);",
      "await tab.waitFor('1', 'x');",
    ].join("\n");
    expect(unsyncedPlayerMoves(src)).toEqual([4, 5]);
  });

  it("có `await` chen giữa gán vị trí và `syncPublicPos`: bị bắt", () => {
    const src = [
      "const me = world.state.players.get(sid);",
      "me.x = 300;",
      "me.y = 400;",
      "await sleep(100);",
      "syncPublicPos(me);",
    ].join("\n");
    expect(unsyncedPlayerMoves(src)).toEqual([2, 3]);
  });

  it("`syncPublicPos` nằm trong chú thích thì KHÔNG che được", () => {
    const src = [
      "const me = world.state.players.get(sid);",
      "me.x = 300;",
      "// syncPublicPos(me);",
    ].join("\n");
    expect(unsyncedPlayerMoves(src)).toEqual([2]);
  });

  it("bọc qua đối tượng (`room?.state?.players?.get`, kiểu `sp.p` ở `e2e-chan-duong.ts`) thiếu `syncPublicPos`: bị bắt", () => {
    const src = [
      "const serverPlayer = () => ({ p: room?.state?.players?.get(sid) });",
      "sp.p.x = 100;",
      "sp.p.y = 200;",
    ].join("\n");
    expect(unsyncedPlayerMoves(src)).toEqual([2, 3]);
  });

  it("quái (`monsters.get`) và mã eval trong trình duyệt (chuỗi backtick) không bị bắt nhầm", () => {
    const src = [
      "const me = world.state.players.get(sid);",
      "const mon = world.state.monsters.get(mid);",
      "mon.x = 123;",
      "mon.y = 456;",
      "await ev(`me.x = 10; me.y = 20;`);",
    ].join("\n");
    expect(unsyncedPlayerMoves(src)).toEqual([]);
  });
});

describe("E2E: mọi kịch bản gán thẳng vị trí người chơi phía máy chủ phải gọi syncPublicPos (#2563)", () => {
  const files = readdirSync(here).filter((f) => /^e2e.*\.ts$/.test(f) && !f.endsWith(".test.ts"));

  it("quét đủ các kịch bản có dịch chuyển người chơi trên máy chủ (bộ quét có mắt)", () => {
    const movers = files.filter((f) => {
      const lines = stripCommentsAndTemplates(readFileSync(path.join(here, f), "utf8"));
      const players = findServerPlayerExprs(lines);
      if (players.size === 0) return false;
      const exprAlt = [...players]
        .sort((a, b) => b.length - a.length)
        .map(escapeRe)
        .join("|");
      const re = new RegExp(`\\b(${exprAlt})!?\\.(?:x|y)\\s*(?:[+\\-*/]?=)(?!=)`);
      return lines.some((l) => re.test(l));
    });
    expect(movers).toEqual(
      expect.arrayContaining([
        "e2e-ban-phim.ts",
        "e2e-bi-canh.ts",
        "e2e-chan-duong.ts",
        "e2e-chieu-dau.ts",
        "e2e-chieu-moi.ts",
        "e2e-chieu-vo-sac.ts",
        "e2e-chieu.ts",
        "e2e-ke-phim-dau-ban.ts",
        "e2e-lua-chon-cuoi.ts",
        "e2e-ngoai-hinh-lop.ts",
        "e2e-nguoi-moi.ts",
        "e2e-pk.ts",
        "e2e-tong-mon.ts",
        "e2e-tra-nhiem-vu.ts",
        "e2e-xa-hoi.ts",
      ]),
    );
  });

  for (const file of files) {
    it(`${file}: mọi gán vị trí người chơi đều gọi syncPublicPos ngay sau đó`, () => {
      const src = readFileSync(path.join(here, file), "utf8");
      expect(unsyncedPlayerMoves(src), `${file} thiếu syncPublicPos`).toEqual([]);
    });
  }
});
