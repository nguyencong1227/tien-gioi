// Canh HỢP ĐỒNG giữa bộ sinh gói v2 của N (`docs/art/ngoai-hinh/thu-v2/40x52/`, #3039) và bộ đọc của B (`parseAnchors` bản 2, #3040): đọc TỆP THẬT của gói thử,
// không phải tệp dựng sẵn trong test. Lệch hợp đồng (đổi tên nhóm, đổi thứ tự cột, hàng chéo thiếu khung, tờ lớp sai cỡ, vệt trỏ tờ không có) thì đỏ ở đây,
// trước khi N sinh gói v2 cho mọi món vào `client/public` (#3067). Nhóm tờ, hàng chéo, ms, `vet` đều kiểm theo đúng cách client dùng (`layerFilesOf`, `composeRowInto`).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseAnchors, type AvatarAnchors } from "./anchors";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const DIR = path.join(ROOT, "docs/art/ngoai-hinh/thu-v2/40x52");
const FX_V1 = path.join(ROOT, "docs/art/ngoai-hinh/fx/40x52");
const raw = JSON.parse(fs.readFileSync(path.join(DIR, "anchors.json"), "utf8")) as unknown;

const parsed = parseAnchors(raw);
const A = (parsed.ok ? parsed.anchors : null) as AvatarAnchors;

/** Cỡ (w, h) của một PNG đọc từ IHDR (không giải mã ảnh). */
const pngSize = (file: string): { w: number; h: number } => {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};

describe("gói thử v2 THẬT của N (thu-v2/40x52/anchors.json) qua parseAnchors", () => {
  it("đọc được, bản 2, đủ tám hướng (năm hàng), có nhóm tờ", () => {
    expect(parsed.ok, parsed.ok ? "" : (parsed as { error: string }).error).toBe(true);
    expect(A.version).toBe(2);
    expect(A.diagonals).toBe(true);
    expect([...A.dirs]).toEqual(["down", "right", "up", "down_right", "up_right"]);
    expect([...A.groups.keys()]).toEqual(["co_ban", "chieu", "chieu_cao", "dot_pha", "ngu_kiem"]);
    expect(A.frame).toEqual({ w: 40, h: 52 });
  });

  it("mỗi hoạt ảnh thuộc đúng MỘT nhóm, `col` đếm lại từ 0 trong từng nhóm và các hoạt ảnh trong nhóm nối liền nhau không chồng", () => {
    const seen = new Set<string>();
    for (const [group, names] of A.groups) {
      let next = 0;
      for (const name of names) {
        expect(seen.has(name), `${name} thuộc hai nhóm`).toBe(false);
        seen.add(name);
        const a = A.anims.get(name)!;
        expect(a.group, name).toBe(group);
        expect(a.col, `${group}/${name}`).toBe(next);
        next += a.count;
      }
    }
    expect(seen.size).toBe(A.anims.size); // không hoạt ảnh nào ngoài nhóm
  });

  it("mọi hướng có ĐỦ khung của mọi hoạt ảnh (kể cả hai hàng chéo) và mọi hoạt ảnh có thời lượng khung (ms)", () => {
    for (const dir of A.dirs) {
      const byAnim = A.frames.get(dir)!;
      for (const [name, a] of A.anims) {
        expect(byAnim.get(name)?.length, `${dir}/${name}`).toBe(a.count);
      }
    }
    for (const name of A.anims.keys()) expect(A.ms.get(name), name).toBeGreaterThan(0);
  });

  it("tờ lớp thật (thân, hài, y phục) đúng cỡ: rộng = tổng số khung của nhóm x 40, cao = số hướng x 52; tên tệp theo quy tắc nhóm (nhóm đầu không đuôi)", () => {
    const rows = A.dirs.length;
    const files = fs.readdirSync(DIR).filter((f) => /^(body|boots|outfit)-.*\.png$/.test(f));
    expect(files.length).toBeGreaterThanOrEqual(9); // 3 lớp x 3 nhóm
    const groupNames = [...A.groups.keys()];
    for (const layer of ["body-nam", "boots-1-nam", "outfit-dao_bao-nam"]) {
      groupNames.forEach((g, i) => {
        const f = i === 0 ? `${layer}.png` : `${layer}-${g}.png`;
        expect(files, `thiếu ${f}`).toContain(f);
        const cols = A.groups.get(g)!.reduce((n, a) => n + A.anims.get(a)!.count, 0);
        expect(pngSize(path.join(DIR, f)), f).toEqual({ w: cols * 40, h: rows * 52 });
      });
    }
  });

  it("mọi khung có `vet` trỏ tờ FX CÓ THẬT (tờ chéo / lên của gói v2 hoặc tờ bản 1) và cột không âm", () => {
    const fxDirs = [path.join(DIR, "fx"), FX_V1];
    const sheets = new Set<string>();
    let withTrail = 0;
    for (const byAnim of A.frames.values())
      for (const frames of byAnim.values())
        for (const fr of frames)
          if (fr.trail) {
            withTrail++;
            sheets.add(fr.trail.sheet);
            expect(fr.trail.col).toBeGreaterThanOrEqual(0);
          }
    expect(withTrail).toBeGreaterThan(50); // gói thử có vệt ở cả năm hướng
    for (const s of sheets) {
      const ok = fxDirs.some((d) => fs.existsSync(path.join(d, `${s}.png`)));
      expect(ok, `tờ FX '${s}' không có ở thu-v2/fx hay fx/40x52`).toBe(true);
    }
  });

  it("hai hàng chéo có tâm đầu và chân hợp lý so với hàng thẳng (không lệch quá 6 px ở khung đầu của `idle`): chặn bảng chéo dán nhầm toạ độ", () => {
    const idle = (dir: "down" | "down_right" | "up_right") => A.frames.get(dir)!.get("idle")![0]!;
    const base = idle("down");
    for (const d of ["down_right", "up_right"] as const) {
      const f = idle(d);
      expect(Math.abs(f.head[0] - base.head[0]), `${d} head.x`).toBeLessThanOrEqual(6);
      expect(Math.abs(f.head[1] - base.head[1]), `${d} head.y`).toBeLessThanOrEqual(6);
      expect(Math.abs(f.footL[1] - base.footL[1]), `${d} footL.y`).toBeLessThanOrEqual(6);
    }
  });
});
