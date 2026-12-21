// Sáu tờ vệt chiêu bám neo cỡ U 40x52 nằm TRONG GAME (#2365 PR 3): `client/public/assets/avatar-fx/<cỡ>/` là bản SAO BYTE-GIỐNG của `docs/art/ngoai-hinh/fx/<cỡ>/` (nguồn sinh:
// `client/scripts/avatar/fx-*.mjs`, Dev I). Cờ `?avatar=lop` MẶC ĐỊNH TẮT nên chỉ tải lười khi bật; test canh hai bản không lệch và `FxTrailStore` sẽ tìm thấy đủ tệp nó hỏi.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CAST_POSES, castStateOf } from "@tien-gioi/shared";
import { AVATAR_ART_L0 } from "./gfx/avatar/look-assets";
import { FX_PACK_BASE_URL } from "./gfx/avatar/fx-trail";
import { parseFxSheet } from "./gfx/avatar/fx-sheet";

const repo = (rel: string) => fileURLToPath(new URL(`../../${rel}`, import.meta.url));
const NGUON = repo(`docs/art/ngoai-hinh/fx/${AVATAR_ART_L0.size}`);
const GAME = repo(`client/public${FX_PACK_BASE_URL}${AVATAR_ART_L0.size}`);
const list = (d: string) => (fs.existsSync(d) ? fs.readdirSync(d).sort() : []);
const ANIMS = ["slash", ...CAST_POSES.map(castStateOf)];

describe("tờ vệt chiêu trong game (client/public/assets/avatar-fx)", () => {
  it("đường phục vụ khớp kho: /assets/avatar-fx/<cỡ U>/ và cỡ là 40x52", () => {
    expect(FX_PACK_BASE_URL).toBe("/assets/avatar-fx/");
    expect(AVATAR_ART_L0.size).toBe("40x52");
    expect(GAME.replaceAll("\\", "/")).toMatch(/client\/public\/assets\/avatar-fx\/40x52$/);
  });

  it("danh sách tệp ở game = ở docs/art (không thiếu, không thừa): đúng mười hai tệp (sáu tờ x json + png)", () => {
    const nguon = list(NGUON);
    expect(nguon).toHaveLength(12);
    expect(list(GAME)).toEqual(nguon);
  });

  it("từng tệp ở game GIỐNG BYTE bản ở docs/art", () => {
    for (const f of list(NGUON)) {
      const a = fs.readFileSync(path.join(NGUON, f));
      const b = fs.readFileSync(path.join(GAME, f));
      expect(b.equals(a), f).toBe(true);
    }
  });

  it.each(ANIMS)(
    "tờ %s: bảng đọc được (parseFxSheet), tên khớp tệp, ảnh có đủ tệp .png",
    (anim) => {
      const raw = JSON.parse(fs.readFileSync(path.join(GAME, `${anim}.json`), "utf-8"));
      const r = parseFxSheet(raw);
      expect(r.ok, r.ok ? "" : r.error).toBe(true);
      if (r.ok) {
        expect(r.sheet.anim).toBe(anim);
        expect(r.sheet.body).toEqual({ w: 40, h: 52 });
      }
      expect(fs.existsSync(path.join(GAME, `${anim}.png`))).toBe(true);
    },
  );

  it("cỡ 48x64 KHÔNG đi vào game (chỉ ở docs/art)", () => {
    expect(fs.existsSync(repo("client/public/assets/avatar-fx/48x64"))).toBe(false);
  });
});
