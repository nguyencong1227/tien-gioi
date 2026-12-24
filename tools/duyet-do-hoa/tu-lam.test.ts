// Test phương án "tự làm" của Dev I (#1831): kiểm manifest, gộp vào danh mục, nguồn danh mục SỐNG (đọc lại mỗi lần), phục vụ ảnh /tulam/, tick chữ T, thư gửi I + A.
import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có kiểu
import { buildCatalog, catalogForClient } from "./catalog.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import { createDecisionStore, validateTick } from "./decisions.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import { createImageResolver } from "./images.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import { createMailer, formatTickMail } from "./mail.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import { createDuyetServer } from "./server.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import {
  TULAM_KHO,
  createCatalogSource,
  mergeTuLam,
  parseManifest,
  safeImagePath,
} from "./tu-lam.mjs";
import { FAKE_PNG, fixtureCatalog, tmpDir } from "./test-fixture";

const entry = (over: Record<string, unknown> = {}) => ({
  phuong_an: [
    { chu: "T", ten: "tự làm v1", anh: "NV-01/T.png", chu_thich: "áo trắng", ngay: "2026-12-03" },
  ],
  ...over,
});
const manifest = (ma: Record<string, unknown>) => ({ phien_ban: 1, ma });

describe("parseManifest: kiểm cấu trúc, mỗi mã hỏng bị bỏ riêng", () => {
  it("manifest hợp lệ: chữ T-Z, ảnh, cỡ khung, nhiều khung", () => {
    const r = parseManifest(
      manifest({
        "NV-01": entry({
          phuong_an: [
            { chu: "U", anh: "NV-01/U.png", so_khung: 4, co_goc: [32, 40], ten: "hoạt ảnh" },
            { chu: "T", anh: "NV-01/T.png" },
          ],
        }),
      }),
    );
    expect(r.loi).toEqual([]);
    const e = r.ma.get("NV-01");
    expect(e.phuong_an.map((p: { chu: string }) => p.chu)).toEqual(["T", "U"]); // xếp theo chữ
    expect(e.phuong_an[1]).toMatchObject({ so_khung: 4, co_goc: [32, 40], anh: "NV-01/U.png" });
    expect(e.phuong_an[0]).toMatchObject({ so_khung: 1, co_goc: [] });
  });

  it("chữ ngoài T-Z (A-C của gói ngoài, chữ thường, nhiều chữ, thiếu) bị từ chối, mã khác vẫn dùng được", () => {
    for (const chu of ["A", "B", "S", "t", "TT", "", undefined, 7]) {
      const r = parseManifest(
        manifest({
          "NV-01": entry({ phuong_an: [{ chu, anh: "NV-01/T.png" }] }),
          "NV-02": entry({ phuong_an: [{ chu: "T", anh: "NV-02/T.png" }] }),
        }),
      );
      expect(r.ma.has("NV-01"), String(chu)).toBe(false);
      expect(r.loi.join("\n"), String(chu)).toMatch(/NV-01: chữ phương án tự làm phải là T-Z/);
      expect(r.ma.has("NV-02")).toBe(true);
    }
  });

  it("chữ trùng trong cùng một mã bị từ chối", () => {
    const r = parseManifest(
      manifest({
        "NV-01": entry({
          phuong_an: [
            { chu: "T", anh: "a/T.png" },
            { chu: "T", anh: "a/T2.png" },
          ],
        }),
      }),
    );
    expect(r.loi).toEqual(["NV-01: trùng phương án T"]);
    expect(r.ma.size).toBe(0);
  });

  it("đường dẫn ảnh: '..', '.', tuyệt đối, '\\', '%2e%2e', NUL, khoảng trắng, đoạn rỗng, đuôi lạ đều bị từ chối", () => {
    const xau = [
      "../bi-mat.png",
      "NV-01/../../bi-mat.png",
      "/etc/passwd.png",
      "NV-01\\T.png",
      "%2e%2e/T.png",
      "NV-01/%2e%2e/T.png",
      "NV-01/T.png\0",
      "NV-01/a b.png",
      "NV-01//T.png",
      "./T.png",
      "NV-01/T.txt",
      "NV-01/T.svg",
      "NV-01/.an.png",
      "",
      "x".repeat(200) + ".png",
    ];
    for (const anh of xau) {
      expect(() => safeImagePath(anh), JSON.stringify(anh)).toThrow();
      const r = parseManifest(manifest({ "NV-01": entry({ phuong_an: [{ chu: "T", anh }] }) }));
      expect(r.ma.size, JSON.stringify(anh)).toBe(0);
      expect(r.loi.length, JSON.stringify(anh)).toBe(1);
    }
    expect(safeImagePath("NV-01/T-v2.PNG")).toEqual(["NV-01", "T-v2.PNG"]);
  });

  it("nhiều khung mà thiếu cỡ khung, số khung / cỡ vô lý, ngày sai dạng, chú thích quá dài đều bị từ chối", () => {
    const xau: Record<string, unknown>[] = [
      { so_khung: 4 },
      { so_khung: 0, co_goc: [1, 1] },
      { so_khung: 65, co_goc: [1, 1] },
      { so_khung: 1.5, co_goc: [1, 1] },
      { co_goc: [0, 5] },
      { co_goc: [5] },
      { co_goc: "32x40" },
      { co_goc: [4096, 4] },
      { ngay: "3/12/2026" },
      { chu_thich: "x".repeat(201) },
      { ten: 5 },
    ];
    for (const o of xau) {
      const r = parseManifest(
        manifest({ "NV-01": entry({ phuong_an: [{ chu: "T", anh: "NV-01/T.png", ...o }] }) }),
      );
      expect(r.ma.size, JSON.stringify(o)).toBe(0);
      expect(r.loi.length, JSON.stringify(o)).toBe(1);
    }
  });

  it("khoá prototype / mã lạ: '__proto__', 'constructor', mã có ký tự lạ đều không thành mã; không làm bẩn Object.prototype", () => {
    const json = JSON.parse(
      '{"phien_ban":1,"ma":{"__proto__":{"phuong_an":[{"chu":"T","anh":"a/T.png"}]},"constructor":{"phuong_an":[{"chu":"T","anh":"a/T.png"}]},"NV 01":{"phuong_an":[{"chu":"T","anh":"a/T.png"}]},"../x":{"phuong_an":[{"chu":"T","anh":"a/T.png"}]}}}',
    );
    const r = parseManifest(json);
    // "__proto__" bắt đầu bằng "_" nên không phải mã; "constructor" khớp mẫu mã và chỉ là một khoá của Map như mọi mã khác, KHÔNG chạm prototype
    expect([...r.ma.keys()]).toEqual(["constructor"]);
    expect(r.loi.some((l: string) => l.startsWith("__proto__:"))).toBe(true);
    expect(r.loi.some((l: string) => l.startsWith("NV 01:"))).toBe(true);
    expect(r.loi.some((l: string) => l.startsWith("../x:"))).toBe(true);
    expect(({} as Record<string, unknown>).phuong_an).toBeUndefined();
  });

  it("hỏng cả tệp (không phải đối tượng, sai phiên bản, thiếu `ma`) thì ném lỗi", () => {
    for (const j of [
      null,
      [],
      "x",
      { phien_ban: 2, ma: {} },
      { phien_ban: 1 },
      { phien_ban: 1, ma: [] },
    ])
      expect(() => parseManifest(j), JSON.stringify(j)).toThrow();
  });

  it("mã thiếu mảng phương án / mục không phải đối tượng bị bỏ kèm dòng lỗi", () => {
    const r = parseManifest(manifest({ "NV-01": {}, "NV-02": 5, "NV-03": { phuong_an: [] } }));
    expect(r.ma.size).toBe(0);
    expect(r.loi).toHaveLength(3);
  });
});

describe("mergeTuLam + createCatalogSource + máy chủ", () => {
  let t: Awaited<ReturnType<typeof tmpDir>>;
  let tulam: string;
  let manifestFile: string;
  let outFile: string;
  let port: number;
  let app: { listen(): Promise<number>; close(): Promise<void> };
  let mails: string[];
  const base = fixtureCatalog();
  let images: ReturnType<typeof createImageResolver>;
  let source: { get(): Promise<{ catalog: any; loi: string[]; ma_so: string }> };
  const logs: string[] = [];

  const write = (obj: unknown) => fs.writeFile(manifestFile, JSON.stringify(obj));
  const get = (p: string, host = `127.0.0.1:${port}`) =>
    new Promise<{ status: number; text: string; headers: http.IncomingHttpHeaders }>(
      (resolve, reject) => {
        http
          .get({ host: "127.0.0.1", port, path: p, headers: { Host: host } }, (res) => {
            const c: Buffer[] = [];
            res.on("data", (d) => c.push(d));
            res.on("end", () =>
              resolve({
                status: res.statusCode ?? 0,
                text: Buffer.concat(c).toString("utf8"),
                headers: res.headers,
              }),
            );
          })
          .on("error", reject);
      },
    );
  const post = (body: unknown) =>
    new Promise<{ status: number; json: any }>((resolve, reject) => {
      const req = http.request(
        {
          host: "127.0.0.1",
          port,
          method: "POST",
          path: "/api/tick",
          headers: { Host: `127.0.0.1:${port}`, "Content-Type": "application/json" },
        },
        (res) => {
          const c: Buffer[] = [];
          res.on("data", (d) => c.push(d));
          res.on("end", () =>
            resolve({
              status: res.statusCode ?? 0,
              json: JSON.parse(Buffer.concat(c).toString("utf8")),
            }),
          );
        },
      );
      req.on("error", reject);
      req.end(JSON.stringify(body));
    });

  beforeAll(async () => {
    t = await tmpDir("duyet-tulam-");
    tulam = path.join(t.dir, "tu-lam");
    await fs.mkdir(path.join(tulam, "NV-01"), { recursive: true });
    await fs.mkdir(path.join(tulam, "Q-99"), { recursive: true });
    await fs.writeFile(path.join(tulam, "NV-01", "T.png"), FAKE_PNG);
    await fs.writeFile(path.join(tulam, "Q-99", "T.png"), FAKE_PNG);
    await fs.writeFile(path.join(tulam, "Q-99", "hien-tai.png"), FAKE_PNG);
    await fs.writeFile(path.join(t.dir, "bi-mat.png"), FAKE_PNG);
    manifestFile = path.join(tulam, "manifest.json");
    outFile = path.join(t.dir, "DUYET_DO_HOA.json");
    images = createImageResolver([
      { prefix: "anh", dir: path.join(t.dir, "khong-co") },
      { prefix: TULAM_KHO, dir: tulam },
    ]);
    source = createCatalogSource({
      baseCatalog: base,
      manifestFile,
      images,
      log: (m: string) => logs.push(m),
    });
    mails = [];
    app = createDuyetServer({
      catalog: base,
      getCatalog: () => source.get(),
      store: createDecisionStore({ file: outFile, log: () => undefined }),
      images,
      mailer: {
        to: ["i", "a"],
        async notify(text: string) {
          mails.push(text);
          return { gui: 2, loi: 0 };
        },
      },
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

  it("`dong_tac`: giữ nguyên tới trình duyệt; tổng khung lệch, thiếu tên, ms lạ thì bỏ mã đó", async () => {
    const p = (dong_tac: unknown) => ({
      chu: "T",
      ten: "v2",
      anh: "NV-01/T.png",
      so_khung: 4,
      co_goc: [32, 40],
      dong_tac,
    });
    const di = { ten: "Đi", khung: 3, ms: 90, lap: true };
    const chet = { ten: "Chết", khung: 1, ms: 100, lap: false };
    await write(manifest({ "NV-01": entry({ phuong_an: [p([di, chet])] }) }));
    const r = await source.get();
    expect(r.loi).toEqual([]);
    expect(r.catalog.codes.get("NV-01").phuong_an.at(-1).dong_tac).toEqual([di, chet]);
    for (const hong of [
      [di],
      [],
      "di",
      [di, { ...chet, ten: "" }],
      [di, { ...chet, ms: 0 }],
      [di, null],
    ]) {
      await write(manifest({ "NV-01": entry({ phuong_an: [p(hong)] }) }));
      expect((await source.get()).loi, JSON.stringify(hong)).toHaveLength(1);
    }
  });

  it("không có manifest: chỉ danh mục gốc, không lỗi (bản tự làm là tuỳ chọn)", async () => {
    await fs.rm(manifestFile, { force: true });
    const r = await source.get();
    expect(r.loi).toEqual([]);
    expect([...r.catalog.codes.keys()]).toEqual([...base.codes.keys()]);
  });

  it("gộp vào thẻ CÙNG mã: phương án T nằm sau A-C, nguon 'tu-lam', rieng false, kho 'tulam'; danh mục gốc không bị sửa", async () => {
    const truoc = base.codes.get("NV-01").phuong_an.length;
    await write(
      manifest({
        "NV-01": entry({
          phuong_an: [
            { chu: "T", ten: "tự làm v1", anh: "NV-01/T.png", so_khung: 4, co_goc: [32, 40] },
          ],
        }),
      }),
    );
    const r = await source.get();
    expect(r.loi).toEqual([]);
    const the = r.catalog.codes.get("NV-01");
    expect(the.phuong_an.map((p: { chu: string }) => p.chu)).toEqual(["A", "B", "C", "T"]);
    expect(the.phuong_an[3]).toMatchObject({
      nguon: "tu-lam",
      ten_nguon: "Tự làm",
      rieng: false,
      kho: "tulam",
      co_hinh: true,
      so_khung: 4,
      co_goc: [32, 40],
    });
    expect(the.phuong_an[0].kho).toBe("anh");
    expect(base.codes.get("NV-01").phuong_an).toHaveLength(truoc); // không đụng bản gốc
    expect(r.catalog.nhom[0].ma).toEqual(["NV-01", "NV-02"]);
  });

  it("mã MỚI (chưa có trong duyet.json): tạo thẻ, vào nhóm cùng kiểu nếu có, không thì nhóm 'tu-lam' ở cuối; cần doi_tuong", async () => {
    await write(
      manifest({
        "VP-77": {
          doi_tuong: "Kiếm mới",
          nhom: "VP",
          phuong_an: [{ chu: "T", anh: "Q-99/T.png" }],
        },
        "Q-99": {
          doi_tuong: "Quái mới",
          nhom: "ZZ-khong-co",
          hien_tai: { anh: "Q-99/hien-tai.png", chu_thich: "hình hiện tại" },
          phuong_an: [{ chu: "T", anh: "Q-99/T.png" }],
        },
        "Q-98": { phuong_an: [{ chu: "T", anh: "Q-99/T.png" }] }, // thiếu doi_tuong
      }),
    );
    const r = await source.get();
    expect(r.loi).toEqual(["Q-98: mã chưa có trong `duyet.json` nên cần `doi_tuong`"]);
    const vp = r.catalog.codes.get("VP-77");
    expect(vp).toMatchObject({ moi: true, doi_tuong: "Kiếm mới", nhom: 1 }); // nhóm VP có sẵn (idx 1)
    expect(r.catalog.nhom[1].ma).toContain("VP-77");
    const q = r.catalog.codes.get("Q-99");
    expect(q.nhom).toBe(2); // nhóm mới 'tu-lam' ở cuối
    expect(r.catalog.nhom[2]).toMatchObject({ idx: 2, id: "tu-lam", kieu: "TL", ma: ["Q-99"] });
    expect(q.hien_tai).toMatchObject({ co_hinh: true, kho: "tulam", ten_nguon: "Hiện tại" });
    expect(r.catalog.codes.has("Q-98")).toBe(false);
    expect(base.nhom).toHaveLength(2);
  });

  it("chữ trùng với phương án có sẵn của duyet.json (vd T đã có ở một mã gốc) bị từ chối, mã đó không đổi", async () => {
    const goc = fixtureCatalog();
    goc.codes.get("NV-02").phuong_an.push({ ...goc.codes.get("NV-02").phuong_an[0], chu: "T" });
    const r = await mergeTuLam(
      goc,
      parseManifest(
        manifest({ "NV-02": entry({ phuong_an: [{ chu: "T", anh: "NV-01/T.png" }] }) }),
      ),
      images,
    );
    expect(r.loi).toEqual(["NV-02: chữ T đã dùng ở `duyet.json` (chỉ được T-Z mới)"]);
    expect(
      r.catalog.codes.get("NV-02").phuong_an.filter((p: { chu: string }) => p.chu === "T"),
    ).toHaveLength(1);
  });

  it("thiếu tệp ảnh: phương án vẫn hiện nhưng co_hinh = false kèm dòng lỗi; tick bị từ chối", async () => {
    await write(
      manifest({ "NV-01": entry({ phuong_an: [{ chu: "U", anh: "NV-01/khong-co.png" }] }) }),
    );
    const r = await source.get();
    expect(r.loi).toEqual([
      "NV-01/U: thiếu tệp NV-01/khong-co.png trong docs/art/tu-lam (không tick được)",
    ]);
    const u = r.catalog.codes.get("NV-01").phuong_an.find((p: { chu: string }) => p.chu === "U");
    expect(u.co_hinh).toBe(false);
    expect(validateTick(r.catalog, { ma: "NV-01", phuong_an: "U" })).toEqual({
      ok: false,
      loi: "phương án tự làm chưa có ảnh nên chưa duyệt được",
    });
  });

  it("manifest JSON hỏng / sai phiên bản: quay về danh mục gốc kèm MỘT dòng lỗi, KHÔNG ném", async () => {
    await fs.writeFile(manifestFile, "{ hỏng");
    let r = await source.get();
    expect(r.loi).toEqual(["manifest không đọc / không hiểu được (JSON hỏng)"]);
    expect([...r.catalog.codes.keys()]).toEqual([...base.codes.keys()]);
    await write({ phien_ban: 9, ma: {} });
    r = await source.get();
    expect(r.loi).toEqual(["manifest: `phien_ban` phải là 1"]);
  });

  it("nguồn SỐNG: đổi manifest giữa hai lần hỏi thì lần sau thấy ngay, `ma_so` đổi; lỗi chỉ ghi log khi đổi", async () => {
    await write(manifest({}));
    const a = await source.get();
    await write(manifest({ "NV-01": entry() }));
    const b = await source.get();
    expect(b.ma_so).not.toBe(a.ma_so);
    expect(b.catalog.codes.get("NV-01").phuong_an.some((p: { chu: string }) => p.chu === "T")).toBe(
      true,
    );
    const c = await source.get();
    expect(c.ma_so).toBe(b.ma_so); // nội dung giống nhau thì mã số giống nhau
    expect(logs.length).toBeGreaterThan(0);
  });

  it("/api/catalog hiện bản tự làm + tu_lam_loi + ma_so; ảnh /tulam/... được phục vụ, traversal / tệp ngoài / đuôi lạ → 404", async () => {
    await write(
      manifest({
        "NV-01": entry({
          phuong_an: [
            { chu: "T", anh: "NV-01/T.png" },
            { chu: "V", anh: "NV-01/mat.png" },
          ],
        }),
      }),
    );
    const j = JSON.parse((await get("/api/catalog")).text);
    expect(j.the["NV-01"].phuong_an.map((p: { chu: string }) => p.chu)).toEqual([
      "A",
      "B",
      "C",
      "T",
      "V",
    ]);
    expect(j.tu_lam_loi).toHaveLength(1);
    expect(typeof j.ma_so).toBe("string");
    expect(j.ma_so).toHaveLength(12);
    const img = await get("/tulam/NV-01/T.png");
    expect(img.status).toBe(200);
    expect(img.headers["content-type"]).toBe("image/png");
    for (const p of [
      "/tulam/../bi-mat.png",
      "/tulam/%2e%2e/bi-mat.png",
      "/tulam/NV-01/%2e%2e/%2e%2e/bi-mat.png",
      "/tulam/manifest.json",
      "/tulam/NV-01/khong-co.png",
      "/tulam/NV-01",
      "/tulam/",
    ])
      expect((await get(p)).status, p).toBe(404);
    expect(catalogForClient(base).tu_lam_loi).toEqual([]);
  });

  it("tick chữ T: ghi tệp quyết định, thư gửi I + A kèm mã + chữ + tên; đổi ý về GIU; chữ Z không có -> 400; tệp mới thả vào repo hiện ngay, KHÔNG khởi động lại", async () => {
    await write(
      manifest({
        "NV-01": entry({ phuong_an: [{ chu: "T", ten: "tự làm v1", anh: "NV-01/T.png" }] }),
      }),
    );
    const ok = await post({ ma: "NV-01", phuong_an: "T", ghi_chu: "đẹp" });
    expect(ok.status).toBe(200);
    expect(ok.json.moi.phuong_an).toBe("T");
    expect(ok.json.thu).toEqual({ gui: 2, loi: 0, den: ["i", "a"] });
    expect(mails.at(-1)).toBe(
      "NV-01 (Người chơi (nam)) -> T (Tự làm: tự làm v1) đã duyệt; ghi chú: đẹp",
    );
    const file = JSON.parse(await fs.readFile(outFile, "utf8"));
    expect(file.duyet["NV-01"].phuong_an).toBe("T");
    expect(file.ghi_chu).toMatch(/T-Z = bản TỰ LÀM/);
    expect((await post({ ma: "NV-01", phuong_an: "Z" })).status).toBe(400);
    // I thả thêm phương án Z + ảnh: lần tick sau thấy ngay
    await fs.writeFile(path.join(tulam, "NV-01", "Z.png"), FAKE_PNG);
    await write(
      manifest({
        "NV-01": entry({
          phuong_an: [
            { chu: "T", anh: "NV-01/T.png" },
            { chu: "Z", ten: "v2", anh: "NV-01/Z.png" },
          ],
        }),
      }),
    );
    const z = await post({ ma: "NV-01", phuong_an: "Z" });
    expect(z.status).toBe(200);
    expect(mails.at(-1)).toBe(
      "NV-01 (Người chơi (nam)) -> Z (Tự làm: v2) đã duyệt, đổi từ T (Tự làm)",
    );
    const giu = await post({ ma: "NV-01", phuong_an: "GIU" });
    expect(giu.status).toBe(200);
    expect(mails.at(-1)).toContain("giữ hình hiện tại");
  });

  it("tick phương án tự làm thiếu ảnh qua API tay -> 400 và KHÔNG ghi / KHÔNG gửi thư", async () => {
    await fs.rm(outFile, { force: true });
    mails.length = 0;
    await write(
      manifest({ "NV-01": entry({ phuong_an: [{ chu: "W", anh: "NV-01/chua-ve.png" }] }) }),
    );
    const r = await post({ ma: "NV-01", phuong_an: "W" });
    expect(r.status).toBe(400);
    expect(r.json.loi).toMatch(/chưa có ảnh/);
    await expect(fs.access(outFile)).rejects.toBeTruthy();
    expect(mails).toEqual([]);
  });
});

describe("thư tick nhãn phương án tự làm", () => {
  it("formatTickMail: 'T (Tự làm: tên)'; không có tên thì 'T (Tự làm)'; mặc định người nhận là i và a", async () => {
    const goc = fixtureCatalog();
    const parsed = parseManifest(
      manifest({
        "NV-01": entry({
          phuong_an: [
            { chu: "T", anh: "NV-01/T.png" },
            { chu: "U", ten: "v2", anh: "NV-01/U.png" },
          ],
        }),
      }),
    );
    const { catalog } = await mergeTuLam(goc, parsed, { resolve: async () => ({}) });
    expect(formatTickMail(catalog, "NV-01", null, { phuong_an: "T", ghi_chu: "" })).toBe(
      "NV-01 (Người chơi (nam)) -> T (Tự làm) đã duyệt",
    );
    expect(formatTickMail(catalog, "NV-01", null, { phuong_an: "U", ghi_chu: "" })).toBe(
      "NV-01 (Người chơi (nam)) -> U (Tự làm: v2) đã duyệt",
    );
    expect(createMailer({ sendScript: "/x" }).to).toEqual(["i", "a"]);
  });
});

describe("manifest THẬT trong repo (docs/art/tu-lam): canh PR của Dev I", () => {
  const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");

  it("hợp lệ: không lỗi cấu trúc, không chữ trùng với duyet.json thật, mọi ảnh khai báo đều có tệp", async () => {
    const dir = path.join(REPO, "docs/art/tu-lam");
    const parsed = parseManifest(
      JSON.parse(await fs.readFile(path.join(dir, "manifest.json"), "utf8")),
    );
    const goc = buildCatalog(
      JSON.parse(await fs.readFile(path.join(REPO, "docs/art/huong-moi/duyet.json"), "utf8")),
    );
    const images = createImageResolver([{ prefix: TULAM_KHO, dir }]);
    const r = await mergeTuLam(goc, parsed, images);
    expect(r.loi).toEqual([]); // vd "Q-02/T: thiếu tệp ..." hay "chữ A đã dùng" làm đỏ ở đây, trước khi người dùng thấy trang báo lỗi
  });
});
