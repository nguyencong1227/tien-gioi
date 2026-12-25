// Gói hình ngoại hình theo lớp (L0) CỠ U 40x52 nằm TRONG GAME (#2365 PR 1b; QUYET_DINH_M3 mục 86 + 89): `client/public/assets/avatar/<cỡ>/` là bản SAO BYTE-GIỐNG của
// `docs/art/ngoai-hinh/{l0,y-phuc,hai,ngoai-trang,mu,phu-kien,shop,dau,khoi-dau,lo-*,trang-phuc-*}/<cỡ>/` (nguồn sinh: `client/scripts/avatar/gen-avatar.mjs`, Dev I). Gói được tải lười (không precache; `?avatar=cu` thì không tải); test này canh để hai bản
// không lệch nhau và để mọi tệp mà bộ nạp (`AvatarLayerStore`) sẽ hỏi đều CÓ ở thư mục phục vụ.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS, defaultLook, type Gender } from "@tien-gioi/shared";
import { imageBytes, isIndexed, toIndexed } from "./gfx/avatar/indexed";
import { AVATAR_STORE_CAP_MB } from "./gfx/avatar/layer-store";
import { AVATAR_ART_L0, layerFilesOf } from "./gfx/avatar/look-assets";
import { AVATAR_PACK_BASE_URL } from "./gfx/avatar/shared-store";

const repo = (rel: string) => fileURLToPath(new URL(`../../${rel}`, import.meta.url));
/** Mười tám thư mục nguồn gộp vào MỘT thư mục game: bộ mẫu, y phục theo bậc áo bào, hài ngoại trang, y phục + áo choàng ngoại trang, mũ, phụ kiện, món shop, tóc + mặt thêm, đồ khởi đầu, năm lô ngoại hình, bốn đợt trang phục. */
const NGUON = [
  "l0",
  "y-phuc",
  "hai",
  "ngoai-trang",
  "mu",
  "phu-kien",
  "shop",
  "dau",
  "khoi-dau",
  "lo-2",
  "lo-3",
  "lo-4",
  "lo-5",
  "lo-6",
  "trang-phuc-2",
  "trang-phuc-3",
  "trang-phuc-4",
  "trang-phuc-5",
].map((d) => repo(`docs/art/ngoai-hinh/${d}/${AVATAR_ART_L0.size}`));
/** Tờ đã vẽ nhưng người dùng CHƯA duyệt: mọi hài từ mã 4 (HAI-04 trở đi, đang vẽ lại theo mục 106). Duyệt rồi thì chép vào game và bỏ khỏi đây. */
const CHO_DUYET = /^boots-([4-9]|\d{2})-(nam|nu)\.png$/;
/** Tờ người dùng ĐÃ duyệt (25/12) rồi mới vẽ lại theo góp ý của B: thẻ mới CHƯA ai tick nên game giữ đúng bản đã duyệt, ghim bằng SHA-256. Thẻ mới được tick thì chép tờ mới vào game và bỏ dòng ở đây. */
const CHO_DUYET_LAI: Readonly<Record<string, string>> = {
  "hair-42-back.png": "3632b7cddeb8b3d34c9e629bde0a179706297f9bcef0af5bb65e685b82e54310", // TOC-42
  "hair-42-front.png": "50a2ddf31195e8f4484deb5bbfcc3e5cbf47f50835e4e460c1546b650f8ccaaa", // TOC-42
  "weapon-30.png": "a99bd9197d4253deeb20a39fa8e97daa743fe12a842130492f3029a3c3a11bbf", // VK-30
  "hat-18.png": "a1fe658d62d4039c2b01b1d98039201d8636e6794e3eb61148015948cf3d84f0", // MU-18
};
const GAME = repo(`client/public${AVATAR_PACK_BASE_URL}${AVATAR_ART_L0.size}`);
/** Món của ô mà tờ `<lớp>-<mã>[-giới].png` vẽ; mã là chữ (theo bậc, theo món trang bị) hoặc lớp thân: không phải ngoại trang. */
const O_MON: Readonly<Record<string, string>> = { outfit: "outfit", cloak: "cloak", hat: "hat", accessory: "accessory", weapon: "weaponSkin", hair: "hair", face: "face", boots: "boots" }; // prettier-ignore
/** Có ai mặc được tờ này không: hình đi TRƯỚC bảng `COSMETICS`, tờ của mã chưa có món (hoặc của giới không được mặc) thì kho không bao giờ nạp. Mã 1 là bộ mẫu. */
const macDuoc = (f: string): boolean => {
  const m = /^([a-z]+)-(\d+)(?:-(nam|nu|back|front))?\.png$/.exec(f);
  if (!m || m[2] === "1") return true;
  return COSMETICS.some(
    (c) =>
      c.slot === O_MON[m[1]!] &&
      c.code === Number(m[2]) &&
      !(c.for === "nam" && m[3] === "nu") &&
      !(c.for === "nu" && m[3] === "nam"),
  );
};
const list = (d: string) => (fs.existsSync(d) ? fs.readdirSync(d).sort() : []);
const daDuyet = (d: string) => list(d).filter((f) => !CHO_DUYET.test(f));

describe("gói L0 trong game (client/public/assets/avatar)", () => {
  it("đường phục vụ khớp bộ nạp: /assets/avatar/<cỡ U>/ và cỡ là 40x52", () => {
    expect(AVATAR_PACK_BASE_URL).toBe("/assets/avatar/");
    expect(AVATAR_ART_L0.size).toBe("40x52");
    expect(GAME.replaceAll("\\", "/")).toMatch(/client\/public\/assets\/avatar\/40x52$/);
  });

  it("danh sách tệp ở game = danh sách tệp ở docs/art (không thiếu, không thừa), không rỗng", () => {
    for (const d of NGUON) expect(list(d).length, d).toBeGreaterThan(0);
    const nguon = [
      ...NGUON.flatMap(daDuyet),
      // áo theo tên món (#2378): sinh thẳng vào game theo tick, `dong-goi-ao.test.ts` so từng byte với mã sinh
      ...(AVATAR_ART_L0.outfitItems ?? []).flatMap((id) =>
        ["nam", "nu"].map((g) => `outfit-${id}-${g}.png`),
      ),
    ];
    expect(new Set(nguon).size, "tên tệp trùng giữa các nguồn").toBe(nguon.length);
    expect(list(GAME)).toEqual(nguon.sort());
  });

  it("từng tệp ở game GIỐNG BYTE bản ở docs/art; tờ vẽ lại chờ duyệt thì đúng băm của bản đã duyệt", () => {
    for (const d of NGUON)
      for (const f of daDuyet(d)) {
        const a = fs.readFileSync(path.join(d, f));
        const b = fs.readFileSync(path.join(GAME, f));
        const ghim = CHO_DUYET_LAI[f];
        if (ghim) {
          expect(createHash("sha256").update(b).digest("hex"), f).toBe(ghim);
          expect(b.equals(a), `${f} đã giống docs/art: bỏ khỏi CHO_DUYET_LAI`).toBe(false);
        } else expect(b.equals(a), f).toBe(true);
      }
  });

  it.each<Gender>(["nam", "nu"])(
    "đủ MỌI tệp bộ nạp sẽ hỏi cho giới %s: bảy lớp + bảng neo, và bảng neo là của đúng cỡ khung",
    (gender) => {
      const spec = {
        gender,
        look: defaultLook(gender),
        defaults: { main: 0x445566, sub: 0x665544 },
      };
      const files = Object.values(layerFilesOf(spec, AVATAR_ART_L0));
      expect(files).toHaveLength(7);
      for (const f of [...files, "anchors.json"])
        expect(fs.existsSync(path.join(GAME, f)), f).toBe(true);
      const anchors = JSON.parse(fs.readFileSync(path.join(GAME, "anchors.json"), "utf-8")) as {
        khung: number[];
      };
      expect(anchors.khung).toEqual([40, 52]);
    },
  );

  it("MỌI y phục mà mẫu L0 khai (`outfits`, sáu bộ theo bậc áo bào), MỌI mã ngoại trang khai (`outfitCodes`), MỌI áo choàng khai (`cloak`), MỌI mũ khai (`hat`) và MỌI phụ kiện khai (`accessory`) có đủ tệp ở game cho hai giới; bộ theo bậc nào cũng ra được từ bậc 0..9", () => {
    expect(AVATAR_ART_L0.outfits).toHaveLength(6);
    // mọi tờ mũ trong gói đều được khai (chép mà quên khai thì không ai thấy mũ)
    expect(list(GAME).filter((f) => f.startsWith("hat-"))).toEqual(
      (AVATAR_ART_L0.hat ?? []).map((c) => `hat-${c}.png`).sort(),
    );
    expect(list(GAME).filter((f) => f.startsWith("accessory-"))).toEqual(
      (AVATAR_ART_L0.accessory ?? [])
        .flatMap((c) => ["nam", "nu"].map((g) => `accessory-${c}-${g}.png`))
        .sort(),
    );
    for (const g of ["nam", "nu"] as const) {
      for (const id of AVATAR_ART_L0.outfits)
        expect(fs.existsSync(path.join(GAME, `outfit-${id}-${g}.png`)), `${id} ${g}`).toBe(true);
      for (const c of AVATAR_ART_L0.cloak ?? [])
        expect(fs.existsSync(path.join(GAME, `cloak-${c}-${g}.png`)), `áo choàng ${c} ${g}`).toBe(
          true,
        );
      for (const c of AVATAR_ART_L0.accessory ?? [])
        expect(
          fs.existsSync(path.join(GAME, `accessory-${c}-${g}.png`)),
          `phụ kiện ${c} ${g}`,
        ).toBe(true);
      for (const c of AVATAR_ART_L0.hat ?? [])
        // mũ chung hai giới: kiểm cả hai vòng cũng không sao
        expect(fs.existsSync(path.join(GAME, `hat-${c}.png`)), `mũ ${c}`).toBe(true);
      for (const c of AVATAR_ART_L0.outfitCodes ?? [])
        expect(fs.existsSync(path.join(GAME, `outfit-${c}-${g}.png`)), `${c} ${g}`).toBe(true);
      for (let bac = 0; bac <= 9; bac++) {
        const spec = { gender: g, look: defaultLook(g), defaults: { main: 0, sub: 0 }, bac };
        const f = layerFilesOf(spec, AVATAR_ART_L0).outfit;
        expect(fs.existsSync(path.join(GAME, f)), `bậc ${bac} ${g}: ${f}`).toBe(true);
      }
    }
  });

  it("MỌI kiếm mà mẫu L0 khai (`weapon` mã + `weaponItems` id vũ khí) có đủ tệp ở game; mọi vũ khí có hình ra đúng tệp từ `layerFilesOf`", () => {
    const keys = [...AVATAR_ART_L0.weapon.map(String), ...(AVATAR_ART_L0.weaponItems ?? [])];
    expect(keys.length).toBeGreaterThanOrEqual(14);
    for (const k of keys) expect(fs.existsSync(path.join(GAME, `weapon-${k}.png`)), k).toBe(true);
    for (const id of AVATAR_ART_L0.weaponItems ?? []) {
      const spec = {
        gender: "nam" as const,
        look: defaultLook("nam"),
        defaults: { main: 0, sub: 0 },
        weapon: id,
      };
      expect(layerFilesOf(spec, AVATAR_ART_L0).weapon).toBe(`weapon-${id}.png`);
    }
  });

  it("MỌI tờ của gói đổi được sang dạng chỉ số màu (alpha 0 / 255, <= 255 màu), các tờ NGƯỜI CHƠI MẶC ĐƯỢC không quá 28 MiB (kho giữ tối đa `AVATAR_STORE_CAP_MB` = 24, vượt thì bỏ tờ dùng lâu nhất rồi nạp lại: chỉ xảy ra khi quanh mình gần như mọi món đều có người mặc), và số ở `check:budget` (`decodedSheetBytes`) KHỚP số kho tính (`imageBytes`)", async () => {
    const { decodePNG } = (await import(
      fileURLToPath(new URL("../scripts/avatar/surface.mjs", import.meta.url))
    )) as { decodePNG: (b: Buffer) => { w: number; h: number; data: Uint8ClampedArray } };
    const { decodedSheetBytes, checkAvatarMemory } = (await import(
      fileURLToPath(new URL("../scripts/check-perf-budget.mjs", import.meta.url))
    )) as {
      decodedSheetBytes: (b: Buffer, d: { width: number; height: number }) => number;
      checkAvatarMemory: (dir: string) => { decodedMb: number };
    };
    let total = 0;
    let mac = 0;
    for (const f of list(GAME).filter((n) => n.endsWith(".png"))) {
      const buf = fs.readFileSync(path.join(GAME, f));
      const raw = decodePNG(buf);
      const idx = toIndexed(raw);
      expect(idx, `${f} đổi được sang chỉ số màu`).not.toBeNull();
      expect(isIndexed(idx!)).toBe(true);
      expect(decodedSheetBytes(buf, { width: raw.w, height: raw.h }), f).toBe(imageBytes(idx!));
      total += imageBytes(idx!);
      if (macDuoc(f)) mac += imageBytes(idx!);
    }
    // lô 2-6 đưa cả gói lên 58 MiB: thêm món vào `COSMETICS` (#2999) mà chưa thu nhỏ tờ trong kho thì ca này ĐỎ, vì trấn đông sẽ bỏ / nạp lại tờ liên tục
    expect(mac).toBeGreaterThan(0);
    expect(mac).toBeLessThan((AVATAR_STORE_CAP_MB + 4) * 1024 * 1024);
    expect(checkAvatarMemory(repo("client/public/assets")).decodedMb).toBe(
      Number((total / (1024 * 1024)).toFixed(2)),
    );
  }, 30_000); // giải mã cả gói (376 tờ, ~2,5 s lúc máy rảnh): hạn mặc định 5 s đỏ oan khi máy tải nặng

  it("cỡ 48x64 KHÔNG đi vào game (chỉ ở docs/art làm bản đối chiếu)", () => {
    expect(fs.existsSync(repo("client/public/assets/avatar/48x64"))).toBe(false);
  });
});
