// Gói hình ngoại hình theo lớp (L0) CỠ U 40x52 nằm TRONG GAME (#2365 PR 1b; QUYET_DINH_M3 mục 86 + 89): `client/public/assets/avatar/<cỡ>/` là bản SAO BYTE-GIỐNG của
// `docs/art/ngoai-hinh/{l0,y-phuc,hai,ngoai-trang,mu,phu-kien,shop,dau,khoi-dau,lo-*,trang-phuc-*}/<cỡ>/` (nguồn sinh: `client/scripts/avatar/gen-avatar.mjs`, Dev I). Gói được tải lười (không precache; `?avatar=cu` thì không tải); test này canh để hai bản
// không lệch nhau và để mọi tệp mà bộ nạp (`AvatarLayerStore`) sẽ hỏi đều CÓ ở thư mục phục vụ.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { defaultLook, type Gender } from "@tien-gioi/shared";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { duocGiu } from "../scripts/avatar/mon-giu.mjs";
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
/** Mười chín thư mục nguồn gộp vào MỘT thư mục game: bộ mẫu, y phục theo bậc áo bào, hài ngoại trang, y phục + áo choàng ngoại trang, mũ, phụ kiện, món shop, tóc + mặt thêm, đồ khởi đầu, năm lô ngoại hình, năm đợt trang phục. */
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
  "trang-phuc-6",
  // lô 7-15, trang phục đợt 7-16: chỉ món người dùng giữ (`duocGiu`, mục 116)
  ...Array.from({ length: 9 }, (_, i) => `lo-${i + 7}`),
  ...Array.from({ length: 10 }, (_, i) => `trang-phuc-${i + 7}`),
].map((d) => repo(`docs/art/ngoai-hinh/${d}/${AVATAR_ART_L0.size}`));
const GAME = repo(`client/public${AVATAR_PACK_BASE_URL}${AVATAR_ART_L0.size}`);
const list = (d: string) => (fs.existsSync(d) ? fs.readdirSync(d).sort() : []);
const daDuyet = (d: string) => list(d).filter((f) => duocGiu(f));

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

  it("từng tệp ở game GIỐNG BYTE bản ở docs/art", () => {
    for (const d of NGUON)
      for (const f of daDuyet(d)) {
        const a = fs.readFileSync(path.join(d, f));
        const b = fs.readFileSync(path.join(GAME, f));
        expect(b.equals(a), f).toBe(true);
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

  it("MỌI tờ của gói đổi được sang dạng chỉ số màu (alpha 0 / 255, <= 255 màu); tờ lưới khung cắt lề trống từng ô (#3007) mà KHÔNG mất điểm nào; RAM kho giữ không vượt `decodedMaxMb` dù cả gói lớn hơn kho; và số ở `check:budget` (`decodedSheetBytes`) KHỚP số kho tính (`imageBytes`)", async () => {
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
      checkAvatarMemory: (
        dir: string,
        limits?: undefined,
        goi?: string[],
      ) => { decodedMb: number; ok: boolean; maxLookMb: number };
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
    // Từ mục 116 (thêm 169 món giữ) CẢ gói lớn hơn kho: kho bỏ tờ dùng lâu nhất và nạp lại khi cần. Phải giữ: RAM thực giữ dưới trần, và hai mươi ngoại hình nặng nhất cùng lúc vẫn vừa kho.
    const bo = checkAvatarMemory(repo("client/public/assets"), undefined, ["avatar"]);
    expect(bo.decodedMb).toBe(Number((total / (1024 * 1024)).toFixed(2)));
    expect(bo.ok).toBe(true);
    expect(bo.maxLookMb * 20).toBeLessThan(AVATAR_STORE_CAP_MB);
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
