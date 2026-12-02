// Thân NPC Wuxia dựng bằng `dung-than-npc-wuxia.py` (GÓI RIÊNG, mục 63): script là MÃ thuần; ĐẦU RA không bao giờ ở trong kho mã. Phần đọc mã + chốt chặn ghi chạy ở mọi máy (cần Pillow để import);
// phần dựng thật cần gói gốc ở /mnt/data/assets-private (CI không có): thiếu thì bỏ qua. Kết quả dựng ghi ra thư mục tạm NGOÀI kho rồi xoá.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(here, "dung-than-npc-wuxia.py");
const REPO = path.resolve(here, "../../..");
const ZIP =
  process.env.WUXIA_ZIP ??
  "/mnt/data/assets-private/src/wuxia-rts-lite-dqyyy/Wuxia_RTS_Pixel_Lite_v1.0.zip";
const hasPillow =
  spawnSync("python3", ["-I", "-c", "import PIL"], { encoding: "utf8" }).status === 0;
/**
 * Các ca "TỪ CHỐI ghi trong kho" LUÔN truyền một gói gốc KHÔNG TỒN TẠI: nếu chốt chặn bị hỏng thì script dừng ở bước đọc gói (không dựng được gì), chứ KHÔNG ghi ảnh thật của gói riêng vào kho
 * (lần đột biến đầu tiên của B làm đúng chuyện đó trên máy có gói: ba PNG rơi vào client/public, chưa kịp commit và đã xoá; test này chặn lặp lại).
 */
const NO_ZIP = "/khong/co/goi-nay.zip";
const code = fs.readFileSync(SCRIPT, "utf8");
const tmp: string[] = [];
afterAll(() => {
  for (const d of tmp) fs.rmSync(d, { recursive: true, force: true });
});
const mk = () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "wuxia-npc-"));
  tmp.push(d);
  return d;
};

describe("dung-than-npc-wuxia.py: cam kết (đọc mã, chạy được ở mọi máy)", () => {
  it("chỉ dựng từ đúng gói gốc đã băm, và ĐẦU RA mặc định nằm ở /mnt/data/assets-private/dist (không phải trong kho)", () => {
    expect(code).toMatch(
      /ZIP_SHA256 = "2212ddb7924272564a5c04f9b066807ce6213cc8dd32160e986bbc87d79434ce"/,
    );
    expect(code).toMatch(/sys\.exit\(f"Gói gốc sai SHA-256/);
    expect(code).toMatch(/OUT_DEFAULT = "\/mnt\/data\/assets-private\/dist\/wuxia_npc"/);
    expect(code).toContain("cam_ghi_trong_kho(args.out)");
    // kiểm chặn ghi diễn ra TRƯỚC khi đọc gói
    expect(code.indexOf("cam_ghi_trong_kho(args.out)")).toBeLessThan(
      code.indexOf("z = doc_zip(args.zip)"),
    );
  });

  it("ba NPC khớp client (`gfx/private-art.ts`) và cỡ ô là 36 x 42 (khung chibi)", () => {
    const art = fs.readFileSync(path.join(here, "../../src/gfx/private-art.ts"), "utf8");
    for (const id of ["duoc_su", "lai_buon", "lai_buon_suong"]) {
      expect(code, id).toContain(`"${id}": (`);
      expect(art, id).toContain(`"${id}"`);
    }
    expect(code).toMatch(/CELL_W, CELL_H = 36, 42/);
    expect(art).toMatch(/PRIVATE_NPC_FRAME: readonly \[number, number\] = \[36, 42\]/);
    expect(art).toMatch(/PRIVATE_NPC_PACK = "wuxia_npc"/);
    expect(code).toContain("wuxia_npc");
  });
});

describe.skipIf(!hasPillow)(
  "dung-than-npc-wuxia.py: chốt chặn ghi (cần Pillow, không cần gói gốc)",
  () => {
    it("TỪ CHỐI ghi vào bất kỳ chỗ nào trong kho mã (client/public, dist, docs...), kể cả đường vòng ..", () => {
      for (const out of [
        path.join(REPO, "client/public/packs/wuxia_npc"),
        path.join(REPO, "client/dist/x"),
        path.join(REPO, "docs/art/x"),
        path.join(REPO, "client/scripts/../public/x"),
        REPO,
      ]) {
        const r = spawnSync("python3", ["-I", SCRIPT, "--zip", NO_ZIP, "--out", out], {
          encoding: "utf8",
        });
        expect(r.status, out).not.toBe(0);
        expect(r.stderr + r.stdout, out).toContain("TỪ CHỐI");
        expect(fs.existsSync(path.join(out, "duoc_su.png")), out).toBe(false);
      }
    });

    it("từ chối cả liên kết tượng trưng trỏ vào kho", () => {
      const link = path.join(mk(), "lien-ket");
      fs.symlinkSync(path.join(REPO, "client/public"), link);
      const r = spawnSync(
        "python3",
        ["-I", SCRIPT, "--zip", NO_ZIP, "--out", path.join(link, "wuxia_npc")],
        { encoding: "utf8" },
      );
      expect(r.status).not.toBe(0);
      expect(r.stderr + r.stdout).toContain("TỪ CHỐI");
      expect(fs.existsSync(path.join(REPO, "client/public/wuxia_npc"))).toBe(false);
    });

    it("từ chối gói gốc sai băm (ghi ra thư mục tạm ngoài kho)", () => {
      const bad = path.join(mk(), "bad.zip");
      fs.writeFileSync(bad, "không phải gói");
      const r = spawnSync("python3", ["-I", SCRIPT, "--zip", bad, "--out", mk()], {
        encoding: "utf8",
      });
      expect(r.status).not.toBe(0);
      expect(r.stderr + r.stdout).toContain("sai SHA-256");
    });
  },
);

describe.skipIf(!hasPillow || !fs.existsSync(ZIP))(
  "dung-than-npc-wuxia.py: dựng thật (cần gói gốc riêng trên máy chủ)",
  () => {
    it("tất định, đủ ba ảnh PNG 36 x 42, alpha chỉ 0 / 255, <= 32 màu, ảnh nằm NGOÀI kho", () => {
      const a = mk();
      const b = mk();
      for (const out of [a, b]) {
        const r = spawnSync("python3", ["-I", SCRIPT, "--out", out], { encoding: "utf8" });
        expect(r.status, r.stderr).toBe(0);
      }
      expect(fs.readdirSync(a).sort()).toEqual([
        "duoc_su.png",
        "lai_buon.png",
        "lai_buon_suong.png",
      ]);
      const sha = (f: string) =>
        crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
      for (const f of fs.readdirSync(a)) {
        expect(sha(path.join(a, f)), `${f} không tất định`).toBe(sha(path.join(b, f)));
        const buf = fs.readFileSync(path.join(a, f));
        expect([buf.readUInt32BE(16), buf.readUInt32BE(20)], f).toEqual([36, 42]);
        expect(path.relative(REPO, path.join(a, f)).startsWith(".."), `${f} nằm trong kho`).toBe(
          true,
        );
      }
      // hai lái buôn dùng cùng vai nhưng Phó Quang đổi màu áo: ảnh KHÁC nhau
      expect(sha(path.join(a, "lai_buon.png"))).not.toBe(sha(path.join(a, "lai_buon_suong.png")));
    });
  },
);
