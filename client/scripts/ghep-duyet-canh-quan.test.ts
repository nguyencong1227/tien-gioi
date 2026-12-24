// Nhãn của `ghep-duyet-canh-quan.py` theo chế độ chụp (#2632 / #2633, A bắt ở review: cặp `fx` cả hai nửa đều có cảnh quan nên nửa phải KHÔNG được ghi "BẬT (cảnh quan mới)").
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const here = path.dirname(new URL(import.meta.url).pathname);
const SCRIPT = path.join(here, "ghep-duyet-canh-quan.py");
const hasPillow =
  spawnSync("python3", ["-I", "-c", "import PIL"], { encoding: "utf8" }).status === 0 &&
  fs.existsSync("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf");

/** Dựng thư mục PNG nhỏ có một cặp `x-420x50-tat.png` / `-bat.png` (màu đặc khác nhau, tất định). */
function dungPng(dir: string, marker?: string) {
  const code =
    "import sys; from PIL import Image; d = sys.argv[1]; " +
    "Image.new('RGB', (420, 50), (30, 90, 40)).save(d + '/x-420x50-tat.png'); " +
    "Image.new('RGB', (420, 50), (60, 120, 70)).save(d + '/x-420x50-bat.png')";
  const r = spawnSync("python3", ["-I", "-c", code, dir], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  if (marker !== undefined) fs.writeFileSync(path.join(dir, "mode.txt"), marker);
}

function ghep(src: string, out: string, ...extra: string[]) {
  const r = spawnSync("python3", ["-I", SCRIPT, src, out, ...extra], { encoding: "utf8" });
  const webp = path.join(out, "x-420x50.webp");
  return {
    status: r.status,
    stdout: r.stdout,
    stderr: r.stderr,
    bytes: fs.existsSync(webp) ? fs.readFileSync(webp) : null,
  };
}

describe.skipIf(!hasPillow)("ghep-duyet-canh-quan.py: nhãn theo chế độ", () => {
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "tg-b-ghep-"));
  afterAll(() => fs.rmSync(tmp, { recursive: true, force: true })); // chỉ thư mục `mkdtemp` do chính test tạo
  const mk = (name: string, marker?: string) => {
    const d = path.join(tmp, name);
    fs.mkdirSync(d);
    dungPng(d, marker);
    return d;
  };

  it("mặc định (không cờ, không dấu): nhãn cảnh quan như trước", () => {
    const r = ghep(mk("mac-dinh"), path.join(tmp, "o-mac-dinh"));
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("TẮT (hôm nay) | BẬT (cảnh quan mới)");
    expect(r.bytes).not.toBeNull();
  });

  it("`--mode fx`: nửa phải là 'BẬT (thêm hiệu ứng)', KHÔNG còn 'cảnh quan mới'; ảnh khác ảnh chế độ scenery", () => {
    const d = mk("cờ-fx");
    const fx = ghep(d, path.join(tmp, "o-fx"), "--mode", "fx");
    const sc = ghep(d, path.join(tmp, "o-sc"), "--mode", "scenery");
    expect(fx.status).toBe(0);
    expect(fx.stdout).toContain("TẮT (hôm nay) | BẬT (thêm hiệu ứng)");
    expect(fx.stdout).not.toContain("cảnh quan mới");
    expect(fx.bytes!.equals(sc.bytes!)).toBe(false); // nhãn thật sự được VẼ khác (không chỉ in ra)
  });

  it("dấu `mode.txt` (do chup-duyet-canh-quan.mjs ghi) tự chọn nhãn fx, ra đúng cùng ảnh với `--mode fx`; `--mode` thắng dấu", () => {
    const d = mk("dau-fx", "fx\n");
    const viaMarker = ghep(d, path.join(tmp, "o-dau"));
    const viaFlag = ghep(mk("cờ-fx2"), path.join(tmp, "o-cờ2"), "--mode", "fx");
    expect(viaMarker.stdout).toContain("BẬT (thêm hiệu ứng)");
    expect(viaMarker.bytes!.equals(viaFlag.bytes!)).toBe(true);
    const override = ghep(d, path.join(tmp, "o-ghi-de"), "--mode", "scenery");
    expect(override.stdout).toContain("BẬT (cảnh quan mới)");
  });

  it("chế độ lạ (cờ hoặc dấu) dừng với mã 2, không ghi ảnh (không dán nhầm nhãn)", () => {
    const a = ghep(mk("la-co"), path.join(tmp, "o-la-co"), "--mode", "xa");
    const b = ghep(mk("la-dau", "xa"), path.join(tmp, "o-la-dau"));
    for (const r of [a, b]) {
      expect(r.status).toBe(2);
      expect(r.stderr).toMatch(/--mode phải là/);
      expect(r.bytes).toBeNull();
    }
  });

  it("chup-duyet-canh-quan.mjs ghi đúng tên dấu mà ghep đọc, và chế độ của ghep khớp DUYET_MODES", async () => {
    const chup = fs.readFileSync(path.join(here, "chup-duyet-canh-quan.mjs"), "utf8");
    const ghepSrc = fs.readFileSync(SCRIPT, "utf8");
    const marker = /MODE_MARKER = "([^"]+)"/.exec(ghepSrc)?.[1];
    expect(marker).toBe("mode.txt");
    expect(chup).toContain(`path.join(OUT, "${marker}"), MODE)`);
    const { DUYET_MODES } = await import("./chup-duyet-url.mjs");
    const labels = [...ghepSrc.matchAll(/^ {4}"(\w+)": \(/gm)].map((m) => m[1]);
    expect(labels.sort()).toEqual([...DUYET_MODES].sort());
  });
});
