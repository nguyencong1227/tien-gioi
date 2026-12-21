// Canh lớp lỗi "đòn bị nuốt" của kịch bản E2E (#2359, #2360): trên runner CI chậm trang Chrome đứng hình quá `NET_SILENCE_GHOST_MS` (3 s), máy chủ cho người dùng
// thành hồn lìa xác / cấp hộ thể mạng 3 s, và `hurtPlayer` / `hurtPlayerDot` (`systems/combat.ts`) BỎ QUA đòn trong hai trạng thái đó. Kịch bản gọi thẳng hai hàm
// này rồi đo kết quả sẽ đỏ oan (hay xanh rỗng). Cách chữa duy nhất đã chốt: `await waitVulnerable(world, sid)` (e2e-kit.ts) NGAY TRƯỚC đòn, đòn đi ĐỒNG BỘ sau đó.
// Năm kịch bản đã lọt cùng lúc vì không ai canh: test này đỏ với MỌI kịch bản `e2e*.ts` mới gọi hai hàm trên mà dòng mã ngay trước không phải `await waitVulnerable(`.
// `kiem-mat-ket-noi.ts` (không phải e2e*.ts) CỐ Ý thử đòn trong hộ thể nên nằm ngoài phạm vi.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));

/** Một lệnh GỌI `hurtPlayer(` / `hurtPlayerDot(` (không tính `{ hurtPlayer }` khi import, không tính chữ trong chú thích). */
const HURT_CALL = /\bhurtPlayer(?:Dot)?\s*\(/;
/** Dòng chờ hợp lệ ngay trước đòn. */
const WAIT_LINE = /^\s*await\s+waitVulnerable\s*\(/;

/** Bỏ chú thích khối (giữ nguyên số dòng) và phần chú thích cuối dòng (không đụng chuỗi chứa hai dấu gạch chéo: kịch bản không có URL cạnh lệnh gọi đòn). */
function stripComments(src: string): string[] {
  const noBlock = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return noBlock.split("\n").map((l) => l.replace(/\/\/.*$/, ""));
}

/**
 * Số dòng (1-based) của mọi chỗ gọi `hurtPlayer` / `hurtPlayerDot` mà dòng MÃ liền trước (bỏ dòng trống và dòng chú thích) KHÔNG phải `await waitVulnerable(`.
 * "Liền trước" cũng giữ bất biến đòn đi ĐỒNG BỘ sau khi chờ: có lệnh `await` / `sleep` nào chen giữa là bị bắt.
 */
export function unguardedHurts(src: string): number[] {
  const lines = stripComments(src);
  const bad: number[] = [];
  lines.forEach((line, i) => {
    if (!HURT_CALL.test(line)) return;
    let j = i - 1;
    while (j >= 0 && lines[j].trim() === "") j--;
    if (j < 0 || !WAIT_LINE.test(lines[j])) bad.push(i + 1);
  });
  return bad;
}

describe("unguardedHurts: bộ kiểm có răng (mẫu nguồn tổng hợp)", () => {
  it("đòn ngay sau `await waitVulnerable(...)`: hợp lệ (kể cả có dòng trống / chú thích xen)", () => {
    const src = [
      "await waitVulnerable(world, sid);",
      "const hurt = hurtPlayer(world, sid, me, 10, { kind: 'lang' });",
      "",
      "await waitVulnerable(world, sid);",
      "// chú thích xen giữa không làm mất bảo vệ",
      "",
      "hurtPlayerDot(world, sid, me, 5);",
    ].join("\n");
    expect(unguardedHurts(src)).toEqual([]);
  });

  it("đòn KHÔNG có chờ: bị bắt đúng số dòng", () => {
    const src = ["const a = 1;", "hurtPlayer(world, sid, me, 10, { kind: 'lang' });"].join("\n");
    expect(unguardedHurts(src)).toEqual([2]);
  });

  it("có chờ nhưng CÒN `await` khác chen giữa (mất bất biến đồng bộ): bị bắt", () => {
    const src = [
      "await waitVulnerable(world, sid);",
      "await sleep(100);",
      "hurtPlayerDot(world, sid, me, 5);",
    ].join("\n");
    expect(unguardedHurts(src)).toEqual([3]);
  });

  it("QUÊN `await` (hàm bất đồng bộ chạy nhưng đòn không chờ): bị bắt (nit của B ở #2364, đột biến X1)", () => {
    const src = ["waitVulnerable(world, sid);", "hurtPlayer(world, sid, me, 10, m);"].join("\n");
    expect(unguardedHurts(src)).toEqual([2]);
  });

  it("chờ cho người KHÁC không che được đòn kế (mỗi đòn một lệnh chờ liền trước)", () => {
    const src = [
      "await waitVulnerable(world, sidA);",
      "hurtPlayer(world, sidA, a, 1, m);",
      "hurtPlayer(world, sidB, b, 1, m);",
    ].join("\n");
    expect(unguardedHurts(src)).toEqual([3]);
  });

  it("chữ `hurtPlayer(` trong chú thích (dòng // và khối /* */) hoặc chỉ import thì KHÔNG tính", () => {
    const src = [
      "const { hurtPlayer } = await import('../src/systems/combat.js');",
      "// đòn thật (`hurtPlayer(world, ...)`) đi đường gục",
      "/* ví dụ: hurtPlayerDot(world, sid, me, 5)",
      "   hurtPlayer(world, sid, me, 5, m) */",
      "const x = 1;",
    ].join("\n");
    expect(unguardedHurts(src)).toEqual([]);
  });

  it("`await waitVulnerable` nằm trong chú thích thì KHÔNG che đòn", () => {
    const src = [
      "// await waitVulnerable(world, sid);",
      "hurtPlayer(world, sid, me, 10, { kind: 'lang' });",
    ].join("\n");
    expect(unguardedHurts(src)).toEqual([2]);
  });
});

describe("E2E: mọi đòn gọi thẳng hurtPlayer / hurtPlayerDot phải chờ hết hộ thể mạng / hồn lìa xác (#2360)", () => {
  const files = readdirSync(here).filter((f) => /^e2e.*\.ts$/.test(f) && !f.endsWith(".test.ts"));

  it("quét đủ các kịch bản (có cả sáu kịch bản đã gọi hurtPlayer trực tiếp)", () => {
    expect(files.length).toBeGreaterThanOrEqual(30);
    const callers = files.filter((f) =>
      stripComments(readFileSync(path.join(here, f), "utf8")).some((l) => HURT_CALL.test(l)),
    );
    // `arrayContaining`: kịch bản MỚI gọi đòn cũng được quét (và phải có chờ), nhưng sáu kịch bản đã biết thì bộ quét BẮT BUỘC thấy (kiểm bộ quét có mắt)
    expect(callers).toEqual(
      expect.arrayContaining([
        "e2e-bi-canh-nga.ts",
        "e2e-chieu-vo-sac.ts",
        "e2e-dau-thai-moi.ts",
        "e2e-kiep-moi.ts",
        "e2e-ngoai-hinh-lop.ts",
        "e2e-tong-mon.ts",
      ]),
    );
  });

  it.each(files)("%s: không còn đòn gọi thẳng mà thiếu `await waitVulnerable(` liền trước", (f) => {
    const src = readFileSync(path.join(here, f), "utf8");
    expect(
      unguardedHurts(src),
      `${f}: hurtPlayer / hurtPlayerDot ở các dòng này phải có \`await waitVulnerable(world, sid);\` NGAY TRƯỚC (e2e-kit.ts, #2360); không thì máy chủ nuốt đòn khi runner chậm làm trang đứng hình > 3 s`,
    ).toEqual([]);
  });
});
