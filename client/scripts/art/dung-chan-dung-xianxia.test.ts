// Chân dung NPC Xianxia dựng bằng `dung-chan-dung-xianxia.py` (NPC-01 / 02 / 03 / 05 / 06 / 07 / 08 phương án A): script chỉ dựng từ gói gốc đã băm, tất định, và tệp ĐÃ COMMIT khớp từng byte với đầu ra của nó.
// Cần Pillow VÀ gói gốc ở /mnt/data (máy chủ chung có, CI không có): thiếu thì bỏ qua phần chạy thật; phần đọc mã chạy ở mọi máy.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { NPC_PORTRAITS_XIANXIA } from "../../src/npc-portrait";

const here = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(here, "dung-chan-dung-xianxia.py");
const PACK = path.join(here, "../../public/packs/atlas-chan_dung_xianxia");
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

describe("dung-chan-dung-xianxia.py: cam kết (đọc mã, chạy được ở mọi máy)", () => {
  it("chỉ dựng từ đúng gói gốc đã băm, kiểm trước khi đọc", () => {
    expect(code).toMatch(
      /ZIP_SHA256 = "76b73304cb3f961fc071b5cb4e15d9da9ab247c1e68bb98dd97211f5b50b2d8f"/,
    );
    expect(code).toMatch(/sys\.exit\(f"Gói gốc sai SHA-256/);
  });

  it("mỗi vai của bảng NPC có trong script, và mọi tệp client trỏ tới đều là một vai của script", () => {
    const roles = [...code.matchAll(/"(\w+)": \d+/g)].map((m) => m[1]);
    for (const file of new Set(Object.values(NPC_PORTRAITS_XIANXIA))) {
      expect(roles, file).toContain(file.replace(/\.png$/, ""));
    }
    // đúng sáu vai (bảy NPC, hai lái buôn dùng chung ảnh)
    expect(new Set(Object.values(NPC_PORTRAITS_XIANXIA)).size).toBe(6);
    expect(
      roles.filter((r) =>
        ["elder", "herbalist", "blacksmith", "peddler", "constable", "general"].includes(r),
      ),
    ).toHaveLength(6);
  });

  it("chỉ cắt / đệm, KHÔNG thu phóng hay đổi màu điểm ảnh", () => {
    expect(code).not.toMatch(/\.resize\(|ImageEnhance|quantize|Image\.BOX|LANCZOS/);
  });
});

describe.skipIf(!can)("dung-chan-dung-xianxia.py: chạy thật", () => {
  const mk = () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "chan-dung-"));
    tmp.push(d);
    return d;
  };

  it("tất định (hai lượt cùng từng byte) VÀ khớp tệp đã commit", () => {
    const a = mk();
    const b = mk();
    for (const out of [a, b]) {
      const r = spawnSync("python3", ["-I", SCRIPT, "--out", out], { encoding: "utf8" });
      expect(r.status, r.stderr).toBe(0);
    }
    const files = fs.readdirSync(a).sort();
    expect(files).toEqual(
      fs
        .readdirSync(PACK)
        .filter((f) => f.endsWith(".png"))
        .sort(),
    );
    for (const f of files) {
      expect(sha(path.join(a, f)), `${f} không tất định`).toBe(sha(path.join(b, f)));
      expect(
        sha(path.join(a, f)),
        `${f} đã commit lệch đầu ra của script: dựng lại (python3 -I client/scripts/art/dung-chan-dung-xianxia.py) + manifest + CREDITS 2c`,
      ).toBe(sha(path.join(PACK, f)));
    }
  });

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
