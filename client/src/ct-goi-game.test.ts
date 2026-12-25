// Gói hình chiêu trùm CT trong game (#2987, hạ tầng CT): `client/public/assets/fx-ct/` khớp TỪNG BYTE nguồn `docs/art/tu-lam/CT-xx/T.png` và bảng `CT_RIENG`, đúng danh sách đã tick, mỗi cặp (trùm, chiêu) có thật
// ở `shared/src/bosses.ts`, CREDITS.md liệt kê đủ tệp. Sinh bằng `npm run ct:dong-goi -w client`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BOSS_BY_KIND } from "@tien-gioi/shared";

const repo = (rel: string) => fileURLToPath(new URL(`../../${rel}`, import.meta.url));
const GAME = repo("client/public/assets/fx-ct");
type Goi = {
  CT_DA_DUYET: string[];
  NGUON: string;
  CREDITS_BAT_DAU: string;
  CREDITS_KET_THUC: string;
  idCua: (ma: string) => string;
  khoiCredits: (tep: string[]) => string;
  kiemGoi: (dich?: string) => string[];
  dungGoi: () => {
    manifest: { sheets: Record<string, { ma: string; boss: string; chieu: string }> };
    tep: { ten: string }[];
  };
};
const goi = () =>
  import(fileURLToPath(new URL("../scripts/ct-dong-goi.mjs", import.meta.url))) as Promise<Goi>;

describe("gói CT trong game", () => {
  it("khớp nguồn từng byte (không thừa, không thiếu tệp) và manifest khớp bảng CT_RIENG", async () => {
    const g = await goi();
    expect(g.kiemGoi()).toEqual([]);
  });

  it("đúng 47 mã đã tick (CT-01..05, 08..13, 15..48, 51, 52); chưa tick (06, 07, 14, 49, 50, 53+) thì KHÔNG vào gói; mỗi tờ có nguồn T.png và tệp trong game", async () => {
    const g = await goi();
    expect(g.CT_DA_DUYET).toHaveLength(47);
    expect(new Set(g.CT_DA_DUYET).size).toBe(47);
    for (const ma of ["CT-06", "CT-07", "CT-14", "CT-49", "CT-50", "CT-53", "CT-123"])
      expect(g.CT_DA_DUYET, ma).not.toContain(ma);
    for (const ma of g.CT_DA_DUYET) {
      expect(fs.existsSync(path.join(g.NGUON, ma, "T.png")), ma).toBe(true);
      expect(fs.existsSync(path.join(GAME, `${g.idCua(ma)}.png`)), ma).toBe(true);
    }
    expect(fs.readdirSync(GAME)).toHaveLength(48); // 47 tờ + manifest.json
  });

  it("mỗi cặp (trùm, chiêu) của gói là trùm và chiêu CÓ THẬT trong `shared/src/bosses.ts` (gói không trỏ vào chiêu không tồn tại)", async () => {
    const g = await goi();
    const thieu: string[] = [];
    for (const [id, s] of Object.entries(g.dungGoi().manifest.sheets)) {
      const def = BOSS_BY_KIND[s.boss];
      if (!def || !def.abilities.some((a) => a.id === s.chieu))
        thieu.push(`${id} ${s.boss}/${s.chieu}`);
    }
    expect(thieu).toEqual([]);
  });

  it("PNG trong game đúng cỡ manifest (rộng = w x frames, cao = h) và khớp byte nguồn", async () => {
    const g = await goi();
    const m = JSON.parse(fs.readFileSync(path.join(GAME, "manifest.json"), "utf8"));
    for (const [id, s] of Object.entries(m.sheets) as [
      string,
      { w: number; h: number; frames: number; ma: string },
    ][]) {
      const b = fs.readFileSync(path.join(GAME, `${id}.png`));
      expect(b.readUInt32BE(16), id).toBe(s.w * s.frames);
      expect(b.readUInt32BE(20), id).toBe(s.h);
      expect(b.equals(fs.readFileSync(path.join(g.NGUON, s.ma, "T.png"))), id).toBe(true);
    }
  });

  it("CREDITS.md liệt kê đủ 48 tệp (47 tờ + manifest) trong khối tự động, khớp công cụ", async () => {
    const g = await goi();
    const c = fs.readFileSync(repo("CREDITS.md"), "utf8");
    const i = c.indexOf(g.CREDITS_BAT_DAU);
    const j = c.indexOf(g.CREDITS_KET_THUC);
    expect(i).toBeGreaterThan(-1);
    expect(j).toBeGreaterThan(i);
    const ten = [...g.CT_DA_DUYET.map((m) => `${g.idCua(m)}.png`), "manifest.json"];
    expect(c.slice(i, j + g.CREDITS_KET_THUC.length)).toBe(g.khoiCredits(ten));
  });
});
