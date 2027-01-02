// Gói hình nhân vật PHIÊN BẢN 2 trong game (#2985, mục 108): `client/public/assets/avatar-v2/40x52/`, đứng CẠNH gói phiên bản 1. Client chỉ dùng gói này cho ngoại hình có ĐỦ MỌI LỚP trong
// `manifest.json`, nên bảng kê phải đúng với tệp thật. Ca "mỗi tờ đúng là hình mã vẽ sinh ra" vẽ lại cả gói nên ở các tệp riêng `goi-avatar-v2-sinh-*.test.ts` (chạy song song).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as D from "../scripts/avatar/goi-v2-du.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { HUONG_VE, neoV2 } from "../scripts/avatar/goi-v2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { TEP_PHI_KIEM } from "../scripts/avatar/phi-kiem.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { decodePNG } from "../scripts/avatar/surface.mjs";
import { parseAnchors } from "./gfx/avatar/anchors";
import { FRAME_GRID_LAYERS } from "./gfx/avatar/indexed";
import { AVATAR_STORE_CAP_MB } from "./gfx/avatar/layer-store";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { checkAvatarMemory } from "../scripts/check-perf-budget.mjs";

type Hinh = { w: number; h: number; data: Uint8Array };
type Ke = { phien_ban: number; nhom: string[]; mon: Record<string, string[]> };
const GOI: string = D.GOI_V2;
const json = (f: string) => JSON.parse(fs.readFileSync(path.join(GOI, f), "utf8"));
const ke = json("manifest.json") as Ke;
const png = fs.readdirSync(GOI).filter((f) => f.endsWith(".png")).sort(); // prettier-ignore
/** Tệp phiên bản 1 của các món có trong bảng kê. */
const goc = (D.dsGame() as string[]).filter((f) => {
  const m = /^([a-z]+)(?:-(.+?))?(?:-(?:nam|nu|back|front))?\.png$/.exec(f)!;
  return ke.mon[m[1]!]?.includes(m[2] ?? "1");
});
const giong = (a: Hinh, b: Hinh) => {
  if (a.w !== b.w || a.h !== b.h) return false;
  for (let i = 0; i < a.data.length; i += 4) {
    if (!a.data[i + 3] && !b.data[i + 3]) continue;
    for (let k = 0; k < 4; k++) if (a.data[i + k] !== b.data[i + k]) return false;
  }
  return true;
};

describe("gói nhân vật phiên bản 2 trong game", () => {
  it("chỉ có tờ lớp, bảng neo và bảng kê; vệt (texture GPU) không nằm lẫn ở đây", () => {
    expect(fs.readdirSync(GOI).filter((f) => !f.endsWith(".png")).sort()).toEqual(["anchors.json", "manifest.json"]); // prettier-ignore
  });

  it("tờ vệt nằm ở thư mục riêng, đúng hình sinh ra, và đủ mọi tờ mà bảng neo trỏ tới", () => {
    const ve = D.toVet() as Record<string, Hinh>;
    // phi kiếm của ngự kiếm ở chung thư mục: `phi-kiem.test.ts` canh hình và bảng của nó
    expect(fs.readdirSync(D.GOI_V2_VET).sort()).toEqual(
      [...Object.keys(ve), ...TEP_PHI_KIEM].sort(),
    );
    for (const [ten, to] of Object.entries(ve)) expect(giong(decodePNG(fs.readFileSync(path.join(D.GOI_V2_VET, ten))), to), ten).toBe(true); // prettier-ignore
  });

  it("bảng neo là bản sinh hiện nay và bộ đọc của client nhận", () => {
    expect(json("anchors.json")).toEqual(JSON.parse(JSON.stringify(neoV2())));
    const r = parseAnchors(json("anchors.json"));
    expect(r.ok, r.ok ? "" : r.error).toBe(true);
  });

  it("bảng kê khớp tệp thật; bộ mặc định của người mới có đủ", () => {
    expect(ke.phien_ban).toBe(2);
    expect(ke).toEqual(D.keMon(png, ke.nhom));
    expect(ke.nhom).toEqual(expect.arrayContaining(["co_ban", "chieu"]));
    expect(ke.mon).toMatchObject({
      body: ["nam", "nu"],
      outfit: expect.arrayContaining(["dao_bao", "vai_tho", "phap_y", "kim_van", "vu_y", "tien_bao"]), // prettier-ignore
      hair: expect.arrayContaining(["1", "8"]),
      boots: expect.arrayContaining(["1"]),
      face: expect.arrayContaining(["1", "6"]),
      weapon: expect.arrayContaining(["1"]),
    });
  });

  it("ĐỦ LỚP (điều kiện của `AVATAR8_DEFAULT`, mục 108 điểm 4): MỌI tờ của gói bản 1 đang chạy đều có món đó trong bảng kê v2 (bảng kê chỉ khai món đủ MỌI nhóm tờ)", () => {
    // Món thêm vào gói bản 1 mà gói v2 chưa có thì CẢ ngoại hình mặc món đó tụt về bốn hướng (`eligibleForV2`): sau khi tám hướng bật mặc định, người chơi thấy hình đổi.
    // Đỏ ở đây = chạy `node client/scripts/avatar/goi-v2-du.mjs client/public/assets/avatar-v2/40x52` để sinh thêm tờ v2 (và khai vào bảng kê) rồi mới thêm món vào bản 1.
    const thieu: string[] = [];
    for (const f of (D.dsGame() as string[]).filter((t) => t.endsWith(".png"))) {
      const m =
        /^(body|boots|outfit|cloak|accessory|hair|face|hat|weapon)(?:-(.+?))?(?:-(nam|nu|front|back))?\.png$/.exec(
          f,
        );
      if (!m) {
        thieu.push(`${f} (tên lạ)`);
        continue;
      }
      const ma = m[1] === "body" ? (m[3] ?? m[2]) : m[2]; // `body-nam.png`: giới nằm ở nhóm 2 hay 3 tuỳ cách khớp
      if (!ma || !ke.mon[m[1]!]?.includes(ma)) thieu.push(f);
    }
    expect(thieu).toEqual([]);
    expect(D.GOI_GAME.endsWith(path.join("assets", "avatar", "40x52"))).toBe(true);
  });

  it("nhóm tờ đang đưa dở có tệp nhưng KHÔNG khai trong bảng kê (client chưa được dùng); hết dở thì mọi tệp có nhóm đều đã khai", () => {
    const cho = D.DANG_CHO as { nhom: string; lo: number } | null;
    const chuaKhai = new Set(
      png.flatMap((f) => /-(?:nam|nu)-([a-z_]+)\.png$/.exec(f)?.[1] ?? []).filter((n) => !ke.nhom.includes(n)), // prettier-ignore
    );
    expect([...chuaKhai]).toEqual(cho ? [cho.nhom] : []);
  });

  it("không tờ nào vẽ từ món mà mã vẽ khác hình đang duyệt trong game", () => {
    const doc = (t: string) => decodePNG(fs.readFileSync(path.join(D.GOI_GAME, t)));
    for (const phan of ["nam", "nu", "chung"]) expect(D.lechNguon(goc, phan, doc)).toEqual([]);
  });

  // Hai ca dưới giải nén hàng trăm tờ (~1 và ~4,5 giây trên máy, gấp ba ở máy CI) và không đo thời gian: hạn 60 giây như các ca đọc cả gói khác.
  it("năm hướng đều có hình ở mọi tờ lưới khung", () => {
    expect(FRAME_GRID_LAYERS.size).toBe(5);
    for (const f of png.filter((t) => /^(body|outfit)-/.test(t))) {
      const im = decodePNG(fs.readFileSync(path.join(GOI, f))) as Hinh;
      for (let r = 0; r < HUONG_VE.length; r++) {
        let n = 0;
        for (let i = r * 52 * im.w; i < (r + 1) * 52 * im.w; i++) if (im.data[i * 4 + 3]) n++;
        expect(n, `${f} hàng ${r}`).toBeGreaterThan(2000);
      }
    }
  }, 60_000);

  it("một ngoại hình đủ nhóm vừa kho lớp", () => {
    const bo = checkAvatarMemory(path.dirname(path.dirname(GOI)));
    expect(bo.maxLookMb).toBeGreaterThan(1);
    expect(bo.maxLookMb).toBeLessThan(AVATAR_STORE_CAP_MB);
  }, 60_000);
});
