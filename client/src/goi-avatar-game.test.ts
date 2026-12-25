// Gói hình ngoại hình theo lớp (L0) CỠ U 40x52 nằm TRONG GAME (#2365 PR 1b; QUYET_DINH_M3 mục 86 + 89): `client/public/assets/avatar/<cỡ>/` là bản SAO BYTE-GIỐNG của
// `docs/art/ngoai-hinh/{l0,y-phuc,hai,ngoai-trang,mu,phu-kien,shop,dau,khoi-dau,lo-*,trang-phuc-*}/<cỡ>/` (nguồn sinh: `client/scripts/avatar/gen-avatar.mjs`, Dev I). Gói được tải lười (không precache; `?avatar=cu` thì không tải); test này canh để hai bản
// không lệch nhau và để mọi tệp mà bộ nạp (`AvatarLayerStore`) sẽ hỏi đều CÓ ở thư mục phục vụ.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { defaultLook, type Gender } from "@tien-gioi/shared";
import {
  cellOfSize,
  FRAME_GRID_LAYERS,
  imageBytes,
  isCropped,
  isIndexed,
  toIndexed,
  toStored,
  uncrop,
} from "./gfx/avatar/indexed";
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

  it("MỌI tờ của gói đổi được sang dạng chỉ số màu (alpha 0 / 255, <= 255 màu); tờ lưới khung cắt lề trống từng ô (#3007) mà KHÔNG mất điểm nào; CẢ gói (kể cả món chưa bán) vừa trọn kho `AVATAR_STORE_CAP_MB`; và số ở `check:budget` (`decodedSheetBytes`) KHỚP số kho tính (`imageBytes`)", async () => {
    const { decodePNG } = (await import(
      fileURLToPath(new URL("../scripts/avatar/surface.mjs", import.meta.url))
    )) as { decodePNG: (b: Buffer) => { w: number; h: number; data: Uint8ClampedArray } };
    const { decodedSheetBytes, checkAvatarMemory, avatarSheetCell } = (await import(
      fileURLToPath(new URL("../scripts/check-perf-budget.mjs", import.meta.url))
    )) as {
      decodedSheetBytes: (
        b: Buffer,
        d: { width: number; height: number },
        cell?: { w: number; h: number } | null,
      ) => number;
      checkAvatarMemory: (dir: string) => { decodedMb: number };
      avatarSheetCell: (file: string) => { w: number; h: number } | null;
    };
    const cell = cellOfSize(AVATAR_ART_L0.size)!;
    let total = 0;
    let wholeSheets = 0;
    let frameSheets = 0;
    for (const f of list(GAME).filter((n) => n.endsWith(".png"))) {
      const buf = fs.readFileSync(path.join(GAME, f));
      const raw = decodePNG(buf);
      const idx = toIndexed(raw);
      expect(idx, `${f} đổi được sang chỉ số màu`).not.toBeNull();
      // lớp của tờ theo TÊN tệp (`body-nam`, `outfit-<bộ>-<giới>`, `cloak-...`, `accessory-...`, `boots-...`): cùng quy ước với `avatarSheetCell` của check:budget
      const grid = FRAME_GRID_LAYERS.has(f.split("-")[0] as never);
      const stored = toStored(raw, grid ? cell : null);
      expect(isCropped(stored), f).toBe(grid);
      expect(isIndexed(stored), f).toBe(!grid);
      if (isCropped(stored)) {
        // không mất điểm nào: dựng lại nguyên tờ == chỉ số gốc, từng điểm, từng ô
        const back = uncrop(stored);
        expect(back.w * back.h, f).toBe(raw.w * raw.h);
        expect(Buffer.from(back.idx).equals(Buffer.from(idx!.idx)), `${f}: điểm ảnh`).toBe(true);
        expect([...back.pal], `${f}: bảng màu`).toEqual([...idx!.pal]);
        frameSheets++;
      }
      expect(
        decodedSheetBytes(
          buf,
          { width: raw.w, height: raw.h },
          avatarSheetCell(path.join(GAME, f)),
        ),
        f,
      ).toBe(imageBytes(stored));
      total += imageBytes(stored);
      wholeSheets += imageBytes(idx!);
    }
    expect(frameSheets).toBeGreaterThan(50); // gói có hàng chục tờ lưới khung: ca kiểm không rỗng
    // cắt lề thật sự co tờ lại (gói hiện tại: ~4 lần): nếu ai làm tờ đặc kín ô thì con số này tăng và cần xem lại
    expect(total).toBeLessThan(wholeSheets / 3);
    // CẢ gói vừa trọn kho: không tờ nào bị bỏ rồi nạp lại dù quanh mình mọi món đều có người mặc (G thêm món vào COSMETICS không làm kho đầy)
    expect(total).toBeLessThan(AVATAR_STORE_CAP_MB * 1024 * 1024);
    expect(checkAvatarMemory(repo("client/public/assets")).decodedMb).toBe(
      Number((total / (1024 * 1024)).toFixed(2)),
    );
  }, 60_000);

  it("ô khung của kho (suy từ tên thư mục cỡ `40x52`) == khung của bảng neo `anchors.json` (`khung`): lệch thì cắt lề theo ô sai chỗ, tờ không co được", () => {
    const a = JSON.parse(fs.readFileSync(path.join(GAME, "anchors.json"), "utf-8")) as {
      khung: [number, number];
    };
    expect(cellOfSize(AVATAR_ART_L0.size)).toEqual({ w: a.khung[0], h: a.khung[1] });
  });

  it("tờ lưới khung của gói đúng là lưới nguyên ô của khung (rộng = số cột x 40, cao = 3 hàng x 52); tên lớp ở `layerFilesOf` của mọi ngoại hình mẫu khớp tên tệp (`body-`, `boots-`, `outfit-`, `cloak-`, `accessory-`)", () => {
    const cell = cellOfSize(AVATAR_ART_L0.size)!;
    for (const g of ["nam", "nu"] as const) {
      const spec = {
        gender: g,
        look: { ...defaultLook(g), cloak: 2, accessory: 2 },
        defaults: { main: 0, sub: 0 },
        bac: 3,
      };
      for (const [layer, f] of Object.entries(layerFilesOf(spec, AVATAR_ART_L0))) {
        // tiền tố tên tệp (cái `avatarSheetCell` của check:budget dựa vào) và lớp (cái kho dựa vào) phải cùng nói "lưới khung" hay không
        expect(FRAME_GRID_LAYERS.has(f.split("-")[0] as never), `${layer} -> ${f}`).toBe(
          FRAME_GRID_LAYERS.has(layer as never),
        );
        if (FRAME_GRID_LAYERS.has(layer as never)) expect(f.startsWith(`${layer}-`), f).toBe(true);
        if (!FRAME_GRID_LAYERS.has(layer as never)) continue;
        const buf = fs.readFileSync(path.join(GAME, f));
        const w = buf.readUInt32BE(16);
        const h = buf.readUInt32BE(20);
        expect(w % cell.w, f).toBe(0);
        expect(h % cell.h, f).toBe(0);
        expect(h / cell.h, f).toBe(3);
      }
    }
  });

  it("cỡ 48x64 KHÔNG đi vào game (chỉ ở docs/art làm bản đối chiếu)", () => {
    expect(fs.existsSync(repo("client/public/assets/avatar/48x64"))).toBe(false);
  });
});
