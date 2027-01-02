// Gói tài nguyên riêng (mục 63) đã gỡ khỏi client (#4016): hình của họ cấm phân phối lại nên không tệp nào được nằm trong kho mã, và client không tự nối lại.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { T, TILE } from "@tien-gioi/shared";

const root = path.resolve(__dirname, "../..");
const tep = (() => {
  try {
    return execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n");
  } catch {
    return null; // bản sao không phải kho git: không có gì để quét
  }
})();

it.skipIf(!tep)("kho mã không có ảnh / âm thanh mang dấu vết gói riêng", () => {
  const media = /\.(png|webp|jpe?g|gif|ogg|mp3|wav|zip)$/i;
  expect(
    tep!.filter((f) => media.test(f) && /assets-private|wuxia_npc|Wuxia_RTS|wuxia-rts/i.test(f)),
  ).toEqual([]);
  // ba thân NPC của gói đã gỡ (mục 81) từng mang tên theo id NPC
  for (const id of ["duoc_su", "lai_buon", "lai_buon_suong"])
    expect(
      tep!.filter((f) => f.startsWith("client/public/") && f.endsWith(`/${id}.png`)),
      id,
    ).toEqual([]);
});

it.skipIf(!tep)("mã client không xin gì ở /assets-private/", () => {
  const ma = tep!.filter((f) => /^client\/src\/.*\.ts$/.test(f) && !f.endsWith(".test.ts"));
  expect(ma.length).toBeGreaterThan(100);
  const xau = ma.filter(
    (f) =>
      fs.existsSync(path.join(root, f)) &&
      /assets-private|PRIVATE_PACK_MANIFEST_URL|privatePackUrl/.test(
        fs.readFileSync(path.join(root, f), "utf8"),
      ),
  );
  expect(xau).toEqual([]);
});

it("dải ô nền `tileset.png` đủ mọi loại ô, mỗi ô TILE px", () => {
  const b = fs.readFileSync(path.join(root, "client/public/assets/tileset.png"));
  const n = Object.values(T).filter((v) => typeof v === "number").length;
  expect([b.readUInt32BE(16), b.readUInt32BE(20)]).toEqual([TILE * n, TILE]);
});
