// NPC TỰ LÀM (#1826 lát c; QUYET_DINH_M3 mục 78 / 79): `drawNpcSpriteTuLam` ở `client/scripts/gen-assets.mjs` phải giữ cỡ khung 36x42 và đường chân của `drawNpcSprite`
// (thay được mà không sửa logic), chỉ vào TRANG DUYỆT (`docs/art/tu-lam/<mã>/T.png`), CHƯA vào `atlas.png` khi người dùng chưa tick. Mẫu đầu: Trưởng trấn Lạc Hà (NPC-01).
// Test chạy `--xem-thu-tu-lam` / `--tu-lam` rồi giải mã PNG.
import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import zlib from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá của `gen-assets.mjs`). */
function decode(b: Buffer): Img {
  const idat: Buffer[] = [];
  for (let off = 8; off < b.length;) {
    const len = b.readUInt32BE(off);
    if (b.toString("ascii", off + 4, off + 8) === "IDAT")
      idat.push(b.subarray(off + 8, off + 8 + len));
    off += 12 + len;
  }
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) raw.copy(data, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  return { w, h, data };
}
const sha = (p: Img) => crypto.createHash("sha256").update(p.data).digest("hex");
const SCRIPT = fileURLToPath(new URL("../scripts/gen-assets.mjs", import.meta.url));
const SCRIPT_TEXT = fs.readFileSync(SCRIPT, "utf-8");
const ASSETS = fileURLToPath(new URL("../public/assets/", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));

const solid = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3] === 255;
const hexAt = (p: Img, x: number, y: number) => {
  const i = (y * p.w + x) * 4;
  return (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!;
};
function count(p: Img, hex: number, rows?: [number, number]): number {
  let n = 0;
  for (let y = rows?.[0] ?? 0; y <= (rows?.[1] ?? p.h - 1); y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex) n++;
  return n;
}
function bottomRow(p: Img): number {
  for (let y = p.h - 1; y >= 0; y--) for (let x = 0; x < p.w; x++) if (solid(p, x, y)) return y;
  return -1;
}

const OUT = 0x241c18;
const HAIR = 0xd8d2c5;
const JADE = 0x8fd6b4;
const WOOD = 0x5c3d24;
/** NPC đã có bản tự làm: id trong game -> mã trang duyệt (thêm NPC ở `NPC_TU_LAM` thì thêm dòng ở đây). */
const CASES = [
  ["truong_tran", "NPC-01"],
  ["duoc_su", "NPC-02"],
  ["tho_ren", "NPC-03"],
  ["lao_dan", "NPC-14"],
  ["lao_phu", "NPC-15"],
  ["lai_buon", "NPC-05"],
  ["tran_uy", "NPC-06"],
  ["thu_mon", "NPC-13"],
  ["tram_truong", "NPC-07"],
  ["lai_buon_suong", "NPC-08"],
  ["tho_ren_suong", "NPC-09"],
  ["tram_truong_han", "NPC-10"],
  ["lai_buon_han", "NPC-11"],
  ["tho_ren_han", "NPC-12"],
  ["cao_thi", "NPC-04"],
  ["tho_ren_tuyet_dao", "NPC-16"],
  ["quan_uy_tuyet_dao", "NPC-17"],
  ["lai_buon_tuyet_dao", "NPC-18"],
  ["do_thap_tam_nuong", "NPC-19"],
  ["doan_moc_thu", "NPC-20"],
  ["lac_thanh_son", "NPC-21"],
  ["do_uy_uy_van", "NPC-22"],
  ["dam_ba", "NPC-23"],
  ["co_tan", "NPC-24"],
  ["dao_co_do_tin", "NPC-25"],
  ["phong_chu", "NPC-26"],
  ["tho_ren_uy_van", "NPC-27"],
  ["tho_ren_ben_vong_xuyen", "NPC-28"],
] as const;
/** NPC mới CHỜ DUYỆT (#2902): có thẻ ở trang duyệt, game vẫn dùng hình cũ. */
const CHO_DUYET_CASES = [
  ["an_gia_van_mong", "NPC-29"],
  ["an_gia_ho_dan", "NPC-30"],
  ["an_gia_suong_canh", "NPC-31"],
  ["an_gia_binh_tro", "NPC-32"],
  ["uy_tri_han", "NPC-33"],
  ["an_gia_thanh_xa", "NPC-34"],
  ["an_gia_tam_thuy", "NPC-35"],
  ["vo_nhai", "NPC-36"],
  ["lao_do", "NPC-37"],
  ["minh_do", "NPC-38"],
  ["ong_chai_trieu_khu", "NPC-39"],
  ["quy_tram", "NPC-40"],
  ["nguoi_giu_den_ben", "NPC-41"],
  ["tho_ren_ben_cuoi", "NPC-42"],
  ["lao_do_ben_cuoi", "NPC-43"],
  ["ninh_tam_sinh", "NPC-44"],
  ["phong_chu_tam_thien", "NPC-45"],
  ["nguoi_dem_nam", "NPC-46"],
  ["tho_ren_vong_quan", "NPC-47"],
  ["tho_ren_tieu_phong_quan", "NPC-48"],
  ["quan_thu_tieu_phong", "NPC-49"],
  ["kiem_nhan_gia", "NPC-50"],
  ["sa_di_giu_bia", "NPC-51"],
  ["doi_truong_tuan_tieu_phong", "NPC-52"],
  ["quan_uy_vong_quan", "NPC-53"],
  ["bang_that", "NPC-54"],
  ["tho_mo_ho_tam_chi", "NPC-55"],
  ["lai_buon_vong_quan", "NPC-56"],
  ["thu_bia_hat", "NPC-57"],
  ["tram_truong_mi_anh", "NPC-58"],
  ["ba_tra_mi_anh", "NPC-59"],
  ["huong_hoa_tram_truong", "NPC-60"],
  ["huong_hoa_mi_dien", "NPC-61"],
  ["thinh_kinh_tram_truong", "NPC-62"],
  ["thinh_kinh_chep_kinh", "NPC-63"],
  ["the_an_tram_truong", "NPC-64"],
  ["the_an_giu_so", "NPC-65"],
  ["tram_truong_tranh_cuong", "NPC-66"],
  ["tho_san_tranh_cuong", "NPC-67"],
] as const;
/** NPC-68..71 (#3426, trại Hàn Giao Lĩnh), NPC-73 (dáng đã tháo xích của NPC-70, #3538): CHỜ DUYỆT, chưa vào game; cấu hình ở `npc-tu-lam/han-giao.mjs`. */
const HAN_GIAO_CASES = [
  ["han_giao_truong_trai", "NPC-68"],
  ["han_giao_tho_san", "NPC-69"],
  ["han_giao_giao_nhan", "NPC-70"],
  ["han_giao_lai_buon", "NPC-71"],
  ["han_giao_giao_nhan_tu_do", "NPC-73"],
] as const;
/** NPC-72 (#3496, người giữ sổ động phủ): CHỜ DUYỆT, chưa vào game; cấu hình ở `npc-tu-lam/dong-phu.mjs`. */
const DONG_PHU_CASES = [["dong_phu_quan_su", "NPC-72"]] as const;
/** NPC-74..76 (#3853): đã có trong game nhưng đang mượn khung người khác, chờ duyệt: `npc-tu-lam/su-gia.mjs`. */
const SU_GIA_CASES = [
  ["hue_nghiem", "NPC-74", "quan_uy_vong_quan"],
  ["to_kiem_thanh", "NPC-75", "kiem_nhan_gia"],
  ["yen_bac_quy", "NPC-76", "kiem_nhan_gia"],
] as const;
/** NPC-77..79 (#3871, Sa Ổ Trạm): CHỜ DUYỆT, chưa vào game, id tạm tới khi `shared/` có; cấu hình ở `npc-tu-lam/sa-o.mjs`. */
const SA_O_CASES = [
  ["sa_o_lai_buon", "NPC-77"],
  ["sa_o_giu_gieng", "NPC-78"],
  ["sa_o_dao_mo", "NPC-79"],
] as const;
/** Người chờ duyệt chưa có trong game: thẻ một khung không có hình hiện tại. */
const CHUA_VAO_GAME = [...HAN_GIAO_CASES, ...DONG_PHU_CASES, ...SA_O_CASES];
/** NPC-21..28: cấu hình ở `npc-tu-lam/uy-van.mjs`. */
const UY_VAN_CASES = CASES.filter(([, ma]) => /^NPC-2[1-8]$/.test(ma));

let img: Record<string, Img>;
let outDir: string;
beforeAll(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-npc-"));
  outDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-npc-out-"));
  // hai lượt vẽ độc lập: chạy song song (#2724)
  const chay = promisify(execFile);
  await Promise.all([
    chay(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir]),
    chay(process.execPath, [SCRIPT, "--tu-lam", outDir]),
  ]);
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("npc-"))
      img[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
  return () => fs.rmSync(outDir, { recursive: true, force: true });
}, 180_000);

const cu = (id: string) => img[`npc-cu-${id}`]!;
const moi = (id: string) => img[`npc-moi-${id}`]!;
/** Băm phần NHÌN THẤY: điểm alpha 0 bỏ RGB (atlas xoá RGB của điểm trong suốt, vd lòng vòng tóc của Cầm Tú). */
const shaHien = (p: Img) => {
  const data = p.data.slice();
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] === 0) data.fill(0, i, i + 3);
  return sha({ ...p, data });
};
/** Khung `npc-<id>` cắt từ chính `atlas.png` của game. */
function khungAtlas(id: string): Img {
  const atlas = JSON.parse(fs.readFileSync(path.join(ASSETS, "atlas.json"), "utf-8")) as {
    frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
  };
  const sheet = decode(fs.readFileSync(path.join(ASSETS, "atlas.png")));
  const f = atlas.frames[`npc-${id}`]!.frame;
  const data = new Uint8Array(f.w * f.h * 4);
  for (let y = 0; y < f.h; y++) {
    const src = ((f.y + y) * sheet.w + f.x) * 4;
    data.set(sheet.data.subarray(src, src + f.w * 4), y * f.w * 4);
  }
  return { w: f.w, h: f.h, data };
}
function tones(p: Img): number {
  const s = new Set<number>();
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y)) s.add(hexAt(p, x, y));
  return s.size;
}
/** Hàng đặc thấp nhất của một cột (-1 nếu cột trống). */
function colBottom(p: Img, x: number): number {
  for (let y = p.h - 1; y >= 0; y--) if (solid(p, x, y)) return y;
  return -1;
}

describe("NPC tự làm: khung chung", () => {
  it("bảng CASES khớp NPC_TU_LAM trong gen-assets.mjs (thêm NPC mà quên ca canh thì đỏ)", () => {
    const block = /const NPC_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT);
    expect(block, "không thấy NPC_TU_LAM").not.toBeNull();
    // phần tách tệp (NPC-21..28) nối vào sau các mục viết tại chỗ
    expect(block![1]).toContain("...NPC_UY_VAN");
    const uyVan = fs.readFileSync(
      fileURLToPath(new URL("../scripts/npc-tu-lam/uy-van.mjs", import.meta.url)),
      "utf-8",
    );
    const text = block![1]! + uyVan.slice(uyVan.indexOf("export const NPC_UY_VAN"));
    const ids = [...text.matchAll(/^ {2}([a-z_]+): \{/gm)].map((m) => m[1]);
    const mas = [...text.matchAll(/ma: "([A-Z]+-\d+)"/g)].map((m) => m[1]);
    expect(ids.map((id, i) => [id, mas[i]])).toEqual(CASES.map((c) => [...c]));
  });

  it.each(CASES)(
    "%s: 36x42 như bản đang dùng, đường chân lệch tối đa 2 px (viền), không chạm mép khung",
    (id) => {
      const p = moi(id);
      expect([p.w, p.h]).toEqual([36, 42]);
      expect([cu(id).w, cu(id).h]).toEqual([36, 42]);
      expect(Math.abs(bottomRow(p) - bottomRow(cu(id)))).toBeLessThanOrEqual(2);
      for (let y = 0; y < p.h; y++)
        expect(solid(p, 0, y) || solid(p, p.w - 1, y), `hàng ${y}`).toBe(false);
      for (let x = 0; x < p.w; x++)
        expect(solid(p, x, 0) || solid(p, x, p.h - 1), `cột ${x}`).toBe(false);
    },
  );

  it.each(CASES)("%s: có viền tối bao quanh, nhiều tông hơn bản cũ, khác hẳn bản cũ", (id) => {
    expect(count(moi(id), OUT)).toBeGreaterThan(100);
    expect(tones(moi(id))).toBeGreaterThanOrEqual(tones(cu(id)) + 5);
    expect(sha(moi(id))).not.toBe(sha(cu(id)));
  });

  it.each(CASES)(
    "%s: ĐÃ thay hình thật (người dùng duyệt ở `DUYET_DO_HOA.json`): khung `npc-<id>` trong atlas.png là bản TỰ LÀM",
    (id) => {
      const cut = khungAtlas(id);
      expect(sha(cut)).toBe(sha(moi(id)));
      expect(sha(cut)).not.toBe(sha(cu(id)));
      const build = /function buildAtlas\(\) \{[\s\S]*?\n\}\n/.exec(SCRIPT_TEXT);
      expect(build![0]).toMatch(
        /NPC_TU_LAM\[npcId\] \|\| NPC_CHO_DUYET\[npcId\]\s*\? drawNpcSpriteTuLam\(npcId\)\s*: drawNpcSprite\(npcId\)/,
      );
    },
  );
});

describe("Bảng cáo thị tự làm (NPC-04): là VẬT, không phải người", () => {
  const p = () => moi("cao_thi");

  it("không có da / mắt người; có mái ngói (hàng ngói sáng trên nền mái sẫm) rộng hơn mặt bảng, nẹp vàng dưới mái", () => {
    expect(count(p(), 0xedcfae)).toBe(0);
    expect(count(p(), 0x5a4640, [4, 11])).toBeGreaterThanOrEqual(12);
    expect(count(p(), 0x3d2e28, [2, 12])).toBeGreaterThanOrEqual(60);
    const width = (y: number) => {
      let n = 0;
      for (let x = 0; x < 36; x++) if (solid(p(), x, y)) n++;
      return n;
    };
    expect(width(11)).toBeGreaterThan(width(20));
    expect(count(p(), 0xc9a24a, [12, 13])).toBeGreaterThanOrEqual(20);
  });

  it("ba tờ cáo thị: giấy mới + một tờ CŨ ngả vàng, mỗi tờ có nét mực ngang (không phải chữ thật: mọi nét là đoạn thẳng liền một hàng), có ấn đỏ", () => {
    expect(count(p(), 0xf3ecda)).toBeGreaterThanOrEqual(70);
    expect(count(p(), 0xe6d9b0)).toBeGreaterThanOrEqual(20);
    expect(count(p(), 0xa31d1d)).toBeGreaterThanOrEqual(6);
    // nét mực: mỗi hàng có mực thì mực nằm thành các đoạn ngang dài >= 3 điểm, không có nét dọc (cột mực cao tối đa 1 điểm)
    const INK = 0x4a4038;
    expect(count(p(), INK)).toBeGreaterThanOrEqual(24);
    for (let y = 1; y < 41; y++)
      for (let x = 0; x < 36; x++) {
        if (hexAt(p(), x, y) !== INK) continue;
        expect(hexAt(p(), x, y - 1), `(${x}, ${y})`).not.toBe(INK);
        const run = [x - 2, x - 1, x + 1, x + 2].filter((i) => hexAt(p(), i, y) === INK).length;
        expect(run, `(${x}, ${y})`).toBeGreaterThanOrEqual(2);
      }
  });

  it("đứng trên HAI cột gỗ có đá kê chân (dưới mặt bảng có hai cụm rời nhau), tua đỏ treo ở đầu mái phải", () => {
    let runs = 0;
    let prev = false;
    for (let x = 0; x < 36; x++) {
      const c = solid(p(), x, 33);
      if (c && !prev) runs++;
      prev = c;
    }
    expect(runs).toBe(2);
    expect(count(p(), 0x8a8478, [36, 38])).toBeGreaterThanOrEqual(8);
    let tassel = 0;
    for (let y = 13; y <= 22; y++)
      for (let x = 28; x < 36; x++) if (hexAt(p(), x, y) === 0xc8323a) tassel++;
    expect(tassel).toBeGreaterThanOrEqual(10);
  });
});

describe("Trưởng trấn Lạc Hà tự làm (NPC-01)", () => {
  const p = () => moi("truong_tran");

  it("mặt lão nhân: hai mắt có đốm sáng, râu bạc dài chấm ngực (hàng 17-26)", () => {
    expect(count(p(), 0xffffff, [12, 15])).toBe(2);
    expect(count(p(), HAIR, [17, 26])).toBeGreaterThanOrEqual(15);
    // râu nằm GIỮA thân, không phải tóc mai hai bên
    let mid = 0;
    for (let y = 20; y <= 25; y++)
      for (let x = 15; x <= 21; x++) if (hexAt(p(), x, y) === HAIR) mid++;
    expect(mid).toBeGreaterThanOrEqual(6);
  });

  it("chống trượng gỗ bên phải, đầu trượng có ngọc vàng; trượng không thò xuống dưới đường chân", () => {
    let wood = 0;
    for (let y = 0; y < 42; y++)
      for (let x = 28; x < 36; x++) if (solid(p(), x, y) && hexAt(p(), x, y) === WOOD) wood++;
    expect(wood).toBeGreaterThanOrEqual(40);
    expect(count(p(), 0xffe08a, [3, 10])).toBeGreaterThanOrEqual(8);
    expect(colBottom(p(), 30)).toBeLessThanOrEqual(colBottom(p(), 14));
  });

  it("ngọc bội là VÒNG ngọc rỗng giữa treo dây (nit của A: không phải một cục)", () => {
    const n = count(p(), JADE);
    expect(n).toBeGreaterThanOrEqual(5);
    expect(n).toBeLessThanOrEqual(8);
    expect(hexAt(p(), 21, 31)).not.toBe(JADE);
    for (const [x, y] of [
      [21, 30],
      [20, 31],
      [22, 31],
      [21, 32],
    ] as const)
      expect(hexAt(p(), x, y), `${x},${y}`).toBe(JADE);
  });

  it("gấu áo LƯỢN (nit của A: thân dưới không hộp vuông): mép gấu cao hơn giữa gấu ít nhất 2 px, góc đáy không đặc", () => {
    expect(colBottom(p(), 12) - colBottom(p(), 7)).toBeGreaterThanOrEqual(2);
    // góc dưới trái của khung thân KHÔNG đặc (bản hộp vuông có đáy phẳng kéo tới mép), còn giữa gấu thì đặc
    expect(solid(p(), 7, 36)).toBe(false);
    expect(solid(p(), 12, 36)).toBe(true);
  });
});

describe("Lão dược sư Hà lão tự làm (NPC-02)", () => {
  const p = () => moi("duoc_su");
  const GOURD = 0xc9922c;
  const CAP = 0x2b5236; // áo lục 0x3f7850 làm tối 0,68
  const LEAF = 0x7fd06a;
  const box = (hex: number, x0: number, x1: number, y0: number, y1: number) => {
    let n = 0;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) if (solid(p(), x, y) && hexAt(p(), x, y) === hex) n++;
    return n;
  };

  it("là hình KHÁC Trưởng trấn (không chỉ đổi màu): xách hồ lô thay trượng, không có ngọc đầu trượng", () => {
    expect(sha(p())).not.toBe(sha(moi("truong_tran")));
    expect(box(GOURD, 26, 35, 24, 36)).toBeGreaterThanOrEqual(10);
    expect(box(0xa31d1d, 26, 35, 22, 32)).toBeGreaterThanOrEqual(4); // dây + thắt đỏ của hồ lô
    expect(count(p(), 0xffe08a, [3, 7])).toBe(0);
    expect(box(WOOD, 28, 35, 0, 41)).toBe(0);
  });

  it("LÃO ÔNG (lời thoại xưng lão phu): mày + râu bạc NGẮN ôm cằm, không chấm ngực; hai mắt có đốm sáng", () => {
    expect(count(p(), 0xffffff, [12, 15])).toBe(2);
    expect(box(HAIR, 13, 23, 16, 21)).toBeGreaterThanOrEqual(12);
    expect(box(HAIR, 14, 22, 22, 27)).toBe(0);
    // Trưởng trấn thì râu dài tới hàng 22-26 (để hai NPC không lẫn nhau)
    let dai = 0;
    for (let y = 22; y <= 26; y++)
      for (let x = 14; x <= 22; x++) if (hexAt(moi("truong_tran"), x, y) === HAIR) dai++;
    expect(dai).toBeGreaterThanOrEqual(4);
  });

  it("mũ thầy thuốc che búi tóc, tay trái cầm nhánh linh thảo, túi thuốc đeo chéo", () => {
    expect(box(CAP, 12, 24, 1, 8)).toBeGreaterThanOrEqual(30);
    expect(box(LEAF, 3, 11, 20, 30)).toBeGreaterThanOrEqual(4);
    expect(box(0x6b4a2c, 11, 16, 28, 32)).toBeGreaterThanOrEqual(6);
  });
});

describe("Thợ rèn Thiết Ngưu tự làm (NPC-03)", () => {
  const p = () => moi("tho_ren");
  const box = (hex: number, x0: number, x1: number, y0: number, y1: number) => {
    let n = 0;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) if (solid(p(), x, y) && hexAt(p(), x, y) === hex) n++;
    return n;
  };

  it("cầm BÚA sắt bên phải (đầu thép + cán gỗ), không phải trượng đầu ngọc hay hồ lô; khác hai NPC kia", () => {
    expect(new Set(["truong_tran", "duoc_su", "tho_ren"].map((id) => sha(moi(id)))).size).toBe(3);
    expect(box(0x6e737b, 26, 34, 9, 15)).toBeGreaterThanOrEqual(10);
    expect(box(0xb4bac2, 26, 34, 9, 15)).toBeGreaterThanOrEqual(5); // mặt sáng của đầu búa
    expect(box(WOOD, 28, 34, 15, 34)).toBeGreaterThanOrEqual(12);
    expect(count(p(), 0xffe08a)).toBe(0);
    expect(count(p(), 0xc9922c)).toBe(0);
  });

  it("tráng niên KHÔNG râu, da rám, khăn buộc trán; hai mắt có đốm sáng, có miệng", () => {
    expect(count(p(), 0xffffff, [12, 15])).toBe(2);
    // vùng cằm / mép (dưới mắt) không có điểm màu tóc: không ria, không râu
    expect(box(0x241c18, 15, 21, 16, 19)).toBe(0);
    expect(box(0xb9725f, 16, 19, 17, 17)).toBe(2);
    expect(count(p(), 0xdcb088)).toBeGreaterThanOrEqual(30);
    expect(count(p(), 0xedcfae)).toBe(0); // không dùng màu da của hai lão nhân
    expect(box(0xe6ddc8, 8, 24, 9, 13)).toBeGreaterThanOrEqual(10);
  });

  it("tạp dề da sẫm che thân trước (yếm + thân), tay áo xắn lộ cẳng tay", () => {
    expect(box(0x4a3526, 13, 23, 21, 35)).toBeGreaterThanOrEqual(40);
    expect(box(0x4a3526, 15, 21, 21, 25)).toBeGreaterThanOrEqual(8); // yếm
    expect(box(0xdcb088, 8, 12, 26, 32)).toBeGreaterThanOrEqual(6); // cẳng tay trái trần
    expect(hexAt(p(), 10, 29)).toBe(0xdcb088); // chỗ này là cổ tay áo (màu viền) nếu tay áo không xắn
  });
});

/** Số điểm đặc màu `hex` của NPC `id` trong hộp [x0..x1] x [y0..y1]. */
function boxOf(id: string, hex: number, x0: number, x1: number, y0: number, y1: number): number {
  const p = moi(id);
  let n = 0;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex) n++;
  return n;
}

describe("các NPC tự làm là những hình khác nhau", () => {
  it("không NPC nào trùng hình NPC khác (không chỉ đổi màu áo: mỗi người một đầu / râu / đạo cụ)", () => {
    expect(new Set(CASES.map(([id]) => sha(moi(id)))).size).toBe(CASES.length);
    // DÁNG (mặt nạ điểm đặc của cả khung) của từng cặp phải khác nhau, không chỉ khác màu: NPC dùng chung đạo cụ (đèn lồng, gùi, búa) thì phải khác đầu / mũ
    const mask = (id: string) => {
      let s = "";
      for (let y = 0; y < 42; y++)
        for (let x = 0; x < 36; x++) s += solid(moi(id), x, y) ? "1" : "0";
      return s;
    };
    // và khác nhau ĐỦ NHIỀU: ít nhất 12 điểm dáng lệch giữa mọi cặp (một hai điểm lệch thì mắt không phân biệt được)
    const ids = CASES.map(([id]) => id);
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++) {
        const a = mask(ids[i]!);
        const b = mask(ids[j]!);
        let d = 0;
        for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) d++;
        expect(d, `${ids[i]} / ${ids[j]}`).toBeGreaterThanOrEqual(12);
      }
    expect(new Set(CASES.map(([id]) => mask(id))).size).toBe(CASES.length);
  });
});

describe("Lão đan sư Mộc Diên tự làm (NPC-14)", () => {
  const HAIR14 = 0xe8e4da;
  it("lò đan ba chân đang cháy đặt bên phải: thân gang, đai vàng, hai chân, lửa hai lớp", () => {
    expect(boxOf("lao_dan", 0x4a423c, 26, 34, 27, 35)).toBeGreaterThanOrEqual(15);
    expect(boxOf("lao_dan", 0xc9a24a, 26, 34, 31, 33)).toBeGreaterThanOrEqual(4);
    expect(boxOf("lao_dan", 0x2f2a26, 26, 34, 34, 36)).toBeGreaterThanOrEqual(8);
    expect(boxOf("lao_dan", 0xff8a2a, 26, 34, 19, 27)).toBeGreaterThanOrEqual(6);
    expect(boxOf("lao_dan", 0xffd65a, 26, 34, 19, 27)).toBeGreaterThanOrEqual(4);
  });

  it("kim quan trên búi tóc, râu bạc CHẺ ĐÔI (giữa hai chòm không có râu), tay trái cầm quạt lá", () => {
    expect(boxOf("lao_dan", 0xd94a3a, 17, 19, 5, 7)).toBe(1);
    expect(boxOf("lao_dan", 0xc9a24a, 14, 22, 4, 7)).toBeGreaterThanOrEqual(8);
    expect(boxOf("lao_dan", HAIR14, 14, 17, 21, 24)).toBeGreaterThanOrEqual(3);
    expect(boxOf("lao_dan", HAIR14, 19, 22, 21, 24)).toBeGreaterThanOrEqual(3);
    expect(boxOf("lao_dan", HAIR14, 18, 18, 22, 25)).toBe(0);
    expect(boxOf("lao_dan", 0xd9c79a, 3, 10, 20, 28)).toBeGreaterThanOrEqual(15);
    expect(count(moi("lao_dan"), 0xffffff, [12, 15])).toBe(2);
  });
});

describe("Lão phù sư Tô Linh Ấn tự làm (NPC-15)", () => {
  const HAIR15 = 0xe8e4da;
  it("tay phải giơ dải phù vàng có đầu đỏ + nét chu sa; tay trái cầm bút lông", () => {
    expect(boxOf("lao_phu", 0xf0dfa0, 27, 33, 10, 23)).toBeGreaterThanOrEqual(25);
    expect(boxOf("lao_phu", 0xb8923f, 27, 33, 10, 23)).toBeGreaterThanOrEqual(20);
    expect(boxOf("lao_phu", 0xb8372b, 28, 31, 11, 12)).toBe(8); // đầu đỏ
    expect(boxOf("lao_phu", 0xb8372b, 28, 31, 14, 23)).toBe(8); // nét phù
    expect(boxOf("lao_phu", 0x2b2623, 4, 9, 16, 22)).toBeGreaterThanOrEqual(4); // ngòi bút
  });

  it("nét phù là đường GẤP KHÚC trừu tượng: không có nét ngang nào dài từ 3 điểm (không thành hình chữ)", () => {
    for (let y = 14; y <= 23; y++) {
      let run = 0;
      for (let x = 28; x <= 31; x++) {
        run = hexAt(moi("lao_phu"), x, y) === 0xb8372b ? run + 1 : 0;
        expect(run, `hàng ${y}`).toBeLessThan(3);
      }
    }
  });

  it("mũ cao sẫm đính ngọc, ria rủ + chòm râu dê HẸP (hai bên chòm râu không có râu)", () => {
    expect(boxOf("lao_phu", 0x2b2623, 13, 23, 2, 8)).toBeGreaterThanOrEqual(35);
    expect(boxOf("lao_phu", 0x8fd6b4, 18, 18, 6, 6)).toBe(1);
    expect(boxOf("lao_phu", HAIR15, 17, 18, 19, 24)).toBeGreaterThanOrEqual(6);
    expect(boxOf("lao_phu", HAIR15, 14, 15, 21, 25)).toBe(0);
    expect(boxOf("lao_phu", HAIR15, 20, 22, 21, 25)).toBe(0);
    expect(count(moi("lao_phu"), 0xffffff, [12, 15])).toBe(2);
  });
});

describe("Lái buôn Mạc Thông tự làm (NPC-05)", () => {
  it("khung gùi SAU lưng: hai cọc gỗ, cuộn vải đỏ sọc vàng hai bên đầu, hòm hàng bên trái, bầu nước bên phải", () => {
    expect(boxOf("lai_buon", 0xb8503a, 6, 12, 12, 16)).toBeGreaterThanOrEqual(6);
    expect(boxOf("lai_buon", 0xb8503a, 24, 30, 12, 16)).toBeGreaterThanOrEqual(6);
    // cuộn vải nằm SAU đầu: vùng mặt không có màu vải
    expect(boxOf("lai_buon", 0xb8503a, 13, 23, 10, 18)).toBe(0);
    expect(boxOf("lai_buon", 0x9c6d44, 2, 9, 18, 25)).toBeGreaterThanOrEqual(10);
    expect(boxOf("lai_buon", 0xd8a63a, 27, 32, 19, 24)).toBeGreaterThanOrEqual(6);
    expect(boxOf("lai_buon", WOOD, 7, 10, 8, 12)).toBeGreaterThanOrEqual(2);
    expect(boxOf("lai_buon", WOOD, 25, 28, 8, 12)).toBeGreaterThanOrEqual(2);
  });

  // B góp ý ở #1842 (xem ở cỡ thật x1 / x2): dáng ba lái buôn quá rộng, mày + tóc mai + mắt sẫm liền nhau đọc thành "kính đen"
  it.each(["lai_buon", "lai_buon_suong", "lai_buon_han"])(
    "%s: dáng không rộng quá 29 điểm (x 4-32), mắt có lòng trắng cạnh con ngươi, vùng mắt không thành mảng tối",
    (id) => {
      const p = moi(id);
      let x0 = p.w;
      let x1 = 0;
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++)
          if (solid(p, x, y)) {
            x0 = Math.min(x0, x);
            x1 = Math.max(x1, x);
          }
      expect([x0, x1]).toEqual([4, 32]);
      for (const ex of [15, 20]) {
        expect(boxOf(id, 0xffffff, ex, ex, 13, 14)).toBe(2);
        expect(boxOf(id, 0x241c18, ex + 1, ex + 1, 13, 14)).toBe(2);
      }
      // điểm tối (màu viền / tóc đen) trong vùng mày + mắt: bản trước là 17 ở NPC-05
      expect(boxOf(id, 0x241c18, 13, 22, 12, 14)).toBeLessThanOrEqual(9);
    },
  );

  it("mũ quả dưa có khuy vàng, ria mép nhưng cằm nhẵn (không râu), tay phải cầm xâu tiền", () => {
    expect(boxOf("lai_buon", 0xc9a24a, 16, 19, 1, 4)).toBeGreaterThanOrEqual(3);
    expect(boxOf("lai_buon", 0x49365e, 11, 25, 3, 9)).toBeGreaterThanOrEqual(25); // chỏm mũ = áo tím 0x6b4f8a làm tối 0,68
    expect(boxOf("lai_buon", 0x241c18, 15, 20, 16, 16)).toBe(6); // ria
    expect(boxOf("lai_buon", 0x241c18, 15, 21, 18, 24)).toBe(0); // cằm nhẵn
    expect(boxOf("lai_buon", 0xe6c365, 24, 28, 31, 35)).toBeGreaterThanOrEqual(6);
    expect(count(moi("lai_buon"), 0xffffff, [12, 15])).toBe(4); // lòng trắng 1 x 2 mỗi mắt
  });
});

describe("Trạm úy Lôi Báo tự làm (NPC-06)", () => {
  it("chống GIÁO dài bên phải: đầu thép nhọn có sống sáng, tua đỏ, cán gỗ tới chân", () => {
    expect(boxOf("tran_uy", 0xc8d4dc, 27, 34, 2, 9)).toBeGreaterThanOrEqual(8);
    expect(boxOf("tran_uy", 0xf0f6fa, 30, 30, 3, 8)).toBe(6);
    expect(boxOf("tran_uy", 0xc03030, 28, 32, 10, 12)).toBeGreaterThanOrEqual(6);
    expect(boxOf("tran_uy", 0x6e5a3a, 29, 31, 13, 36)).toBeGreaterThanOrEqual(15);
    // đầu giáo hẹp dần lên đỉnh (nhọn): hàng 3 hẹp hơn hàng 8
    const width = (y: number) =>
      boxOf("tran_uy", 0xc8d4dc, 26, 34, y, y) + boxOf("tran_uy", 0xf0f6fa, 26, 34, y, y);
    expect(width(3)).toBeLessThan(width(8));
  });

  it("mũ da nẹp thép, da rám, râu ngắn, giáp da ngực có đinh tán + cầu vai", () => {
    expect(boxOf("tran_uy", 0x5a4630, 11, 25, 3, 13)).toBeGreaterThanOrEqual(30);
    expect(boxOf("tran_uy", 0x9aa0a8, 12, 23, 9, 9)).toBeGreaterThanOrEqual(8);
    expect(count(moi("tran_uy"), 0xe0b890)).toBeGreaterThanOrEqual(25);
    expect(count(moi("tran_uy"), 0xedcfae)).toBe(0);
    expect(boxOf("tran_uy", 0x241c18, 14, 22, 17, 20)).toBeGreaterThanOrEqual(10); // râu ngắn
    expect(boxOf("tran_uy", 0x241c18, 15, 21, 23, 26)).toBe(0); // không chấm ngực
    expect(boxOf("tran_uy", 0xd8dee4, 14, 21, 23, 23)).toBeGreaterThanOrEqual(2); // đinh tán
    expect(boxOf("tran_uy", 0x6e5a3a, 8, 13, 18, 22)).toBeGreaterThanOrEqual(6); // cầu vai trái
    expect(count(moi("tran_uy"), 0xffffff, [12, 15])).toBe(2);
  });
});

describe("Thủ môn bí cảnh Huyền Cơ tự làm (NPC-13)", () => {
  it("gậy treo ĐÈN LỒNG bên phải, đèn KHÔNG bị mũ áo / tay áo che: thân vàng 5 x 6 có lõi sáng, nắp + đáy sẫm, tua đỏ", () => {
    // thân đèn (vàng + lõi + đốm trắng) phủ kín hộp 5 x 6: bị lớp khác đè lên thì thiếu điểm
    expect(
      boxOf("thu_mon", 0xe8a838, 26, 30, 10, 15) +
        boxOf("thu_mon", 0xffe9a0, 26, 30, 10, 15) +
        boxOf("thu_mon", 0xffffff, 26, 30, 10, 15),
    ).toBe(30);
    expect(boxOf("thu_mon", 0xffe9a0, 27, 29, 11, 14)).toBeGreaterThanOrEqual(10);
    expect(boxOf("thu_mon", 0x3d2e28, 26, 30, 9, 9)).toBe(5);
    expect(boxOf("thu_mon", 0x3d2e28, 26, 30, 16, 16)).toBe(5);
    expect(boxOf("thu_mon", 0xc03030, 26, 30, 17, 20)).toBeGreaterThanOrEqual(4);
    expect(boxOf("thu_mon", WOOD, 30, 34, 7, 36)).toBeGreaterThanOrEqual(25);
  });

  it("trùm MŨ ÁO lam có chóp (không thấy búi tóc / trâm), râu bạc dài, ngọc phù lam trước ngực", () => {
    // 0x315d78 = áo lam 0x3a6f8f làm tối 0,84 (vòm mũ)
    expect(boxOf("thu_mon", 0x315d78, 10, 26, 2, 12)).toBeGreaterThanOrEqual(40);
    expect(boxOf("thu_mon", 0xc9a24a, 13, 23, 2, 9)).toBe(0); // không còn vòng vàng của búi tóc
    expect(boxOf("thu_mon", HAIR, 14, 22, 20, 26)).toBeGreaterThanOrEqual(6);
    expect(boxOf("thu_mon", 0x7fe0f0, 16, 20, 28, 32)).toBe(8);
    expect(boxOf("thu_mon", 0xffffff, 13, 23, 12, 15)).toBe(2); // hai mắt có đốm sáng (đốm trắng của lõi đèn nằm ngoài vùng mặt)
  });
});

describe("ba NPC Vọng Sương tự làm (NPC-07 / 08 / 09): dùng lại đạo cụ đã có, khác đầu và chi tiết", () => {
  it("Trạm trưởng (NPC-07): khăn nho sinh sẫm có đai + dải lam bên trái, râu bạc ngắn, đèn lồng nguyên vẹn", () => {
    expect(boxOf("tram_truong", 0x2b2623, 13, 22, 2, 8)).toBeGreaterThanOrEqual(30);
    expect(boxOf("tram_truong", 0x6a8ab0, 6, 23, 8, 12)).toBeGreaterThanOrEqual(14);
    expect(boxOf("tram_truong", 0x6a8ab0, 6, 11, 9, 12)).toBeGreaterThanOrEqual(4); // dải buông bên trái
    expect(boxOf("tram_truong", HAIR, 14, 22, 22, 27)).toBe(0); // râu ngắn, không chấm ngực
    expect(boxOf("tram_truong", HAIR, 14, 22, 17, 20)).toBeGreaterThanOrEqual(10);
    expect(
      boxOf("tram_truong", 0xe8a838, 26, 30, 10, 15) +
        boxOf("tram_truong", 0xffe9a0, 26, 30, 10, 15) +
        boxOf("tram_truong", 0xffffff, 26, 30, 10, 15),
    ).toBe(30);
  });

  it("Lái buôn (NPC-08): nón lá rộng vành (rộng hơn đầu, chóp nhọn), tóc râu hoa râm, vẫn có khung gùi + xâu tiền", () => {
    const hat = (y: number) =>
      boxOf("lai_buon_suong", 0xd9c079, 4, 31, y, y) +
      boxOf("lai_buon_suong", 0xbfa35c, 4, 31, y, y) +
      boxOf("lai_buon_suong", 0xa58a48, 4, 31, y, y);
    expect(hat(9)).toBeGreaterThanOrEqual(18); // vành rộng hơn đầu (đầu rộng ~13)
    expect(hat(4)).toBeLessThanOrEqual(8); // chóp nhọn
    expect(boxOf("lai_buon_suong", 0x8a7440, 5, 31, 10, 10)).toBeGreaterThanOrEqual(20);
    expect(boxOf("lai_buon_suong", 0x8a8f99, 13, 23, 16, 21)).toBeGreaterThanOrEqual(10);
    expect(boxOf("lai_buon_suong", 0x9c6d44, 2, 9, 18, 25)).toBeGreaterThanOrEqual(10);
    expect(boxOf("lai_buon_suong", 0xe8c25a, 24, 28, 31, 35)).toBe(0); // xâu tiền giữ màu đồng chung 0xe6c365, không theo viền áo
    expect(boxOf("lai_buon_suong", 0xe6c365, 24, 28, 31, 35)).toBeGreaterThanOrEqual(6);
  });

  it("Thợ rèn (NPC-09): khăn ĐỎ trùm đầu thắt nút bên trái, râu nâu ngắn, da sạm, tạp dề đen, búa sắt", () => {
    expect(boxOf("tho_ren_suong", 0xb0452f, 8, 25, 3, 12)).toBeGreaterThanOrEqual(40);
    expect(boxOf("tho_ren_suong", 0xb0452f, 7, 11, 7, 12)).toBeGreaterThanOrEqual(4); // nút + đuôi khăn
    expect(boxOf("tho_ren_suong", 0x4a3f38, 14, 22, 16, 21)).toBeGreaterThanOrEqual(10);
    expect(count(moi("tho_ren_suong"), 0xd9aa80)).toBeGreaterThanOrEqual(25);
    expect(boxOf("tho_ren_suong", 0x3a3028, 13, 23, 21, 35)).toBeGreaterThanOrEqual(40);
    expect(boxOf("tho_ren_suong", 0x6e737b, 26, 34, 9, 15)).toBeGreaterThanOrEqual(10);
  });
});

describe("ba NPC Hàn Vân tự làm (NPC-10 / 11 / 12): đồ chống rét, khác đầu với NPC cùng nghề ở trạm khác", () => {
  it("Trạm trưởng (NPC-10): mũ lông xanh thẫm, vành lông trắng dày ngang trán + chỏm lông, râu bạc ngắn, đèn lồng nguyên vẹn", () => {
    expect(boxOf("tram_truong_han", 0x2a4468, 11, 25, 3, 9)).toBeGreaterThanOrEqual(30);
    expect(boxOf("tram_truong_han", 0xf2f6fa, 9, 26, 9, 11)).toBeGreaterThanOrEqual(18);
    expect(boxOf("tram_truong_han", 0xf2f6fa, 16, 20, 2, 5)).toBeGreaterThanOrEqual(5); // chỏm lông
    expect(boxOf("tram_truong_han", 0xe6ecf2, 14, 22, 22, 27)).toBe(0); // râu ngắn
    expect(
      boxOf("tram_truong_han", 0xe8a838, 26, 30, 10, 15) +
        boxOf("tram_truong_han", 0xffe9a0, 26, 30, 10, 15) +
        boxOf("tram_truong_han", 0xffffff, 26, 30, 10, 15),
    ).toBe(30);
  });

  it("Lái buôn (NPC-11): mũ da che tai (hai tai mũ buông tới vai, chóp lông), mặt NHẴN không ria, vẫn có khung gùi", () => {
    expect(boxOf("lai_buon_han", 0x7a5a3a, 9, 11, 10, 17)).toBeGreaterThanOrEqual(16); // tai mũ trái
    expect(boxOf("lai_buon_han", 0xe8e0d0, 9, 11, 18, 19)).toBeGreaterThanOrEqual(4); // chóp lông
    expect(boxOf("lai_buon_han", 0xe8e0d0, 11, 24, 9, 10)).toBeGreaterThanOrEqual(20);
    expect(boxOf("lai_buon_han", 0x4a4f5c, 14, 22, 16, 24)).toBe(0); // không ria, không râu
    expect(boxOf("lai_buon_han", 0xb9725f, 16, 19, 17, 17)).toBe(2); // có miệng
    expect(boxOf("lai_buon_han", 0x9c6d44, 2, 9, 18, 25)).toBeGreaterThanOrEqual(10);
  });

  it("Thợ rèn (NPC-12): khăn choàng lam trùm đầu PHỦ HAI VAI (rộng dần xuống vai), râu xám ngắn, tạp dề xám thép, búa", () => {
    expect(boxOf("tho_ren_han", 0x6a8ab0, 10, 26, 3, 12)).toBeGreaterThanOrEqual(40);
    // vạt trái ở hàng vai (19-20) nằm NGOÀI bề rộng đầu (x < 11)
    expect(boxOf("tho_ren_han", 0x6a8ab0, 5, 10, 17, 21)).toBeGreaterThanOrEqual(6);
    expect(boxOf("tho_ren_han", 0xa4adb8, 14, 22, 16, 21)).toBeGreaterThanOrEqual(10);
    expect(boxOf("tho_ren_han", 0x3a4a5a, 13, 23, 21, 35)).toBeGreaterThanOrEqual(40);
    expect(boxOf("tho_ren_han", 0x6e737b, 26, 34, 9, 15)).toBeGreaterThanOrEqual(10);
  });
});

describe("NPC ở trang duyệt (docs/art/tu-lam)", () => {
  it.each(CASES)(
    "%s: T.png là MỘT khung 36x42 của bản tự làm; manifest khai chữ T, co_goc [36, 42], so_khung 1, chú thích <= 200 ký tự",
    (id, ma) => {
      const t = decode(fs.readFileSync(path.join(outDir, ma, "T.png")));
      expect(sha(t)).toBe(sha(moi(id)));
      const made = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
        ma: Record<string, { phuong_an: Record<string, unknown>[] }>;
      };
      expect(Object.keys(made.ma[ma]!)).toEqual(["phuong_an"]);
      expect(made.ma[ma]!.phuong_an).toHaveLength(1);
      expect(made.ma[ma]!.phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [36, 42],
        so_khung: 1,
      });
      expect(made.ma[ma]!.phuong_an[0]!.ngay).toMatch(/^2026-\d\d-\d\d$/);
      expect(String(made.ma[ma]!.phuong_an[0]!.chu_thich).length).toBeLessThanOrEqual(200);
    },
  );

  it.each(CASES)(
    "%s: tệp TRONG REPO khớp bản sinh từng byte (sửa hình thì chạy lại `node client/scripts/gen-assets.mjs --tu-lam`)",
    (_id, ma) => {
      const read = (dir: string) =>
        (
          JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as {
            ma: Record<string, unknown>;
          }
        ).ma[ma];
      expect(read(REPO_TU_LAM)).toBeDefined();
      expect(read(REPO_TU_LAM)).toEqual(read(outDir));
      expect(
        fs
          .readFileSync(path.join(REPO_TU_LAM, ma, "T.png"))
          .equals(fs.readFileSync(path.join(outDir, ma, "T.png"))),
      ).toBe(true);
    },
  );
});

const maskOf = (p: Img) => {
  let s = "";
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) s += solid(p, x, y) ? "1" : "0";
  return s;
};

describe("NPC-21..28 tự làm: dáng riêng từng người, trang duyệt khớp bản sinh", () => {
  it.each(UY_VAN_CASES)("%s: dáng khác ít nhất 12 điểm so với MỌI NPC tự làm khác", (id) => {
    const a = maskOf(moi(id));
    for (const other of [...CASES].map(([o]) => o).filter((o) => o !== id)) {
      const b = maskOf(moi(other));
      let d = 0;
      for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) d++;
      expect(d, `${id} / ${other}`).toBeGreaterThanOrEqual(12);
    }
  });

  it.each(UY_VAN_CASES)(
    "%s: trang duyệt có T.png = bản tự làm, manifest đúng hợp đồng, tệp trong repo khớp bản sinh",
    (id, ma) => {
      const t = decode(fs.readFileSync(path.join(outDir, ma, "T.png")));
      expect(sha(t)).toBe(sha(moi(id)));
      const read = (dir: string) =>
        (
          JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as {
            ma: Record<string, { phuong_an: Record<string, unknown>[] }>;
          }
        ).ma[ma];
      expect(read(outDir)!.phuong_an).toHaveLength(1);
      expect(read(outDir)!.phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [36, 42],
        so_khung: 1,
      });
      expect(String(read(outDir)!.phuong_an[0]!.chu_thich).length).toBeLessThanOrEqual(200);
      expect(read(REPO_TU_LAM)).toEqual(read(outDir));
      expect(
        fs
          .readFileSync(path.join(REPO_TU_LAM, ma, "T.png"))
          .equals(fs.readFileSync(path.join(outDir, ma, "T.png"))),
      ).toBe(true);
    },
  );

  it("Thợ rèn Tuyết Đao (NPC-16): kìm kẹp sắt NUNG ĐỎ bên trái, da sói sẫm choàng vai, vành mũ lông trắng, búa bên phải", () => {
    const p = moi("tho_ren_tuyet_dao");
    const box = (hex: number, x0: number, x1: number, y0: number, y1: number) => {
      let n = 0;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex) n++;
      return n;
    };
    // thanh sắt nung: đầu vàng rực + cam + đỏ ở mỏ kìm, ngoài thân người (x <= 5)
    expect(box(0xffe08a, 1, 5, 25, 28) + box(0xfff6d0, 1, 5, 25, 28)).toBeGreaterThanOrEqual(3);
    expect(box(0xff8a2a, 1, 5, 22, 28)).toBeGreaterThanOrEqual(2);
    // da sói: dải sẫm phủ ngang vai (hàng 17-23), trải cả hai bên cổ
    expect(box(0x5c6270, 8, 17, 17, 23)).toBeGreaterThanOrEqual(15);
    expect(box(0x5c6270, 19, 28, 17, 23) + box(0x444953, 19, 28, 17, 23)).toBeGreaterThanOrEqual(
      15,
    );
    // vành lông trắng ngang trán + búa thép bên phải
    expect(box(0xf4f6f8, 9, 26, 9, 11)).toBeGreaterThanOrEqual(18);
    expect(box(0x6e737b, 26, 34, 9, 15)).toBeGreaterThanOrEqual(10);
  });

  const boxCho = (id: string, hex: number, x0: number, x1: number, y0: number, y1: number) => {
    const p = moi(id);
    let n = 0;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex) n++;
    return n;
  };

  it("Quan úy Tuyết Đao (NPC-17): mũ SẮT (chỏm thép + che gáy) có chùm lông xanh, giáp, giáo; mày mảnh (không thành dải kính đen)", () => {
    expect(boxCho("quan_uy_tuyet_dao", 0x6e7884, 11, 25, 2, 10)).toBeGreaterThanOrEqual(30);
    expect(boxCho("quan_uy_tuyet_dao", 0x5a626c, 10, 11, 10, 15)).toBeGreaterThanOrEqual(8);
    expect(boxCho("quan_uy_tuyet_dao", 0x3a6ab0, 8, 18, 1, 6)).toBeGreaterThanOrEqual(5);
    expect(boxCho("quan_uy_tuyet_dao", 0xc8d4dc, 27, 34, 1, 10)).toBeGreaterThanOrEqual(6); // đầu giáo
    expect(boxCho("quan_uy_tuyet_dao", 0x3a3a42, 15, 21, 12, 12)).toBe(0); // mày không dùng màu tóc sẫm
  });

  it("Lái buôn qua ải (NPC-18): mũ nỉ VÀNH RỘNG quá đầu + lông chim đỏ, chòm râu dê, khung gùi", () => {
    expect(
      boxCho("lai_buon_tuyet_dao", 0x5a4632, 7, 10, 7, 10) +
        boxCho("lai_buon_tuyet_dao", 0x5a4632, 26, 29, 7, 10),
    ).toBeGreaterThanOrEqual(4);
    expect(boxCho("lai_buon_tuyet_dao", 0xc8323a, 22, 28, 1, 6)).toBeGreaterThanOrEqual(4);
    expect(boxCho("lai_buon_tuyet_dao", 0x4a3f38, 17, 18, 19, 24)).toBeGreaterThanOrEqual(6); // râu dê
    expect(boxCho("lai_buon_tuyet_dao", 0x9c6d44, 2, 9, 18, 25)).toBeGreaterThanOrEqual(10); // hòm hàng
  });

  it("Tán tu nữ (NPC-19): MẶT NỮ (không râu, không nếp má, môi hồng), búi + trâm, tóc mai dài, cung cao hơn người, bầu rượu", () => {
    const id = "do_thap_tam_nuong";
    expect(boxCho(id, 0x2b2623, 14, 22, 15, 26)).toBe(0); // không ria / râu màu tóc
    expect(boxCho(id, 0xd06a6a, 17, 18, 17, 17)).toBe(2); // môi hồng
    expect(boxCho(id, 0xe8a8a0, 14, 22, 16, 16)).toBe(2); // má hồng, không nếp má
    expect(boxCho(id, 0xc9a24a, 13, 23, 4, 6)).toBeGreaterThanOrEqual(6); // trâm
    expect(boxCho(id, 0x2b2623, 11, 12, 14, 20)).toBeGreaterThanOrEqual(10); // tóc mai dài
    // cung: thân gỗ trải gần hết chiều cao khung (cao hơn người)
    let hang = 0;
    for (let y = 2; y <= 38; y++)
      if (boxCho(id, 0x7a5230, 29, 34, y, y) + boxCho(id, 0xa8794a, 29, 34, y, y) > 0) hang++;
    expect(hang).toBeGreaterThanOrEqual(30);
    expect(boxCho(id, 0xb07a24, 6, 12, 30, 36)).toBeGreaterThanOrEqual(6); // bầu rượu
  });

  it("Người xem cờ (NPC-20): ôm BÀN CỜ trước bụng (mặt gỗ + lưới + quân đen / trắng), khăn nho sinh", () => {
    const id = "doan_moc_thu";
    expect(boxCho(id, 0xd6ac68, 12, 24, 25, 31)).toBeGreaterThanOrEqual(30);
    expect(boxCho(id, 0xa8814a, 12, 24, 25, 31)).toBeGreaterThanOrEqual(20);
    expect(boxCho(id, 0x1d1a16, 12, 24, 25, 31)).toBe(3);
    expect(boxCho(id, 0xf3ecda, 12, 24, 25, 31)).toBe(3);
    expect(boxCho(id, 0x6a8ab0, 7, 24, 7, 12)).toBeGreaterThanOrEqual(10); // đai khăn nho sinh
  });
  it("Lão tiều phu (NPC-21): đòn gánh suốt bề ngang, HAI bó củi hai đầu, nón lá", () => {
    const id = "lac_thanh_son";
    const cot = new Set<number>();
    for (let x = 0; x < 36; x++) if (boxCho(id, 0xd8b878, x, x, 17, 21)) cot.add(x);
    // tay vịn và râu che bớt giữa đòn: đo hai ĐẦU chìa ra + tổng phần lộ
    expect(Math.min(...cot)).toBeLessThanOrEqual(3);
    expect(Math.max(...cot)).toBeGreaterThanOrEqual(32);
    expect(cot.size).toBeGreaterThanOrEqual(14);
    for (const [a, b] of [
      [1, 7],
      [28, 34],
    ] as const)
      expect(boxCho(id, 0xe6c792, a, b, 22, 26), `đầu củi ${a}`).toBeGreaterThanOrEqual(4);
    expect(boxCho(id, 0xd9c079, 6, 30, 2, 10)).toBeGreaterThanOrEqual(30);
  });

  it("Đô úy (NPC-22): áo choàng đỏ xoè HAI bên, đao chống giữa người, giáp vảy; khác quan úy cầm giáo", () => {
    const id = "do_uy_uy_van";
    expect(boxCho(id, 0xa82c2c, 1, 9, 24, 37)).toBeGreaterThanOrEqual(20);
    expect(boxCho(id, 0x7c1c22, 27, 34, 24, 37)).toBeGreaterThanOrEqual(12);
    expect(boxCho(id, 0xd4dee6, 16, 20, 29, 36)).toBeGreaterThanOrEqual(10);
    expect(boxCho(id, 0xd23434, 14, 21, 1, 5)).toBeGreaterThanOrEqual(6); // ngù đỏ
  });

  it("Đàm bà (NPC-23): BA đèn lồng đỏ tách nhau, mặt bà lão (nếp má, không râu), tóc bạc dưới khăn", () => {
    const id = "dam_ba";
    for (const [x0, x1, y0, y1] of [
      [26, 34, 7, 13],
      [26, 34, 17, 23],
      [2, 10, 30, 36],
    ] as const)
      expect(boxCho(id, 0xd42c24, x0, x1, y0, y1), `đèn ${x0},${y0}`).toBeGreaterThanOrEqual(14);
    expect(boxCho(id, 0xe8a8a0, 14, 22, 16, 16)).toBe(0); // nếp má thay má hồng
    expect(boxCho(id, 0xe8e4dc, 13, 22, 10, 10)).toBeGreaterThanOrEqual(8);
    expect(boxCho(id, 0xb04a38, 14, 21, 11, 16)).toBe(0); // khăn không tràn xuống mặt
  });

  it("Lính mài đao (NPC-24): đao dài CHÉO ngang người, lửa mài bắn ra, đuôi ngựa + dải đỏ, sẹo", () => {
    const id = "co_tan";
    let [x0, x1] = [99, -1];
    for (let x = 0; x < 36; x++)
      if (boxCho(id, 0xf2f8fc, x, x, 20, 32)) [x0, x1] = [Math.min(x0, x), Math.max(x1, x)];
    expect(x1 - x0).toBeGreaterThanOrEqual(16);
    expect(boxCho(id, 0xffe08a, 27, 34, 14, 21)).toBeGreaterThanOrEqual(2);
    expect(boxCho(id, 0x1f1c1e, 5, 10, 1, 9)).toBeGreaterThanOrEqual(8);
    expect(boxCho(id, 0xa8584a, 20, 24, 14, 18)).toBeGreaterThanOrEqual(2);
  });

  it("Đạo cô dò tin (NPC-25): mạng che ngang nửa mặt, THẲNG mép dưới (không thành râu), mảnh sổ dính máu, phất trần", () => {
    const id = "dao_co_do_tin";
    expect(boxCho(id, 0xf4f0ff, 12, 23, 15, 15)).toBeGreaterThanOrEqual(10);
    expect(boxCho(id, 0x9c8cc8, 12, 23, 16, 18)).toBeGreaterThanOrEqual(18);
    expect(boxCho(id, 0x9c8cc8, 12, 23, 20, 26)).toBe(0);
    expect(boxCho(id, 0xefe2bc, 25, 33, 12, 23)).toBeGreaterThanOrEqual(20);
    expect(boxCho(id, 0xb02430, 28, 33, 18, 23)).toBeGreaterThanOrEqual(3);
    expect(boxCho(id, 0xf4f2fa, 2, 9, 21, 34)).toBeGreaterThanOrEqual(10);
  });

  it("Phong chủ (NPC-26): mũ quan HAI cánh vươn quá vai, sổ mở hai trang, bút lông", () => {
    const id = "phong_chu";
    for (const [a, b] of [
      [3, 8],
      [28, 32],
    ] as const)
      expect(boxCho(id, 0x1c181c, a, b, 7, 7), `cánh ${a}`).toBeGreaterThanOrEqual(5);
    expect(boxCho(id, 0xf2e8cc, 5, 13, 22, 32)).toBeGreaterThanOrEqual(20);
    expect(boxCho(id, 0xd8caa4, 13, 21, 22, 33)).toBeGreaterThanOrEqual(20);
    expect(boxCho(id, 0x8a5f38, 22, 31, 14, 26)).toBeGreaterThanOrEqual(5);
  });

  it("Thợ rèn đồ đeo (NPC-27): hai mắt kính lúp trên trán, ngọc bội đỏ có LỖ giữa, đe con", () => {
    const id = "tho_ren_uy_van";
    expect(boxCho(id, 0x9fdcec, 13, 17, 6, 10)).toBeGreaterThanOrEqual(3);
    expect(boxCho(id, 0x74b8cc, 19, 23, 6, 10)).toBeGreaterThanOrEqual(3);
    expect(boxCho(id, 0xe0343c, 1, 8, 23, 30)).toBeGreaterThanOrEqual(8);
    expect(boxCho(id, 0x4a0c18, 3, 7, 25, 29)).toBeGreaterThanOrEqual(1);
    expect(boxCho(id, 0xc8d0d8, 25, 34, 28, 28)).toBeGreaterThanOrEqual(7);
  });

  it("Thợ rèn bến nước (NPC-28): lưỡi kiếm nung LỬA XANH dựng cao, chậu lửa ma, khăn vảy", () => {
    const id = "tho_ren_ben_vong_xuyen";
    let hang = 0;
    for (let y = 2; y <= 22; y++) if (boxCho(id, 0x7ae8f8, 28, 33, y, y)) hang++;
    expect(hang).toBeGreaterThanOrEqual(14);
    expect(boxCho(id, 0x28b8d8, 2, 10, 20, 30)).toBeGreaterThanOrEqual(10);
    expect(boxCho(id, 0xa4e4ec, 10, 25, 3, 10)).toBeGreaterThanOrEqual(10);
  });
});

/** NPC ngoại trang CHƯA CÓ trong game (docs/NGOAI_TRANG_DE_XUAT.md): không có hình đang dùng để so, mã `NT-nn` ngoài dãy `NPC-nn`. */
const NGOAI_TRANG_CASES = [
  ["tong_cam_nhi", "NT-01"],
  ["cam_tu_guong", "NT-02"],
] as const;

describe("NPC ngoại trang tự làm (NPC_NGOAI_TRANG): thẻ ở trang duyệt + khung trong atlas (dữ liệu NPC nối sau, #2003)", () => {
  const dem = (id: string, hex: number, x0: number, x1: number, y0: number, y1: number) => {
    const p = moi(id);
    let n = 0;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex) n++;
    return n;
  };

  it("bảng NGOAI_TRANG_CASES khớp NPC_NGOAI_TRANG, không trùng id với hai bảng NPC tự làm khác", () => {
    const block = /const NPC_NGOAI_TRANG = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT);
    expect(block, "không thấy NPC_NGOAI_TRANG").not.toBeNull();
    const ids = [...block![1]!.matchAll(/^ {2}([a-z_]+): \{/gm)].map((m) => m[1]);
    const mas = [...block![1]!.matchAll(/ma: "([A-Z]+-\d+)"/g)].map((m) => m[1]);
    expect(ids.map((id, i) => [id, mas[i]])).toEqual(NGOAI_TRANG_CASES.map((c) => [...c]));
    const khac: string[] = [...CASES].map(([c]) => c);
    for (const [id] of NGOAI_TRANG_CASES) expect(khac).not.toContain(id);
  });

  it.each(NGOAI_TRANG_CASES)(
    "%s: 36x42, đường chân ngang NPC-01 (lệch tối đa 2 px), không chạm mép, viền mực, mặt nữ",
    (id) => {
      const p = moi(id);
      expect([p.w, p.h]).toEqual([36, 42]);
      expect(Math.abs(bottomRow(p) - bottomRow(moi("truong_tran")))).toBeLessThanOrEqual(2);
      for (let y = 0; y < p.h; y++) expect(solid(p, 0, y) || solid(p, p.w - 1, y)).toBe(false);
      for (let x = 0; x < p.w; x++) expect(solid(p, x, 0) || solid(p, x, p.h - 1)).toBe(false);
      expect(count(p, OUT)).toBeGreaterThan(100);
      expect(tones(p)).toBeGreaterThanOrEqual(20);
      expect(dem(id, 0xd06a6a, 17, 18, 17, 17)).toBe(2); // môi hồng
      expect(dem(id, 0xe8a8a0, 14, 22, 16, 16)).toBe(2); // má hồng
    },
  );

  it.each(NGOAI_TRANG_CASES)("%s: dáng khác ít nhất 12 điểm so với MỌI NPC tự làm khác", (id) => {
    const a = maskOf(moi(id));
    for (const [other] of [...CASES, ...NGOAI_TRANG_CASES]) {
      if (other === id) continue;
      const b = maskOf(moi(other));
      let d = 0;
      for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) d++;
      expect(d, `${id} / ${other}`).toBeGreaterThanOrEqual(12);
    }
  });

  it.each(NGOAI_TRANG_CASES)(
    "%s: ĐÃ vào atlas (người dùng duyệt 25/12/2026) đúng từng điểm bản tự làm, thẻ mới khai đủ `doi_tuong` + `nhom`, tệp trong repo khớp bản sinh",
    (id, ma) => {
      expect(shaHien(khungAtlas(id))).toBe(shaHien(moi(id)));
      const t = fs.readFileSync(path.join(outDir, ma, "T.png"));
      expect(sha(decode(t))).toBe(sha(moi(id)));
      expect(fs.readFileSync(path.join(REPO_TU_LAM, ma, "T.png")).equals(t)).toBe(true);
      const read = (dir: string) =>
        (
          JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as {
            ma: Record<
              string,
              { doi_tuong?: string; nhom?: string; phuong_an: Record<string, unknown>[] }
            >;
          }
        ).ma[ma]!;
      const the = read(outDir);
      expect(the.nhom).toBe("NPC");
      expect(the.doi_tuong).toContain("(NPC mới)");
      expect(the).not.toHaveProperty("hien_tai");
      expect(the.phuong_an).toHaveLength(1);
      expect(the.phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [36, 42],
        so_khung: 1,
      });
      expect(String(the.phuong_an[0]!.chu_thich).length).toBeLessThanOrEqual(200);
      expect(read(REPO_TU_LAM)).toEqual(the);
    },
  );

  it("Tống Cẩm Nhi (NT-01): hai búi tóc hai bên + hoa đỏ, chồng vải ba màu trước bụng, dải lụa đỏ buông", () => {
    const id = "tong_cam_nhi";
    expect(dem(id, 0x3a2620, 9, 14, 2, 7)).toBeGreaterThanOrEqual(12); // búi trái
    expect(solid(moi(id), 18, 2)).toBe(false); // giữa hai búi trống
    expect(dem(id, 0xe0524a, 8, 12, 6, 10)).toBeGreaterThanOrEqual(4); // hoa
    expect(dem(id, 0x4fa88a, 12, 24, 22, 24)).toBeGreaterThanOrEqual(6);
    expect(dem(id, 0xc2443c, 12, 25, 25, 27)).toBeGreaterThanOrEqual(8);
    expect(dem(id, 0x4a6fb0, 11, 26, 28, 30)).toBeGreaterThanOrEqual(6);
    expect(dem(id, 0xc2443c, 15, 17, 31, 34)).toBeGreaterThanOrEqual(5); // dải lụa buông
  });

  it("Cầm Tú (NT-02): hai vòng tóc RỖNG giữa, gương đồng tròn bên phải, lược gỗ có răng bên trái", () => {
    const id = "cam_tu_guong";
    const p = moi(id);
    // lòng vòng: có điểm trong suốt nằm giữa hai điểm tóc cùng hàng
    for (const cx of [13, 23]) {
      expect(solid(p, cx, 5), `lòng vòng x=${cx}`).toBe(false);
      expect(solid(p, cx - 3, 5) && solid(p, cx + 3, 5)).toBe(true);
    }
    expect(dem(id, 0xb8842e, 25, 35, 12, 22)).toBeGreaterThanOrEqual(8); // vành đồng
    expect(dem(id, 0x9fc4cc, 27, 34, 14, 20)).toBeGreaterThanOrEqual(12); // mặt gương
    expect(dem(id, 0xeaf8fa, 27, 34, 14, 20)).toBeGreaterThanOrEqual(3); // vệt phản chiếu
    // răng lược: hàng có răng xen hàng không răng
    const rang = [25, 26, 27, 28, 29, 30, 31, 32, 33].map((y) => dem(id, 0xe0b070, 3, 6, y, y));
    expect(rang).toEqual([4, 0, 4, 0, 4, 0, 4, 0, 4]);
  });
});

// NPC nhiều khung CHỜ DUYỆT (#2864): thẻ `NPC-xx-DT` = dải 8 khung đứng thở + 8 khung theo nghề, khung gốc là hình đã duyệt.
type DongTacNpc = Record<string, { ma: string; goc?: number[] }>;
const DONG_TAC_URL = new URL("../scripts/npc-tu-lam/dong-tac-npc.mjs", import.meta.url).href;
const {
  NPC_DONG_TAC,
  NPC_DONG_TAC_CHO_DUYET,
  NPC_DONG_TAC_HAN_GIAO,
  NPC_DONG_TAC_DONG_PHU,
  NPC_DONG_TAC_SU_GIA,
  NPC_DONG_TAC_SA_O,
} = (await import(DONG_TAC_URL)) as Record<
  | "NPC_DONG_TAC"
  | "NPC_DONG_TAC_CHO_DUYET"
  | "NPC_DONG_TAC_HAN_GIAO"
  | "NPC_DONG_TAC_DONG_PHU"
  | "NPC_DONG_TAC_SU_GIA"
  | "NPC_DONG_TAC_SA_O",
  DongTacNpc
>;
const DONG_PHU_URL = new URL("../scripts/npc-tu-lam/dong-phu.mjs", import.meta.url).href;
const { NPC_DONG_PHU } = (await import(DONG_PHU_URL)) as {
  NPC_DONG_PHU: Record<string, { ma: string }>;
};
const SA_O_URL = new URL("../scripts/npc-tu-lam/sa-o.mjs", import.meta.url).href;
const { NPC_SA_O } = (await import(SA_O_URL)) as { NPC_SA_O: Record<string, { ma: string }> };
const SU_GIA_URL = new URL("../scripts/npc-tu-lam/su-gia.mjs", import.meta.url).href;
const { NPC_SU_GIA } = (await import(SU_GIA_URL)) as {
  NPC_SU_GIA: Record<string, { ma: string; muon: string }>;
};
const HAN_GIAO_URL = new URL("../scripts/npc-tu-lam/han-giao.mjs", import.meta.url).href;
const { NPC_HAN_GIAO } = (await import(HAN_GIAO_URL)) as {
  NPC_HAN_GIAO: Record<string, { ma: string }>;
};
const AN_GIA_URL = new URL("../scripts/npc-tu-lam/an-gia.mjs", import.meta.url).href;
const { NPC_CHO_DUYET } = (await import(AN_GIA_URL)) as {
  NPC_CHO_DUYET: Record<string, { ma: string }>;
};
describe("NPC nhiều khung (#2864)", () => {
  type The = { ma: string; w: number; h: number; dai: Img; goc: Img };
  const MA = Object.entries(NPC_DONG_TAC);
  const MA_CHO = Object.entries(NPC_DONG_TAC_CHO_DUYET);
  const MA_DONG_PHU = Object.entries(NPC_DONG_TAC_DONG_PHU);
  const MA_HAN_GIAO = Object.entries(NPC_DONG_TAC_HAN_GIAO);
  const MA_SU_GIA = Object.entries(NPC_DONG_TAC_SU_GIA);
  const MA_SA_O = Object.entries(NPC_DONG_TAC_SA_O);
  const MA_HET = [...MA, ...MA_CHO, ...MA_HAN_GIAO, ...MA_DONG_PHU, ...MA_SU_GIA, ...MA_SA_O];
  const manifest = () =>
    JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")).ma as Record<
      string,
      any
    >;
  const the = (ma: string): The => {
    const [w, h] = manifest()[ma].phuong_an[0].co_goc;
    const doc = (f: string) => decode(fs.readFileSync(path.join(outDir, ma, f)));
    return { ma, w, h, dai: doc("T.png"), goc: doc("hien-tai.png") };
  };
  const khung = (t: The, i: number): Img => {
    const data = new Uint8Array(t.w * t.h * 4);
    for (let y = 0; y < t.h; y++) {
      const o = (y * t.dai.w + i * t.w) * 4;
      data.set(t.dai.data.subarray(o, o + t.w * 4), y * t.w * 4);
    }
    return { w: t.w, h: t.h, data };
  };

  it("đủ mọi NPC đang dùng (trừ bảng cáo thị là đồ vật), thẻ khớp bản sinh trong repo", () => {
    expect(MA.map(([id, v]) => `${id} ${v.ma}`).sort()).toEqual(
      [...CASES, ...NGOAI_TRANG_CASES]
        .filter(([id]) => id !== "cao_thi")
        .map(([id, ma]) => `${id} ${ma}-DT`)
        .sort(),
    );
    const repo = JSON.parse(fs.readFileSync(path.join(REPO_TU_LAM, "manifest.json"), "utf-8")).ma;
    for (const [, { ma }] of MA) {
      expect(repo[ma], ma).toEqual(manifest()[ma]);
      for (const f of ["T.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(REPO_TU_LAM, ma, f))
            .equals(fs.readFileSync(path.join(outDir, ma, f))),
          `${ma}/${f}`,
        ).toBe(true);
    }
  });

  it.each(MA_HET)(
    "%s: hình hiện tại và khung đầu của cả hai động tác là hình đã duyệt",
    (id, v) => {
      const t = the(v.ma);
      expect(shaHien(t.goc)).toBe(shaHien(moi(id)));
      const [gx, gy] = v.goc ?? [0, 0];
      for (const i of [0, 8]) {
        const k = khung(t, i);
        // thợ rèn: ô rộng hơn vì có đe bên phải; so phần người (cột 0..33) với hình gốc
        const rong = v.goc ? 34 : 36;
        let lech = 0;
        for (let y = 0; y < 42; y++)
          for (let x = 0; x < rong; x++) {
            const a = ((y + gy!) * k.w + x + gx!) * 4;
            const b = (y * 36 + x) * 4;
            if (t.goc.data[b + 3] !== k.data[a + 3]) lech++;
            else if (k.data[a + 3] && [0, 1, 2].some((c) => t.goc.data[b + c] !== k.data[a + c]))
              lech++;
          }
        expect(lech, `${id} khung ${i}`).toBe(0);
      }
    },
  );

  it.each(MA_HET)("%s: khung nào cũng đứng đúng đường chân, đủ khung khác nhau", (id, v) => {
    const t = the(v.ma);
    const ks = Array.from({ length: 16 }, (_, i) => khung(t, i));
    // điểm thấp nhất của hai người này là ĐỒ CẦM nhấc lên được (mũi đao chống đất, tua đèn xách tay): che cột của món đó, chỉ đo bàn chân
    const che = { do_uy_uy_van: [15, 22], dam_ba: [0, 12] }[id];
    const day = (k: Img): number => {
      if (!che) return bottomRow(k);
      const data = k.data.slice();
      for (let y = 0; y < k.h; y++) data.fill(0, (y * k.w + che[0]!) * 4, (y * k.w + che[1]!) * 4);
      return bottomRow({ ...k, data });
    };
    const chan = day(ks[0]!);
    for (const [i, k] of ks.entries()) expect(day(k), `${id} khung ${i}`).toBe(chan);
    // đứng thở lặp lại vài khung (nhịp chậm); động tác theo nghề thì mỗi khung một tư thế
    expect(new Set(ks.slice(0, 8).map(shaHien)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(ks.slice(8).map(shaHien)).size).toBe(8);
  });

  it.each(MA_HET)("%s: không khung nào bị mép ô cắt mất hình", (id, v) => {
    const t = the(v.ma);
    for (let i = 0; i < 16; i++) {
      const k = khung(t, i);
      // chạm mép bằng màu KHÁC viền nghĩa là nét vẽ còn tiếp ra ngoài ô
      const cat: string[] = [];
      for (let y = 0; y < k.h; y++)
        for (let x = 0; x < k.w; x++)
          if (
            (x === 0 || y === 0 || x === k.w - 1 || y === k.h - 1) &&
            solid(k, x, y) &&
            hexAt(k, x, y) !== OUT
          )
            cat.push(`${x},${y}`);
      expect(cat, `${id} khung ${i}`).toEqual([]);
    }
  });

  it.each([
    ["NPC-03-DT", 0xdcb088],
    ["NPC-09-DT", 0xd9aa80],
    ["NPC-16-DT", 0xd8a880],
  ])("%s thợ rèn: cẳng tay trần bên trái còn nguyên ở mọi khung vung búa", (ma, mauDa) => {
    const t = the(ma);
    const da = (i: number) => {
      const k = khung(t, i);
      let n = 0;
      for (let y = 30; y <= 40; y++)
        for (let x = 8; x <= 14; x++) if (solid(k, x, y) && hexAt(k, x, y) === mauDa) n++;
      return n;
    };
    for (let i = 9; i < 16; i++) expect(da(i), `khung ${i}`).toBeGreaterThanOrEqual(da(8) - 2);
  });

  /** Ô bao + số điểm mang một trong các `mau` ở khung `i`, giới hạn cột [x0, x1]. */
  const vung = (ma: string, i: number, mau: number[], x0 = 0, x1 = 99) => {
    const k = khung(the(ma), i);
    const v = { n: 0, x0: 99, x1: -1, y0: 99, y1: -1 };
    for (let y = 0; y < k.h; y++)
      for (let x = Math.max(0, x0); x <= Math.min(k.w - 1, x1); x++)
        if (solid(k, x, y) && mau.includes(hexAt(k, x, y))) {
          v.n++;
          v.x0 = Math.min(v.x0, x);
          v.x1 = Math.max(v.x1, x);
          v.y0 = Math.min(v.y0, y);
          v.y1 = Math.max(v.y1, y);
        }
    return v;
  };
  const NGHE0 = 8; // khung đầu của động tác theo nghề

  it("NPC-21 xốc gánh: hai bó củi NẢY lên cùng nhau, bó và đòn không rời nhau", () => {
    const day = (f: number, trai: boolean) =>
      vung("NPC-21-DT", NGHE0 + f, [0x3d2a18], ...((trai ? [0, 7] : [28, 35]) as [number, number]));
    for (const trai of [true, false]) {
      expect(day(4, trai).y0).toBe(day(0, trai).y0 - 4);
      expect(day(1, trai).y0).toBe(day(0, trai).y0 + 1);
    }
  });

  it("NPC-22 dằn đao: đao nhấc khỏi đất rồi dằn xuống đúng chỗ cũ, bụi chỉ tung SAU khi chạm", () => {
    const luoi = (f: number) => vung("NPC-22-DT", NGHE0 + f, [0xffffff], 16, 16).y1;
    expect(luoi(3)).toBe(luoi(0) - 5);
    expect(luoi(5)).toBe(luoi(0));
    const bui = (f: number) => vung("NPC-22-DT", NGHE0 + f, [0xd8ccb0]).n;
    for (const f of [0, 1, 2, 3, 4]) expect(bui(f), `khung ${f}`).toBe(0);
    expect(bui(5)).toBeGreaterThanOrEqual(3);
  });

  it("NPC-23 giơ đèn: đèn tay trái đưa từ gối lên ngang ngực, hai đèn trên sào ở nguyên độ cao", () => {
    const den = (f: number, a: number, b: number) =>
      vung("NPC-23-DT", NGHE0 + f, [0xd42c24], a, b).y0;
    expect(den(4, 0, 11)).toBeLessThanOrEqual(den(0, 0, 11) - 9);
    for (let f = 0; f < 8; f++) expect(den(f, 26, 35), `khung ${f}`).toBe(den(0, 26, 35));
  });

  it("NPC-24 mài đao: đá mài trượt dọc lưỡi, tia lửa mạnh nhất ở cuối cú miết", () => {
    const da = (f: number) => vung("NPC-24-DT", NGHE0 + f, [0x4e5660]);
    expect(da(4).x1).toBeGreaterThanOrEqual(da(1).x1 + 6);
    expect(da(4).y0).toBeLessThan(da(1).y0);
    const tia = (f: number) => vung("NPC-24-DT", NGHE0 + f, [0xffe08a, 0xff9a3a, 0xfff6d0], 26).n;
    expect(tia(1)).toBe(0);
    expect(tia(4)).toBeGreaterThan(tia(2));
  });

  it("NPC-25 vung phất trần: chùm lông hất LÊN cao rồi quét sang phải trước người, về lại bên trái", () => {
    const long = (f: number) => vung("NPC-25-DT", NGHE0 + f, [0xf4f2fa]);
    expect(long(0).x1).toBeLessThan(12);
    expect(long(3).y0).toBeLessThan(long(0).y0 - 12);
    expect(long(4).x1).toBeGreaterThan(24);
    expect(long(7).x1).toBeLessThan(14);
    for (let f = 0; f < 8; f++) expect(long(f).n, `khung ${f}`).toBeGreaterThanOrEqual(12);
  });

  it("NPC-26 ghi sổ: nét mực trên trang phải hiện DẦN, viết xong mới nhỏ giọt mực", () => {
    const net = (f: number) => vung("NPC-26-DT", NGHE0 + f, [0x7c1420], 14, 18).n;
    expect(net(1)).toBe(0);
    expect(net(3)).toBeGreaterThan(net(1));
    expect(net(6)).toBeGreaterThan(net(3));
    const giot = (f: number) => vung("NPC-26-DT", NGHE0 + f, [0x7c1420], 22, 22);
    expect(giot(6).n).toBe(2);
    expect(giot(7).y0).toBeGreaterThan(giot(6).y0);
  });

  it("NPC-27 gõ búa: đầu búa giơ cao rồi chạm mặt đe đúng khung 4, lúc đó mới có tia lửa và ngọc bội sáng", () => {
    const bua = (f: number) => vung("NPC-27-DT", NGHE0 + f, [0x6e767f], 22);
    expect(bua(0).y1).toBeLessThan(20);
    expect(bua(4).y1).toBeGreaterThanOrEqual(26);
    const tia = (f: number) => vung("NPC-27-DT", NGHE0 + f, [0xff9a3a], 26).n;
    for (const f of [0, 1, 2, 3, 6, 7]) expect(tia(f), `khung ${f}`).toBe(0);
    expect(tia(4)).toBeGreaterThanOrEqual(1);
    const ngoc = (f: number) => vung("NPC-27-DT", NGHE0 + f, [0xff5648], 0, 9).n;
    expect(ngoc(3)).toBe(0);
    expect(ngoc(4)).toBeGreaterThan(8);
  });

  it("NPC-28 vận lửa ma: quầng trắng chạy từ chắn tay LÊN mũi kiếm, kiếm giơ cao dần", () => {
    const quang = (f: number) => {
      const k = khung(the("NPC-28-DT"), NGHE0 + f);
      // hàng có từ bốn điểm trắng liền trên lưỡi kiếm (cột 28..32)
      for (let y = 0; y < k.h; y++)
        if ([28, 29, 30, 31, 32].every((x) => solid(k, x, y) && hexAt(k, x, y) === 0xffffff))
          return y;
      return -1;
    };
    for (const f of [0, 1, 6, 7]) expect(quang(f), `khung ${f}`).toBe(-1);
    for (const f of [3, 4, 5]) expect(quang(f), `khung ${f}`).toBeLessThan(quang(f - 1) - 3);
    const chan = (f: number) => vung("NPC-28-DT", NGHE0 + f, [0x8a6a34], 26).y0;
    expect(chan(4)).toBe(chan(0) - 5);
  });

  it("NT-01 rũ lụa: tấm lụa kéo LÊN khỏi chồng vải tới ngang mặt rồi hạ về, chồng vải vẫn ở nguyên chỗ", () => {
    const lua = (f: number) => vung("NT-01-DT", NGHE0 + f, [0xe06a5a], 19).y0;
    expect(lua(4)).toBeLessThan(16);
    for (const f of [2, 3, 4]) expect(lua(f), `khung ${f}`).toBeLessThan(lua(f - 1) - 2);
    expect(lua(7)).toBeGreaterThan(22);
    const chong = (f: number) => vung("NT-01-DT", NGHE0 + f, [0x4a6fb0], 11, 18).y0;
    for (let f = 0; f < 8; f++) expect(chong(f), `khung ${f}`).toBe(chong(0));
  });

  it("NT-02 chải tóc: lược đưa lên mái tóc, hai nhát vuốt XUỐNG, gương loé sáng giữa chừng", () => {
    const luoc = (f: number) => vung("NT-02-DT", NGHE0 + f, [0xd09a58], 0, 12).y0;
    expect(luoc(2)).toBeLessThan(luoc(0) - 12);
    expect(luoc(4)).toBeGreaterThan(luoc(2) + 4);
    expect(luoc(5)).toBeLessThan(luoc(4));
    expect(luoc(6)).toBeGreaterThan(luoc(5) + 2);
    const loe = (f: number) => vung("NT-02-DT", NGHE0 + f, [0xffffff], 26).n;
    expect(loe(2)).toBe(0);
    expect(loe(4)).toBeGreaterThan(loe(3));
  });

  // ---------- NPC mới chờ duyệt (#2902) ----------
  it("NPC mới chờ duyệt: bảng hình, bảng động tác và danh sách ở đây khớp nhau", () => {
    expect(Object.entries(NPC_CHO_DUYET).map(([id, c]) => [id, c.ma])).toEqual(
      CHO_DUYET_CASES.map((c) => [...c]),
    );
    expect(MA_CHO.map(([id, v]) => [id, v.ma])).toEqual(
      CHO_DUYET_CASES.map(([id, ma]) => [id, `${ma}-DT`]),
    );
  });

  it.each(CHO_DUYET_CASES)(
    "%s: ĐÃ vào game (người dùng tick mục 106.1): khung `npc-<id>` trong atlas là bản TỰ LÀM; ô hiện tại của thẻ giữ hình TRƯỚC khi vào game, khác hẳn bản mới",
    (id, ma) => {
      const hienTai = decode(fs.readFileSync(path.join(outDir, ma, "hien-tai.png")));
      expect(shaHien(khungAtlas(id))).toBe(shaHien(moi(id)));
      expect(shaHien(khungAtlas(id))).not.toBe(shaHien(hienTai));
      expect(shaHien(moi(id))).not.toBe(shaHien(hienTai));
    },
  );

  it.each([
    ...CHO_DUYET_CASES,
    ...CHUA_VAO_GAME,
    ...SU_GIA_CASES.map(([id, ma]) => [id, ma] as const),
  ])(
    "%s: 36x42, đường chân ngang NPC-01, không chạm mép, viền mực, dáng khác mọi NPC khác",
    (id) => {
      const p = moi(id);
      expect([p.w, p.h]).toEqual([36, 42]);
      expect(Math.abs(bottomRow(p) - bottomRow(moi("truong_tran")))).toBeLessThanOrEqual(2);
      for (let y = 0; y < p.h; y++) expect(solid(p, 0, y) || solid(p, 35, y), `h${y}`).toBe(false);
      for (let x = 0; x < p.w; x++) expect(solid(p, x, 0) || solid(p, x, 41), `c${x}`).toBe(false);
      expect(count(p, OUT)).toBeGreaterThan(100);
      expect(tones(p)).toBeGreaterThanOrEqual(20);
      const a = maskOf(p);
      for (const [o] of [
        ...CASES,
        ...NGOAI_TRANG_CASES,
        ...CHO_DUYET_CASES,
        ...CHUA_VAO_GAME,
        ...SU_GIA_CASES,
      ]) {
        if (o === id) continue;
        const b = maskOf(moi(o));
        let d = 0;
        for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) d++;
        expect(d, `${id} / ${o}`).toBeGreaterThanOrEqual(40);
      }
    },
  );

  it.each(CHO_DUYET_CASES)("%s: hai thẻ khai đủ và khớp bản sinh trong repo", (id, ma) => {
    const repo = JSON.parse(fs.readFileSync(path.join(REPO_TU_LAM, "manifest.json"), "utf-8")).ma;
    const tinh = manifest()[ma];
    expect(tinh.nhom).toBe("NPC");
    expect(tinh.phuong_an).toHaveLength(1);
    expect(tinh.phuong_an[0]).toMatchObject({ chu: "T", co_goc: [36, 42], so_khung: 1 });
    expect(tinh.phuong_an[0].chu_thich.length).toBeLessThanOrEqual(200);
    expect(sha(decode(fs.readFileSync(path.join(outDir, ma, "T.png"))))).toBe(sha(moi(id)));
    for (const m of [ma, `${ma}-DT`]) {
      expect(repo[m], m).toEqual(manifest()[m]);
      for (const f of ["T.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(REPO_TU_LAM, m, f))
            .equals(fs.readFileSync(path.join(outDir, m, f))),
          `${m}/${f}`,
        ).toBe(true);
    }
  });

  it("NPC-29 khắc vạch: vồ giơ cao rồi đập xuống đuôi đục, vạch mới DÀI dần và ở lại", () => {
    const dau = (f: number) => vung("NPC-29-DT", NGHE0 + f, [0xc08a54]);
    expect(dau(2).y0).toBeLessThan(dau(4).y0 - 8);
    expect(dau(4).x0).toBeGreaterThan(18);
    const vach = [0, 1, 2, 3, 4, 5, 6, 7].map(
      (f) => vung("NPC-29-DT", NGHE0 + f, [0xfffbe6], 30, 30).n,
    );
    expect(vach).toEqual([0, 0, 0, 0, 1, 1, 3, 3]);
  });

  it("NPC-30 nghe đàn: tay phải đưa lên tai và giữ ở đó, lúc nghe thì nhắm mắt", () => {
    const da = (f: number) => vung("NPC-30-DT", NGHE0 + f, [0xedcfae], 26, 30).y0;
    expect(da(0)).toBeGreaterThan(24);
    for (const f of [3, 4, 5]) expect(da(f), `khung ${f}`).toBeLessThan(16);
    // mắt mở có hai đốm trắng ở hàng 13..14
    const mat = (f: number) => vung("NPC-30-DT", NGHE0 + f, [0xffffff], 14, 22).n;
    expect(mat(1)).toBeGreaterThan(mat(4));
  });

  it("NPC-31 giơ lửa hiệu: giỏ lửa nhấc lên cao dần, chân sào vẫn chạm đất, ngọn lửa bùng cao hơn", () => {
    const gio = (f: number) => vung("NPC-31-DT", NGHE0 + f, [0x7c8894], 26).y0;
    expect(gio(4)).toBe(gio(0) - 5);
    expect(gio(1)).toBe(gio(0) + 1);
    const lua = (f: number) => gio(f) - vung("NPC-31-DT", NGHE0 + f, [0xff8a2a], 26).y0;
    expect(lua(4)).toBeGreaterThan(lua(0));
    const chan = (f: number) => vung("NPC-31-DT", NGHE0 + f, [0x5c3d24, 0x94683e], 28).y1;
    for (let f = 1; f < 8; f++) expect(chan(f), `khung ${f}`).toBe(chan(0));
  });

  it("NPC-32 vuốt nắp bình: bàn tay đi ngang trên nắp sáp đỏ từ mép phải vào, bình không nhúc nhích", () => {
    const nap = (f: number) => vung("NPC-32-DT", NGHE0 + f, [0xc8322c, 0xf07a64, 0x8c1c20], 13, 22);
    expect(nap(0).n).toBeGreaterThan(nap(3).n);
    const day = (f: number) => vung("NPC-32-DT", NGHE0 + f, [0x4a7ab0]);
    for (let f = 1; f < 8; f++) expect(day(f), `khung ${f}`).toEqual(day(0));
    // tay đi từ mép phải vào: khung 2 mới chạm mép, khung 4 che nhiều nhất và tới nửa trái, khung 6 rút ra
    expect(nap(2).n).toBeGreaterThan(nap(4).n);
    expect(nap(6).n).toBeGreaterThan(nap(4).n);
    const trai = (f: number) =>
      vung("NPC-32-DT", NGHE0 + f, [0xc8322c, 0xf07a64, 0x8c1c20], 13, 17).n;
    expect(trai(4)).toBeLessThan(trai(2));
  });

  /** Số điểm BÁN TRONG (30 < alpha < 255) ở khung `i` trong ô cột [x0, x1], hàng [y0, y1]. */
  const mo = (ma: string, i: number, [x0, x1, y0, y1]: [number, number, number, number]) => {
    const k = khung(the(ma), i);
    let n = 0;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const a = k.data[(y * k.w + x) * 4 + 3]!;
        if (a > 30 && a < 255) n++;
      }
    return n;
  };

  it("NPC-33 dựng thuẫn: thuẫn lục giác lớn dần quanh tay trái rồi tan, rắn ngóc đầu lên theo", () => {
    // thuẫn phủ lên người nên đo số điểm khác khung tay không (khung 1) ở cột 3..22
    const goc = khung(the("NPC-33-DT"), NGHE0 + 1);
    const khac = (f: number) => {
      const k = khung(the("NPC-33-DT"), NGHE0 + f);
      let n = 0;
      for (let y = 17; y <= 35; y++)
        for (let x = 3; x <= 22; x++) {
          const o = (y * 36 + x) * 4;
          if ([0, 1, 2].some((c) => Math.abs(k.data[o + c]! - goc.data[o + c]!) > 12)) n++;
        }
      return n;
    };
    expect(khac(3)).toBeGreaterThan(khac(2) + 40);
    expect(khac(4)).toBeGreaterThan(khac(3) + 20);
    const ran = (f: number) => vung("NPC-33-DT", NGHE0 + f, [0x3aa66c], 0, 12).y0;
    expect(ran(4)).toBeLessThan(ran(1));
  });

  it("NPC-34 ngắm thành ảo: tay che ngang mày, thành hiện rõ dần bên phải rồi mờ đi, đứng thở thì không có", () => {
    const dam = (f: number) => {
      const k = khung(the("NPC-34-DT"), f);
      let s = 0;
      for (let y = 4; y <= 18; y++)
        for (let x = 34; x <= 48; x++) s += k.data[(y * k.w + x) * 4 + 3]!;
      return s;
    };
    for (let f = 0; f <= NGHE0 + 1; f++) expect(dam(f), `khung ${f}`).toBe(0);
    expect(dam(NGHE0 + 3)).toBeGreaterThan(dam(NGHE0 + 2));
    expect(dam(NGHE0 + 5)).toBeGreaterThan(dam(NGHE0 + 3));
    expect(dam(NGHE0 + 7)).toBeLessThan(dam(NGHE0 + 5) / 2);
    const tay = (f: number) => vung("NPC-34-DT", NGHE0 + f, [0xc8966c], 10, 13).y0;
    expect(tay(4)).toBeLessThan(14);
  });

  it("NPC-35 dò nước: que chúc xuống trước, rồi nước mới phụt, rồi sen mới nhú", () => {
    const que = (f: number) => vung("NPC-35-DT", NGHE0 + f, [0xf0d8a0], 26).y0;
    expect(que(4)).toBeGreaterThan(que(0) + 1);
    const nuoc = (f: number) => vung("NPC-35-DT", NGHE0 + f, [0x5ac8f0]).n;
    const sen = (f: number) => vung("NPC-35-DT", NGHE0 + f, [0xf08ab0]);
    expect([0, 1, 2, 3].map(nuoc)).toEqual([0, 0, 0, 0]);
    expect(nuoc(5)).toBeGreaterThan(0);
    expect(sen(4).n).toBe(0);
    expect(sen(6).y0).toBeLessThan(sen(5).y0);
  });

  it("NPC-36 thắp tháp: bốn tầng sáng lần lượt từ DƯỚI lên, tháp con nổi cao dần", () => {
    const den = (f: number) => vung("NPC-36-DT", NGHE0 + f, [0xfff2a0], 0, 12);
    expect([0, 1, 2, 3, 4, 5].map((f) => den(f).n)).toEqual([0, 0, 1, 2, 3, 4]);
    const dinh = (f: number) => vung("NPC-36-DT", NGHE0 + f, [0xc9a24a], 0, 9).y0;
    // so với đỉnh tháp: ô cửa sáng đầu tiên ở tầng đáy, tầng trên cùng sáng cuối
    expect([2, 3, 4, 5].map((f) => den(f).y0 - dinh(f))).toEqual([16, 12, 8, 4]);
    expect(dinh(5)).toBe(dinh(0) - 4);
    // hồn hoả tụ trên đỉnh tháp
    const tren = [0, 8, 1, 7] as [number, number, number, number];
    expect(mo("NPC-36-DT", NGHE0 + 5, tren)).toBeGreaterThan(mo("NPC-36-DT", NGHE0, tren));
  });

  it("NPC-37 khua chèo: lưỡi chèo ngả ra ngoài rồi thu về, vòng sóng chỉ có sau khi chèo đã xuống nước và lan rộng dần", () => {
    const luoi = (f: number) => vung("NPC-37-DT", NGHE0 + f, [0xb8865a], 24).x1;
    expect(luoi(3)).toBeGreaterThan(luoi(0) + 2);
    expect(luoi(7)).toBeLessThan(luoi(3));
    // mép phải ngoài cùng của sóng, hàng 34..41 (cột >= 34: ngoài bóng chân)
    const song = (f: number) => {
      const k = khung(the("NPC-37-DT"), NGHE0 + f);
      let x1 = 0;
      for (let y = 36; y < 42; y++)
        for (let x = 34; x < k.w; x++) {
          const a = k.data[(y * k.w + x) * 4 + 3]!;
          if (a > 30 && a < 255) x1 = Math.max(x1, x);
        }
      return x1;
    };
    expect([0, 1, 2].map(song)).toEqual([0, 0, 0]);
    expect(song(6)).toBeGreaterThan(song(3) + 2);
  });

  it("NPC-38 lần chuỗi: hạt sáng đi tiếp từng hạt theo vòng, nhấc tích trượng một lần giữa chừng", () => {
    const hat = (f: number) => vung("NPC-38-DT", NGHE0 + f, [0xffe060], 0, 16);
    for (let f = 0; f < 8; f++) expect(hat(f).n, `khung ${f}`).toBeGreaterThan(0);
    // từ đỉnh vòng (khung 0) xuống đáy (khung 6), rồi sang nửa trái (khung 7)
    expect(hat(6).y0).toBeGreaterThan(hat(0).y0 + 5);
    expect(hat(3).x0).toBeGreaterThan(hat(0).x0 + 2);
    expect(hat(7).x0).toBeLessThan(hat(5).x0);
    const truong = (f: number) => vung("NPC-38-DT", NGHE0 + f, [0xe8b83c], 24).y0;
    expect([0, 1, 2, 3, 4].map((f) => truong(f) - truong(0))).toEqual([0, -1, -3, -4, 0]);
    // chạm đất rồi vòng ngân mới lan ra quanh chân trượng
    const ngan = (f: number) => mo("NPC-38-DT", NGHE0 + f, [33, 35, 38, 45]);
    expect(ngan(5)).toBeGreaterThan(ngan(3));
  });

  it("NPC-39 giật câu: cần cong trĩu xuống trước, rồi cá mới lên khỏi mặt nước", () => {
    const ngon = (f: number) => vung("NPC-39-DT", NGHE0 + f, [0xc49c54], 29).y0;
    expect(ngon(3)).toBeGreaterThan(ngon(0) + 6);
    expect(ngon(5)).toBeLessThan(ngon(3));
    const ca = (f: number) => vung("NPC-39-DT", NGHE0 + f, [0xd8f4fc], 28);
    expect([0, 1, 2, 3].map((f) => ca(f).n)).toEqual([0, 0, 0, 0]);
    expect(ca(4).n).toBeGreaterThan(0);
    expect(ca(5).y0).toBeLessThan(ca(4).y0 - 3);
  });

  it("NPC-40 đọc bia: bốn hàng vạch sáng lần lượt từ trên xuống, đọc xong thì tắt", () => {
    const hang = (f: number) => vung("NPC-40-DT", NGHE0 + f, [0x9cfcd8], 0, 16);
    // số vạch mỗi hàng 5, 4, 3, 2
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((f) => hang(f).n)).toEqual([0, 0, 5, 9, 12, 14, 14, 0]);
    expect(hang(5).y0).toBe(hang(2).y0);
    expect(hang(5).y1).toBeGreaterThan(hang(2).y1 + 4);
  });

  it("NPC-41 rót dầu: lửa lụi dần lúc chờ, vòi bình tới miệng đèn mới có dòng dầu, rồi lửa bùng cao hơn trước", () => {
    const lua = (f: number) => vung("NPC-41-DT", NGHE0 + f, [0x2aa8e0, 0x8cf0ff], 26).n;
    expect(lua(3)).toBeLessThan(lua(0) - 3);
    expect(lua(6)).toBeGreaterThan(lua(0) + 10);
    const dau = (f: number) => vung("NPC-41-DT", NGHE0 + f, [0xffd87a], 24).n;
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((f) => dau(f) > 0)).toEqual(
      [3, 4].reduce((a, f) => ((a[f] = true), a), Array<boolean>(8).fill(false)),
    );
  });

  it("NPC-42 rèn băng: búa giơ cao rồi nện xuống đe bên phải, mảnh băng chỉ văng sau nhát nện", () => {
    const bua = (f: number) => vung("NPC-42-DT", NGHE0 + f, [0x6ab4dc, 0xb4e6fa], 20, 37);
    expect(bua(2).y0).toBeLessThan(bua(0).y0 - 5);
    const canBua = (f: number) => vung("NPC-42-DT", NGHE0 + f, [0x94683e], 20).x1;
    for (const f of [4, 6]) expect(canBua(f), `khung ${f}`).toBeGreaterThan(canBua(0) + 6);
    // mảnh băng: điểm sáng cao hơn hẳn mặt đe, bên phải đầu búa
    const manh = (f: number) => vung("NPC-42-DT", NGHE0 + f, [0xeafcff], 49).n;
    expect([0, 1, 2, 3].map(manh)).toEqual([0, 0, 0, 0]);
    expect(manh(5)).toBeGreaterThan(0);
  });

  it("NPC-43 hất nón: vành nón bên trái nhấc lên theo bàn tay, tảng tuyết trượt xuống dần", () => {
    const vanhTrai = (f: number) => vung("NPC-43-DT", NGHE0 + f, [0x6e5a2e], 3, 6).y0;
    expect(vanhTrai(4)).toBe(vanhTrai(0) - 3);
    const cuc = (f: number) => vung("NPC-43-DT", NGHE0 + f, [0xf8fcff], 26, 29);
    expect(cuc(3).n).toBe(0);
    expect(cuc(5).y1).toBeGreaterThan(cuc(4).y1);
    expect(cuc(6).y1).toBeGreaterThan(cuc(5).y1);
  });

  it("NPC-44 thắp đèn: đứng thở thì đèn tắt, lửa cao dần rồi lụi; nhắm mắt đúng lúc đèn sáng nhất", () => {
    const lua = (f: number) => vung("NPC-44-DT", f, [0xff9a3a], 2, 10).n;
    for (let f = 0; f <= NGHE0 + 1; f++) expect(lua(f), `khung ${f}`).toBe(0);
    expect(lua(NGHE0 + 3)).toBeGreaterThan(lua(NGHE0 + 2));
    expect(lua(NGHE0 + 5)).toBeGreaterThan(lua(NGHE0 + 3));
    expect(lua(NGHE0 + 7)).toBeLessThan(lua(NGHE0 + 5));
    const mat = (f: number) => vung("NPC-44-DT", NGHE0 + f, [0xffffff], 13, 21).n;
    expect(mat(5)).toBeLessThan(mat(4));
  });

  it("NPC-45 xoay thiên bàn: vành kinh tuyến hẹp rồi rộng theo góc quay, cầu nổi cao dần, sao trên bản đồ sáng thêm", () => {
    const rong = (f: number) => {
      const v = vung("NPC-45-DT", NGHE0 + f, [0xb08a34], 1, 15);
      return v.x1 - v.x0;
    };
    expect(rong(2)).toBeLessThan(rong(1));
    expect(rong(4)).toBeGreaterThan(rong(2) + 3);
    const cau = (f: number) => vung("NPC-45-DT", NGHE0 + f, [0xfff0b0], 8, 8).y1;
    expect(cau(4)).toBeLessThan(cau(0) - 2);
    const sao = (f: number) => vung("NPC-45-DT", NGHE0 + f, [0xffffff], 27).n;
    expect([0, 1, 2, 3, 4].map(sao)).toEqual([0, 1, 2, 3, 4]);
  });

  it("NPC-46 đếm thẻ: quạt gập hẳn lại rồi xoè thêm từng nấc tới đủ chín thẻ như lúc đầu", () => {
    const the46 = (f: number) => vung("NPC-46-DT", NGHE0 + f, [0xecd69a, 0x94703a], 17).n;
    expect(the46(1)).toBeLessThan(the46(0));
    expect(the46(2)).toBeLessThan(the46(1));
    expect(the46(3)).toBeLessThan(the46(2));
    expect(the46(4)).toBeGreaterThan(the46(3));
    expect(the46(5)).toBeGreaterThan(the46(4));
    expect(the46(6)).toBeGreaterThan(the46(5));
  });

  /** Ô bao một màu của động tác, bỏ các khung không có màu đó (`n` = 0). */
  const tam = [0, 1, 2, 3, 4, 5, 6, 7];

  it("NPC-47 hơ túi độc: ba lượt nhúng vào lửa, mỗi lượt túi nhạt độc đi một nấc màu", () => {
    const nac = [0x8a4ad0, 0xa85a9c, 0xc87848, 0xe0a83c];
    const tui = (f: number) => nac.map((c) => vung("NPC-47-DT", NGHE0 + f, [c], 27));
    const bac = tam.map((f) => tui(f).findIndex((v) => v.n > 3));
    expect(bac).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
    const y = tam.map((f) => tui(f)[bac[f]!]!.y0);
    for (const f of [1, 3, 5]) {
      expect(y[f]!, `nhúng ${f}`).toBeGreaterThan(y[f - 1]! + 3);
      expect(y[f]!, `nhấc ${f}`).toBeGreaterThan(y[f + 1]! + 3);
    }
  });

  it("NPC-48 tôi kiếm: nhấc kiếm lên, nhúng xuống thùng mới có hơi nước, rút ra thì đầu gãy đã nguội xanh", () => {
    const chan = (f: number) => vung("NPC-48-DT", NGHE0 + f, [0x8a94a0], 28).y0;
    expect(chan(2)).toBeLessThan(chan(0) - 4);
    expect(chan(4)).toBeGreaterThan(chan(2) + 8);
    const hoi = (f: number) => mo("NPC-48-DT", NGHE0 + f, [24, 35, 5, 30]);
    expect([0, 1, 2].map(hoi)).toEqual([0, 0, 0]);
    expect(hoi(5)).toBeGreaterThan(15);
    const xanh = (f: number) => vung("NPC-48-DT", NGHE0 + f, [0x5a9ac8], 28).n;
    expect(xanh(2)).toBe(0);
    expect(xanh(6)).toBeGreaterThan(5);
  });

  it("NPC-49 nâng kiếm chào: mũi kiếm từ dưới đất quay lên cạnh mũ, vệt sáng chạy từ chắn tay LÊN mũi", () => {
    const thep = (f: number) => vung("NPC-49-DT", NGHE0 + f, [0xf0f6fa], 14);
    expect(thep(0).y0).toBeGreaterThan(28);
    expect(thep(2).x1).toBeGreaterThan(thep(0).x1 + 12);
    expect(thep(4).y0).toBeLessThan(14);
    const vet = (f: number) => vung("NPC-49-DT", NGHE0 + f, [0x9ce8ff]);
    expect(tam.map((f) => vet(f).n > 0)).toEqual(tam.map((f) => f === 4 || f === 5));
    expect(vet(5).y0).toBeLessThan(vet(4).y0 - 6);
  });

  it("NPC-50 ghép kiếm: mảnh có chuôi tiến dần vào mảnh lưỡi, chỉ khi khớp mới sáng, rồi lại rời ra", () => {
    const chuoi = (f: number) => vung("NPC-50-DT", NGHE0 + f, [0xc9a24a], 0, 9).x0;
    expect(chuoi(3)).toBeGreaterThan(chuoi(0) + 2);
    expect(chuoi(7)).toBeLessThan(chuoi(3));
    const sang = (f: number) => vung("NPC-50-DT", NGHE0 + f, [0xdcfcff], 8, 24).n;
    expect(tam.map((f) => sang(f) > 0)).toEqual(tam.map((f) => f === 4 || f === 5));
  });

  it("NPC-51 quét cát: chổi quét từ phải sang trái, các hàng vạch trên bia hiện dần; hiện rõ thì nhắm mắt", () => {
    const choi = (f: number) => vung("NPC-51-DT", NGHE0 + f, [0xe4c47c], 12).x0;
    for (let f = 2; f <= 4; f++) expect(choi(f), `khung ${f}`).toBeLessThan(choi(f - 1));
    const vach = (f: number) => vung("NPC-51-DT", NGHE0 + f, [0xffe08a], 0, 10).n;
    expect([0, 1, 2].map(vach)).toEqual([0, 0, 0]);
    expect(vach(3)).toBeGreaterThan(0);
    expect(vach(4)).toBeGreaterThan(vach(3));
    expect(vach(5)).toBeGreaterThan(vach(4));
    const mat = (f: number) => vung("NPC-51-DT", NGHE0 + f, [0xffffff], 13, 21).n;
    expect(mat(5)).toBeLessThan(mat(4));
  });

  it("NPC-52 điểm danh: tay chỉ tới đâu lệnh bài sáng tới đó, đủ năm; lệnh thứ sáu không bao giờ sáng mà báo đỏ", () => {
    const sang = (f: number) => vung("NPC-52-DT", NGHE0 + f, [0xffe08a], 2, 14);
    expect(sang(0).n).toBe(0);
    expect(sang(3).n).toBeGreaterThan(sang(1).n);
    expect(sang(7).n).toBeGreaterThan(sang(3).n);
    // ô thứ sáu: hàng dưới, cột cuối
    for (const f of tam) {
      const k = khung(the("NPC-52-DT"), NGHE0 + f);
      for (let y = 29; y <= 33; y++) expect(hexAt(k, 11, y), `khung ${f}`).not.toBe(0xffe08a);
    }
    const thieu = (f: number) => vung("NPC-52-DT", NGHE0 + f, [0xc03030], 9, 15).n;
    expect(tam.map((f) => thieu(f) > 0)).toEqual(tam.map((f) => f >= 6));
  });

  it("NPC-53 phất cờ: lặng gió cờ rủ, phất lên cao bay sang phải rồi đổi sang trái; vệt cát tím chỉ có lúc phất", () => {
    const co = (f: number) => vung("NPC-53-DT", NGHE0 + f, [0xe8b838]);
    const rong = (f: number) => co(f).x1 - co(f).x0;
    expect(rong(2)).toBeGreaterThan(rong(0) + 3);
    expect(co(3).y0).toBeLessThan(co(0).y0 - 5);
    expect(co(4).x1).toBeLessThan(co(3).x1 - 6);
    const cat = (f: number) => mo("NPC-53-DT", NGHE0 + f, [34, 49, 28, 43]);
    expect(cat(0)).toBe(0);
    for (const f of [2, 3]) expect(cat(f), `khung ${f}`).toBeGreaterThan(3);
  });

  it("NPC-54 hồn nhập: nhắm mắt trước, cánh vàng xoè rộng dần hai bên, mở mắt ra là mắt vàng; rồi tan", () => {
    const mat = (f: number) => vung("NPC-54-DT", NGHE0 + f, [0xffd030], 24, 40).n;
    expect(tam.map((f) => mat(f) > 0)).toEqual(tam.map((f) => f >= 3 && f <= 6));
    const trai = (f: number) => mo("NPC-54-DT", NGHE0 + f, [0, 15, 0, 34]);
    const phai = (f: number) => mo("NPC-54-DT", NGHE0 + f, [48, 63, 0, 34]);
    expect(trai(0) + phai(0)).toBe(0);
    for (const ben of [trai, phai]) {
      expect(ben(3)).toBeGreaterThan(ben(2));
      expect(ben(4)).toBeGreaterThan(ben(3) + 40);
      expect(ben(7)).toBeLessThan(ben(4) / 4);
    }
  });

  it("NPC-55 đào cát: lưỡi xẻng cắm xuống rồi hất lên, cát văng cao nhất lúc hất, đống cát cao thêm", () => {
    const xeng = (f: number) => vung("NPC-55-DT", NGHE0 + f, [0x8a949e], 24);
    expect(xeng(2).y1).toBeGreaterThan(xeng(5).y1 + 8);
    const cat = (f: number) => vung("NPC-55-DT", NGHE0 + f, [0xf4dca0, 0xd0ac68], 35);
    expect(cat(1).n).toBe(0);
    expect(cat(5).y0).toBeLessThan(cat(4).y0 - 4);
    const dong = (f: number) => vung("NPC-55-DT", NGHE0 + f, [0xecd090], 25, 34).y0;
    expect(dong(5)).toBeLessThan(dong(1));
  });

  it("NPC-56 dốc bầu: bầu giơ cao trên mặt, chỉ có MỘT giọt rơi xuống miệng", () => {
    const bau = (f: number) => vung("NPC-56-DT", NGHE0 + f, [0xc88a50], 20).y0;
    expect(bau(4)).toBeLessThan(bau(0) - 18);
    const giot = (f: number) => vung("NPC-56-DT", NGHE0 + f, [0x5ac8f0]);
    expect(tam.map((f) => giot(f).n)).toEqual([0, 0, 0, 0, 1, 1, 0, 0]);
    expect(giot(5).y0).toBeGreaterThan(giot(4).y0);
  });

  it("NPC-57 đuôi khắc bia: chóp đuôi vươn qua vai cắm xuống bia, mỗi nhát sâu thêm một hàng vạch sáng", () => {
    const chop = (f: number) => vung("NPC-57-DT", NGHE0 + f, [0x6a3a5c]).y1;
    expect(chop(3)).toBeGreaterThan(chop(0) + 10);
    expect(chop(5)).toBeGreaterThan(chop(3) + 3);
    const vach = (f: number) => vung("NPC-57-DT", NGHE0 + f, [0xffc060], 24).n;
    expect([0, 1, 2].map(vach)).toEqual([0, 0, 0]);
    for (const f of [3, 4, 5]) expect(vach(f), `khung ${f}`).toBeGreaterThan(vach(f - 1));
  });

  it("NPC-58 soi đèn: đèn trăng giơ cao dần, đuôi cáo chỉ hiện trong ánh đèn và rõ nhất lúc đèn cao nhất", () => {
    const den = (f: number) => vung("NPC-58-DT", NGHE0 + f, [0xd4daf2], 25).y0;
    expect(den(5)).toBeLessThan(den(0) - 3);
    const dam = (f: number) => {
      const k = khung(the("NPC-58-DT"), NGHE0 + f);
      let s = 0;
      for (let y = 18; y < 45; y++)
        for (let x = 42; x < 53; x++) s += k.data[(y * k.w + x) * 4 + 3]!;
      return s;
    };
    expect([0, 1, 2, 7].map(dam)).toEqual([0, 0, 0, 0]);
    for (const f of [3, 4, 5]) expect(dam(f), `khung ${f}`).toBeGreaterThan(dam(f - 1));
    expect(dam(6)).toBeLessThan(dam(5));
    // khung đuôi mờ nhất (3 và 6) vẫn đủ đục để ra đuôi có lông, và luôn có chóp trắng
    for (const f of [3, 4, 5, 6]) {
      const k = khung(the("NPC-58-DT"), NGHE0 + f);
      const A: number[] = [];
      let chop = 0;
      for (let y = 18; y < 42; y++)
        for (let x = 38; x < 53; x++) {
          const i = (y * k.w + x) * 4;
          if (k.data[i + 3]! > 90) A.push(k.data[i + 3]!);
          if (k.data[i + 3]! > 150 && Math.min(k.data[i]!, k.data[i + 1]!, k.data[i + 2]!) > 240)
            chop++;
        }
      expect(A.reduce((p, q) => p + q, 0) / A.length, `độ đục khung ${f}`).toBeGreaterThan(170);
      expect(chop, `chóp trắng khung ${f}`).toBeGreaterThan(12);
    }
  });

  it("NPC-59 rót trà: ấm đưa từ bên hông vào trước ngực, có dòng trà khi nghiêng, sau đó chén mới có trà", () => {
    const am = (f: number) => vung("NPC-59-DT", NGHE0 + f, [0x9ae0d8]);
    expect(am(4).x1).toBeLessThan(am(0).x0);
    const trao = (f: number) => vung("NPC-59-DT", NGHE0 + f, [0xd89a3c]).n;
    expect(tam.map((f) => trao(f) > 0)).toEqual(tam.map((f) => f >= 3 && f <= 5));
    const tra = (f: number) => vung("NPC-59-DT", NGHE0 + f, [0xb87a2c], 5, 14).n;
    expect(tam.map((f) => tra(f) > 0)).toEqual(tam.map((f) => f >= 4));
    // hơi trà bốc bên trái mặt: chỉ có từ lúc chén có trà, cao dần tới khung 6
    const hoi = (f: number) => {
      const k = khung(the("NPC-59-DT"), NGHE0 + f);
      let n = 0;
      for (let y = 4; y < 27; y++)
        for (let x = 0; x < 8; x++) {
          const i = (y * k.w + x) * 4;
          if (k.data[i + 3]! > 130 && Math.min(k.data[i]!, k.data[i + 1]!, k.data[i + 2]!) > 235)
            n++;
        }
      return n;
    };
    expect(tam.map((f) => hoi(f) > 5)).toEqual(tam.map((f) => f >= 4));
    expect(hoi(5)).toBeGreaterThan(hoi(4) + 5);
    expect(hoi(6)).toBeGreaterThan(hoi(5) + 5);
    // dòng trà đủ to để thấy ở cỡ thật
    for (const f of [3, 4, 5])
      expect(
        vung("NPC-59-DT", NGHE0 + f, [0xd89a3c, 0xffe8a0]).n,
        `dòng trà khung ${f}`,
      ).toBeGreaterThan(12);
  });

  it("NPC-60 đè rắn: rắn bò tới, chạc hạ từ trên cao xuống đúng con rắn, nhấc nó khỏi đất rồi hất đi", () => {
    const ran = (f: number) => vung("NPC-60-DT", NGHE0 + f, [0x3f9a58], 34);
    expect(tam.map((f) => ran(f).n > 0)).toEqual(tam.map((f) => f >= 1 && f <= 6));
    const rang = (f: number) => vung("NPC-60-DT", NGHE0 + f, [0xd4dce4]);
    expect(rang(0).y0).toBeLessThan(12);
    for (const f of [4, 5]) {
      expect(rang(f).y1, `khung ${f}`).toBeGreaterThan(ran(f).y0);
      expect(rang(f).x1, `khung ${f}`).toBeGreaterThan(ran(f).x0);
    }
    expect(ran(6).y1).toBeLessThan(ran(5).y1 - 3);
  });

  it("NPC-61 dâng hương: vái hai lượt (nén hương hạ theo), rồi ba nén chuyển từ tay phải sang cắm trong lư bên trái", () => {
    const lua = (f: number) => vung("NPC-61-DT", NGHE0 + f, [0xff7a3a]);
    for (const f of [2, 4]) expect(lua(f).y0, `vái ${f}`).toBeGreaterThan(lua(f - 1).y0 + 2);
    for (const f of [0, 1, 2, 3, 4]) expect(lua(f).x0, `khung ${f}`).toBeGreaterThan(20);
    for (const f of [6, 7]) {
      expect(lua(f).n, `khung ${f}`).toBeGreaterThan(1);
      expect(lua(f).x1, `khung ${f}`).toBeLessThan(12);
    }
  });

  it("NPC-62 đỡ đá: đá bay lại gần, khiên giơ lên kịp trước, trúng khiên thì đá dội ngược ra xa", () => {
    const khien = (f: number) => vung("NPC-62-DT", NGHE0 + f, [0xb8442c], 22).y0;
    expect(khien(3)).toBeLessThan(khien(0) - 7);
    const da = (f: number) => vung("NPC-62-DT", NGHE0 + f, [0x7c8078], 30);
    expect(da(0).n).toBe(0);
    for (const f of [2, 3, 4]) expect(da(f).x1, `khung ${f}`).toBeLessThan(da(f - 1).x1);
    expect(da(5).x1).toBeGreaterThan(da(4).x1 + 2);
    expect(da(7).y0).toBeGreaterThan(da(5).y0 + 12);
  });

  it("NPC-63 chép kinh: các hàng mực thêm dần, vượn con ló lên SAU đó, nhắc xong mới có gạch son", () => {
    const net = (f: number) => vung("NPC-63-DT", NGHE0 + f, [0x3a3028], 4, 10).n;
    expect(net(3)).toBeGreaterThan(net(0));
    expect(net(5)).toBeGreaterThan(net(3));
    const vuon = (f: number) => vung("NPC-63-DT", NGHE0 + f, [0xf0c8a0], 27);
    expect(tam.map((f) => vuon(f).n > 0)).toEqual(tam.map((f) => f >= 3));
    expect(vuon(4).y0).toBeLessThan(vuon(3).y0 - 3);
    const son = (f: number) => vung("NPC-63-DT", NGHE0 + f, [0xd8303a], 3, 10).n;
    expect([0, 1, 2, 3, 4, 5].map(son)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(son(7)).toBeGreaterThan(son(6));
  });

  it("NPC-64 thề trên đá: tay từ ngực giơ cao rồi đóng xuống, lúc chạm đá dấu chân gấu mới sáng", () => {
    const sang = (f: number, c: number) => vung("NPC-64-DT", NGHE0 + f, [c], 23, 33).n;
    for (const f of [0, 1, 2, 3]) {
      expect(sang(f, 0x3c4248), `khung ${f}`).toBeGreaterThan(6);
      expect(sang(f, 0xffb040) + sang(f, 0xffe890), `khung ${f}`).toBe(0);
    }
    expect(sang(4, 0xffb040)).toBeGreaterThan(8);
    expect(sang(5, 0xffe890)).toBeGreaterThan(8);
    expect(sang(7, 0xffe890) + sang(7, 0xffb040)).toBe(0);
    const tay = (f: number) => vung("NPC-64-DT", NGHE0 + f, [0xd4a478], 26, 33).y0;
    expect(tay(3)).toBeLessThan(12);
    expect(tay(4)).toBeGreaterThan(tay(3) + 10);
  });

  it("NPC-65 lật sổ: tờ giấy đi từ trang phải sang trang trái, lật xong mới gạch son dài dần", () => {
    const phai = (f: number) => vung("NPC-65-DT", NGHE0 + f, [0xfff8e4]).n;
    const trai = (f: number) => vung("NPC-65-DT", NGHE0 + f, [0xdccca0]);
    expect(tam.map((f) => phai(f) > 0)).toEqual(tam.map((f) => f === 1 || f === 2));
    expect(tam.map((f) => trai(f).n > 0)).toEqual(tam.map((f) => f === 3));
    expect(trai(3).x1).toBeLessThanOrEqual(18);
    const gach = (f: number) => vung("NPC-65-DT", NGHE0 + f, [0xe0202c], 19, 26).n;
    expect([0, 1, 2, 3].map(gach)).toEqual([0, 0, 0, 0]);
    expect(gach(4)).toBeGreaterThan(0);
    expect(gach(6)).toBeGreaterThan(gach(4) + 2);
  });

  it("NPC-66 bổ đại đao: đao vắt ra sau, giơ thẳng lên cao rồi bổ xuống bên phải; vệt quét chỉ có lúc bổ, chạm đất mới có bụi", () => {
    const luoi = (f: number) => vung("NPC-66-DT", NGHE0 + f, [0xf4f8fc]);
    expect(luoi(2).x1).toBeLessThan(luoi(0).x0);
    expect(luoi(3).y0).toBeLessThan(luoi(0).y0 - 5);
    expect(luoi(5).y0).toBeGreaterThan(luoi(3).y0 + 25);
    expect(luoi(5).x1).toBeGreaterThan(luoi(0).x1 + 15);
    const quet = (f: number) => mo("NPC-66-DT", NGHE0 + f, [36, 63, 0, 38]);
    expect(tam.map((f) => quet(f) > 15)).toEqual(tam.map((f) => f === 4 || f === 5));
    const bui = (f: number) => vung("NPC-66-DT", NGHE0 + f, [0xf4e0b0, 0xd8b078], 45).n;
    expect(tam.map((f) => bui(f) > 0)).toEqual(tam.map((f) => f === 5 || f === 6));
  });

  it("NPC-67 cạo da hổ: dao miết từ trên xuống hai lượt, vệt cạo sạch dài thêm từng lượt và ở lại", () => {
    const sach = (f: number) => vung("NPC-67-DT", NGHE0 + f, [0xf8e0b8], 28, 29);
    expect([0, 1].map((f) => sach(f).n)).toEqual([0, 0]);
    expect(sach(3).y1).toBeGreaterThan(sach(2).y1 + 2);
    expect(sach(6).y1).toBeGreaterThan(sach(3).y1 + 3);
    expect(sach(7).y1).toBe(sach(6).y1);
    const dao = (f: number) => vung("NPC-67-DT", NGHE0 + f, [0xe4ecf2], 23).y0;
    for (const f of [3, 6]) expect(dao(f), `miết ${f}`).toBeGreaterThan(dao(f - 1) + 3);
    expect(dao(4)).toBeLessThan(dao(3) - 4);
  });

  // ---------- ba sứ giả tông môn (#3853), chờ duyệt ----------
  it("ba sứ giả: các bảng khớp danh sách ở đây, KHÔNG lẫn vào bảng dựng atlas; game vẫn dùng khung mượn", () => {
    expect(Object.entries(NPC_SU_GIA).map(([id, c]) => [id, c.ma, c.muon])).toEqual(
      SU_GIA_CASES.map((c) => [...c]),
    );
    expect(MA_SU_GIA.map(([id, v]) => [id, v.ma])).toEqual(
      SU_GIA_CASES.map(([id, ma]) => [id, `${ma}-DT`]),
    );
    for (const [id, , muon] of SU_GIA_CASES) {
      expect(NPC_CHO_DUYET, id).not.toHaveProperty(id);
      expect(NPC_DONG_TAC_CHO_DUYET, id).not.toHaveProperty(id);
      expect(shaHien(khungAtlas(id)), id).toBe(shaHien(khungAtlas(muon)));
      expect(shaHien(khungAtlas(id)), id).not.toBe(shaHien(moi(id)));
    }
  });

  it.each(SU_GIA_CASES)("%s: hai thẻ khai đủ và khớp bản sinh trong repo", (id, ma) => {
    const repo = JSON.parse(fs.readFileSync(path.join(REPO_TU_LAM, "manifest.json"), "utf-8")).ma;
    const tinh = manifest()[ma];
    expect(tinh.hien_tai.chu_thich).toContain("mượn");
    expect(tinh.phuong_an[0].chu_thich.length).toBeLessThanOrEqual(200);
    expect(sha(decode(fs.readFileSync(path.join(outDir, ma, "T.png"))))).toBe(sha(moi(id)));
    for (const m of [ma, `${ma}-DT`]) {
      expect(repo[m], m).toEqual(manifest()[m]);
      for (const f of ["T.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(REPO_TU_LAM, m, f))
            .equals(fs.readFileSync(path.join(outDir, m, f))),
          `${m}/${f}`,
        ).toBe(true);
    }
  });

  it("NPC-74 dộng trượng: đầu trượng nhấc lên rồi giáng xuống, chạm đất mới bật cánh sen và sen lan xa dần", () => {
    // chóp trượng: hàng vàng cao nhất ở cột trượng (x = 28 của khung gốc, ô lệch 10)
    const chop = (f: number) => vung("NPC-74-DT", NGHE0 + f, [0xe0b040], 38).y0;
    expect(chop(3)).toBeLessThan(chop(0) - 5);
    expect(chop(4)).toBe(chop(0));
    const xa = (f: number) => vung("NPC-74-DT", NGHE0 + f, [0xfff0a8], 42).x1;
    for (const f of [5, 6]) expect(xa(f), `sen ${f}`).toBeGreaterThan(xa(f - 1));
  });

  it("NPC-75 rạch mây: mây liền một cụm tới lúc kiếm chém, sau đó tách đôi và trôi xa nhau", () => {
    const may = (f: number) => vung("NPC-75-DT", NGHE0 + f, [0xf4faff], 30);
    const rong = (f: number) => may(f).x1 - may(f).x0;
    expect(rong(3)).toBe(rong(2));
    // khung 4: lưỡi kiếm đang che nửa mây trái nên chỉ đo nửa phải
    expect(may(4).x1).toBeGreaterThan(may(3).x1);
    expect(may(5).x1).toBeGreaterThan(may(4).x1);
    expect(rong(5)).toBeGreaterThan(rong(3) + 5);
  });

  it("NPC-75 vết kiếm: liền nét từ trên xuống, không bị viền mực cắt vằn", () => {
    const k = khung(the("NPC-75-DT"), NGHE0 + 5);
    for (let y = 12; y <= 26; y++) {
      const x = 1 + Math.round(50 - (y - 8) * 0.54);
      for (const c of [x - 1, x]) expect(hexAt(k, c, y), `${c},${y}`).toBe(0xffffff);
      for (const c of [x - 2, x + 1]) expect(hexAt(k, c, y), `${c},${y}`).not.toBe(OUT);
    }
  });

  it("NPC-76 phẩy quạt: hạc lửa chỉ bay ra sau cú phẩy, mỗi khung một xa và cuối cùng bay lên", () => {
    const hac = (f: number) => vung("NPC-76-DT", NGHE0 + f, [0xffc850], 38);
    for (const f of [0, 1, 2, 3, 7]) expect(hac(f).n, `khung ${f}`).toBe(0);
    for (const f of [5, 6]) expect(hac(f).x1, `khung ${f}`).toBeGreaterThan(hac(f - 1).x1);
    expect(hac(6).y0).toBeLessThan(hac(4).y0 - 5);
  });

  // ---------- trại Hàn Giao Lĩnh (#3426) và động phủ (#3496), chờ duyệt ----------
  it("Hàn Giao Lĩnh, động phủ, Sa Ổ Trạm: các bảng khớp danh sách ở đây, KHÔNG lẫn vào bảng dựng atlas, atlas và gói NPC động không có hình của họ", () => {
    const cap = (b: Record<string, { ma: string }>) =>
      Object.entries(b).map(([id, c]) => [id, c.ma]);
    expect(cap(NPC_HAN_GIAO)).toEqual(HAN_GIAO_CASES.map((c) => [...c]));
    expect(cap(NPC_DONG_PHU)).toEqual(DONG_PHU_CASES.map((c) => [...c]));
    expect(MA_DONG_PHU.map(([id, v]) => [id, v.ma])).toEqual(
      DONG_PHU_CASES.map(([id, ma]) => [id, `${ma}-DT`]),
    );
    expect(cap(NPC_SA_O)).toEqual(SA_O_CASES.map((c) => [...c]));
    expect(MA_SA_O.map(([id, v]) => [id, v.ma])).toEqual(
      SA_O_CASES.map(([id, ma]) => [id, `${ma}-DT`]),
    );
    expect(MA_HAN_GIAO.map(([id, v]) => [id, v.ma])).toEqual(
      HAN_GIAO_CASES.map(([id, ma]) => [id, `${ma}-DT`]),
    );
    const at = fs.readFileSync(path.join(ASSETS, "atlas.json"), "utf-8");
    for (const [id] of CHUA_VAO_GAME) {
      expect(NPC_CHO_DUYET, id).not.toHaveProperty(id);
      expect(NPC_DONG_TAC_CHO_DUYET, id).not.toHaveProperty(id);
      expect(at).not.toContain(`npc-${id}`);
    }
  });

  it.each(CHUA_VAO_GAME)(
    "%s: thẻ một khung không khai hình hiện tại (chưa có trong game), thẻ nhiều khung đủ, khớp bản sinh trong repo",
    (id, ma) => {
      const repo = JSON.parse(fs.readFileSync(path.join(REPO_TU_LAM, "manifest.json"), "utf-8")).ma;
      const [tinh, dong] = [manifest()[ma], manifest()[`${ma}-DT`]];
      expect(tinh.hien_tai).toBeUndefined();
      expect(tinh.phuong_an[0]).toMatchObject({ chu: "T", co_goc: [36, 42], so_khung: 1 });
      expect(tinh.phuong_an[0].chu_thich.length).toBeLessThanOrEqual(200);
      expect(dong.phuong_an[0].so_khung).toBe(16);
      expect(sha(decode(fs.readFileSync(path.join(outDir, ma, "T.png"))))).toBe(sha(moi(id)));
      for (const [m, tep] of [
        [ma, ["T.png"]],
        [`${ma}-DT`, ["T.png", "hien-tai.png"]],
      ] as const) {
        expect(repo[m], m).toEqual(manifest()[m]);
        for (const f of tep)
          expect(
            fs
              .readFileSync(path.join(REPO_TU_LAM, m, f))
              .equals(fs.readFileSync(path.join(outDir, m, f))),
            `${m}/${f}`,
          ).toBe(true);
      }
    },
  );

  it("NPC-68 gõ trượng: trượng nhấc cao rồi nện xuống; vảy rồng rực và vòng băng chỉ toả SAU khi chạm đất", () => {
    const dinh = (f: number) => vung("NPC-68-DT", NGHE0 + f, [0xf0e6cc], 27).y0;
    expect(dinh(3)).toBeLessThan(dinh(0) - 4);
    expect(dinh(4)).toBe(dinh(0));
    const ruc = (f: number) => vung("NPC-68-DT", NGHE0 + f, [0xb4f4ff], 27).n;
    expect(tam.map((f) => ruc(f) > 0)).toEqual(tam.map((f) => f >= 4 && f <= 6));
    // vòng băng lan ra ngoài bóng chân: đo phần bên phải trượng
    const vong = (f: number) => mo("NPC-68-DT", NGHE0 + f, [36, 49, 34, 47]);
    expect(tam.map((f) => vong(f) > 0)).toEqual(tam.map((f) => f >= 5));
  });

  it("NPC-69 phóng lao: co tay kéo mũi lao về, phóng vọt sang phải rồi giật dây thu về; tua đỏ đung đưa cả lúc đứng thở", () => {
    const mui = (f: number) => vung("NPC-69-DT", NGHE0 + f, [0xffffff], 27).x1;
    expect(mui(4)).toBeGreaterThan(mui(3) + 15);
    expect(mui(5)).toBeGreaterThan(mui(4));
    expect(mui(6)).toBeLessThan(mui(5) - 5);
    expect(mui(7)).toBeLessThan(mui(6) - 10);
    // chót tua đỏ dưới mũi lao: lay trọn một nhịp trái phải, không đứng yên
    const tua = (f: number) => {
      const k = khung(the("NPC-69-DT"), f);
      const o: string[] = [];
      for (let y = 0; y < 24; y++)
        for (let x = 24; x < 40; x++)
          if (solid(k, x, y) && [0xc83c34, 0x8a2420].includes(hexAt(k, x, y))) o.push(`${x},${y}`);
      expect(o.length, `khung ${f}`).toBeGreaterThan(8);
      return o.join(" ");
    };
    expect(new Set(tam.map(tua)).size).toBeGreaterThanOrEqual(3);
  });

  it("NPC-70 khóc ra ngọc: gạt lệ, giọt lệ rơi thấp dần rồi mới có thêm viên ngọc trên tay", () => {
    const ngoc = (f: number) => vung("NPC-70-DT", NGHE0 + f, [0x2f6fe0]).n;
    for (const f of [1, 3, 4]) expect(ngoc(f), `khung ${f}`).toBeLessThanOrEqual(ngoc(0));
    for (const f of [5, 6, 7]) expect(ngoc(f), `khung ${f}`).toBeGreaterThan(ngoc(0) + 3);
    const le = (f: number) => vung("NPC-70-DT", NGHE0 + f, [0x4ab4f4]);
    expect(tam.map((f) => le(f).n > 0)).toEqual(tam.map((f) => f === 3 || f === 4));
    expect(le(4).y0).toBeGreaterThan(le(3).y0 + 2);
  });

  it("NPC-73 đã tháo xích: không còn cùm sắt trên tay hay cọc, cùm nằm dưới đất ở mọi khung; dâng châu lên cao rồi hạ xuống", () => {
    // màu cọc và mắt xích sáng, phần từ thắt lưng trở lên
    const sat = (ma: string, i: number) => {
      const k = khung(the(ma), i);
      let n = 0;
      for (let y = 0; y < 33; y++)
        for (let x = 0; x < k.w; x++)
          if (solid(k, x, y) && [0x4a545e, 0x94a2ae, 0x3a444e, 0x8492a0].includes(hexAt(k, x, y)))
            n++;
      return n;
    };
    expect(sat("NPC-70-DT", 0)).toBeGreaterThan(20);
    for (let i = 0; i < 16; i++) {
      expect(sat("NPC-73-DT", i), `khung ${i}`).toBe(0);
      expect(vung("NPC-73-DT", i, [0x4a545e], 28).n, `cùm ở khung ${i}`).toBeGreaterThan(2);
    }
    const chau = (f: number) => vung("NPC-73-DT", NGHE0 + f, [0x6fb4f0]);
    for (const f of tam) expect(chau(f).n, `khung ${f}`).toBeGreaterThan(3);
    expect(chau(4).y0).toBeLessThan(chau(0).y0 - 10);
    expect(chau(7).y0).toBeGreaterThan(chau(4).y0 + 6);
  });

  it("NPC-71 cân ngọc: viên ngọc rơi vào đĩa thì đĩa hạ xuống, dời quả cân ra ngoài thì đĩa lên lại", () => {
    const dia = (f: number) => vung("NPC-71-DT", NGHE0 + f, [0xf4d888], 27).y0;
    expect(dia(4)).toBeGreaterThan(dia(2));
    expect(dia(6)).toBeLessThan(dia(4) - 1);
    const qua = (f: number) => vung("NPC-71-DT", NGHE0 + f, [0x3e4852], 12, 24).x0;
    expect(qua(6)).toBeLessThan(qua(3));
    const ngoc = (f: number) => vung("NPC-71-DT", NGHE0 + f, [0x2f6fe0], 24).n;
    expect(ngoc(7)).toBeGreaterThan(ngoc(0));
  });

  it("NPC-72 mở cửa đá: lệnh bài giơ cao rồi cửa mới hiện, lòng cửa rộng dần tới hết cỡ rồi khép; lúc đứng thở không có cửa", () => {
    const DT = "NPC-72-DT";
    // cửa đứng ở phần ô bên phải người (cột 38 trở đi)
    const da = (i: number) => vung(DT, i, [0x8b9198], 38).n;
    expect(tam.map((f) => da(f))).toEqual(tam.map(() => 0));
    expect(tam.map((f) => da(NGHE0 + f) > 0)).toEqual(tam.map((f) => f >= 3 && f <= 6));
    const net = (f: number) => mo(DT, NGHE0 + f, [46, 61, 14, 43]);
    expect(tam.map((f) => net(f) > 0)).toEqual(tam.map((f) => f === 2 || f === 7));
    const long = (f: number) => vung(DT, NGHE0 + f, [0xfff2b8], 38).n;
    expect(long(3)).toBe(0);
    expect(long(4)).toBeGreaterThan(20);
    expect(long(5)).toBeGreaterThan(long(4) * 2);
    expect(long(6)).toBeGreaterThan(0);
    expect(long(6)).toBeLessThan(long(5));
    // lệnh bài ngọc (bên phải mũ và mặt)
    const bai = (f: number) => vung(DT, NGHE0 + f, [0x5fd0a4], 27, 37).y0;
    expect(bai(3)).toBeLessThan(bai(0) - 8);
    expect(bai(7)).toBeGreaterThan(bai(5) + 5);
  });

  it("NPC-77 lắc chuông: hai chuông văng qua văng lại, chuột cát trong gùi nhô lên nghe rồi thụt xuống; đứng thở không thấy chuột", () => {
    const DT = "NPC-77-DT";
    const chuong = (f: number) => vung(DT, NGHE0 + f, [0xe0b040], 30);
    for (const f of [3, 5]) {
      expect(chuong(f).x0, `khung ${f}`).toBeLessThan(chuong(f - 1).x0);
      expect(chuong(f - 1).y0, `khung ${f - 1}`).toBeLessThan(chuong(0).y0);
    }
    const chuot = (i: number) => vung(DT, i, [0xc8a078], 0, 14);
    for (const f of tam) expect(chuot(f).n, `thở ${f}`).toBe(0);
    expect(tam.map((f) => chuot(NGHE0 + f).n > 0)).toEqual(tam.map((f) => f >= 2));
    expect(chuot(NGHE0 + 4).y0).toBeLessThan(chuot(NGHE0 + 2).y0);
    expect(chuot(NGHE0 + 7).y0).toBeGreaterThan(chuot(NGHE0 + 5).y0 + 3);
  });

  it("NPC-78 rót nước: nước chạm đất mới có vũng, có vũng mới có mầm, mầm cao dần và nở hoa ở khung cuối", () => {
    const DT = "NPC-78-DT";
    const nuoc = (f: number) => vung(DT, NGHE0 + f, [0x58c4e8], 36);
    expect(tam.map((f) => nuoc(f).n > 0)).toEqual(tam.map((f) => f >= 3));
    expect(nuoc(4).y1).toBeGreaterThan(nuoc(3).y1 + 4);
    const mam = (f: number) => vung(DT, NGHE0 + f, [0x3c8c3c, 0x6cc850, 0x8ce068], 36);
    expect(tam.map((f) => mam(f).n > 0)).toEqual(tam.map((f) => f >= 5));
    for (const f of [6, 7]) expect(mam(f).y0, `khung ${f}`).toBeLessThan(mam(f - 1).y0);
    const hoa = (f: number) => vung(DT, NGHE0 + f, [0xff8aa8], 36).n;
    expect(tam.map((f) => hoa(f) > 0)).toEqual(tam.map((f) => f === 7));
  });

  it("NPC-79 xúc cát: xẻng cắm xuống mới có đống cát, cổ vật nhô cao dần sau khi xúc, lún lại một nhịp ở khung cuối và không lòi ra dưới đống cát", () => {
    const DT = "NPC-79-DT";
    const cat = (f: number) => vung(DT, NGHE0 + f, [0xe8c47c], 38);
    expect(cat(1).n).toBe(0);
    expect(cat(2).n).toBeGreaterThan(5);
    const co = (f: number) => vung(DT, NGHE0 + f, [0x4c9c84], 38);
    expect(tam.map((f) => co(f).n > 0)).toEqual(tam.map((f) => f >= 4));
    expect(co(7).y0).toBeGreaterThan(co(6).y0);
    for (const f of [5, 6]) expect(co(f).y0, `khung ${f}`).toBeLessThan(co(f - 1).y0);
    for (const f of [4, 5, 6, 7]) expect(co(f).y1, `khung ${f}`).toBeLessThanOrEqual(cat(f).y1);
  });

  it("chưa vào game: atlas không có khung NPC động", () => {
    const at = fs.readFileSync(path.join(ASSETS, "atlas.json"), "utf-8");
    for (const [id] of MA_HET) expect(at).not.toMatch(new RegExp(`"npc-${id}-(tho|nghe|\\d)`));
  });
});
