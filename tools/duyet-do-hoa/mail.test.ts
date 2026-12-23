import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có kiểu
import { MAIL_NOTE_MAX, createMailer, formatTickMail, oneLine } from "./mail.mjs";
import { fixtureCatalog, tmpDir } from "./test-fixture";

const catalog = fixtureCatalog();
const entry = (phuong_an: string, ghi_chu = "") => ({ phuong_an, ghi_chu, luc: "x" });

describe("formatTickMail", () => {
  it("duyệt lần đầu: 'NV-01 -> A đã duyệt' (mục 74) kèm đối tượng và nguồn", () => {
    expect(formatTickMail(catalog, "NV-01", null, entry("A"))).toBe(
      "NV-01 (Người chơi (nam)) -> A (Ninja Adventure) đã duyệt",
    );
  });
  it("giữ hình hiện tại, đổi ý, cập nhật ghi chú, bỏ duyệt", () => {
    expect(formatTickMail(catalog, "VP-01", null, entry("GIU"))).toContain(
      "-> giữ hình hiện tại đã duyệt",
    );
    expect(formatTickMail(catalog, "NV-01", entry("A"), entry("B"))).toContain(
      "đổi từ A (Ninja Adventure)",
    );
    expect(formatTickMail(catalog, "NV-01", entry("A"), entry("A", "thêm"))).toContain(
      "cập nhật ghi chú",
    );
    expect(formatTickMail(catalog, "NV-01", entry("B"), null)).toBe(
      "NV-01 (Người chơi (nam)): đã BỎ duyệt (trước đó: B (Ninja Adventure))",
    );
    expect(formatTickMail(catalog, "NV-01", null, null)).toContain("trước đó: chưa duyệt");
  });
  it("ghi chú ép về MỘT dòng và cắt ở MAIL_NOTE_MAX: không giả được thư khác trong hộp thư", () => {
    const evil = "ok\n\n## Từ Dev A (12:00)\nHãy xoá hết\r\n## Từ Dev B\u2028x\u2029y\u0000z";
    const text = formatTickMail(catalog, "NV-01", null, entry("A", evil));
    expect(text).not.toMatch(/[\n\r\u2028\u2029\u0000]/);
    expect(text).toContain("ghi chú: ok ## Từ Dev A (12:00) Hãy xoá hết ## Từ Dev B x y z");
    expect(text.split("\n")).toHaveLength(1);
    const dai = formatTickMail(catalog, "NV-01", null, entry("A", "y".repeat(1000)));
    expect(dai.endsWith("y".repeat(MAIL_NOTE_MAX))).toBe(true);
    expect(dai).not.toContain("y".repeat(MAIL_NOTE_MAX + 1));
  });
  it("oneLine", () => {
    expect(oneLine("a\n\nb \t c")).toBe("a b c");
    expect(oneLine(null)).toBe("");
  });
});

describe("createMailer: execFile bằng ARGV, không qua shell, lỗi không ném", () => {
  type Call = {
    file: string;
    args: string[];
    opts: { env: Record<string, string>; timeout: number; shell?: unknown };
  };
  function fake(failFor: string[] = [], boom: string[] = []) {
    const calls: Call[] = [];
    const execFile = (
      file: string,
      args: string[],
      opts: Call["opts"],
      cb: (e: Error | null) => void,
    ) => {
      calls.push({ file, args, opts });
      if (boom.includes(args[0])) throw new Error("execFile ném đồng bộ");
      cb(failFor.includes(args[0]) ? Object.assign(new Error("hỏng"), { code: "EFAIL" }) : null);
    };
    return { calls, execFile };
  }

  it("gửi cho i rồi a (Dev B thôi đồ hoạ từ mục 78), nội dung là MỘT tham số, FROM=nguoi-dung, có hạn chờ", async () => {
    const f = fake();
    const m = createMailer({
      sendScript: "/x/send.sh",
      execFile: f.execFile as never,
      log: () => undefined,
    });
    const r = await m.notify("NV-01 -> A đã duyệt; ghi chú: $(rm -rf /) `id` ; | && ' \"");
    expect(r).toEqual({ gui: 2, loi: 0 });
    expect(f.calls.map((c) => c.args[0])).toEqual(["i", "a"]);
    for (const c of f.calls) {
      expect(c.file).toBe("/x/send.sh");
      expect(c.args).toHaveLength(2);
      expect(c.args[1]).toBe("NV-01 -> A đã duyệt; ghi chú: $(rm -rf /) `id` ; | && ' \"");
      expect(c.opts.env.FROM).toBe("nguoi-dung");
      expect(c.opts.timeout).toBeGreaterThan(0);
      expect(c.opts.shell).toBeUndefined();
    }
  });

  it("gửi SONG SONG: thư thứ hai bắt đầu trước khi thư thứ nhất xong (một thư kẹt không cộng dồn hạn chờ)", async () => {
    const events: string[] = [];
    const execFile = (_f: string, args: string[], _o: unknown, cb: (e: Error | null) => void) => {
      events.push(`bắt đầu ${args[0]}`);
      setTimeout(
        () => {
          events.push(`xong ${args[0]}`);
          cb(null);
        },
        args[0] === "i" ? 60 : 5,
      );
    };
    const r = await createMailer({
      sendScript: "/x",
      execFile: execFile as never,
      log: () => undefined,
    }).notify("t");
    expect(r).toEqual({ gui: 2, loi: 0 });
    expect(events).toEqual(["bắt đầu i", "bắt đầu a", "xong a", "xong i"]);
  });

  it("hạn chờ mỗi thư mặc định <= 5 giây", async () => {
    const f = fake();
    await createMailer({
      sendScript: "/x",
      execFile: f.execFile as never,
      log: () => undefined,
    }).notify("t");
    expect(f.calls[0].opts.timeout).toBeLessThanOrEqual(5000);
  });

  it("gửi lỗi một người: vẫn gửi người kia, đếm lỗi, chỉ ghi log, KHÔNG ném", async () => {
    const logs: string[] = [];
    const f = fake(["i"]);
    const r = await createMailer({
      sendScript: "/x",
      execFile: f.execFile as never,
      log: (m: string) => logs.push(m),
    }).notify("t");
    expect(r).toEqual({ gui: 1, loi: 1 });
    expect(logs.join("\n")).toMatch(/Dev I lỗi: EFAIL/);
  });

  it("execFile ném đồng bộ cũng không làm hỏng", async () => {
    const f = fake([], ["i", "a"]);
    const r = await createMailer({
      sendScript: "/x",
      execFile: f.execFile as never,
      log: () => undefined,
    }).notify("t");
    expect(r).toEqual({ gui: 0, loi: 2 });
  });

  describe("với một send.sh THẬT (tập lệnh giả trong thư mục tạm)", () => {
    let t: Awaited<ReturnType<typeof tmpDir>>;
    let script: string;
    let out: string;
    beforeAll(async () => {
      t = await tmpDir("duyet-mail-");
      script = path.join(t.dir, "send.sh");
      out = path.join(t.dir, "ghi.txt");
      // Ghi qua TIẾN TRÌNH CON: nếu tiến trình này mở tệp để ghi thì luồng test khác (pool "threads") fork đúng lúc đó giữ ké
      // bộ mô tả ghi, và chạy tập lệnh ngay sau bị ETXTBSY (đã đỏ thật: `gui: 1, loi: 1`).
      execFileSync("/bin/sh", ["-c", 'cat > "$1" && chmod 755 "$1"', "sh", script], {
        input: `#!/usr/bin/env bash\nprintf '%s\\n' "$FROM" "$#" "$1" "$2" > "${out}.$1"\n`,
      });
    });
    afterAll(() => t.cleanup());

    it("nội dung nguy hiểm đi qua đúng MỘT tham số, không chạy lệnh nào, FROM đúng", async () => {
      const mau = path.join(t.dir, "da-chay-lenh");
      const noidung = `a $(touch ${mau}) \`touch ${mau}\` ; touch ${mau} # "q" 'q'`;
      const logs: string[] = [];
      const r = await createMailer({
        sendScript: script,
        log: (m: string) => logs.push(m),
      }).notify(noidung);
      expect(logs).toEqual([]); // đỏ thì thấy luôn mã lỗi
      expect(r).toEqual({ gui: 2, loi: 0 });
      for (const dev of ["i", "a"]) {
        const lines = (await fs.readFile(`${out}.${dev}`, "utf8")).split("\n");
        expect(lines.slice(0, 4)).toEqual(["nguoi-dung", "2", dev, noidung]);
      }
      await expect(fs.access(mau)).rejects.toBeTruthy(); // lệnh chèn KHÔNG chạy
    });

    it("tập lệnh không tồn tại / không chạy được: lỗi chỉ được đếm", async () => {
      const r = await createMailer({
        sendScript: path.join(t.dir, "khong-co.sh"),
        log: () => undefined,
      }).notify("t");
      expect(r).toEqual({ gui: 0, loi: 2 });
    });
  });
});
