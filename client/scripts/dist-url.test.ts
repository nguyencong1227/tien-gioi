import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { freePort } from "./free-port.mjs";
import { distFileFor, resolveDistUrl, serveDist } from "./dist-url.mjs";

const cleanups: Array<() => void | Promise<void>> = [];
afterEach(async () => {
  for (const c of cleanups.splice(0)) await c();
});

/** Thư mục dist giả: `index.html`, `assets/app.js`, `assets/f.woff2`, và một tệp BÍ MẬT nằm NGOÀI dist. */
function fakeDist() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "tg-dist-url-"));
  const root = path.join(base, "dist");
  fs.mkdirSync(path.join(root, "assets"), { recursive: true });
  fs.writeFileSync(path.join(root, "index.html"), "<!doctype html><title>trang chủ</title>");
  fs.writeFileSync(path.join(root, "assets", "app.js"), "console.log(1)");
  fs.writeFileSync(path.join(root, "assets", "f.woff2"), "font");
  fs.writeFileSync(path.join(base, "bi-mat.txt"), "KHÔNG ĐƯỢC LỘ");
  cleanups.push(() => fs.rmSync(base, { recursive: true, force: true }));
  return { base, root };
}

describe("distFileFor (chọn tệp trong dist, không thoát ra ngoài)", () => {
  it("/ và đường dẫn không có tệp: về index.html (SPA); tệp có thật: đúng tệp đó; thư mục: index.html", () => {
    const { root } = fakeDist();
    expect(distFileFor(root, "/")).toBe(path.join(root, "index.html"));
    expect(distFileFor(root, "/khong-co/gi")).toBe(path.join(root, "index.html"));
    expect(distFileFor(root, "/assets/app.js?v=1#x")).toBe(path.join(root, "assets", "app.js"));
    expect(distFileFor(root, "/assets")).toBe(path.join(root, "index.html"));
  });

  it("chặn thoát ra ngoài: `..`, `..` mã hoá %2e / %2f, tệp tuyệt đối, ký tự NUL, %-mã hoá hỏng", () => {
    const { root } = fakeDist();
    for (const bad of [
      "/../bi-mat.txt",
      "/assets/../../bi-mat.txt",
      "/%2e%2e/bi-mat.txt",
      "/..%2fbi-mat.txt",
      "/assets/%2e%2e/%2e%2e/bi-mat.txt",
      "/%00",
      "/%E0%A4%A",
    ]) {
      const f = distFileFor(root, bad);
      // hoặc bị từ chối (null), hoặc rơi về tệp TRONG dist; KHÔNG BAO GIỜ trỏ ra ngoài
      expect(f === null || f.startsWith(root + path.sep)).toBe(true);
      if (f !== null) expect(f).not.toContain("bi-mat");
    }
    expect(distFileFor(root, "/%00")).toBeNull();
    expect(distFileFor(root, "/%E0%A4%A")).toBeNull();
  });
});

describe("serveDist / resolveDistUrl", () => {
  it("phục vụ đúng nội dung + kiểu nội dung; tệp lạ về index; KHÔNG lộ tệp ngoài dist", async () => {
    const { root } = fakeDist();
    const srv = await serveDist(root);
    cleanups.push(srv.close);
    const get = (p: string) => fetch(srv.url + p);
    const home = await get("/");
    expect(home.status).toBe(200);
    expect(home.headers.get("content-type")).toMatch(/^text\/html/);
    expect(await home.text()).toContain("trang chủ");
    const js = await get("/assets/app.js");
    expect(js.headers.get("content-type")).toMatch(/^application\/javascript/);
    expect(await js.text()).toBe("console.log(1)");
    expect((await get("/assets/f.woff2")).headers.get("content-type")).toBe("font/woff2");
    expect(await (await get("/khong/co")).text()).toContain("trang chủ");
    // gửi `..` thô (fetch chuẩn hoá URL nên dùng http.request với đường dẫn nguyên)
    const raw = await new Promise<{ status: number; body: string }>((resolve, reject) => {
      const u = new URL(srv.url);
      const req = http.request(
        { host: u.hostname, port: u.port, path: "/../bi-mat.txt", method: "GET" },
        (res) => {
          let body = "";
          res.on("data", (c) => (body += c));
          res.on("end", () => resolve({ status: res.statusCode ?? 0, body }));
        },
      );
      req.on("error", reject);
      req.end();
    });
    expect(raw.body).not.toContain("KHÔNG ĐƯỢC LỘ");
  });

  it("chỉ nghe 127.0.0.1", async () => {
    const { root } = fakeDist();
    const srv = await serveDist(root);
    cleanups.push(srv.close);
    expect(srv.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
  });

  it("chưa build (không có index.html): báo lỗi RÕ, chỉ cách chạy build", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-dist-empty-"));
    cleanups.push(() => fs.rmSync(dir, { recursive: true, force: true }));
    await expect(serveDist(dir)).rejects.toThrow(/npm run build -w client/);
  });

  it("resolveDistUrl: --url dùng đúng địa chỉ (bỏ dấu / cuối); không nối được thì báo lỗi RÕ; rỗng thì phục vụ dist", async () => {
    const other = http.createServer((_q, r) => r.end("ok"));
    await new Promise<void>((res) => other.listen(0, "127.0.0.1", res));
    cleanups.push(() => new Promise<void>((res) => other.close(() => res())));
    const port = (other.address() as { port: number }).port;
    expect(await resolveDistUrl(`http://127.0.0.1:${port}/`)).toBe(`http://127.0.0.1:${port}`);

    const dead = await freePort();
    await expect(resolveDistUrl(`http://127.0.0.1:${dead}`)).rejects.toThrow(
      /Không nối được client ở .* Bỏ --url để script tự phục vụ client\/dist/,
    );

    const { root } = fakeDist();
    const url = await resolveDistUrl("", { root });
    expect((await fetch(url)).status).toBe(200);
  });
});
