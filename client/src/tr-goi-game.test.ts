// Gói dấu hiệu trạng thái TR-01..16 TRONG GAME (#2987; QUYET_DINH_M3 mục 106.1): `client/public/assets/fx-tr/` là bản SAO BYTE-GIỐNG `docs/art/tu-lam/TR-xx/T.png` (nguồn sinh:
// `client/scripts/hieu-ung/tr-co-hai.mjs`, `tr-co-loi.mjs`), sinh bằng `npm run tr:dong-goi -w client`. Test canh hai bản không lệch, và mã chưa được người dùng tick KHÔNG vào gói.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { TR_SHEETS } from "./gfx/fx/tr-store";

const repo = (rel: string) => fileURLToPath(new URL(`../../${rel}`, import.meta.url));
const GAME = repo("client/public/assets/fx-tr");
type Goi = {
  TR_DA_DUYET: string[];
  kiemGoi: (dich?: string) => string[];
  dungGoi: () => { manifest: { sheets: Record<string, { ma: string }> }; tep: { ten: string }[] };
  ghiGoi: (dich: string, capNhatCredits?: boolean) => string[];
};
const goi = () =>
  import(fileURLToPath(new URL("../scripts/tr-dong-goi.mjs", import.meta.url))) as Promise<Goi>;

describe("gói TR trong game", () => {
  it("khớp nguồn từng byte (không thừa, không thiếu tệp) và manifest khớp bảng TR", async () => {
    const g = await goi();
    expect(g.kiemGoi()).toEqual([]);
  });

  it("đúng 16 mã đã tick (TR-01..07 ngày 25/12, TR-08..16 ngày 27/12); tên tệp = tờ client biết vẽ", async () => {
    const g = await goi();
    expect(g.TR_DA_DUYET).toHaveLength(16);
    expect([g.TR_DA_DUYET[0], g.TR_DA_DUYET[8], g.TR_DA_DUYET[15]]).toEqual([
      "TR-01",
      "TR-09",
      "TR-16",
    ]);
    const files = fs.readdirSync(GAME).sort();
    expect(files).toEqual([...TR_SHEETS.map((id) => `${id}.png`), "manifest.json"].sort());
    const m = g.dungGoi().manifest;
    expect(
      Object.values(m.sheets)
        .map((s) => s.ma)
        .sort(),
    ).toEqual(g.TR_DA_DUYET);
  });

  it("kiemGoi ĐỎ khi tệp lệch / thiếu / thừa / manifest lệch (gói ghi ra thư mục tạm rồi phá từng kiểu)", async () => {
    const g = await goi();
    const tmp = fs.mkdtempSync(path.join(fs.realpathSync("/dev/shm"), "tg-tr-"));
    try {
      g.ghiGoi(tmp, false);
      expect(g.kiemGoi(tmp)).toEqual([]);
      const png = path.join(tmp, "burn.png");
      const goc = fs.readFileSync(png);
      fs.writeFileSync(png, Buffer.concat([goc, Buffer.from([0])]));
      expect(g.kiemGoi(tmp)).toEqual(["lệch nguồn burn.png"]);
      fs.writeFileSync(png, goc);
      fs.rmSync(path.join(tmp, "stun.png"));
      expect(g.kiemGoi(tmp)).toEqual(["thiếu stun.png"]);
      fs.copyFileSync(path.join(GAME, "stun.png"), path.join(tmp, "stun.png"));
      fs.writeFileSync(path.join(tmp, "them.png"), "x");
      expect(g.kiemGoi(tmp)).toEqual(["thừa them.png"]);
      fs.rmSync(path.join(tmp, "them.png"));
      fs.writeFileSync(path.join(tmp, "manifest.json"), "{}\n");
      expect(g.kiemGoi(tmp)).toEqual(["manifest.json lệch bảng TR"]);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
