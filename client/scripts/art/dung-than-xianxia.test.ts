// Gói thân người chơi Xianxia dựng bằng `dung-than-xianxia.py` (NV-01 / NV-02, docs/THIET_KE_THAN_XIANXIA.md): script tất định và tệp ĐÃ COMMIT khớp từng byte với đầu ra của nó (đổi script / tham số mà quên dựng lại
// gói thì đỏ). Cần Pillow VÀ gói gốc Xianxia ở /mnt/data (máy chủ chung có, CI không có): thiếu thì bỏ qua phần chạy thật; phần đọc mã chạy ở mọi máy.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ITEM_BY_ID } from "@tien-gioi/shared";
import { afterAll, describe, expect, it } from "vitest";
import { XIANXIA_ROBE_GROUPS_NU } from "../../src/gfx/body-pack";

const here = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(here, "dung-than-xianxia.py");
// Hai gói: nữ (heroine) và nam (swordsman, lát 2: chỉ dùng khi cờ ?than_nam bật)
const PACKS: { hero: string; flag: string; name: string; nhom?: string; dir: string }[] = [
  {
    hero: "heroine",
    flag: "--out",
    name: "atlas-than_xianxia",
    dir: path.join(here, "../../public/packs/atlas-than_xianxia"),
  },
  {
    hero: "swordsman",
    flag: "--out",
    name: "atlas-than_xianxia_nam",
    dir: path.join(here, "../../public/packs/atlas-than_xianxia_nam"),
  },
  // gói ÁO của thân nữ (NV-03): cùng nhân vật heroine nhưng cờ `--robes`
  {
    hero: "heroine",
    flag: "--robes",
    name: "atlas-ao_xianxia",
    dir: path.join(here, "../../public/packs/atlas-ao_xianxia"),
  },
  // gói ÁO của thân nam (NV-03): swordsman + `--robes`
  {
    hero: "swordsman",
    flag: "--robes",
    name: "atlas-ao_xianxia_nam",
    dir: path.join(here, "../../public/packs/atlas-ao_xianxia_nam"),
  },
  // chín áo còn lại của thân nữ (nit A ở #1792): ba gói, mỗi gói ba áo, chọn bằng `--nhom`
  ...["ao_xianxia_2", "ao_xianxia_3", "ao_xianxia_4"].map((nhom) => ({
    hero: "heroine",
    flag: "--robes",
    name: `atlas-${nhom}`,
    nhom,
    dir: path.join(here, `../../public/packs/atlas-${nhom}`),
  })),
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

  it("script có ba áo khớp client (`gfx/body-pack.ts` XIANXIA_ROBE_IDS) và bảng màu / viền lấy từ ba bộ chibi cũ", () => {
    const body = fs.readFileSync(path.join(here, "../../src/gfx/body-pack.ts"), "utf8");
    for (const id of ["tho_nhung_bao", "hac_ho_bao", "xich_lan_bao"]) {
      expect(code, id).toContain(`"${id}": {`);
      expect(body, id).toContain(`"${id}"`);
    }
    expect(code).toMatch(/AO_PACK_NAME = "ao_xianxia"/);
    expect(body).toMatch(/name: "ao_xianxia",/);
    expect(body).toMatch(/name: "ao_xianxia_nam",/);
    // atlas áo nam rộng 512 (256 thì cao 1084 > 1024 của ngân sách); áo nữ giữ 256
    expect(code).toMatch(/ROBE_ATLAS_W = \{"heroine": 256, "swordsman": 512\}/);
    // dải màu áo của hai thân: nữ đỏ tươi (335-360), nam xanh chàm (215-240)
    expect(code).toMatch(
      /TUNIC_HUE = \{"heroine": \(335, 360, 0\.5, 0\.3\), "swordsman": \(215, 240, 0\.4, 0\.28\)\}/,
    );
    // viền theo bộ chibi cũ: lục 4ba368, hổ phách e8a838, vàng ffd34d
    expect(code).toMatch(/"trim": \(0x4B, 0xA3, 0x68\)/);
    expect(code).toMatch(/"trim": \(0xE8, 0xA8, 0x38\)/);
    expect(code).toMatch(/"trim": \(0xFF, 0xD3, 0x4D\)/);
  });

  it("chín áo còn lại: `color` trong script KHỚP dữ liệu trang bị (`ITEM_BY_ID`) và nhóm gói khớp client (`XIANXIA_ROBE_GROUPS_NU`)", () => {
    const them = [...code.matchAll(/"(\w+)": bang_ao\(0x([0-9A-Fa-f]{6}),/g)];
    expect(them.length).toBe(9);
    for (const [, id, hex] of them) {
      expect(ITEM_BY_ID[id]?.equip?.slot, `${id} phải là áo (ô robe)`).toBe("robe");
      expect(parseInt(hex, 16), `màu ${id} lệch dữ liệu trang bị`).toBe(ITEM_BY_ID[id].color);
    }
    // nhóm gói trong script = nhóm trong client (cùng tên gói, cùng ba áo, cùng thứ tự)
    for (const g of XIANXIA_ROBE_GROUPS_NU) {
      const m = code.match(new RegExp(`"${g.name}": \\[([^\\]]*)\\]`));
      expect(m, `thiếu nhóm ${g.name} trong ROBE_GROUPS của script`).not.toBeNull();
      expect([...m![1].matchAll(/"(\w+)"/g)].map((x) => x[1])).toEqual([...g.robes]);
    }
    // mọi áo của dữ liệu trang bị (ô robe) nằm trong đúng MỘT nhóm của script: không áo nào bị bỏ sót
    const robes = Object.values(ITEM_BY_ID)
      .filter((it) => it.equip?.slot === "robe")
      .map((it) => it.id);
    const grouped = [...code.matchAll(/"ao_xianxia(?:_\d)?": \[([^\]]*)\]/g)].flatMap((m) =>
      [...m[1].matchAll(/"(\w+)"/g)].map((x) => x[1]),
    );
    expect([...grouped].sort()).toEqual([...robes].sort());
  });

  it("CREDITS.md có dòng cho MỌI tệp của các gói với SHA-256 THẬT của tệp hiện tại", () => {
    const credits = fs.readFileSync(CREDITS, "utf8");
    for (const pk of PACKS) {
      for (const f of ["atlas.png", "atlas.json"]) {
        const line = credits
          .split("\n")
          .find((l) => l.includes(`client/public/packs/${pk.name}/${f}`));
        expect(line, `thiếu dòng CREDITS cho ${pk.name}/${f}`).toBeDefined();
        expect(
          line,
          `SHA-256 của ${pk.name}/${f} lệch (dựng lại gói mà quên cập nhật CREDITS 2d)`,
        ).toContain(sha(path.join(pk.dir, f)));
      }
    }
  });
});

describe.skipIf(!can)("dung-than-xianxia.py: chạy thật", () => {
  const run = (hero: string, flag: string, out: string, nhom?: string) =>
    spawnSync(
      "python3",
      ["-I", SCRIPT, "--cao", "46", "--hero", hero, flag, out, ...(nhom ? ["--nhom", nhom] : [])],
      { encoding: "utf8" },
    );
  const mk = () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "than-xianxia-"));
    tmp.push(d);
    return d;
  };

  it.each(PACKS)(
    "$name: tất định (hai lượt cùng từng byte) VÀ khớp tệp đã commit (atlas.png, atlas.json)",
    ({ hero, flag, dir, nhom }) => {
      const a = mk();
      const b = mk();
      expect(run(hero, flag, a, nhom).status).toBe(0);
      expect(run(hero, flag, b, nhom).status).toBe(0);
      for (const f of ["atlas.png", "atlas.json"]) {
        expect(sha(path.join(a, f)), `${f} không tất định`).toBe(sha(path.join(b, f)));
        expect(
          sha(path.join(a, f)),
          `${f} đã commit lệch đầu ra của script: dựng lại gói (python3 -I client/scripts/art/dung-than-xianxia.py --cao 46 --hero ${hero} ${flag} ${dir}${nhom ? ` --nhom ${nhom}` : ""}) + manifest + CREDITS`,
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
