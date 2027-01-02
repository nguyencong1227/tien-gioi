// Phụ kiện HAI TẦNG (#4007): tờ cao gấp đôi, nửa trên vẽ sau mọi lớp, nửa dưới vẽ ở chỗ thường. Món một tầng phải ra đúng như trước.
// Đối chiếu từng điểm bộ ghép của game (đọc tờ thật trong gói v2) với thứ tự lớp của mã vẽ (`frameLayers`), cùng màu quy ước.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { frameLayers, LOOKS } from "../../../scripts/avatar/compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { khungCua, NHOM, tenTo } from "../../../scripts/avatar/goi-v2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { GOI_V2 } from "../../../scripts/avatar/goi-v2-du.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { laHaiTang } from "../../../scripts/avatar/phu-kien-2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES } from "../../../scripts/avatar/rig.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { decodePNG, Surface } from "../../../scripts/avatar/surface.mjs";
import { parseAnchors } from "./anchors";
import { composeFrame, type LayerImages, type RawImage } from "./compose";
import { toStored } from "./indexed";

const S = SIZES.S;
const doc = (t: string): RawImage => decodePNG(fs.readFileSync(path.join(GOI_V2, t)));
const r = parseAnchors(JSON.parse(fs.readFileSync(path.join(GOI_V2, "anchors.json"), "utf8")));
if (!r.ok) throw new Error(r.error);
const neo = r.anchors;
const ke = JSON.parse(fs.readFileSync(path.join(GOI_V2, "manifest.json"), "utf8"));
const MA: string[] = ke.mon.accessory;
const KHUNG: [string, number][] = [
  ["idle", 0],
  ["walk", 2],
  ["cast_raise", 5],
];
const nhomCua = (a: string) => Object.keys(NHOM).find((n) => NHOM[n].includes(a))!;
const look = { ...LOOKS.nam, outfit: "dao_bao", kiem: null, mu: undefined, choang: undefined };

/** Các lớp nền (không phụ kiện) đọc từ gói. */
const nen = (nhom: string): LayerImages => ({
  body: doc(tenTo("body-nam", nhom)),
  boots: doc(tenTo(`boots-1-nam`, nhom)),
  outfit: doc(tenTo(`outfit-${look.outfit}-nam`, nhom)),
  hairBack: doc(`hair-1-back.png`),
  hairFront: doc(`hair-1-front.png`),
  face: doc(`face-1.png`),
});
const NEN = Object.fromEntries(KHUNG.map(([a]) => [nhomCua(a), nen(nhomCua(a))]));

/** Chồng lớp theo mã vẽ, màu quy ước. */
function mau(ma: string, huong: string, a: string, f: number) {
  const { P, ve } = khungCua(a, f, huong);
  const { parts, order } = frameLayers(S, { ...look, phuKien: ma }, ve, a, f, P);
  const to = new Surface(S.W, S.H);
  for (const n of order) to.blit(parts[n].layer.paint(), parts[n].x, parts[n].y);
  return to as RawImage;
}
function soDiemKhac(a: RawImage, b: RawImage) {
  let n = 0;
  for (let i = 0; i < a.data.length; i += 4)
    if ((a.data[i + 3] || b.data[i + 3]) && [0, 1, 2, 3].some((k) => a.data[i + k] !== b.data[i + k])) n++; // prettier-ignore
  return n;
}

describe("phụ kiện hai tầng", () => {
  it("chỉ món khai `haiTang` có tờ cao gấp đôi", () => {
    const cao = neo.dirs.length * neo.frame.h;
    for (const ma of MA)
      for (const n of ke.nhom)
        expect(doc(tenTo(`accessory-${ma}-nam`, n)).h, `${ma} ${n}`).toBe(
          laHaiTang(ma) ? 2 * cao : cao,
        );
    expect(MA.filter(laHaiTang)).toEqual(["47"]);
  });

  it.each(MA)("món %s: khung ghép trong game đúng thứ tự lớp của mã vẽ", (ma) => {
    for (const [a, f] of KHUNG) {
      const nhom = nhomCua(a);
      const tho = doc(tenTo(`accessory-${ma}-nam`, nhom));
      const cat = toStored(tho, neo.frame);
      for (const h of neo.dirs) {
        const can = mau(ma, h, a, f);
        for (const accessory of [tho, cat]) {
          const ra = composeFrame(neo, { ...NEN[nhom], accessory }, {}, h, a, f)!;
          expect(soDiemKhac(ra, can), `${a}:${f}:${h}`).toBe(0);
        }
      }
    }
  });
});
