import fs from "node:fs/promises";
import http from "node:http";
import net from "node:net";
import path from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có kiểu
import { createDecisionStore } from "./decisions.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import { createImageResolver } from "./images.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import { BODY_MAX, createDuyetServer } from "./server.mjs";
import { FAKE_PNG, fixtureCatalog, tmpDir } from "./test-fixture";

type Res = {
  status: number;
  headers: http.IncomingHttpHeaders;
  body: Buffer;
  text: string;
  json: () => any;
};
function call(
  port: number,
  opts: {
    method?: string;
    path: string;
    headers?: Record<string, string>;
    body?: string | Buffer;
    host?: string;
  },
): Promise<Res> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: "127.0.0.1",
        port,
        method: opts.method ?? "GET",
        path: opts.path,
        headers: { Host: opts.host ?? `127.0.0.1:${port}`, ...(opts.headers ?? {}) },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const body = Buffer.concat(chunks);
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body,
            text: body.toString("utf8"),
            json: () => JSON.parse(body.toString("utf8")),
          });
        });
      },
    );
    req.on("error", reject);
    if (opts.body !== undefined) req.write(opts.body);
    req.end();
  });
}

const catalog = fixtureCatalog();
let t: Awaited<ReturnType<typeof tmpDir>>;
let port: number;
let app: { server: http.Server; listen(): Promise<number>; close(): Promise<void> };
let outFile: string;
let mails: string[];
let mailMode: "ok" | "loi" | "ném";

beforeAll(async () => {
  t = await tmpDir("duyet-srv-");
  const preview = path.join(t.dir, "preview");
  await fs.mkdir(path.join(preview, "duyet", "NV-01"), { recursive: true });
  await fs.writeFile(path.join(preview, "duyet", "NV-01", "A.png"), FAKE_PNG);
  await fs.writeFile(path.join(preview, "duyet", "NV-01", "ghi-chu.txt"), "x");
  await fs.writeFile(path.join(t.dir, "bi-mat.png"), FAKE_PNG);
  const repoDir = path.join(t.dir, "repo-anh");
  await fs.mkdir(repoDir);
  await fs.writeFile(path.join(repoDir, "to.png"), FAKE_PNG);
  outFile = path.join(t.dir, "DUYET_DO_HOA.json");
  mails = [];
  mailMode = "ok";
  const mailer = {
    to: ["i", "a"],
    async notify(text: string) {
      mails.push(text);
      if (mailMode === "ném") throw new Error("hộp thư hỏng");
      return mailMode === "ok" ? { gui: 2, loi: 0 } : { gui: 0, loi: 2 };
    },
  };
  app = createDuyetServer({
    catalog,
    store: createDecisionStore({ file: outFile, log: () => undefined }),
    images: createImageResolver([
      { prefix: "anh", dir: preview },
      { prefix: "repo", dir: repoDir },
    ]),
    mailer,
    host: "127.0.0.1",
    port: 0,
    allowLoopback: true,
  });
  port = await app.listen();
});
afterAll(async () => {
  await app.close();
  await t.cleanup();
});
beforeEach(() => {
  mails.length = 0;
  mailMode = "ok";
});
afterEach(async () => {
  await fs.rm(outFile, { force: true });
});

const JSON_H = { "Content-Type": "application/json" };
const tick = (body: unknown, headers: Record<string, string> = JSON_H) =>
  call(port, {
    method: "POST",
    path: "/api/tick",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

describe("nghe và lớp bảo vệ", () => {
  it("chỉ nghe đúng địa chỉ yêu cầu (127.0.0.1 trong test), KHÔNG phải 0.0.0.0 / ::", () => {
    const a = app.server.address() as { address: string; port: number };
    expect(a.address).toBe("127.0.0.1");
    expect(a.port).toBe(port);
  });

  it("cổng 0 (#2150): hai máy chủ nghe đồng thời khi có cổng đang bị chiếm không EADDRINUSE, cập nhật Host theo cổng thật", async () => {
    const blocker = net.createServer();
    const busyPort = await new Promise<number>((resolve, reject) => {
      blocker.once("error", reject);
      blocker.listen(0, "127.0.0.1", () => {
        resolve((blocker.address() as net.AddressInfo).port);
      });
    });
    const makeTemp = () =>
      createDuyetServer({
        catalog,
        store: createDecisionStore({ file: outFile, log: () => undefined }),
        images: createImageResolver([]),
        mailer: { to: [], notify: async () => ({ gui: 0, loi: 0 }) },
        host: "127.0.0.1",
        port: 0,
        allowLoopback: true,
      });
    const a = makeTemp();
    const b = makeTemp();
    try {
      const [pA, pB] = await Promise.all([a.listen(), b.listen()]);
      expect(typeof pA).toBe("number");
      expect(typeof pB).toBe("number");
      expect(pA).toBeGreaterThan(0);
      expect(pB).toBeGreaterThan(0);
      expect(pA).not.toBe(pB);
      expect(pA).not.toBe(busyPort);
      expect(pB).not.toBe(busyPort);

      // Host phải khớp cổng thật đã bind, từ chối cổng 0 hoặc cổng khác
      expect((await call(pA, { path: "/api/duyet" })).status).toBe(200);
      expect((await call(pB, { path: "/api/duyet" })).status).toBe(200);
      expect((await call(pA, { path: "/api/duyet", host: "127.0.0.1:0" })).status).toBe(403);
      expect((await call(pA, { path: "/api/duyet", host: `127.0.0.1:${pB}` })).status).toBe(403);
    } finally {
      await Promise.all([a.close(), b.close(), new Promise<void>((r) => blocker.close(() => r()))]);
    }
  });

  it("cổng cố định đang bị chiếm vẫn báo EADDRINUSE (giữ nguyên hành vi công cụ thật, không âm thầm đổi cổng)", async () => {
    const blocker = net.createServer();
    const busyPort = await new Promise<number>((resolve, reject) => {
      blocker.once("error", reject);
      blocker.listen(0, "127.0.0.1", () => {
        resolve((blocker.address() as net.AddressInfo).port);
      });
    });
    const fixed = createDuyetServer({
      catalog,
      store: createDecisionStore({ file: outFile, log: () => undefined }),
      images: createImageResolver([]),
      mailer: { to: [], notify: async () => ({ gui: 0, loi: 0 }) },
      host: "127.0.0.1",
      port: busyPort,
      allowLoopback: true,
    });
    try {
      await expect(fixed.listen()).rejects.toMatchObject({ code: "EADDRINUSE" });
    } finally {
      await new Promise<void>((r) => blocker.close(() => r()));
    }
  });

  it("dựng máy chủ ở 0.0.0.0 / :: / địa chỉ công cộng thì ném lỗi, kể cả khi allowLoopback", () => {
    for (const host of ["0.0.0.0", "::", "192.168.1.5", "8.8.8.8", "localhost", ""]) {
      expect(() =>
        createDuyetServer({
          catalog,
          store: {},
          images: {},
          mailer: {},
          host,
          port: 1,
          allowLoopback: true,
        }),
      ).toThrow(/Không được nghe/);
    }
    // 127.0.0.1 mà KHÔNG allowLoopback cũng bị từ chối (mặc định chỉ Tailscale)
    expect(() =>
      createDuyetServer({ catalog, store: {}, images: {}, mailer: {}, host: "127.0.0.1", port: 1 }),
    ).toThrow();
    // địa chỉ Tailscale được chấp nhận ở bước dựng (không nghe)
    expect(() =>
      createDuyetServer({
        catalog,
        store: {},
        images: {},
        mailer: {},
        host: "100.109.206.6",
        port: 8091,
      }),
    ).not.toThrow();
  });

  it("Host sai (DNS rebinding / tên lạ) → 403, mọi đường dẫn", async () => {
    for (const host of [
      "evil.example",
      `evil.example:${port}`,
      "127.0.0.1",
      `localhost:${port}`,
      `127.0.0.1:${port + 1}`,
    ]) {
      const r = await call(port, { path: "/api/duyet", host });
      expect(r.status, host).toBe(403);
    }
  });

  it("mọi phản hồi có tiêu đề an toàn (nosniff, CSP chặn script / style nội tuyến, không khung nhúng)", async () => {
    for (const p of ["/", "/api/duyet", "/app.js", "/trang-thai.js", "/khong-co"]) {
      const r = await call(port, { path: p });
      expect(r.headers["x-content-type-options"], p).toBe("nosniff");
      expect(r.headers["content-security-policy"], p).toMatch(/default-src 'none'/);
      expect(r.headers["content-security-policy"], p).not.toMatch(/unsafe-inline/);
      expect(r.headers["referrer-policy"], p).toBe("no-referrer");
      expect(r.headers["x-frame-options"], p).toBe("DENY");
    }
  });

  it("phương thức lạ → 405; POST ngoài /api/tick → 404", async () => {
    for (const method of ["PUT", "DELETE", "PATCH", "OPTIONS"])
      expect((await call(port, { method, path: "/api/duyet" })).status, method).toBe(405);
    expect(
      (await call(port, { method: "POST", path: "/api/duyet", headers: JSON_H, body: "{}" }))
        .status,
    ).toBe(404);
    expect(
      (await call(port, { method: "POST", path: "/", headers: JSON_H, body: "{}" })).status,
    ).toBe(404);
  });
});

describe("trang và API đọc", () => {
  it("/ trả HTML giao diện; /app.js và /style.css đúng kiểu; không liệt kê thư mục public", async () => {
    const r = await call(port, { path: "/" });
    expect(r.status).toBe(200);
    expect(r.headers["content-type"]).toMatch(/text\/html/);
    expect(r.text).toContain("Duyệt đồ hoạ");
    expect(r.text).not.toMatch(/<script(?![^>]*\bsrc=)/i); // không script nội tuyến (CSP)
    expect((await call(port, { path: "/app.js" })).headers["content-type"]).toMatch(/javascript/);
    expect((await call(port, { path: "/trang-thai.js" })).headers["content-type"]).toMatch(
      /javascript/,
    );
    expect((await call(port, { path: "/style.css" })).headers["content-type"]).toMatch(/text\/css/);
    for (const p of [
      "/public/",
      "/public/app.js",
      "/index.htm",
      "/server.mjs",
      "/decisions.mjs",
      "/%2e%2e/server.mjs",
      "/app.js/",
    ])
      expect((await call(port, { path: p })).status, p).toBe(404);
  });

  it("khoá prototype làm đường dẫn (/constructor, /__proto__, /toString, /hasOwnProperty, /valueOf) → 404, KHÔNG phải 500", async () => {
    for (const p of [
      "/constructor",
      "/__proto__",
      "/toString",
      "/hasOwnProperty",
      "/valueOf",
      "/__defineGetter__",
      "/constructor/",
      "/anh/constructor",
    ]) {
      const r = await call(port, { path: p });
      expect(r.status, p).toBe(404);
      expect(r.json().ok, p).toBe(false);
    }
  });

  it("/api/catalog: nhóm theo thứ tự + thẻ theo mã; /api/duyet: rỗng khi chưa có tệp", async () => {
    const c = (await call(port, { path: "/api/catalog" })).json();
    expect(c.nhom).toHaveLength(2);
    expect(Object.keys(c.the)).toEqual(["NV-01", "NV-02", "VP-01"]);
    expect((await call(port, { path: "/api/duyet" })).json()).toEqual({ duyet: {}, hong: false });
  });
});

describe("POST /api/tick", () => {
  it("tick hợp lệ: ghi tệp quyết định, gửi thư, trả mục mới; đọc lại thấy ngay; đổi ý và bỏ tick", async () => {
    const r = await tick({ ma: "NV-01", phuong_an: "Y", ghi_chu: "đẹp hơn" });
    expect(r.status).toBe(200);
    const j = r.json();
    expect(j).toMatchObject({
      ok: true,
      ma: "NV-01",
      moi: { phuong_an: "Y", ghi_chu: "đẹp hơn" },
      truoc: null,
      thu: { gui: 2, loi: 0 },
    });
    expect(JSON.parse(await fs.readFile(outFile, "utf8")).duyet["NV-01"].phuong_an).toBe("Y");
    expect(mails).toEqual(["NV-01 (Người chơi (nam)) -> Y (Tự làm) đã duyệt; ghi chú: đẹp hơn"]);
    expect((await call(port, { path: "/api/duyet" })).json().duyet["NV-01"].phuong_an).toBe("Y");

    const doi = (await tick({ ma: "NV-01", phuong_an: "GIU", ghi_chu: "" })).json();
    expect(doi).toMatchObject({ moi: { phuong_an: "GIU" }, truoc: { phuong_an: "Y" } });
    expect(mails[1]).toContain("đổi từ Y (Tự làm)");

    const bo = (await tick({ ma: "NV-01", phuong_an: null })).json();
    expect(bo).toMatchObject({ ok: true, moi: null, truoc: { phuong_an: "GIU" } });
    expect((await call(port, { path: "/api/duyet" })).json().duyet).toEqual({});
    expect(mails[2]).toContain("đã BỎ duyệt");
  });

  it("Content-Type khác application/json (cú gửi đơn giản của trang lạ) → 415, không ghi, không gửi thư", async () => {
    for (const ct of [
      "text/plain",
      "application/x-www-form-urlencoded",
      "multipart/form-data; boundary=x",
      "",
      "application/jsonx",
      "text/json",
    ]) {
      const r = await tick({ ma: "NV-01", phuong_an: "X" }, ct ? { "Content-Type": ct } : {});
      expect(r.status, ct).toBe(415);
    }
    await expect(fs.access(outFile)).rejects.toBeTruthy();
    expect(mails).toEqual([]);
  });

  it("application/json có charset được nhận", async () => {
    expect(
      (
        await tick(
          { ma: "NV-01", phuong_an: "X" },
          { "Content-Type": "application/json; charset=utf-8" },
        )
      ).status,
    ).toBe(200);
  });

  it("Origin lạ hoặc Sec-Fetch-Site chéo nguồn → 403; cùng nguồn thì qua", async () => {
    expect(
      (await tick({ ma: "NV-01", phuong_an: "X" }, { ...JSON_H, Origin: "http://evil.example" }))
        .status,
    ).toBe(403);
    expect(
      (
        await tick(
          { ma: "NV-01", phuong_an: "X" },
          { ...JSON_H, Origin: `http://127.0.0.1:${port + 1}` },
        )
      ).status,
    ).toBe(403);
    expect(
      (await tick({ ma: "NV-01", phuong_an: "X" }, { ...JSON_H, Origin: "null" })).status,
    ).toBe(403);
    expect(
      (await tick({ ma: "NV-01", phuong_an: "X" }, { ...JSON_H, "Sec-Fetch-Site": "cross-site" }))
        .status,
    ).toBe(403);
    expect(
      (await tick({ ma: "NV-01", phuong_an: "X" }, { ...JSON_H, "Sec-Fetch-Site": "same-site" }))
        .status,
    ).toBe(403);
    await expect(fs.access(outFile)).rejects.toBeTruthy();
    expect(
      (
        await tick(
          { ma: "NV-01", phuong_an: "X" },
          { ...JSON_H, Origin: `http://127.0.0.1:${port}`, "Sec-Fetch-Site": "same-origin" },
        )
      ).status,
    ).toBe(200);
  });

  it(`thân quá ${BODY_MAX} byte → 413 (không ghi); JSON hỏng → 400`, async () => {
    const to = JSON.stringify({ ma: "NV-01", phuong_an: "X", ghi_chu: "x".repeat(BODY_MAX) });
    expect(to.length).toBeGreaterThan(BODY_MAX);
    expect((await tick(to)).status).toBe(413);
    expect((await tick("{không phải json")).status).toBe(400);
    expect((await tick("")).status).toBe(400);
    await expect(fs.access(outFile)).rejects.toBeTruthy();
  });

  it("mã lạ / mã prototype / phương án lạ / ghi chú quá dài / kiểu sai → 400 và KHÔNG ghi, KHÔNG gửi thư", async () => {
    const xau = [
      { ma: "NV-99", phuong_an: "X" },
      { ma: "constructor", phuong_an: "X" },
      { ma: "__proto__", phuong_an: "X" },
      { ma: "NV-01", phuong_an: "A" }, // phương án gói ngoài đã gỡ (mục 95)
      { ma: "VP-01", phuong_an: "Z" },
      { ma: "NV-01", phuong_an: "constructor" },
      { ma: "NV-01", phuong_an: "X", ghi_chu: "y".repeat(501) },
      { ma: "NV-01", phuong_an: 7 },
      { ma: ["NV-01"], phuong_an: "X" },
      [],
      "NV-01",
      null,
    ];
    for (const b of xau) {
      const r = await tick(JSON.stringify(b));
      expect(r.status, JSON.stringify(b)).toBe(400);
      expect(r.json().ok).toBe(false);
    }
    await expect(fs.access(outFile)).rejects.toBeTruthy();
    expect(mails).toEqual([]);
  });

  it("gửi thư LỖI hoặc ném: tick vẫn ghi và trả 200, báo số thư lỗi", async () => {
    mailMode = "loi";
    const a = await tick({ ma: "NV-01", phuong_an: "X" });
    expect(a.status).toBe(200);
    expect(a.json().thu).toEqual({ gui: 0, loi: 2, den: ["i", "a"] });
    mailMode = "ném";
    const b = await tick({ ma: "NV-02", phuong_an: "Z" });
    expect(b.status).toBe(200);
    expect(b.json().thu).toEqual({ gui: 0, loi: 1, den: ["i", "a"] });
    expect(Object.keys(JSON.parse(await fs.readFile(outFile, "utf8")).duyet).sort()).toEqual([
      "NV-01",
      "NV-02",
    ]);
  });

  it("20 cú tick đồng thời đều được ghi, tệp hợp lệ", async () => {
    const codes = ["NV-01", "NV-02", "VP-01"];
    const rs = await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        tick({ ma: codes[i % 3], phuong_an: i % 2 ? "X" : "Y", ghi_chu: `n${i}` }),
      ),
    );
    expect(rs.every((r) => r.status === 200)).toBe(true);
    const json = JSON.parse(await fs.readFile(outFile, "utf8"));
    expect(Object.keys(json.duyet).sort()).toEqual([...codes].sort());
    expect(mails).toHaveLength(20);
  });

  it("tệp quyết định bị người dùng sửa tay giữa hai lần tick: không mất mục tay", async () => {
    await tick({ ma: "NV-01", phuong_an: "X" });
    const tay = JSON.parse(await fs.readFile(outFile, "utf8"));
    tay.duyet["VP-01"] = { phuong_an: "GIU", ghi_chu: "tay", luc: "x" };
    await fs.writeFile(outFile, JSON.stringify(tay));
    expect((await call(port, { path: "/api/duyet" })).json().duyet["VP-01"].ghi_chu).toBe("tay"); // đọc tươi
    await tick({ ma: "NV-02", phuong_an: "Y" });
    expect(Object.keys(JSON.parse(await fs.readFile(outFile, "utf8")).duyet).sort()).toEqual([
      "NV-01",
      "NV-02",
      "VP-01",
    ]);
  });
});

describe("ảnh", () => {
  it("phục vụ ảnh preview và ảnh repo; HEAD không kèm thân; đuôi lạ / thư mục / traversal đều 404", async () => {
    const a = await call(port, { path: "/anh/duyet/NV-01/A.png" });
    expect(a.status).toBe(200);
    expect(a.headers["content-type"]).toBe("image/png");
    expect(a.body.equals(FAKE_PNG)).toBe(true);
    expect((await call(port, { path: "/repo/to.png" })).status).toBe(200);
    const h = await call(port, { method: "HEAD", path: "/anh/duyet/NV-01/A.png" });
    expect(h.status).toBe(200);
    expect(h.body.length).toBe(0);
    for (const p of [
      "/anh/duyet/NV-01/ghi-chu.txt",
      "/anh/duyet/NV-01/",
      "/anh/duyet/",
      "/anh/",
      "/anh/..%2fbi-mat.png",
      "/anh/%2e%2e/bi-mat.png",
      "/anh/duyet/NV-01/..%2f..%2f..%2fbi-mat.png",
      "/repo/..%2fduyet%2fNV-01%2fA.png",
      "/anh/duyet/NV-01/khong-co.png",
    ])
      expect((await call(port, { path: p })).status, p).toBe(404);
  });
});
