// Gói thân người chơi Xianxia dựng bằng `dung-than-xianxia.py` (NV-01 / NV-02, docs/THIET_KE_THAN_XIANXIA.md): script tất định và tệp ĐÃ COMMIT khớp từng byte với đầu ra của nó (đổi script / tham số mà quên dựng lại
// gói thì đỏ). Cần Pillow VÀ gói gốc Xianxia ở /mnt/data (máy chủ chung có, CI không có): thiếu thì bỏ qua phần chạy thật; phần đọc mã chạy ở mọi máy.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(here, "dung-than-xianxia.py");
// Hai gói: nữ (heroine) và nam (swordsman, lát 2: chỉ dùng khi cờ ?than_nam bật)
const PACKS = [
  {
    hero: "heroine",
    name: "atlas-than_xianxia",
    dir: path.join(here, "../../public/packs/atlas-than_xianxia"),
  },
  {
    hero: "swordsman",
    name: "atlas-than_xianxia_nam",
    dir: path.join(here, "../../public/packs/atlas-than_xianxia_nam"),
  },
];
const CREDITS = path.join(here, "../../../CREDITS.md");
const ZIP =
  process.env.XIANXIA_ZIP ??
  "/mnt/data/assets-src/xianxia-pixel-pack-willyee/Xianxia_Pixel_Pack_v2.1.zip";
const hasPillow =
  spawnSync("python3", ["-I", "-c", "import PIL"], { encoding: "utf8" }).status === 0;
const can = hasPillow && fs.existsSync(ZIP);
const code = fs.readFileSync(SCRIPT, "utf8");
const sha = (f: string) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const tmp: string[] = [];
afterAll(() => {
  for (const d of tmp) fs.rmSync(d, { recursive: true, force: true });
});

describe("dung-than-xianxia.py: cam kết (đọc mã, chạy được ở mọi máy)", () => {
  it("chỉ dựng từ đúng gói gốc đã băm (SHA-256 cố định), kiểm trước khi đọc", () => {
    expect(code).toMatch(
      /ZIP_SHA256 = "76b73304cb3f961fc071b5cb4e15d9da9ab247c1e68bb98dd97211f5b50b2d8f"/,
    );
    expect(code.indexOf("hashlib.sha256(data)")).toBeGreaterThan(0);
    expect(code).toMatch(/sys\.exit\(f"Gói gốc sai SHA-256/);
  });

  it("khung gục KHÔNG lấy `death` của gói (hiệu ứng tan thành chấm) mà tự dựng từ ngã / đứng xoay 90 độ", () => {
    expect(code).toMatch(/ANIMS = \{"idle": 2, "walk": 4, "attack": 4, "hurt": 2, "fall": 1\}/);
    expect(code).not.toMatch(/"death"\s*:\s*4/);
    expect(code).toContain("Image.ROTATE_90");
  });

  it("bộ trong gói khớp client (`gfx/body-pack.ts`): nữ me-nu / other-nu (gói than_xianxia), nam me-nam / other-nam (gói than_xianxia_nam)", () => {
    const body = fs.readFileSync(path.join(here, "../../src/gfx/body-pack.ts"), "utf8");
    expect(code).toMatch(/"heroine": \["me-nu", "other-nu"\]/);
    expect(code).toMatch(/"swordsman": \["me-nam", "other-nam"\]/);
    expect(body).toMatch(/personas: \["me-nu", "other-nu"\]/);
    expect(body).toMatch(/personas: \["me-nam", "other-nam"\]/);
    expect(body).toMatch(/name: "than_xianxia",/);
    expect(body).toMatch(/name: "than_xianxia_nam",/);
  });

  it("CREDITS.md có dòng cho MỌI tệp của hai gói với SHA-256 THẬT của tệp hiện tại", () => {
    const credits = fs.readFileSync(CREDITS, "utf8");
    for (const pk of PACKS) {
      for (const f of ["atlas.png", "atlas.json"]) {
        const line = credits
          .split("\n")
          .find((l) => l.includes(`client/public/packs/${pk.name}/${f}`));
        expect(line, `thiếu dòng CREDITS cho ${pk.name}/${f}`).toBeDefined();
        expect(
          line,
          `SHA-256 của ${pk.name}/${f} lệch (dựng lại gói mà quên cập nhật CREDITS 2c)`,
        ).toContain(sha(path.join(pk.dir, f)));
      }
    }
  });
});

describe.skipIf(!can)("dung-than-xianxia.py: chạy thật", () => {
  const run = (hero: string, out: string) =>
    spawnSync("python3", ["-I", SCRIPT, "--cao", "46", "--hero", hero, "--out", out], {
      encoding: "utf8",
    });
  const mk = () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "than-xianxia-"));
    tmp.push(d);
    return d;
  };

  it.each(PACKS)(
    "$name: tất định (hai lượt cùng từng byte) VÀ khớp tệp đã commit (atlas.png, atlas.json)",
    ({ hero, dir }) => {
      const a = mk();
      const b = mk();
      expect(run(hero, a).status).toBe(0);
      expect(run(hero, b).status).toBe(0);
      for (const f of ["atlas.png", "atlas.json"]) {
        expect(sha(path.join(a, f)), `${f} không tất định`).toBe(sha(path.join(b, f)));
        expect(
          sha(path.join(a, f)),
          `${f} đã commit lệch đầu ra của script: dựng lại gói (python3 -I client/scripts/art/dung-than-xianxia.py --cao 46 --hero ${hero} --out ${dir}) + manifest + CREDITS`,
        ).toBe(sha(path.join(dir, f)));
      }
    },
  );

  it("từ chối gói gốc sai băm", () => {
    const bad = path.join(mk(), "bad.zip");
    fs.writeFileSync(bad, "không phải gói");
    const r = spawnSync("python3", ["-I", SCRIPT, "--zip", bad, "--out", mk()], {
      encoding: "utf8",
    });
    expect(r.status).not.toBe(0);
    expect(r.stderr + r.stdout).toContain("sai SHA-256");
  });
});
