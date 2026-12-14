import fs from "node:fs/promises";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có kiểu
import { createImageResolver, safeSegments } from "./images.mjs";
import { FAKE_PNG, tmpDir } from "./test-fixture";

let t: Awaited<ReturnType<typeof tmpDir>>;
let root: string;
let outside: string;
let resolver: { resolve(p: string): Promise<{ file: string; type: string; size: number } | null> };

beforeAll(async () => {
  t = await tmpDir("duyet-img-");
  root = path.join(t.dir, "preview");
  outside = path.join(t.dir, "ngoai");
  await fs.mkdir(path.join(root, "duyet", "NV-01"), { recursive: true });
  await fs.mkdir(outside, { recursive: true });
  await fs.writeFile(path.join(root, "duyet", "NV-01", "A.png"), FAKE_PNG);
  await fs.writeFile(path.join(root, "duyet", "NV-01", "B.PNG"), FAKE_PNG);
  await fs.writeFile(path.join(root, "duyet", "NV-01", "ghi-chu.txt"), "không phải ảnh");
  await fs.writeFile(path.join(root, "duyet", "NV-01", "a b.png"), FAKE_PNG);
  await fs.writeFile(path.join(outside, "bi-mat.png"), FAKE_PNG);
  await fs.writeFile(path.join(t.dir, "preview-anh-em.png"), FAKE_PNG); // cùng tiền tố tên với thư mục gốc
  // symlink trong thư mục gốc trỏ ra NGOÀI: phải bị chặn
  await fs.symlink(outside, path.join(root, "duyet", "lien-ket-ra-ngoai"));
  await fs.symlink(path.join(outside, "bi-mat.png"), path.join(root, "duyet", "tep-lien-ket.png"));
  // symlink trỏ vào TRONG thư mục gốc: được phép
  await fs.symlink(
    path.join(root, "duyet", "NV-01", "A.png"),
    path.join(root, "duyet", "lien-ket-trong.png"),
  );
  resolver = createImageResolver([
    { prefix: "anh", dir: root },
    { prefix: "repo", dir: path.join(t.dir, "khong-co-thu-muc-nay") },
  ]);
});
afterAll(() => t.cleanup());

describe("images: ảnh hợp lệ", () => {
  it("phục vụ ảnh trong thư mục gốc, đúng kiểu nội dung, đuôi không phân biệt hoa thường", async () => {
    const a = await resolver.resolve("/anh/duyet/NV-01/A.png");
    expect(a?.type).toBe("image/png");
    expect(a?.size).toBe(FAKE_PNG.length);
    expect((await resolver.resolve("/anh/duyet/NV-01/B.PNG"))?.type).toBe("image/png");
  });

  it("giải mã phần trăm đúng MỘT lần (tên có dấu cách)", async () => {
    expect(await resolver.resolve("/anh/duyet/NV-01/a%20b.png")).not.toBeNull();
  });

  it("symlink nằm TRONG thư mục gốc được phép", async () => {
    expect(await resolver.resolve("/anh/duyet/lien-ket-trong.png")).not.toBeNull();
  });
});

describe("images: chống path traversal và rò rỉ", () => {
  const evil = [
    "/anh/../ngoai/bi-mat.png",
    "/anh/duyet/../../ngoai/bi-mat.png",
    "/anh/duyet/%2e%2e/%2e%2e/ngoai/bi-mat.png",
    "/anh/duyet/%2E%2E%2F%2E%2E%2Fngoai%2Fbi-mat.png",
    "/anh/duyet/..%2f..%2fngoai%2fbi-mat.png",
    "/anh/%2e%2e%2fpreview-anh-em.png",
    "/anh/duyet/NV-01/..%5c..%5c..%5cngoai%5cbi-mat.png",
    "/anh/duyet\\NV-01\\A.png",
    "/anh/duyet/NV-01/A.png%00.txt",
    "/anh/duyet/NV-01/A%00.png",
    "/anh/duyet//NV-01/A.png",
    "/anh//duyet/NV-01/A.png",
    "/anh/duyet/./NV-01/A.png",
    "/anh/duyet/NV-01/%252e%252e/A.png",
    "/anh/%zz/NV-01/A.png",
    "/anh/%E0%A4%A.png",
  ];
  for (const p of evil)
    it(`từ chối ${p}`, async () => {
      expect(await resolver.resolve(p)).toBeNull();
    });

  it("symlink thoát khỏi thư mục gốc bị chặn (cả thư mục lẫn tệp)", async () => {
    expect(await resolver.resolve("/anh/duyet/lien-ket-ra-ngoai/bi-mat.png")).toBeNull();
    expect(await resolver.resolve("/anh/duyet/tep-lien-ket.png")).toBeNull();
  });

  it("thư mục anh em có chung tiền tố tên KHÔNG lọt qua kiểm tiền tố", async () => {
    expect(await resolver.resolve("/anh/../preview-anh-em.png")).toBeNull();
  });

  it("chỉ đuôi ảnh: .txt, không đuôi, .svg, .html đều bị từ chối", async () => {
    for (const p of [
      "/anh/duyet/NV-01/ghi-chu.txt",
      "/anh/duyet/NV-01/A",
      "/anh/duyet/NV-01/A.svg",
      "/anh/duyet/NV-01/A.png.html",
    ])
      expect(await resolver.resolve(p), p).toBeNull();
  });

  it("không liệt kê thư mục: đường dẫn thư mục (có hay không dấu /) và gốc đều null", async () => {
    for (const p of [
      "/anh/duyet",
      "/anh/duyet/",
      "/anh/duyet/NV-01",
      "/anh/duyet/NV-01/",
      "/anh/",
      "/anh",
    ])
      expect(await resolver.resolve(p), p).toBeNull();
  });

  it("tiền tố lạ, đường dẫn không bắt đầu bằng /, không phải chuỗi, thư mục gốc không tồn tại", async () => {
    for (const p of [
      "/lạ/duyet/NV-01/A.png",
      "anh/duyet/NV-01/A.png",
      "",
      "/",
      "/repo/x.png",
      "/constructor/x.png",
    ])
      expect(await resolver.resolve(p), p).toBeNull();
    expect(await resolver.resolve(undefined as never)).toBeNull();
    expect(await resolver.resolve(42 as never)).toBeNull();
  });

  it("tệp không tồn tại → null (cùng câu trả lời với bị chặn)", async () => {
    expect(await resolver.resolve("/anh/duyet/NV-01/khong-co.png")).toBeNull();
  });
});

describe("images.safeSegments", () => {
  it("tách đoạn đã giải mã; từ chối đoạn rỗng / . / .. / NUL / \\", () => {
    expect(safeSegments("a/b%20c/d.png")).toEqual(["a", "b c", "d.png"]);
    for (const bad of ["", "a//b", "a/./b", "a/../b", "..", "a%00b", "a%5Cb", "%"])
      expect(safeSegments(bad), bad).toBeNull();
  });
});
