// Ca canh MẪU nhân vật theo lớp (QUYET_DINH_M3 mục 81, #1996 L0). Giữ hợp đồng giữa hình (I) và bộ ghép của client (B, L2):
// lưới khung + số khung, điểm neo dùng CHUNG hai giới, khoá đất, lớp chỉ dùng ĐÚNG bảng màu quy ước (nhuộm bằng thay màu chính xác),
// hướng trái = gương hướng phải, sinh lại không lệch, và áo mới thêm được bằng DỮ LIỆU.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { AVATAR_ANIMS, COSMETICS, ITEM_BY_ID } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import {
  composeFrame,
  frameLayers,
  hangCatToc,
  LOOKS,
  OUTFIT_BAC,
  OUTFITS,
  OUTFITS_NT,
  rampOf,
  Y_PHUC_MAU,
} from "./compose.mjs";
import {
  anchorsOf,
  CAST_ROWS,
  DRAWN_DIRS,
  HAI_MOI,
  MA,
  SHEET_ANIMS,
  writeHai,
  writeLayers,
  writeMu,
  writeNgoaiTrang,
  writePhuKien,
  writeShop,
  writeTuLam,
  writeYPhuc,
  Y_PHUC_MOI,
  Y_PHUC_NT,
} from "./gen-avatar.mjs";
import { CHOANG_MAU, choangLayer, MA_CHOANG } from "./ao-choang.mjs";
import { MA_CHOANG_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5 } from "./trang-phuc-5.mjs";
import { MU_TP2 } from "./trang-phuc-2.mjs";
import { MU_TP3 } from "./trang-phuc-3.mjs";
import { MU_TP4 } from "./trang-phuc-4.mjs";
import { MU_TP5 } from "./trang-phuc-5.mjs";
import { MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_AO_TB } from "./ao-trang-bi.mjs";
import { MA_AO_TB2 } from "./ao-trang-bi-2.mjs";
import { MA_HAI_KD, MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { HAI, HAI_MAU, haiLayer, MA_HAI } from "./hai.mjs";
import { MA_HAI_GON } from "./hai-gon.mjs";
import { MA_MU, MU, MU_MAU, muTile } from "./mu.mjs";
import { CHOANG_SHOP, KIEM_SHOP, MA_SHOP, OUTFITS_SHOP, SHOP, SHOP_MAU } from "./shop.mjs";
import { MA_PHU_KIEN, PHU_KIEN, PHU_KIEN_MAU, phuKienLayer } from "./phu-kien.mjs";
import { PHU_KIEN_2 } from "./phu-kien-2.mjs";
import { PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { PHU_KIEN_4 } from "./lo-4.mjs";
import { PHU_KIEN_5 } from "./lo-5.mjs";
import { PHU_KIEN_6 } from "./lo-6.mjs";
import {
  composeGlow,
  GL,
  GL_ANIMS,
  GL_KHUNG,
  glowBlade,
  glowFx,
  glowHand,
  glowInfo,
  glowStripOf,
  writeGlow,
  writeGlowShots,
  writeGlowTuLam,
} from "./fx-glow.mjs";
import {
  composeSlash,
  FX_CUNG,
  FX_KHUNG,
  FX_MA,
  fxInfo,
  fxLe,
  fxLeY,
  fxStripOf,
  slashFx,
  tipOf,
  tipPath,
  writeFx,
  writeFxShots,
  writeFxTuLam,
} from "./fx-slash.mjs";
import {
  composeSlam,
  SL_ANIM,
  SL_BO,
  SL_DET,
  SL_KHUNG,
  SL_MA,
  SL_NHIP,
  slamBlade,
  slamFx,
  slamInfo,
  slamStripOf,
  writeSlam,
  writeSlamShots,
  writeSlamTuLam,
} from "./fx-slam.mjs";
import {
  composeSweep,
  SW_ANIM,
  SW_CUNG,
  SW_KHUNG,
  SW_MA,
  sweepArc,
  sweepBlade,
  sweepFx,
  sweepInfo,
  sweepStripOf,
  writeSweep,
  writeSweepShots,
  writeSweepTuLam,
} from "./fx-sweep.mjs";
import {
  composeThrust,
  TH_ANIM,
  TH_DAM,
  TH_DAY,
  TH_KHUNG,
  TH_MA,
  thrustBlade,
  thrustFx,
  thrustInfo,
  thrustStripOf,
  writeThrust,
  writeThrustShots,
  writeThrustTuLam,
} from "./fx-thrust.mjs";
import { KIEM, KIEM_MAU, kiemTile, MA_KIEM } from "./kiem.mjs";
import { bootsLayer, faceTile, headTileSize, outfitLayer, RAMP, weaponTile } from "./layers.mjs";
import { ANIMS, BODY_ANIMS, FX_ANIMS, lerpPose, pose, SIZES, skeleton } from "./rig.mjs";
import { decodePNG } from "./surface.mjs";
import { COT_MAT, MA_MAT, MAT, matTile } from "./mat.mjs";
import { MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { KIEM_LO_3, KIEM_LO_3_MAU, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import { KIEM_LO_4, KIEM_LO_4_MAU, MA_MAT_LO_4, MA_TOC_LO_4 } from "./lo-4.mjs";
import { KIEM_LO_5, KIEM_LO_5_MAU, MA_MAT_LO_5, MA_TOC_LO_5 } from "./lo-5.mjs";
import { KIEM_LO_6, KIEM_LO_6_MAU, MA_MAT_LO_6, MA_TOC_LO_6 } from "./lo-6.mjs";
import { MA_TOC, TOC, tocSau, tocTruoc } from "./toc.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
// Bảng màu quy ước ghi CỨNG ở đây (không import `MARKER`): đổi màu trong mã mà test vẫn xanh thì bộ ghép của client sẽ thay nhầm màu.
const M = {
  da: [0xffe0c0, 0xf0b890, 0xc88860, 0x704030],
  chinh: [0xf0a0c8, 0xd0508c, 0x902060, 0x501038],
  phu: [0xa0f0e0, 0x40c8b0, 0x208070, 0x104038],
  toc: [0x8088a0, 0x505870, 0x303448, 0x181a28],
  mat: [0x90c0ff, 0x4080e0, 0x204890, 0x102040],
  thep: [0xf4f8ff, 0xc2ccdc, 0x8490a8, 0x2c3446],
  trang: [0xffffff, 0xe6e8ee, 0xb8bcc8, 0x5a5e6c],
  vang: [0xffe9a0, 0xe8b84a, 0xa87820, 0x4a3210],
  chuoi: [0x9a6a48, 0x6e4630, 0x482c1e, 0x24140c],
  moi: [0xe08078, 0xc0605a, 0x904040, 0x602828],
};
type Img = { w: number; h: number; data: Uint8Array };
const SZ = Object.values(SIZES) as any[];
const GENDERS = ["nam", "nu"] as const;
const frames = () => {
  const out: [string, string, number][] = [];
  for (const d of DRAWN_DIRS)
    for (const [a, n] of Object.entries(ANIMS))
      for (let f = 0; f < (n as number); f++) out.push([d, a, f]);
  return out;
};
const key = (im: Img) => Buffer.from(im.data).toString("base64");
/** Tập màu của ảnh; ném lỗi nếu có điểm bán trong suốt. */
function colors(im: Img) {
  const set = new Set<number>();
  for (let i = 0; i < im.data.length; i += 4) {
    const a = im.data[i + 3]!;
    if (a === 0) continue;
    expect(a, "lớp không được có điểm bán trong suốt").toBe(255);
    set.add((im.data[i]! << 16) | (im.data[i + 1]! << 8) | im.data[i + 2]!);
  }
  return set;
}

describe("bảng hoạt ảnh và khung", () => {
  it("L0: idle 4, walk 6, slash 5; vẽ ba hướng (trái = gương phải); hai cỡ 48x64 và 40x52", () => {
    expect(ANIMS).toEqual({ idle: 4, walk: 6, slash: 5 });
    expect(DRAWN_DIRS).toEqual(["down", "right", "up"]);
    expect(SZ.map((s) => [s.W, s.H])).toEqual([
      [48, 64],
      [40, 52],
    ]);
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: mọi khung có hình, không chạm mép khung (không bị cắt), các khung đi đôi một khác nhau",
    (_id, S) => {
      for (const g of GENDERS)
        for (const d of [...DRAWN_DIRS, "left"]) {
          const walk = new Set<string>();
          for (const [a, n] of Object.entries(ANIMS))
            for (let f = 0; f < (n as number); f++) {
              const im = composeFrame(S, LOOKS[g], d, a, f) as Img;
              let solid = 0;
              for (let y = 0; y < im.h; y++)
                for (let x = 0; x < im.w; x++) {
                  if (!im.data[(y * im.w + x) * 4 + 3]) continue;
                  solid++;
                  expect(
                    x > 0 && x < im.w - 1 && y > 0,
                    `${g} ${d} ${a} ${f}: chạm mép (${x},${y})`,
                  ).toBe(true);
                }
              expect(solid, `${g} ${d} ${a} ${f}`).toBeGreaterThan(S.W * S.H * 0.12);
              if (a === "walk") walk.add(key(im));
            }
          expect(walk.size, `${g} ${d}: sáu khung đi`).toBe(6);
        }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: KHOÁ ĐẤT: điểm thấp nhất của thân luôn nằm đúng hàng sát đường chân",
    (_id, S) => {
      for (const g of GENDERS)
        for (const [d, a, f] of frames()) {
          const body = frameLayers(S, LOOKS[g], d, a, f).parts.body.layer.paint() as Img;
          let low = -1;
          for (let y = 0; y < body.h; y++)
            for (let x = 0; x < body.w; x++) if (body.data[(y * body.w + x) * 4 + 3]) low = y;
          expect(low, `${g} ${d} ${a} ${f}`).toBe(S.ground - 1);
        }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))("%s: hướng trái là GƯƠNG của hướng phải", (_id, S) => {
    for (const [a, n] of Object.entries(ANIMS))
      for (let f = 0; f < (n as number); f++) {
        const r = composeFrame(S, LOOKS.nam, "right", a, f) as Img;
        const l = composeFrame(S, LOOKS.nam, "left", a, f) as Img;
        expect(key(l)).not.toBe(key(r));
        for (let y = 0; y < r.h; y++)
          for (let x = 0; x < r.w; x++)
            for (let c = 0; c < 4; c++)
              expect(l.data[(y * r.w + (r.w - 1 - x)) * 4 + c]).toBe(r.data[(y * r.w + x) * 4 + c]);
      }
  });
});

describe("điểm neo", () => {
  it("hàng thân cast_* (L4, #2002) khớp bảng hoạt ảnh của shared: đủ năm tư thế, ĐÚNG thứ tự, đúng số khung", () => {
    // năm hàng bậc thường: `cast_<tư thế>`; năm hàng bậc cao (`cast_<tư thế>_cao`, mục 108.3) CHƯA có trong tờ bản 1 nên không so ở đây
    const shared = AVATAR_ANIMS.filter(
      (a) => a.state.startsWith("cast_") && !a.state.endsWith("_cao"),
    );
    expect(CAST_ROWS).toEqual(shared.map((a) => a.state));
    for (const a of shared) expect(SHEET_ANIMS[a.state], a.state).toBe(a.frames);
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: hai giới dùng CHUNG bảng neo (đầu, hai tay, hai chân, vũ khí)",
    (_id, S) => {
      expect(anchorsOf(S, "nu")).toEqual(anchorsOf(S, "nam"));
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: neo nằm trong khung; góc vũ khí 0..7; đầu ở trên tay, tay ở trên chân",
    (_id, S) => {
      const A = anchorsOf(S);
      expect(A.khung).toEqual([S.W, S.H]);
      // cột đầu mỗi trạng thái ghi CỨNG: thêm trạng thái mới không được dời cột cũ (gói đã phát hành đọc theo cột)
      // năm tư thế niệm chiêu (L4, #2002) NỐI SAU slash theo thứ tự `AVATAR_ANIMS` của shared, mỗi tư thế 4 khung
      expect(A.cot).toEqual({
        idle: 0,
        walk: 4,
        slash: 10,
        cast_thrust: 15,
        cast_sweep: 19,
        cast_raise: 23,
        cast_slam: 27,
        cast_channel: 31,
        run: 35,
        hurt: 41,
        die: 43,
        meditate: 48,
      });
      for (const d of DRAWN_DIRS)
        for (const [a, n] of Object.entries(SHEET_ANIMS)) {
          expect(A.khung_hinh[d][a]).toHaveLength(n as number);
          for (const fr of A.khung_hinh[d][a]) {
            for (const k of ["head", "handR", "handL", "footR", "footL"]) {
              const [x, y] = fr[k];
              expect(x >= 0 && x < S.W && y >= 0 && y < S.H, `${d} ${a} ${k}`).toBe(true);
            }
            expect(fr.head[1]).toBeLessThan(Math.max(fr.footR[1], fr.footL[1]));
            // khoá đất, trừ hai nhịp BAY của `run`: cả hai bàn chân rời đất
            const chan = Math.max(fr.footR[1], fr.footL[1]);
            const bay = a === "run" && A.khung_hinh[d][a].indexOf(fr) % 3 === 2;
            // quỳ / ngồi (`ngoi`): điểm tựa là gối / tay, bàn chân không thấp hơn đất
            if (pose(a, A.khung_hinh[d][a].indexOf(fr)).ngoi)
              expect(chan, `${d} ${a}`).toBeLessThanOrEqual(S.ground - S.footH);
            else if (bay) expect(chan, `${d} ${a}: nhịp bay`).toBeLessThan(S.ground - S.footH);
            else expect(chan, `${d} ${a}`).toBe(S.ground - S.footH);
            expect([0, 1, 2, 3, 4, 5, 6, 7]).toContain(fr.weapon.ang);
            expect(["front", "back"]).toContain(fr.weapon.z);
            expect([fr.weapon.x, fr.weapon.y]).toEqual(fr.handR);
          }
        }
      // đứng yên: đầu thẳng trục giữa khung
      expect(A.khung_hinh.down.idle[0].head[0]).toBe(S.cx);
      // đòn chém có lúc vung kiếm LÊN (góc 5..7) và lúc bổ XUỐNG (góc 1..3)
      const angs = A.khung_hinh.right.slash.map((f: any) => f.weapon.ang);
      expect(angs.some((x: number) => x >= 5)).toBe(true);
      expect(angs.some((x: number) => x >= 1 && x <= 3)).toBe(true);
    },
  );
});

describe("hàng thân chạy, bị đánh, gục, đả tọa (L4, #2002)", () => {
  const FR = (a: string) => [...Array((BODY_ANIMS as any)[a]).keys()];
  const J = (S: any, g: string, d: string, a: string, f: number) => skeleton(S, g, d, a, f) as any;

  it("số khung khớp bảng hoạt ảnh của shared", () => {
    for (const [a, n] of Object.entries(BODY_ANIMS))
      expect(AVATAR_ANIMS.find((x) => x.state === a)?.frames, a).toBe(n);
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: không chạm mép khung, các khung trong hàng đôi một khác nhau, chỉ dùng màu đặc",
    (_id, S) => {
      for (const g of GENDERS)
        for (const d of DRAWN_DIRS)
          for (const a of Object.keys(BODY_ANIMS)) {
            const thay = new Set<string>();
            for (const f of FR(a)) {
              const im = composeFrame(S, LOOKS[g], d, a, f) as Img;
              colors(im);
              for (let y = 0; y < im.h; y++)
                for (let x = 0; x < im.w; x++)
                  if (im.data[(y * im.w + x) * 4 + 3] && !(x > 0 && x < im.w - 1 && y > 0))
                    expect.fail(`${g} ${d} ${a} ${f}: chạm mép (${x},${y})`);
              thay.add(key(im));
            }
            // đả tọa chỉ thở nhẹ: hai hình khác nhau (như `idle`) là đủ
            expect(thay.size, `${g} ${d} ${a}`).toBeGreaterThanOrEqual(
              a === "meditate" ? 2 : FR(a).length,
            );
          }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: chạy khác đi bộ: người đổ trước, sải chân rộng hơn, có nhịp bay, hai chân đổi vai; kiếm giữ một góc",
    (_id, S) => {
      const sai = (a: string, n: number) =>
        Math.max(
          ...[...Array(n).keys()].map((f) => {
            const k = J(S, "nam", "right", a, f);
            return Math.abs(k.legR.ankle.x - k.legL.ankle.x);
          }),
        );
      expect(sai("run", 6)).toBeGreaterThan(sai("walk", 6) * 1.25);
      for (const f of FR("run")) {
        const k = J(S, "nam", "right", "run", f);
        expect(k.shC.x - k.hipC.x, `khung ${f}: vai trước hông`).toBeGreaterThan(S.torso * 0.25);
        // nửa sau là nửa đầu với hai chân đổi vai
        const m = J(S, "nam", "right", "run", (f + 3) % 6);
        expect(k.pose.legR).toEqual(m.pose.legL);
      }
      for (const d of DRAWN_DIRS)
        expect(new Set(FR("run").map((f) => J(S, "nam", d, "run", f).weapon.ang)).size, d).toBe(1);
      const cao = FR("run").map((f) => {
        const k = J(S, "nam", "right", "run", f);
        return S.ground - S.footH - Math.max(k.legR.ankle.y, k.legL.ankle.y);
      });
      cao.forEach((h, f) =>
        f % 3 === 2
          ? expect(h, `khung ${f} bay`).toBeGreaterThan(1)
          : expect(h, `khung ${f} chạm đất`).toBeCloseTo(0),
      );
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: bị đánh: khung 0 ngửa ra sau, tay văng rộng; khung 1 khuỵu xuống",
    (_id, S) => {
      const [a, b] = FR("hurt").map((f) => J(S, "nam", "right", "hurt", f));
      expect(a.shC.x).toBeLessThan(a.hipC.x - 2);
      expect(b.shC.x).toBeGreaterThan(b.hipC.x);
      expect(b.head.y - a.head.y, "khung 1 thấp hơn").toBeGreaterThan(1);
      const rong = (anim: string) => {
        const k = J(S, "nam", "down", anim, 0);
        return Math.abs(k.armR.hand.x - k.armL.hand.x);
      };
      expect(rong("hurt")).toBeGreaterThan(rong("idle") + 3);
    },
  );
});

describe("gục và đả tọa (L4, #2002)", () => {
  const than = (S: any, g: "nam" | "nu", d: string, a: string, f: number) => {
    const im = composeFrame(S, LOOKS[g], d, a, f) as Img;
    let [x0, x1, y0, y1] = [im.w, -1, im.h, -1];
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++)
        if (im.data[(y * im.w + x) * 4 + 3]) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
    return { rong: x1 - x0 + 1, cao: y1 - y0 + 1, day: y1 };
  };
  it.each(SZ.map((s) => [s.id, s]))(
    "%s: gục thấp dần từng khung, khung cuối dưới nửa người đứng, chạm đất và trải rộng hơn lúc đứng",
    (_id, S) => {
      for (const g of GENDERS) {
        const dung = than(S, g, "down", "idle", 0);
        const c = [0, 1, 2, 3, 4].map((f) => than(S, g, "down", "die", f));
        for (let f = 1; f < 5; f++)
          expect(c[f]!.cao, `${g} khung ${f}`).toBeLessThan(c[f - 1]!.cao);
        expect(c[4]!.cao).toBeLessThan(dung.cao * 0.55);
        for (const k of c) expect(k.day, g).toBeGreaterThanOrEqual(S.ground - 2);
        // khung cuối hai gối xoè ra: vạt áo trải hai bên đầu
        const goi = (f: number) => {
          const J = skeleton(S, g, "down", "die", f) as any;
          return J.legL.knee.x - J.legR.knee.x;
        };
        expect(goi(4)).toBeGreaterThan(goi(2) * 1.8);
        // thân người (không kể đuôi tóc xoã xuống mép khung) không lún quá đường chân
        for (const f of [2, 3, 4]) {
          const J = skeleton(S, g, "down", "die", f) as any;
          for (const h of [J.armR.hand, J.armL.hand])
            expect(h.y + S.g.nam.rArm, `${g} khung ${f}: bàn tay trên đất`).toBeLessThanOrEqual(
              S.ground + 0.01,
            );
          expect(J.headAnchor.y + S.headR, `${g} khung ${f}: cằm`).toBeLessThanOrEqual(S.ground);
          for (const [x, y] of [J.armR.hand, J.armL.hand, J.legR.knee, J.legL.knee].map((q) => [
            q.x,
            q.y,
          ])) {
            expect(y, `${g} khung ${f}`).toBeLessThanOrEqual(S.ground);
            expect(x > 0 && x < S.W, `${g} khung ${f}`).toBe(true);
          }
        }
        expect(c[4]!.rong).toBeGreaterThan(dung.rong * 1.3);
      }
    },
  );
  it.each(SZ.map((s) => [s.id, s]))(
    "%s: đả tọa: ngồi thấp, đùi xoè cân hai bên, bàn chân thu vào giữa, kiếm gác ngang; thở làm đầu nhấp nhô 1 px",
    (_id, S) => {
      const k = [0, 1, 2, 3].map((f) => skeleton(S, "nam", "down", "meditate", f) as any);
      const J = k[0];
      expect(J.legL.knee.x - S.cx).toBeCloseTo(S.cx - J.legR.knee.x);
      expect(J.legL.knee.x - S.cx).toBeGreaterThan(S.thigh);
      expect(Math.abs(J.legL.ankle.x - S.cx)).toBeLessThan(S.thigh * 0.5);
      expect(J.weapon.ang).toBe(0);
      expect(J.weapon.z).toBe("front");
      const dau = k.map((q) => q.headAnchor.y);
      expect(Math.max(...dau) - Math.min(...dau)).toBe(1);
      for (const g of GENDERS) {
        const t = than(S, g, "down", "meditate", 0);
        expect(t.cao).toBeLessThan(than(S, g, "down", "idle", 0).cao * 0.85);
        expect(t.day).toBeGreaterThanOrEqual(S.ground - 2);
        expect(t.day).toBeLessThanOrEqual(S.ground);
      }
    },
  );
});

describe("quy ước nhuộm: lớp chỉ dùng ĐÚNG bảng màu quy ước", () => {
  const allowed: Record<string, number[][]> = {
    "body-nam": [M.da, M.trang],
    "body-nu": [M.da, M.trang],
    "boots-1-nam": [M.chinh, M.phu],
    "boots-1-nu": [M.chinh, M.phu],
    ...Object.fromEntries(
      HAI_MOI.flatMap((m: string) => GENDERS.map((g) => [`boots-${m}-${g}`, [M.chinh, M.phu]])),
    ),
    ...Object.fromEntries(
      Object.entries({ ...OUTFITS, ...OUTFITS_NT, ...OUTFITS_SHOP }).flatMap(
        ([id, d]: [string, any]) =>
          GENDERS.map((g) => [
            `outfit-${id}-${g}`,
            [
              M.chinh,
              M.trang,
              // áo vải thô không có viền, nhưng cổ và đai vẫn dùng màu phụ
              M.phu,
              ...(d.boi || d.giua || d.kim_gau || d.kim_vai ? [M.vang] : []),
            ],
          ]),
      ),
    ),
    ...Object.fromEntries(
      GENDERS.flatMap((g) => [
        [`cloak-2-${g}`, [M.chinh, M.phu, M.trang]],
        [`cloak-3-${g}`, [M.chinh, M.phu]],
        [`cloak-4-${g}`, [M.chinh, M.phu, M.trang]],
        [`boots-4-${g}`, [M.chinh, M.phu, M.trang]],
        [`boots-5-${g}`, [M.chinh, M.phu]],
        [`boots-6-${g}`, [M.chinh, M.trang]],
      ]),
    ),
    ...Object.fromEntries(
      GENDERS.flatMap((g) => [
        [`accessory-1-${g}`, [M.chinh, M.phu, M.chuoi, M.trang]],
        [`accessory-2-${g}`, [M.chinh, M.phu]],
        [`accessory-4-${g}`, [M.chinh, M.phu, M.vang]],
        [`accessory-5-${g}`, [M.chinh, M.phu, M.vang]],
      ]),
    ),
    "hat-1": [M.chinh, M.phu, M.vang],
    "hat-2": [M.chinh, M.phu],
    "hat-3": [M.chinh, M.phu, M.vang],
    "hat-4": [M.chinh, M.phu, M.vang, M.thep],
    "hair-1-back": [M.toc, M.phu, M.vang],
    "hair-1-front": [M.toc, M.phu, M.vang],
    ...Object.fromEntries(
      Object.entries(TOC).flatMap(([m, d]: [string, any]) =>
        ["back", "front"].map((p) => [
          `hair-${m}-${p}`,
          [M.toc, M.phu, M.vang, ...(d.bac ? [M.trang] : [])],
        ]),
      ),
    ),
    ...Object.fromEntries(
      Object.entries(MAT).map(([m, d]: [string, any]) => [
        `face-${m}`,
        [M.toc, M.mat, M.trang, M.moi, ...(d.an ? [M.vang] : []), ...(d.seo ? [M.da] : [])],
      ]),
    ),
    "weapon-1": [M.thep, M.vang, M.chuoi],
    ...Object.fromEntries(
      Object.entries({ ...KIEM, ...KIEM_SHOP }).map(([m, d]: [string, any]) => [
        `weapon-${m}`,
        [
          d.luoi === RAMP.STEEL ? M.thep : M.chinh,
          M.chinh,
          M.phu,
          M.thep,
          M.trang,
          M.vang,
          M.chuoi,
        ],
      ]),
    ),
  };
  const thuMuc = (name: string) => {
    const co = (lop: string, ds: string[]) => ds.some((m) => name.startsWith(`${lop}-${m}-`));
    if (
      co("outfit", MA_SHOP.outfit!) ||
      co("boots", MA_SHOP.boots!) ||
      co("cloak", MA_SHOP.cloak!) ||
      MA_SHOP.weaponSkin!.some((m: string) => name === `weapon-${m}`)
    )
      return "shop";
    if (name.startsWith("hat-")) return "mu";
    if (name.startsWith("accessory-")) return "phu-kien";
    if (co("outfit", Y_PHUC_MOI)) return "y-phuc";
    if (co("outfit", Y_PHUC_NT) || co("cloak", MA_CHOANG)) return "ngoai-trang";
    return co("boots", HAI_MOI) ? "hai" : "l0";
  };
  it.each(SZ.flatMap((s) => Object.keys(allowed).map((n) => [s.id, n])))(
    "%s/%s.png: không màu lẻ, không bán trong suốt, có đủ dải chính của lớp",
    (id, name) => {
      const im = decodePNG(
        fs.readFileSync(repo(`docs/art/ngoai-hinh/${thuMuc(name)}/${id}/${name}.png`)),
      ) as Img;
      const ok = new Set(allowed[name]!.flat());
      const seen = colors(im);
      for (const c of seen) expect(ok.has(c), `${name}: màu lẻ #${c.toString(16)}`).toBe(true);
      // dải đầu tiên của lớp có mặt đủ sắc gốc + tối + mực (không lớp nào chỉ một màu phẳng); ô mặt chỉ vài điểm nên miễn
      if (!name.startsWith("face-"))
        for (const c of allowed[name]![0]!.slice(1))
          expect(seen.has(c), `${name}: thiếu #${c.toString(16)}`).toBe(true);
    },
  );

  it("dải nhuộm sinh từ MỘT màu gốc: bốn sắc sáng dần -> tối dần, sắc thứ hai là chính màu gốc", () => {
    const lum = (h: number) => 0.299 * (h >> 16) + 0.587 * ((h >> 8) & 255) + 0.114 * (h & 255);
    for (const c of [0xc9d6e6, 0x2f5fa8, 0xc0405e, 0x34384e, 0xf0c39c]) {
      const r = rampOf(c) as number[];
      expect(r[1]).toBe(c);
      expect(lum(r[0]!)).toBeGreaterThan(lum(r[1]!));
      expect(lum(r[1]!)).toBeGreaterThan(lum(r[2]!));
      expect(lum(r[2]!)).toBeGreaterThan(lum(r[3]!));
    }
  });
});

/** Điểm đặc của một ô: `[x, y, màu]`, toạ độ tính từ tâm đầu. */
const diem = (S: any, layer: any) => {
  const T = headTileSize(S);
  const im = layer.paint() as Img;
  const out: [number, number, number][] = [];
  for (let y = 0; y < im.h; y++)
    for (let x = 0; x < im.w; x++) {
      const i = (y * im.w + x) * 4;
      if (im.data[i + 3])
        out.push([
          x - T.ox,
          y - T.oy,
          (im.data[i]! << 16) | (im.data[i + 1]! << 8) | im.data[i + 2]!,
        ]);
    }
  return out;
};

describe("kiểu tóc (L3, #2001)", () => {
  const day = (d: [number, number, number][]) => Math.max(...d.map((q) => q[1]));

  it("có hình cho ĐÚNG mọi mã ô `hair` của shared (tóc 15-44 #2999 đã nối) + bijection tóc", () => {
    const ma = COSMETICS.filter((c) => c.slot === "hair").map((c) => c.code);
    expect([
      ...MA_TOC,
      ...MA_TOC_MOI,
      ...MA_TOC_MOI_2,
      ...MA_TOC_LO_3,
      ...MA_TOC_LO_4,
      ...MA_TOC_LO_5,
      ...MA_TOC_LO_6,
    ]).toEqual([...ma].sort((a, b) => a - b));
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: ở mỗi hướng tám kiểu cho tám hình khác nhau; không điểm nào chạm mép ô (không bị cắt)",
    (_id, S) => {
      const T = headTileSize(S);
      for (const d of DRAWN_DIRS) {
        const hinh = new Set<string>();
        for (const m of MA_TOC) {
          hinh.add(key(composeFrame(S, { ...LOOKS.nam, toc: m }, d, "idle", 0) as Img));
          for (const l of [tocSau(S, d, 0, m), tocSau(S, d, 1, m), tocTruoc(S, d, m)])
            for (const [x, y] of diem(S, l))
              expect(
                x + T.ox > 0 && x + T.ox < T.w - 1 && y + T.oy > 0 && y + T.oy < T.h - 1,
                `kiểu ${m} ${d}: (${x},${y})`,
              ).toBe(true);
        }
        expect(hinh.size, d).toBe(MA_TOC.length);
      }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: tóc không che mắt ở kiểu nào (thẳng + ngang)",
    (_id, S) => {
      const mat = new Set(M.mat);
      for (const d of ["down", "right"])
        for (const m of MA_TOC) {
          const toc = new Set(diem(S, tocTruoc(S, d, m)).map(([x, y]) => `${x},${y}`));
          for (const f of MA_MAT) {
            const con = diem(S, matTile(S, d, 0, f)).filter(([, , c]) => mat.has(c));
            expect(con.length).toBeGreaterThan(0);
            for (const [x, y] of con)
              expect(toc.has(`${x},${y}`), `tóc ${m} mặt ${f} ${d}`).toBe(false);
          }
        }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: mỗi kiểu một nét nhận dạng: xoã dài / mái thưa ngắn / búi thấp / dải lụa / sợi bạc / trâm / bím",
    (_id, S) => {
      const R = S.headR;
      const sau = (m: number, d = "up") => diem(S, tocSau(S, d, 0, m));
      const truoc = (m: number, d = "down") => diem(S, tocTruoc(S, d, m));
      // 2: dài nhất nhì, tóc mai rủ quá cằm; 3: chỉ chấm vai; 4: gáy gọn
      expect(day(sau(2))).toBeGreaterThan(R * 2.8);
      expect(day(truoc(2))).toBeGreaterThan(R * 1.4);
      expect(day(sau(3))).toBeGreaterThan(R * 1.2);
      expect(day(sau(3))).toBeLessThan(R * 2);
      expect(day(sau(4))).toBeLessThan(R * 1.7);
      // 3: mái thưa: hàng tóc ngay trên mày đứt thành nhiều lọn; kiểu 2 rẽ ngôi thì không
      const lon = (m: number) => {
        const y = Math.round(-R * 0.3);
        const xs = truoc(m)
          .filter((q) => q[1] === y)
          .map((q) => q[0])
          .sort((a, b) => a - b);
        return xs.filter((x, i) => i === 0 || x - xs[i - 1]! > 1).length;
      };
      expect(lon(3)).toBeGreaterThanOrEqual(4);
      expect(lon(2)).toBeLessThanOrEqual(2);
      // 4: nhìn ngang búi nhô ra sau gáy xa hơn kiểu 3
      const trai = (m: number) => Math.min(...sau(m, "right").map((q) => q[0]));
      expect(trai(4)).toBeLessThan(trai(3) - 1);
      // 5: dải lụa (màu phụ) buông hai bên, ra ngoài đầu
      const lua = sau(5, "down").filter(([, , c]) => M.phu.includes(c));
      expect(lua.some(([x]) => x < -R)).toBe(true);
      expect(lua.some(([x]) => x >= R)).toBe(true);
      // 6: sợi bạc ở cả ba hướng nhưng chỉ là vài sợi
      for (const d of DRAWN_DIRS) {
        const p = diem(S, tocSau(S, d, 0, 6));
        const b = p.filter(([, , c]) => M.trang.includes(c)).length;
        expect(b, d).toBeGreaterThan(5);
        expect(b, d).toBeLessThan(p.length * 0.2);
      }
      // 7: trâm cài CHÉO (vàng trải nhiều hàng); kiểu 1 trâm ngang một hàng
      const hang = (m: number) =>
        new Set(
          truoc(m)
            .filter(([, , c]) => M.vang.includes(c))
            .map((q) => q[1]),
        ).size;
      expect(hang(1)).toBe(1);
      expect(hang(7)).toBeGreaterThanOrEqual(4);
      // 8: đuôi tóc buộc cao, nhìn ngang tách khỏi gáy và lay khi `sway`
      expect(trai(8)).toBeLessThan(-R * 1.3);
      expect(key(tocSau(S, "right", 1, 8).paint() as Img)).not.toBe(
        key(tocSau(S, "right", 0, 8).paint() as Img),
      );
    },
  );
});

describe("khuôn mặt (L3, #2001) + cột nhắm mắt (#2002)", () => {
  const thay = (S: any, d: string, nham: number, m: number, c: number[]) =>
    diem(S, matTile(S, d, nham, m)).filter((q) => c.includes(q[2]));

  it("có hình cho ĐÚNG mọi mã ô `face` của shared; mặt 1 mở mắt giữ nguyên mẫu L0", () => {
    const ma = COSMETICS.filter((c) => c.slot === "face").map((c) => c.code);
    expect([
      ...MA_MAT,
      ...MA_MAT_MOI,
      ...MA_MAT_MOI_2,
      ...MA_MAT_LO_3,
      ...MA_MAT_LO_4,
      ...MA_MAT_LO_5,
      ...MA_MAT_LO_6,
    ]).toEqual([...ma].sort((a, b) => a - b));
    for (const S of SZ)
      for (const d of DRAWN_DIRS)
        expect(key(matTile(S, d, 0, 1).paint() as Img)).toBe(key(faceTile(S, d).paint() as Img));
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: với MỌI kiểu tóc, mở mắt thì sáu mặt ra sáu hình khác nhau (mái không che mất nét riêng); hướng lên không có mặt",
    (_id, S) => {
      for (const d of ["down", "right"])
        for (const toc of MA_TOC)
          for (const [a, f] of [
            ["idle", 0],
            ["meditate", 0],
          ] as const) {
            const hinh = new Set(
              MA_MAT.map((mat: number) =>
                key(composeFrame(S, { ...LOOKS.nam, toc, mat }, d, a, f) as Img),
              ),
            );
            // nhìn ngang + nhắm mắt + mái thưa (tóc 3, 7) che trán: ấn của mặt 5 khuất hẳn nên trùng mặt 2, chấp nhận MỘT cặp
            const it = d === "right" && a === "meditate" && (toc === 3 || toc === 7) ? 1 : 0;
            expect(hinh.size, `tóc ${toc} ${d} ${a}`).toBe(MA_MAT.length - it);
          }
      for (const m of MA_MAT)
        for (let c = 0; c < COT_MAT; c++) expect(diem(S, matTile(S, "up", c, m))).toEqual([]);
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: cột 1 nhắm mắt (không còn lòng trắng / con ngươi, còn vệt mi), miệng giữ nguyên",
    (_id, S) => {
      for (const d of ["down", "right"])
        for (const m of MA_MAT) {
          const nhan = `mặt ${m} ${d}`;
          expect(thay(S, d, 0, m, M.mat).length, nhan).toBeGreaterThan(0);
          expect(thay(S, d, 1, m, [...M.mat, ...M.trang]), nhan).toEqual([]);
          // vệt mi ở hàng dưới mi trên: mỗi mắt ít nhất hai điểm
          const mi = thay(S, d, 1, m, M.toc).filter((q) => q[1] === 1);
          expect(mi.length, nhan).toBeGreaterThanOrEqual(d === "down" ? 4 : 2);
          expect(thay(S, d, 1, m, M.moi), nhan).toEqual(thay(S, d, 0, m, M.moi));
        }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: nét riêng từng mặt: mày xếch / má ửng + miệng cười / môi nhạt / ấn vàng + mắt lim dim / sẹo cắt mày",
    (_id, S) => {
      // 2: đuôi mày cao hơn đầu mày ở cả hai bên
      const may = thay(S, "down", 1, 2, M.toc).filter((q) => q[1] <= -2);
      for (const ben of [may.filter((q) => q[0] < 0), may.filter((q) => q[0] >= 0)]) {
        const giua = (q: number[]) => Math.abs(q[0]! + 0.5);
        const xep = [...ben].sort((a, b) => giua(a) - giua(b));
        expect(xep.at(-1)![1]).toBeLessThan(xep[0]![1]);
      }
      // đuôi mi mỗi bên một điểm, NGOÀI con mắt: mặt 2 xếch lên một hàng, mặt 4 ngang mi, mặt 1 không có
      const tron = (m: number) => thay(S, "down", 0, m, [...M.mat, ...M.trang]).map((q) => q[0]);
      const duoi = (m: number, hang: number) =>
        thay(S, "down", 0, m, M.toc)
          .filter((q) => q[1] === hang)
          .map((q) => q[0])
          .filter((x) => x < Math.min(...tron(m)) || x > Math.max(...tron(m)));
      expect(duoi(2, -1)).toHaveLength(2);
      expect(duoi(4, 0)).toHaveLength(2);
      for (const h of [-1, 0]) expect(duoi(1, h)).toEqual([]);
      // 3: khoé miệng cao hơn giữa miệng, hai má ửng ở ngoài khoé
      const moi = thay(S, "down", 0, 3, M.moi);
      const hang = (dk: (x: number) => boolean) => moi.filter((q) => dk(q[0])).map((q) => q[1]);
      expect(Math.max(...hang((x) => x === 1 || x === -2))).toBeLessThan(
        Math.min(...hang((x) => x === 0 || x === -1)),
      );
      expect(moi.some((q) => q[0] < -3) && moi.some((q) => q[0] >= 3)).toBe(true);
      // 4: môi chỉ dùng hai sắc nhạt; các mặt khác có sắc sẫm hơn
      expect(thay(S, "down", 0, 4, M.moi.slice(2))).toEqual([]);
      // 5: ấn vàng ở giữa hai mày, không có lòng trắng
      const an = thay(S, "down", 0, 5, M.vang);
      expect(an.map((q) => q[0]).sort((a, b) => a - b)).toEqual([-1, 0]);
      expect(thay(S, "down", 0, 5, M.trang)).toEqual([]);
      for (const m of MA_MAT.filter((k: number) => k !== 5))
        expect(thay(S, "down", 0, m, M.trang).length, `mặt ${m}`).toBeGreaterThan(0);
      // 6: sẹo MỘT cột, có điểm trên mày lẫn dưới mắt, chỉ một bên mặt
      for (const d of ["down", "right"]) {
        const seo = thay(S, d, 0, 6, M.da);
        expect(new Set(seo.map((q) => q[0])).size, d).toBe(1);
        expect(seo.some((q) => q[1] < 0) && seo.some((q) => q[1] > 1), d).toBe(true);
      }
    },
  );

  it("bảng neo: `facePose` = 1 đúng ở đả tọa và ba khung cuối của gục, 0 ở mọi khung khác; tờ mặt đủ cột đó", () => {
    for (const S of SZ) {
      const A = anchorsOf(S) as any;
      for (const [d, a, f] of frames()) {
        const nham = a === "meditate" || (a === "die" && f >= 2);
        expect(A.khung_hinh[d][a][f].facePose, `${d} ${a} ${f}`).toBe(nham ? 1 : 0);
      }
      const o = headTileSize(S);
      for (const m of MA_MAT) {
        const im = decodePNG(
          fs.readFileSync(repo(`docs/art/ngoai-hinh/l0/${S.id}/face-${m}.png`)),
        ) as Img;
        expect([im.w, im.h], `mặt ${m}`).toEqual([COT_MAT * o.w, DRAWN_DIRS.length * o.h]);
      }
    }
  });
});

describe("hai giới, hai cỡ, áo sinh từ dữ liệu", () => {
  it("thân nam to hơn thân nữ ở cả hai cỡ", () => {
    for (const S of SZ) {
      // đếm điểm của lớp thân: thân nam (vai, eo, tay chân to hơn) nhiều điểm hơn thân nữ ở mọi hướng
      const width = (g: string) =>
        DRAWN_DIRS.reduce((n: number, d: string) => {
          const b = frameLayers(S, (LOOKS as any)[g], d, "idle", 0).parts.body.layer.paint() as Img;
          return n + b.data.filter((v, i) => i % 4 === 3 && v > 0).length;
        }, 0);
      expect(width("nam")).toBeGreaterThan(width("nu"));
    }
  });

  it("áo MỚI chỉ cần một bảng số: áo ngắn không cổ chéo cho hình khác, ít điểm hơn đạo bào, vẫn chỉ dùng dải quy ước", () => {
    const ngan = {
      collar: "none",
      belt: true,
      hem: false,
      cuff: false,
      nam: { sleeve: { len: 0.3, flare: 0.4 }, skirt: { len: 0.7, flare: 0.5 } },
      nu: { sleeve: { len: 0.3, flare: 0.4 }, skirt: { len: 0.8, flare: 0.8 } },
    };
    for (const S of SZ)
      for (const g of GENDERS)
        for (const [d, a, f] of frames()) {
          const J = skeleton(S, g, d, a, f);
          const dai = outfitLayer(S, J, (OUTFITS as any).dao_bao).paint() as Img;
          const moi = outfitLayer(S, J, ngan).paint() as Img;
          const n = (im: Img) => im.data.filter((_, i) => i % 4 === 3 && _ > 0).length;
          expect(n(moi), `${S.id} ${g} ${d} ${a} ${f}`).toBeLessThan(n(dai));
          expect(n(moi)).toBeGreaterThan(40);
          const ok = new Set([...M.chinh, ...M.phu]);
          for (const c of colors(moi)) expect(ok.has(c)).toBe(true);
        }
  });
});

describe("kiếm theo vũ khí đang cầm + ngoại trang (L3, #2001)", () => {
  /** Điểm có hình của một ô kiếm góc 0 (chỉ sang phải): [t dọc lưỡi từ chuôi, s ngang, màu]. */
  const o = (S: any, m: string, ang = 0) => {
    const im = kiemTile(S, ang, m).paint() as Img;
    const r: [number, number, number][] = [];
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++) {
        const i = (y * im.w + x) * 4;
        if (im.data[i + 3])
          r.push([
            x - im.w / 2,
            y - im.h / 2,
            (im.data[i]! << 16) | (im.data[i + 1]! << 8) | im.data[i + 2]!,
          ]);
      }
    return r;
  };
  /** Bề ngang lưỡi ở từng cột (bỏ tay chắn ở gốc). */
  const ngang = (S: any, m: string) => {
    const c = new Map<number, number[]>();
    for (const [x, y] of o(S, m)) if (x >= 6) c.set(x, [...(c.get(x) ?? []), y]);
    return c;
  };
  const rong = (S: any, m: string) => Math.max(...[...ngang(S, m).values()].map((v) => v.length));

  it("đủ MỌI vũ khí của shared + mọi mã ô `weaponSkin`; ngoại trang có màu riêng; kiếm 1 giữ nguyên mẫu L0", () => {
    const vk = Object.values(ITEM_BY_ID).filter((i) => i.equip?.slot === "weapon");
    // Vũ khí lô 3-6 (mã 8-31, #2999) mở bán dần: mã nào vào `COSMETICS` thì phải có hình, có màu và đúng `id` của bảng hình; KHÔNG chép sang `SHOP`.
    // Khung của các lô này KHÔNG xét ở tệp này: gói v2 trong game có lề ô, `client/src/gfx/avatar/compose-pad.test.ts` đo mọi vũ khí trên lề thật.
    const lo: Record<string, { id: string }> = {
      ...KIEM_LO_3,
      ...KIEM_LO_4,
      ...KIEM_LO_5,
      ...KIEM_LO_6,
    };
    const loMau: Record<string, number[]> = {
      ...KIEM_LO_3_MAU,
      ...KIEM_LO_4_MAU,
      ...KIEM_LO_5_MAU,
      ...KIEM_LO_6_MAU,
    };
    const skin = COSMETICS.filter((c) => c.slot === "weaponSkin");
    for (const c of skin.filter((x) => x.code in lo)) {
      expect(lo[c.code]!.id, c.id).toBe(c.id);
      expect(loMau[c.code], c.id).toHaveLength(2);
    }
    const nt = skin.map((c) => String(c.code)).filter((m) => !(m in lo));
    expect(vk.length).toBeGreaterThan(0);
    expect([...MA_KIEM, ...MA_SHOP.weaponSkin!].sort()).toEqual(
      ["1", ...nt, ...vk.map((i) => i.id)].sort(),
    );
    expect([...Object.keys(KIEM_MAU), ...MA_SHOP.weaponSkin!].sort()).toEqual([...nt].sort());
    for (const S of SZ)
      for (let a = 0; a < 8; a++)
        expect(key(kiemTile(S, a, "1").paint() as Img)).toBe(key(weaponTile(S, a).paint() as Img));
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: cùng cỡ ô, không chạm mép ô, dài bằng mẫu L0 (vệt chiêu bám mũi kiếm); tám góc và mọi thanh ra hình khác nhau",
    (_id, S) => {
      const n = weaponTile(S, 0).w;
      const mui = Math.max(...o(S, "1").map((q) => q[0]));
      const dang = new Set<string>();
      for (const m of [...MA_KIEM, ...MA_SHOP.weaponSkin!]) {
        const goc = new Set<string>();
        for (let a = 0; a < 8; a++) {
          const t = kiemTile(S, a, m);
          expect([t.w, t.h]).toEqual([n, n]);
          for (const [x, y] of o(S, m, a))
            expect(Math.max(Math.abs(x + 0.5), Math.abs(y + 0.5)), `${m} góc ${a}`).toBeLessThan(
              n / 2 - 1,
            );
          goc.add(key(t.paint() as Img));
        }
        expect(goc.size, m).toBe(8);
        expect(Math.abs(Math.max(...o(S, m).map((q) => q[0])) - mui), `${m}: mũi`).toBeLessThan(2);
        // chỉ hình dáng, không tính màu
        dang.add(
          o(S, m)
            .map((q) => `${q[0]},${q[1]}`)
            .join(";"),
        );
      }
      expect(dang.size).toBe(MA_KIEM.length + MA_SHOP.weaponSkin!.length);
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: nét riêng theo tên: Huyền Quy bản to nhất, Nanh Nguyệt cong một bên, Xích Mãng lượn, Tàn Ý gãy rời, Hạt Vĩ có móc, Lang Nha răng cưa hai bên, sống kiếm một nét",
    (_id, S) => {
      const tam = (m: string) =>
        [...ngang(S, m)]
          .sort((a, b) => a[0] - b[0])
          .map(([, v]) => (Math.min(...v) + Math.max(...v)) / 2);
      for (const m of MA_KIEM.filter((k: string) => k !== "huyen_quy_kiem"))
        expect(rong(S, "huyen_quy_kiem"), m).toBeGreaterThanOrEqual(rong(S, m));
      expect(rong(S, "huyen_quy_kiem")).toBeGreaterThan(rong(S, "1") + 1);
      // cong đều về một bên; lượn thì đổi chiều
      const nguyet = tam("kiem_nanh_nguyet");
      expect(nguyet.at(-1)! - nguyet[0]!).toBeGreaterThanOrEqual(1.5);
      const buoc = (v: number[]) => v.slice(1).map((c, i) => Math.sign(c - v[i]!));
      expect(buoc(nguyet)).not.toContain(-1);
      const mang = tam("xich_mang_kiem");
      expect(buoc(mang)).toEqual(expect.arrayContaining([1, -1]));
      expect(Math.max(...mang) - Math.min(...mang)).toBeGreaterThanOrEqual(1.5);
      expect(new Set(tam("1")).size).toBe(1);
      // gãy: phần mũi không dính phần gốc (tô loang từ chuôi không tới mũi)
      const lien = (m: string) => {
        const co = new Set(o(S, m).map((q) => `${q[0]},${q[1]}`));
        const tham = new Set<string>();
        const cho: [number, number][] = [[-2, 0]];
        while (cho.length) {
          const [x, y] = cho.pop()!;
          const k = `${x},${y}`;
          if (!co.has(k) || tham.has(k)) continue;
          tham.add(k);
          cho.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
        }
        return co.size - tham.size;
      };
      expect(lien("kiem_tan_y")).toBeGreaterThan(3);
      expect(lien("1")).toBe(0);
      expect(lien("kiem_pha_an")).toBe(0);
      // móc: gần mũi nhô ra một bên hơn hẳn giữa lưỡi
      const day = (m: string, t0: number, t1: number) =>
        Math.max(
          ...o(S, m)
            .filter((q) => q[0] >= t0 && q[0] < t1)
            .map((q) => q[1]),
        );
      const L = S.blade;
      expect(day("kiem_hat_vi", 3 + L * 0.7, 3 + L * 0.95)).toBeGreaterThan(
        day("kiem_hat_vi", 3 + L * 0.4, 3 + L * 0.65),
      );
      // răng cưa: mép dưới và mép trên đều nhấp nhô ở nửa gốc lưỡi
      const nua = [...ngang(S, "lang_nha_kiem")].filter(([x]) => x < 3 + L * 0.7).map(([, v]) => v);
      expect(new Set(nua.map((v) => Math.min(...v))).size).toBeGreaterThan(1);
      expect(new Set(nua.map((v) => Math.max(...v))).size).toBeGreaterThan(1);
      // lưỡi hắc giao vẫn đen: màu chính nhiều hơn màu phụ ở phần lưỡi
      for (const m of ["hac_giao_kiem", "4"]) {
        const l = o(S, m).filter((q) => q[0] >= 6);
        const c = (d: number[]) => l.filter((q) => d.slice(0, 3).includes(q[2])).length;
        expect(c(M.phu), m).toBeGreaterThan(2);
        expect(c(M.chinh), m).toBeGreaterThan(c(M.phu));
      }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: MỌI thanh kiếm nằm trọn trong khung ở mọi tư thế (gục: lưỡi kiếm nằm trên đất được lẹm tối đa 5 điểm)",
    (_id, S) => {
      const diem = new Map<string, [number, number, number][]>();
      const moi = [...MA_KIEM, ...MA_SHOP.weaponSkin!];
      for (const m of moi) for (let a = 0; a < 8; a++) diem.set(`${m}|${a}`, o(S, m, a));
      for (const d of DRAWN_DIRS)
        for (const [a, n] of Object.entries(SHEET_ANIMS))
          for (let f = 0; f < (n as number); f++) {
            const w = (skeleton(S, "nam", d, a, f) as any).weapon;
            for (const m of moi) {
              const ngoai = diem
                .get(`${m}|${w.ang}`)!
                .filter(
                  ([x, y]) => w.x + x < 0 || w.y + y < 0 || w.x + x >= S.W || w.y + y >= S.H,
                ).length;
              expect(ngoai, `${m} ${d} ${a} ${f}`).toBeLessThanOrEqual(a === "die" ? 5 : 0);
            }
          }
    },
  );

  it("bảng màu kiếm riêng: kiếm đổi màu theo vũ khí, áo không đổi theo", () => {
    const S = SZ[1];
    const ve = (kiemMau: number[]) =>
      composeFrame(S, { ...LOOKS.nam, kiem: "han_vu_kiem", kiemMau }, "down", "idle", 0) as Img;
    const a = colors(ve([0x6ab4e8, 0xf0a030]));
    expect(a.has(0x6ab4e8)).toBe(true);
    expect(a.has(LOOKS.nam.main[1]!)).toBe(true);
    expect(colors(ve([0x112233, 0xf0a030])).has(0x6ab4e8)).toBe(false);
  });
});

describe("y phục theo bậc áo bào (L3, #2001)", () => {
  const MOI = Y_PHUC_MOI as string[];
  const ao = (S: any, id: string, g: string, d: string, a: string, f: number) =>
    frameLayers(S, { ...(LOOKS as any)[g], outfit: id }, d, a, f).parts.outfit.layer.paint() as Img;
  const dem = (im: Img, c: number[], dk: (x: number, y: number) => boolean = () => true) =>
    diemAnh(im).filter(([x, y, m]) => c.includes(m) && dk(x, y)).length;
  const diemAnh = (im: Img) => {
    const o: [number, number, number][] = [];
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++) {
        const i = (y * im.w + x) * 4;
        if (im.data[i + 3])
          o.push([x, y, (im.data[i]! << 16) | (im.data[i + 1]! << 8) | im.data[i + 2]!]);
      }
    return o;
  };

  it("sáu bậc, bậc 1 (Luyện Khí) là đạo bào mẫu; mỗi bậc một bảng số riêng", () => {
    expect(OUTFIT_BAC).toHaveLength(6);
    expect(OUTFIT_BAC[1]).toBe("dao_bao");
    expect([...OUTFIT_BAC].sort()).toEqual(Object.keys(OUTFITS).sort());
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: ở MỌI khung năm bộ mới không chạm mép khung (lúc đứng thì kể cả đáy), và sáu bộ ra sáu hình khác nhau",
    (_id, S) => {
      for (const g of GENDERS)
        for (const d of DRAWN_DIRS)
          for (const [a, n] of Object.entries(SHEET_ANIMS))
            for (let f = 0; f < (n as number); f++) {
              const nhan = `${g} ${d} ${a} ${f}`;
              const ngoi = pose(a, f).ngoi; // quỳ / nằm / ngồi: tay áo trải trên đất, sát hàng cuối
              const hinh = OUTFIT_BAC.map((id: string) => ao(S, id, g, d, a, f));
              expect(new Set(hinh.map(key)).size, nhan).toBe(6);
              OUTFIT_BAC.forEach((id: string, i: number) => {
                if (!MOI.includes(id)) return;
                const cham = diemAnh(hinh[i]!).filter(
                  ([x, y]) => x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1),
                );
                expect(cham, `${id} ${nhan}`).toEqual([]);
              });
            }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: dấu hiệu từng bậc: áo vải lộ hài và không viền gấu; khoác vai; dải giữa + khoá vàng; vạt xẻ lụa trắng; bậc cao nhất đủ vai, vàng, sóng",
    (_id, S) => {
      for (const g of GENDERS) {
        const J = skeleton(S, g, "down", "idle", 0) as any;
        const im = (id: string, d = "down") => ao(S, id, g, d, "idle", 0);
        const day = (i: Img) => Math.max(...diemAnh(i).map((q) => q[1]));
        // áo vải kết thúc trên cổ hài, mọi bộ khác dài hơn; gấu áo vải không có màu phụ
        for (const id of OUTFIT_BAC.slice(1))
          expect(day(im("vai_tho")), id).toBeLessThan(day(im(id)) - 1);
        expect(dem(im("vai_tho"), M.phu, (_x, y) => y > J.hipC.y + S.thigh * 0.6)).toBe(0);
        // khoác vai: màu phụ phủ ra tới đầu vai, ở CẢ hướng ngang (không bị tay áo che)
        const vai = (id: string, d: string) => {
          const K = skeleton(S, g, d, "idle", 0) as any;
          const y = Math.round(K.shC.y) + 1;
          return dem(im(id, d), M.phu, (_x, v) => v >= y && v <= y + 1);
        };
        for (const d of ["down", "right"])
          for (const id of ["phap_y", "vu_y", "tien_bao"])
            expect(vai(id, d), `${id} ${d}`).toBeGreaterThan(vai("dao_bao", d) + S.headR * 0.6);
        // nhìn ngang: ngay TRÊN vai tay gần là khoác vai (phụ / vàng), không phải ống tay
        const N = skeleton(S, g, "right", "idle", 0) as any;
        const [vx, vy] = [Math.floor(N.armR.sh.x), Math.round(N.armR.sh.y) + 1];
        const mauVai = (id: string) =>
          diemAnh(im(id, "right")).find(([x, y]) => x === vx && y === vy)?.[2];
        for (const id of ["phap_y", "vu_y", "tien_bao"])
          expect([...M.phu, ...M.vang], `${id}: vai tay gần`).toContain(mauVai(id));
        expect(M.chinh).toContain(mauVai("dao_bao"));
        // viền vàng ở vai và khoá vàng ở đai
        const eo = Math.round(J.waistC.y);
        const oVai = (_x: number, y: number) => y < eo - 1;
        for (const id of ["vu_y", "tien_bao"])
          expect(dem(im(id), M.vang, oVai), `${id}: viền vai`).toBeGreaterThan(3);
        for (const id of ["kim_van", "vu_y", "tien_bao"])
          expect(
            dem(im(id), M.vang, (x, y) => y >= eo && y <= eo + 1 && Math.abs(x - S.cx) <= 2),
            `${id}: khoá đai`,
          ).toBeGreaterThan(0);
        // vàng: chỉ các bộ từ Kim Đan
        for (const id of ["vai_tho", "dao_bao", "phap_y"]) expect(dem(im(id), M.vang), id).toBe(0);
        const duoi = (_x: number, y: number) => y > J.hipC.y;
        for (const id of ["kim_van", "tien_bao"]) {
          const giua = diemAnh(im(id)).filter(
            ([x, y, m]) => M.phu.includes(m) && Math.abs(x - S.cx) <= 2 && duoi(x, y),
          );
          expect(
            new Set(giua.map((q) => q[1])).size,
            `${id}: dải giữa chạy dọc vạt`,
          ).toBeGreaterThan(S.shin);
          expect(dem(im(id), M.vang, duoi), `${id}: vàng ở vạt`).toBeGreaterThan(S.headR);
        }
        expect(dem(im("vu_y"), M.vang, duoi), "vạt vu_y chỉ có mấu tua").toBeLessThanOrEqual(2);
        expect(dem(im("vu_y"), M.vang), "viền vai + khoá đai").toBeGreaterThan(3);
        // vạt xẻ: lụa trắng nhiều hơn hẳn mọi bộ khác, không lộ ở lưng
        const trang = (id: string, d = "down") => dem(im(id, d), M.trang, duoi);
        for (const id of OUTFIT_BAC.filter((k: string) => k !== "vu_y"))
          expect(trang("vu_y"), id).toBeGreaterThan(trang(id) + 2 * S.headR);
        expect(trang("vu_y", "up")).toBe(0);
        // gợn sóng: bề dày viền gấu đổi theo cột (hai mức, mỗi mức ít nhất ba cột)
        const dayGau = new Map<number, number>();
        for (const [x, y, m] of diemAnh(im("phap_y")))
          if (M.phu.includes(m) && y > J.hipC.y + S.thigh) dayGau.set(x, (dayGau.get(x) ?? 0) + 1);
        const muc = [...dayGau.values()];
        const dinh = Math.max(...muc);
        for (const k of [dinh, dinh - 1])
          expect(muc.filter((v) => v === k).length, `sóng mức ${k}`).toBeGreaterThanOrEqual(3);
        const phuGau = (id: string) =>
          dem(im(id), M.phu, (_x, y) => y >= day(im(id)) - 5 && y < day(im(id)) - 1);
        expect(phuGau("phap_y")).toBeGreaterThan(phuGau("dao_bao") + S.headR);
      }
    },
  );
});

describe("y phục ngoại trang (L3, #2001)", () => {
  type D = [number, number, number];
  const lop = (S: any, id: string, g: string, d: string, a: string, f: number, ten = "outfit") =>
    (frameLayers(S, { ...(LOOKS as any)[g], outfit: id }, d, a, f).parts as any)[
      ten
    ].layer.paint() as Img;
  const diemAnh = (im: Img) => {
    const o: D[] = [];
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++) {
        const i = (y * im.w + x) * 4;
        if (im.data[i + 3])
          o.push([x, y, (im.data[i]! << 16) | (im.data[i + 1]! << 8) | im.data[i + 2]!]);
      }
    return o;
  };

  it("đủ mọi mã ô `outfit` của shared, mỗi mã một bảng số + một cặp màu; không trùng khoá với y phục theo bậc", () => {
    const ma = COSMETICS.filter((c) => c.slot === "outfit").map((c) => String(c.code));
    // Đủ mọi mã ô `outfit`: cốt (Y_PHUC_NT) + shop + khởi đầu (MA_OUTFIT_KD) + y phục lô 2-6 (lấy từ OUTFITS_TP2..5, KHÔNG gõ tay).
    const maHyVong = [
      ...Y_PHUC_NT,
      ...MA_SHOP.outfit!,
      ...MA_OUTFIT_KD,
      ...MA_OUTFIT_TP2,
      ...MA_OUTFIT_TP3,
      ...MA_OUTFIT_TP4,
      ...MA_OUTFIT_TP5,
    ];
    expect(ma.sort()).toEqual([...maHyVong].sort());
    expect(Object.keys(Y_PHUC_MAU)).toEqual(Y_PHUC_NT);
    for (const m of Y_PHUC_NT) expect(Object.keys(OUTFITS)).not.toContain(m);
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: MỌI khung: không chạm mép, khác nhau và khác mọi bộ theo bậc",
    (_id, S) => {
      for (const g of GENDERS)
        for (const d of DRAWN_DIRS)
          for (const [a, n] of Object.entries(SHEET_ANIMS))
            for (let f = 0; f < (n as number); f++) {
              const nhan = `${g} ${d} ${a} ${f}`;
              const ngoi = pose(a, f).ngoi;
              const nt = [...Y_PHUC_NT, ...MA_SHOP.outfit!].map((id: string) =>
                lop(S, id, g, d, a, f),
              );
              const bac = OUTFIT_BAC.map((id: string) => lop(S, id, g, d, a, f));
              expect(new Set([...nt, ...bac].map(key)).size, nhan).toBe(nt.length + bac.length);
              nt.forEach((im: Img, i: number) =>
                expect(
                  diemAnh(im).filter(
                    ([x, y]) => x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1),
                  ),
                  `${[...Y_PHUC_NT, ...MA_SHOP.outfit!][i]} ${nhan}`,
                ).toEqual([]),
              );
            }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: hoạ tiết theo tên: gấu núi có đỉnh cao thấp; sương trắng dày dần xuống gấu; gấu + cổ lông trắng, vạt có mây",
    (_id, S) => {
      for (const g of GENDERS) {
        const J = skeleton(S, g, "down", "idle", 0) as any;
        const vat = (id: string, d = "down") =>
          diemAnh(lop(S, id, g, d, "idle", 0)).filter(([, y]) => y > J.hipC.y + S.thigh * 0.3);
        const cot = (o: D[], mau: number[]) => {
          const c = new Map<number, number>();
          for (const [x, , m] of o) if (mau.includes(m)) c.set(x, (c.get(x) ?? 0) + 1);
          return c;
        };
        // núi: bề cao màu phụ đổi theo cột, chênh ít nhất 3 px, thấy ở cả lưng
        for (const d of ["down", "up"]) {
          const cao = [...cot(vat("3", d), M.phu).values()];
          expect(Math.max(...cao) - Math.min(...cao), `núi ${d}`).toBeGreaterThanOrEqual(3);
        }
        // sương: tỉ lệ trắng tăng dần theo ba phần của vạt, phần cuối trên nửa
        const o = vat("4").filter(([, , m]) => m !== M.chinh[3] && m !== M.trang[3]);
        const [y0, y1] = [Math.min(...o.map((p) => p[1])), Math.max(...o.map((p) => p[1]))];
        const ti = [0, 1, 2].map((k) => {
          const q = o.filter(([, y]) => Math.min(2, Math.floor(((y - y0) * 3) / (y1 - y0))) === k);
          return q.filter((p) => M.trang.includes(p[2])).length / q.length;
        });
        expect(ti[0]).toBeLessThan(ti[1]!);
        expect(ti[1]).toBeLessThan(ti[2]!);
        expect(ti[2]).toBeGreaterThan(0.5);
        // lông: hai hàng trên nét viền gấu trắng ở mọi cột giữa; cổ lông trắng; mây màu phụ nằm TRÊN gấu
        const h = vat("5");
        const gau = Math.max(...h.map((p) => p[1]));
        const giua = h.filter(([x, y]) => Math.abs(x - S.cx) <= 3 && y < gau && y >= gau - 1);
        expect(giua.length).toBeGreaterThan(4);
        for (const p of giua) expect(M.trang).toContain(p[2]);
        const vai = diemAnh(lop(S, "5", g, "right", "idle", 0)).filter(
          ([, y, m]) => y < J.shC.y + S.headR * 0.6 && M.trang.includes(m),
        );
        expect(vai.length, "cổ lông").toBeGreaterThan(S.headR);
        for (const d of ["down", "up"])
          expect(
            vat("5", d).filter(([, y, m]) => M.phu.includes(m) && y < gau - 3).length,
            `mây ${d}`,
          ).toBeGreaterThan(6);
      }
    },
  );
});

describe("áo choàng ngoại trang (L3, #2001)", () => {
  type D = [number, number, number];
  const ve = (S: any, m: string, g: string, d: string, a: string, f: number) => {
    const im = choangLayer(S, skeleton(S, g, d, a, f), m).paint() as Img;
    const o: D[] = [];
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++) {
        const i = (y * im.w + x) * 4;
        if (im.data[i + 3])
          o.push([x, y, (im.data[i]! << 16) | (im.data[i + 1]! << 8) | im.data[i + 2]!]);
      }
    return o;
  };

  it("đủ mọi mã ô `cloak` của shared, mỗi mã một cặp màu; lớp nằm ngay trên áo, dưới mặt và tóc ở cả ba hướng", () => {
    const ma = COSMETICS.filter((c) => c.slot === "cloak").map((c) => String(c.code));
    // Đủ mọi mã ô `cloak`: cốt (MA_CHOANG) + shop + áo choàng lô 2-6 (lấy từ CHOANG_TP2..5, KHÔNG gõ tay).
    const maHyVong = [
      ...MA_CHOANG,
      ...MA_SHOP.cloak!,
      ...MA_CHOANG_TP2,
      ...MA_CHOANG_TP3,
      ...MA_CHOANG_TP4,
      ...MA_CHOANG_TP5,
    ];
    expect(ma.sort()).toEqual([...maHyVong].sort());
    expect(Object.keys(CHOANG_MAU)).toEqual(MA_CHOANG);
    const S = SZ[1];
    for (const d of DRAWN_DIRS) {
      const khong = frameLayers(S, LOOKS.nam, d, "idle", 0);
      const co = frameLayers(S, { ...LOOKS.nam, choang: "2" }, d, "idle", 0);
      expect(khong.order).not.toContain("cloak");
      expect(co.order.filter((n: string) => n !== "cloak")).toEqual(khong.order);
      expect(co.order[co.order.indexOf("cloak") - 1]).toBe("outfit");
    }
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: MỌI khung: có hình, không chạm mép, không che mặt; bàn tay trước thân luôn lộ",
    (_id, S) => {
      for (const m of [...MA_CHOANG, ...MA_SHOP.cloak!])
        for (const g of GENDERS)
          for (const d of DRAWN_DIRS)
            for (const [a, n] of Object.entries(SHEET_ANIMS))
              for (let f = 0; f < (n as number); f++) {
                const nhan = `${m} ${g} ${d} ${a} ${f}`;
                const o = ve(S, m, g, d, a, f);
                const J = skeleton(S, g, d, a, f) as any;
                expect(o.length, nhan).toBeGreaterThan(10);
                expect(
                  o.filter(([x, y]) => x === 0 || x === S.W - 1 || y === 0 || y === S.H - 1),
                  nhan,
                ).toEqual([]);
                const gan = (p: any, r: number) =>
                  o.filter(([x, y]) => Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y) < r);
                expect(gan(J.head, S.headR * 0.6), `${nhan}: mặt`).toEqual([]);
                const tay = d === "right" ? [J.armR] : [J.armR, J.armL];
                for (const A of tay) expect(gan(A.hand, 1), `${nhan}: bàn tay`).toEqual([]);
              }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: nhìn sau phủ kín lưng tới dưới gối; nhìn trước mở giữa; chạy thì bay ra sau; ngồi xếp bằng thì không đè lên gối",
    (_id, S) => {
      for (const m of [...MA_CHOANG, ...MA_SHOP.cloak!])
        for (const g of GENDERS) {
          const J = (d: string, a: string, f: number) => skeleton(S, g, d, a, f) as any;
          const day = (o: D[]) => Math.max(...o.map((p) => p[1]));
          const trai = (o: D[]) => Math.min(...o.map((p) => p[0]));
          const lung = ve(S, m, g, "up", "idle", 0);
          const K = J("up", "idle", 0);
          expect(day(lung)).toBeGreaterThan(K.legR.knee.y + S.shin * 0.4);
          // đo ở ngang gối (ngang hông có chỗ chừa cho bàn tay)
          const goi = lung.filter((p) => p[1] === Math.round(K.legR.knee.y)).map((p) => p[0]);
          for (let x = Math.round(S.cx - K.G.hipHW); x < S.cx + K.G.hipHW; x++)
            expect(goi, `${m} ${g} gối ${x}`).toContain(x);
          const T = J("down", "idle", 0);
          const bung = ve(S, m, g, "down", "idle", 0).filter(
            ([x, y]) => Math.abs(x + 0.5 - S.cx) < 2 && y > T.waistC.y,
          );
          expect(bung).toEqual([]);
          // chạy: ở MỌI khung gấu choàng trùm quá cổ chân sau (không thò vạt áo ra sau choàng)
          for (let f = 0; f < SHEET_ANIMS.run; f++) {
            const R = J("right", "run", f);
            const sau = Math.min(R.legR.ankle.x, R.legL.ankle.x);
            expect(trai(ve(S, m, g, "right", "run", f)), `${m} ${g} chạy ${f}`).toBeLessThanOrEqual(
              Math.max(1, sau - 2),
            );
          }
          const N = J("down", "meditate", 0);
          expect(day(ve(S, m, g, "down", "meditate", 0))).toBeLessThanOrEqual(N.hipC.y + 1);
        }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: hoạ tiết theo tên: Hàn Địa có cổ lông trắng + sao rải trên lưng; Yêu Huyết viền màu phụ, gấu rách",
    (_id, S) => {
      for (const g of GENDERS) {
        const J = skeleton(S, g, "up", "idle", 0) as any;
        const duoi = (o: D[]) => o.filter((p) => p[1] > J.hipC.y);
        const han = ve(S, "2", g, "up", "idle", 0);
        const trang = (o: D[]) => o.filter((p) => M.trang.includes(p[2]));
        // sao xen hai màu: trắng và màu phụ
        const sao = duoi(han).filter((p) => M.trang.includes(p[2]) || M.phu.includes(p[2]));
        expect(sao.length, "sao").toBeGreaterThan(5);
        expect(trang(sao).length).toBeGreaterThan(0);
        for (const [x, y] of sao)
          expect(
            sao.filter((q) => Math.abs(q[0] - x) + Math.abs(q[1] - y) === 1),
            "sao rời nhau",
          ).toEqual([]);
        for (const d of ["down", "right"])
          expect(
            trang(ve(S, "2", g, d, "idle", 0)).filter((p) => p[1] < J.shC.y + 3).length,
            `cổ lông ${d}`,
          ).toBeGreaterThan(S.headR);
        const yeu = duoi(ve(S, "3", g, "up", "idle", 0));
        const gau = new Map<number, number>();
        for (const [x, y] of yeu) gau.set(x, Math.max(gau.get(x) ?? 0, y));
        expect(new Set(gau.values()).size, "gấu rách").toBeGreaterThanOrEqual(3);
        for (const d of DRAWN_DIRS)
          expect(
            ve(S, "3", g, d, "idle", 0).filter((p) => M.phu.includes(p[2])).length,
            `viền ${d}`,
          ).toBeGreaterThan(10);
      }
    },
  );

  it("bảng màu choàng riêng: áo và hài không đổi theo", () => {
    const l = { ...LOOKS.nam, choang: "2", choangMau: CHOANG_MAU[2] };
    const c = colors(composeFrame(SZ[1], l, "right", "idle", 0) as Img);
    expect(c.has(CHOANG_MAU[2][0]!)).toBe(true);
    expect(c.has(LOOKS.nam.main[1]!)).toBe(true);
  });
});

describe("phụ kiện (ô `accessory`, L3, #2001)", () => {
  type D = [number, number, number];
  const ve = (S: any, m: string, g: string, d: string, a = "idle", f = 0) => {
    const im = phuKienLayer(S, skeleton(S, g, d, a, f), m).paint() as Img;
    const o: D[] = [];
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++) {
        const i = (y * im.w + x) * 4;
        if (im.data[i + 3])
          o.push([x, y, (im.data[i]! << 16) | (im.data[i + 1]! << 8) | im.data[i + 2]!]);
      }
    return o;
  };
  const mau = (o: D[], dai: number[]) => o.filter((p) => dai.includes(p[2]));

  it("sáu món cơ bản theo đề xuất ngoại trang, mỗi món một cặp màu; mã lô 2-6 khớp bảng hình; mọi phụ kiện trong `shared` phải có hình", () => {
    expect(MA_PHU_KIEN).toEqual(["1", "2", "3", "4", "5", "6"]);
    expect(Object.keys(PHU_KIEN_MAU)).toEqual(MA_PHU_KIEN);
    const tl = fs.readFileSync(repo("docs/NGOAI_TRANG_DE_XUAT.md"), "utf-8");
    for (const m of MA_PHU_KIEN)
      expect(tl).toContain(`| \`${PHU_KIEN[m].id}\` | ${PHU_KIEN[m].ten} |`);
    // Phụ kiện lô 2-6 (#2999) nối `COSMETICS`: id phải khớp `id` của bảng hình `PHU_KIEN_2..6` (canh lỗi đặt tên).
    const phuKienArt = {
      7: PHU_KIEN_2,
      8: PHU_KIEN_2,
      9: PHU_KIEN_2,
      10: PHU_KIEN_2,
      11: PHU_KIEN_3,
      12: PHU_KIEN_3,
      13: PHU_KIEN_3,
      14: PHU_KIEN_3,
      15: PHU_KIEN_4,
      16: PHU_KIEN_4,
      17: PHU_KIEN_4,
      18: PHU_KIEN_4,
      19: PHU_KIEN_5,
      20: PHU_KIEN_5,
      21: PHU_KIEN_5,
      22: PHU_KIEN_5,
      23: PHU_KIEN_6,
      24: PHU_KIEN_6,
      25: PHU_KIEN_6,
      26: PHU_KIEN_6,
    };
    for (const c of COSMETICS.filter((x) => x.slot === "accessory")) {
      if (c.code <= 6) expect(PHU_KIEN[c.code]?.id, c.id).toBe(c.id);
      else {
        const art = phuKienArt[c.code];
        expect(art, `${c.id} mã phụ kiện ${c.code} không có trong bảng hình`).toBeDefined();
        expect(art![c.code].id, c.id).toBe(c.id);
      }
    }
  });

  it("nằm ngay dưới `hairFront` ở cả ba hướng, chỉ có khi đeo, nhuộm bằng bảng riêng; `anchors.json` khai `accessory` ngay trước `hairFront`", () => {
    const S = SZ[1];
    for (const d of DRAWN_DIRS) {
      const khong = frameLayers(S, LOOKS.nam, d, "idle", 0);
      const co = frameLayers(S, { ...LOOKS.nam, phuKien: "2", choang: "2" }, d, "idle", 0);
      expect(khong.order).not.toContain("accessory");
      const o = co.order as string[];
      expect(o[o.indexOf("accessory") + 1]).toBe("hairFront");
      expect(o.indexOf("accessory")).toBeGreaterThan(o.indexOf("cloak"));
      expect(o.filter((n) => n !== "accessory" && n !== "cloak")).toEqual(khong.order);
    }
    for (const s of SZ)
      for (const d of DRAWN_DIRS) {
        const o = anchorsOf(s).thu_tu_lop[d] as string[];
        expect(o[o.indexOf("accessory") + 1], `${s.id} ${d}`).toBe("hairFront");
        expect(o.filter((n) => n === "accessory")).toHaveLength(1);
      }
    const l = { ...LOOKS.nam, phuKien: "2", phuKienMau: PHU_KIEN_MAU[2] };
    const c = colors(composeFrame(S, l, "down", "idle", 0) as Img);
    for (const x of PHU_KIEN_MAU[2]) expect(c.has(x)).toBe(true);
    expect(c.has(LOOKS.nam.main[1]!)).toBe(true);
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: MỌI khung: không chạm mép, chỉ mặt nạ được nằm trên mặt; mặt nạ không che mắt",
    (_id, S) => {
      for (const m of MA_PHU_KIEN)
        for (const g of GENDERS)
          for (const d of DRAWN_DIRS)
            for (const [a, n] of Object.entries(SHEET_ANIMS))
              for (let f = 0; f < (n as number); f++) {
                const nhan = `${m} ${g} ${d} ${a} ${f}`;
                const o = ve(S, m, g, d, a, f);
                const { x: ax, y: ay } = (skeleton(S, g, d, a, f) as any).headAnchor;
                expect(
                  o.filter(([x, y]) => x === 0 || x === S.W - 1 || y === 0 || y === S.H - 1),
                  nhan,
                ).toEqual([]);
                const mat = o.filter(
                  ([x, y]) => Math.hypot(x + 0.5 - ax, y + 0.5 - ay) < S.headR * 0.6,
                );
                // nhìn sau lúc gục thì lưng ở gần hơn đầu nên dải huy hiệu được nằm trước gáy
                if (m !== "3") expect(d === "up" ? [] : mat, `${nhan}: mặt`).toEqual([]);
                else if (d === "up") expect(o, nhan).toEqual([]);
                else {
                  expect(mat.length, nhan).toBeGreaterThan(5);
                  // hai điểm con ngươi của mắt nằm dưới mặt nạ
                  const cot =
                    d === "right"
                      ? ax + Math.round(S.headR * 0.3)
                      : ax - Math.round(S.headR * 0.46) - 1;
                  expect(
                    o.filter(([x, y]) => y === ay + 1 && (x === cot || x === cot + 1)),
                    `${nhan}: mắt`,
                  ).toEqual([]);
                }
              }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: đứng yên: mỗi món thấy được ở hướng phải thấy, đúng chỗ đeo",
    (_id, S) => {
      for (const g of GENDERS)
        for (const d of ["down", "right"]) {
          const J = skeleton(S, g, d, "idle", 0) as any;
          const nhan = `${g} ${d}`;
          const tb = (o: D[]) => o.reduce((t, p) => t + p[1], 0) / o.length;
          // ngọc bội giữa ngực, giao hoàn dưới thắt lưng
          const boi = mau(ve(S, "1", g, d), M.chinh);
          expect(boi.length, `${nhan} ngọc bội`).toBeGreaterThanOrEqual(8);
          expect(tb(boi)).toBeGreaterThan(J.shC.y + 1);
          expect(tb(boi)).toBeLessThan(J.hipC.y - 1);
          const hoan = mau(ve(S, "5", g, d), M.chinh);
          expect(hoan.length, `${nhan} giao hoàn`).toBeGreaterThanOrEqual(8);
          expect(tb(hoan)).toBeGreaterThan(J.waistC.y);
          // huy hiệu: lõi sáng nhất của màu phụ + viền vàng
          const huy = ve(S, "4", g, d);
          expect(mau(huy, M.phu).length, `${nhan} huy hiệu`).toBeGreaterThanOrEqual(4);
          expect(mau(huy, M.vang).length).toBeGreaterThan(2);
          // nhìn ngang: huy hiệu nhô ra trước ngực, không lùi vào sau cánh tay
          if (d === "right")
            expect(Math.max(...mau(huy, M.phu).map((p) => p[0]))).toBeGreaterThanOrEqual(
              Math.floor(J.shC.x + J.G.chestD),
            );
        }
      for (const g of GENDERS) {
        const tren = ve(S, "5", g, "down");
        const c = mau(tren, M.chinh);
        const gx = Math.round(
          (Math.min(...c.map((p) => p[0])) + Math.max(...c.map((p) => p[0]))) / 2,
        );
        const gy = Math.round(
          (Math.min(...c.map((p) => p[1])) + Math.max(...c.map((p) => p[1]))) / 2,
        );
        expect(
          tren.some((p) => p[0] === gx && p[1] === gy),
          "lỗ giữa vòng ngọc",
        ).toBe(false);
        for (const d of DRAWN_DIRS) {
          expect(ve(S, "2", g, d).length, `lụa ${g} ${d}`).toBeGreaterThan(30);
          expect(mau(ve(S, "2", g, d), M.phu).length, `đuôi lụa ${g} ${d}`).toBeGreaterThan(4);
          expect(ve(S, "6", g, d).length, `chỉ ${g} ${d}`).toBeGreaterThan(8);
        }
        // chỉ quấn CẢ hai cổ tay khi nhìn thẳng
        const J = skeleton(S, g, "down", "idle", 0) as any;
        for (const A of [J.armR, J.armL])
          expect(
            ve(S, "6", g, "down").filter(
              ([x, y]) => Math.hypot(x - A.hand.x, y - A.hand.y) < 5 * (S.W / 48),
            ).length,
          ).toBeGreaterThan(3);
      }
    },
  );

  it("dải lụa phất theo nhịp đứng thở và bay ra sau khi chạy; mặt nạ chỉ che NỬA mặt bên phải của nhân vật", () => {
    for (const S of SZ)
      for (const g of GENDERS) {
        // đuôi lụa xoè rộng hơn ở khung tóc phất (nhịp thở chỉ đổi chiều cao nên không tính)
        const xoe = (phat: number) =>
          [0, 1, 2, 3]
            .filter((f) => (skeleton(S, g, "up", "idle", f) as any).pose.hair === phat)
            .map((f) => Math.max(...ve(S, "2", g, "up", "idle", f).map((p) => p[0])));
        expect(Math.min(...xoe(1))).toBeGreaterThan(Math.max(...xoe(0)));
        const trai = (a: string, f: number) => Math.min(...ngangHong(a, f).map((p) => p[0]));
        // đo ở hàng ngang hông: cuối đuôi lụa lúc chạy đã chạm giới hạn mép khung; so với vai vì người chạy đổ về trước
        const ngangHong = (a: string, f: number) => {
          const y = (skeleton(S, g, "right", a, f) as any).hipC.y;
          return ve(S, "2", g, "right", a, f).filter((p) => Math.abs(p[1] - y) <= 1);
        };
        const vai = (a: string, f: number) => (skeleton(S, g, "right", a, f) as any).shC.x;
        expect(vai("run", 0) - trai("run", 0)).toBeGreaterThan(vai("idle", 0) - trai("idle", 0));
        const ax = (skeleton(S, g, "down", "idle", 0) as any).headAnchor.x;
        const n = ve(S, "3", g, "down");
        expect(Math.max(...n.map((p) => p[0]))).toBeLessThanOrEqual(ax);
        expect(Math.min(...n.map((p) => p[0]))).toBeLessThan(ax - S.headR * 0.7);
        expect(mau(n, M.phu).length).toBeGreaterThan(4);
      }
  });
});

describe("mười món shop (L3, #2001)", () => {
  const BANG: Record<string, Record<string, unknown>> = {
    outfit: OUTFITS_SHOP,
    boots: SHOP.boots,
    cloak: CHOANG_SHOP,
    weaponSkin: KIEM_SHOP,
  };
  const DA_CO: Record<string, string[]> = {
    outfit: Y_PHUC_NT,
    boots: MA_HAI,
    cloak: MA_CHOANG,
    weaponSkin: MA_KIEM,
  };
  type D = [number, number, number];
  const diem = (im: Img) => {
    const o: D[] = [];
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++) {
        const i = (y * im.w + x) * 4;
        if (im.data[i + 3])
          o.push([x, y, (im.data[i]! << 16) | (im.data[i + 1]! << 8) | im.data[i + 2]!]);
      }
    return o;
  };
  const lop = (S: any, g: string, d: string, ten: string, look: object) =>
    diem(
      (frameLayers(S, { ...(LOOKS as any)[g], ...look }, d, "idle", 0).parts as any)[
        ten
      ].layer.paint() as Img,
    );
  const mau = (o: D[], dai: number[]) => o.filter((p) => dai.includes(p[2]));

  it("đủ mười món của tài liệu đề xuất, mỗi món một bảng số + một cặp màu; mã không trùng mã đã có hình và khớp `shared` (khi có)", () => {
    const tl = fs.readFileSync(repo("docs/NGOAI_TRANG_DE_XUAT.md"), "utf-8");
    let n = 0;
    for (const [o, bang] of Object.entries(SHOP) as [string, Record<string, any>][]) {
      expect(Object.keys(BANG[o]!), o).toEqual(Object.keys(bang));
      expect(Object.keys((SHOP_MAU as any)[o]), o).toEqual(Object.keys(bang));
      for (const [m, mon] of Object.entries(bang)) {
        n++;
        expect(tl).toContain(`| \`${mon.id}\` | ${mon.ten} |`);
        expect(DA_CO[o], `${o} ${m}`).not.toContain(m);
        const c = COSMETICS.find((x) => x.slot === o && String(x.code) === m);
        if (c) expect(c.id).toBe(mon.id);
      }
    }
    expect(n).toBe(10);
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: nét riêng theo tên: gấu băng nhọn, dải giữa giác đạo, áo thường trơn; cổ lông tuyết lí, vân + mũi vểnh phi vân, da nhẹ thấp ống; choàng trắng cổ lông viền băng",
    (_id, S) => {
      for (const g of GENDERS) {
        const J = skeleton(S, g, "down", "idle", 0) as any;
        const vat = (outfit: string, d = "down") =>
          lop(S, g, d, "outfit", { outfit }).filter(([, y]) => y > J.hipC.y + S.thigh * 0.3);
        for (const d of ["down", "up"]) {
          const cao = new Map<number, number>();
          for (const [x] of mau(vat("8", d), M.phu)) cao.set(x, (cao.get(x) ?? 0) + 1);
          const h = [...cao.values()];
          expect(Math.max(...h) - Math.min(...h), `băng ${d}`).toBeGreaterThanOrEqual(3);
          expect(cao.size).toBeGreaterThan(5);
        }
        expect(mau(vat("7"), M.vang).length, "dải giữa").toBeGreaterThan(1);
        expect(mau(vat("6"), M.vang)).toEqual([]);
        expect(mau(vat("6", "up"), M.phu), "áo thường trơn").toEqual([]);

        const hai = (m: string, d: string) => lop(S, g, d, "boots", { hai: m });
        const dinh = (o: D[]) => Math.min(...o.map((p) => p[1]));
        const long = mau(hai("6", "down"), M.trang);
        expect(long.length, "cổ lông").toBeGreaterThan(5);
        // lông nằm ngay dưới nét viền của miệng ống
        expect(dinh(long)).toBeLessThanOrEqual(dinh(hai("6", "down")) + 1);
        const coGap = mau(hai("4", "down"), M.phu).filter(
          ([, y]) => y <= dinh(hai("4", "down")) + 2,
        );
        expect(coGap.length, "da nhẹ cổ gập sáng").toBeGreaterThanOrEqual(6);
        expect(mau(hai("5", "down"), M.trang), "phi vân kín cổ").toEqual([]);
        // vân mây ở cổ chân: nhìn từ sau (không thấy mũi bọc) vẫn có màu phụ dưới viền cổ
        const van = mau(hai("5", "up"), M.phu).filter(([, y]) => y > dinh(hai("5", "up")) + 1);
        expect(van.length, "vân mây").toBeGreaterThanOrEqual(2);

        for (const d of ["down", "right"])
          expect(
            mau(lop(S, g, d, "cloak", { choang: "4" }), M.trang).length,
            `cổ lông ${d}`,
          ).toBeGreaterThan(S.headR);
        expect(
          mau(lop(S, g, "up", "cloak", { choang: "4" }), M.phu).filter((p) => p[1] > J.hipC.y)
            .length,
          "viền băng",
        ).toBeGreaterThan(8);
      }
      // kiếm: lửa có lõi vàng (phụ) dọc lưỡi, băng có sống trắng và phình về phía mũi, thanh vân có chấm mây
      const n = weaponTile(S, 0).w;
      const luoi = (m: string) =>
        diem(kiemTile(S, 0, m).paint() as Img)
          .map(([x, y, c]) => [x - n / 2, y - n / 2, c] as D)
          .filter((p) => p[0] >= 6);
      expect(mau(luoi("6"), M.phu).length, "lõi lửa").toBeGreaterThan(3);
      expect(mau(luoi("7"), M.trang).length, "sống băng").toBeGreaterThan(3);
      expect(mau(luoi("5"), M.phu).length, "mây").toBeGreaterThanOrEqual(2);
      const day = (t0: number, t1: number) => {
        const ys = luoi("7")
          .filter((p) => p[0] >= t0 && p[0] < t1)
          .map((p) => p[1]);
        return Math.max(...ys) - Math.min(...ys);
      };
      expect(day(6 + S.blade * 0.25, 6 + S.blade * 0.45)).toBeGreaterThan(day(6, 8) - 1);
    },
  );
});

describe("mũ (ô `hat`, L3, #2001)", () => {
  const muc = (im: Img, x: number, y: number) =>
    x >= 0 && y >= 0 && x < im.w && y < im.h && im.data[(y * im.w + x) * 4 + 3]! > 0;

  it("bốn mũ cơ bản theo đề xuất ngoại trang (id có trong tài liệu), mỗi mã một cặp màu; mã lô 2-6 khớp bảng hình; mọi mũ trong `shared` phải có hình", () => {
    expect(MA_MU).toEqual(["1", "2", "3", "4"]);
    expect(Object.keys(MU_MAU)).toEqual(MA_MU);
    const tl = fs.readFileSync(repo("docs/NGOAI_TRANG_DE_XUAT.md"), "utf-8");
    for (const m of MA_MU) expect(tl).toContain(`| \`${MU[m].id}\` | ${MU[m].ten} |`);
    // Mũ lô 2-6 (#2999) nối `COSMETICS`: id + tên phải khớp `id` + `ten` của bảng hình `MU_TP2..5` (canh lỗi đặt tên).
    const hatArt = {
      5: MU_TP2,
      6: MU_TP2,
      7: MU_TP2,
      8: MU_TP2,
      9: MU_TP3,
      10: MU_TP3,
      11: MU_TP3,
      12: MU_TP3,
      13: MU_TP4,
      14: MU_TP4,
      15: MU_TP4,
      16: MU_TP4,
      17: MU_TP5,
      18: MU_TP5,
      19: MU_TP5,
      20: MU_TP5,
    };
    for (const c of COSMETICS.filter((x) => x.slot === "hat")) {
      if (c.code <= 4) expect(MU[c.code]?.id, c.id).toBe(c.id);
      else {
        const art = hatArt[c.code];
        expect(art, `${c.id} mã mũ ${c.code} không có trong bảng hình`).toBeDefined();
        expect(art![c.code].id, c.id).toBe(c.id);
      }
    }
  });

  it("nằm trên mọi lớp đầu ở cả ba hướng, chỉ có khi đội; `anchors.json` khai `hat` ở CUỐI mỗi hướng", () => {
    const S = SZ[1];
    for (const d of DRAWN_DIRS) {
      const khong = frameLayers(S, LOOKS.nam, d, "idle", 0);
      const co = frameLayers(S, { ...LOOKS.nam, mu: "2" }, d, "idle", 0);
      expect(khong.order).not.toContain("hat");
      expect(co.order.filter((n: string) => n !== "hat")).toEqual(khong.order);
      const o = co.order.filter((n: string) => n !== "weapon");
      expect(o[o.length - 1]).toBe("hat");
    }
    for (const s of SZ)
      for (const d of DRAWN_DIRS) {
        const o = anchorsOf(s).thu_tu_lop[d] as string[];
        expect(o.indexOf("hat"), `${s.id} ${d}`).toBe(o.length - 1);
      }
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: không chạm mép ô, không che mắt, không bị khung cắt đỉnh ở MỌI tư thế",
    (_id, S) => {
      const T = headTileSize(S);
      for (const m of MA_MU)
        for (const d of DRAWN_DIRS) {
          const im = muTile(S, d, m).paint() as Img;
          let n = 0;
          for (let y = 0; y < im.h; y++)
            for (let x = 0; x < im.w; x++) {
              if (!muc(im, x, y)) continue;
              n++;
              expect(x > 0 && y > 0 && x < im.w - 1 && y < im.h - 1, `${m} ${d} ${x},${y}`).toBe(
                true,
              );
              // hai hàng mắt, phần giữa mặt
              if (d !== "up" && (y === T.oy || y === T.oy + 1))
                expect(
                  Math.abs(x + 0.5 - T.ox) >= S.headR * 0.8 || d === "right",
                  `${m} ${d} mắt`,
                ).toBe(true);
            }
          expect(n, `${m} ${d}`).toBeGreaterThan(S.headR * 9);
          let dinh = im.h;
          for (let y = im.h - 1; y >= 0; y--)
            for (let x = 0; x < im.w; x++) if (muc(im, x, y)) dinh = y;
          for (const [a, k] of Object.entries(SHEET_ANIMS))
            for (let f = 0; f < (k as number); f++) {
              const J = skeleton(S, "nam", d, a, f) as any;
              expect(J.headAnchor.y - T.oy + dinh, `${m} ${d} ${a} ${f}`).toBeGreaterThanOrEqual(0);
            }
        }
    },
  );

  it("khung 40x52: nhìn ngang, mặt (nửa trước, từ mắt xuống) không bị mũ che, trừ dây buộc của mũ toả la", () => {
    const S = SZ[1];
    const T = headTileSize(S);
    for (const m of MA_MU) {
      const im = muTile(S, "right", m).paint() as Img;
      for (let y = T.oy; y < T.oy + S.headR; y++)
        for (let x = T.ox + 1; x < T.ox + S.headR; x++)
          expect(muc(im, x, y), `${m} ${x},${y}`).toBe(false);
    }
  });

  it("khung 40x52: mũ phủ búi của MỌI kiểu tóc (trên trán chỉ lộ tối đa 2 điểm: đầu trâm, dây buộc)", () => {
    const S = SZ[1];
    const T = headTileSize(S);
    for (const m of MA_MU)
      for (const toc of MA_TOC)
        for (const d of DRAWN_DIRS) {
          const { parts } = frameLayers(S, { ...LOOKS.nam, mu: m, toc }, d, "idle", 0);
          const mu = parts.hat.layer.paint() as Img;
          let lo = 0;
          for (const k of ["hairFront", "hairBack"]) {
            const im = parts[k].layer.paint() as Img;
            for (let y = 0; y < T.oy - S.headR * 0.95; y++)
              for (let x = 0; x < im.w; x++) if (muc(im, x, y) && !muc(mu, x, y)) lo++;
          }
          expect(lo, `mũ ${m} tóc ${toc} ${d}`).toBeLessThanOrEqual(2);
        }
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: khung đã ghép: phía trên hàng cắt, đội mũ thì mọi kiểu tóc (1-14) cho cùng một hình (không búi, quai, trâm nào lòi ra)",
    (_id, S) => {
      const T = headTileSize(S);
      const cat = hangCatToc(S);
      expect(cat).toBeGreaterThan(0);
      for (const m of MA_MU)
        for (const d of DRAWN_DIRS) {
          const tren = (toc: number) => {
            const look = { ...LOOKS.nu, mu: m, toc, kiem: null };
            const im = composeFrame(S, look, d, "idle", 0);
            const { J } = frameLayers(S, look, d, "idle", 0);
            const hang = Math.max(0, J.headAnchor.y - T.oy + cat);
            return Buffer.from(im.data.slice(0, hang * im.w * 4));
          };
          const mau = tren(2); // kiểu 2 xoã, không búi
          expect(mau.some((v) => v > 0)).toBe(true);
          for (const toc of [...MA_TOC, ...MA_TOC_MOI.map(Number)])
            expect(tren(toc).equals(mau), `mũ ${m} tóc ${toc} ${d}`).toBe(true);
        }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: nét riêng: trâm vàng phát quan, vành toả la rộng hơn đầu, chuỗi ngọc hai bên mũ ngọc nghi, hai cánh thiên phong",
    (_id, S) => {
      const T = headTileSize(S);
      const o = (m: string, d: string) => diem(S, muTile(S, d, m)) as [number, number, number][];
      const rong = (ds: [number, number, number][]) =>
        Math.max(...ds.map((p) => p[0])) - Math.min(...ds.map((p) => p[0])) + 1;
      for (const d of DRAWN_DIRS) expect(rong(o("2", d))).toBeGreaterThanOrEqual(2 * S.headR + 7);
      // chuỗi ngọc: ở mỗi bên một cột màu phụ đủ dài, còn sắc sáng (không bị mực nuốt)
      for (const s of [-1, 1]) {
        const cot = o("3", "down").filter(
          (p) => p[0] * s > S.headR * 1.05 && (p[2] === M.phu[0] || p[2] === M.phu[1]),
        );
        expect(cot.length, `chuỗi ${s}`).toBeGreaterThanOrEqual(5);
      }
      // cánh: hai bên đều có mảng lông sáng vượt ra ngoài đầu và vểnh cao hơn gốc cánh
      for (const s of [-1, 1]) {
        const canh = o("4", "down").filter(
          (p) => p[0] * s > S.headR * 1.05 && M.chinh.includes(p[2]),
        );
        expect(canh.length, `cánh ${s}`).toBeGreaterThanOrEqual(15);
        const ys = canh.map((p) => p[1]);
        expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThanOrEqual(6);
        expect(canh.some((p) => p[2] === M.chinh[0])).toBe(true);
      }
      expect(o("1", "down").some((p) => M.vang.includes(p[2]) && Math.abs(p[0]) > S.headR)).toBe(
        true,
      );
      expect(T.w).toBe(2 * S.headR + 12);
    },
  );

  it("bảng màu mũ riêng: áo không đổi theo", () => {
    const l = { ...LOOKS.nam, mu: "2", muMau: MU_MAU[2] };
    const c = colors(composeFrame(SZ[1], l, "down", "idle", 0) as Img);
    expect(c.has(MU_MAU[2][0]!)).toBe(true);
    expect(c.has(LOOKS.nam.main[1]!)).toBe(true);
  });
});

describe("hài ngoại trang (L3, #2001)", () => {
  type D = [number, number, number];
  const ve = (S: any, m: string, g: string, d: string, a: string, f: number) =>
    diemAnh(haiLayer(S, skeleton(S, g, d, a, f), m).paint() as Img);
  const diemAnh = (im: Img) => {
    const o: D[] = [];
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++) {
        const i = (y * im.w + x) * 4;
        if (im.data[i + 3])
          o.push([x, y, (im.data[i]! << 16) | (im.data[i + 1]! << 8) | im.data[i + 2]!]);
      }
    return o;
  };
  const phu = (o: D[]) => o.filter((p) => M.phu.includes(p[2]));

  it("đủ mọi mã ô `boots` của shared, mỗi mã có màu riêng; mã 1 giữ nguyên mẫu L0", () => {
    const ma = COSMETICS.filter((c) => c.slot === "boots").map((c) => String(c.code));
    // Hài art gồm mẫu L0 (1), hài cũ trong `HAI` (3) và hài khuôn gọn `MA_HAI_GON` (4-19); mọi mã phải có trong COSMETICS.
    const haiMa = [...new Set([...MA_HAI, ...MA_HAI_GON])];
    expect([...new Set(["1", ...ma])].sort()).toEqual([...haiMa].sort());
    expect(Object.keys(HAI_MAU)).toEqual(Object.keys(HAI));
    for (const S of SZ)
      expect(key(haiLayer(S, skeleton(S, "nam", "right", "walk", 1), "1").paint())).toBe(
        key(bootsLayer(S, skeleton(S, "nam", "right", "walk", 1)).paint()),
      );
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: ở MỌI khung hài mới phủ kín bàn chân, khác mẫu, không chạm mép bên hơn hài mẫu",
    (_id, S) => {
      for (const m of HAI_MOI)
        for (const g of GENDERS)
          for (const d of DRAWN_DIRS)
            for (const [a, n] of Object.entries(SHEET_ANIMS))
              for (let f = 0; f < (n as number); f++) {
                const nhan = `${m} ${g} ${d} ${a} ${f}`;
                const moi = ve(S, m, g, d, a, f);
                const co = new Set(moi.map(([x, y]) => y * S.W + x));
                const J = skeleton(S, g, d, a, f) as any;
                // bàn chân (từ cổ chân tới mũi) luôn nằm trong hài
                for (const G of [J.legR, J.legL]) {
                  const [x, y] = [Math.floor(G.toe.x), Math.floor(G.toe.y)];
                  if (y < S.ground && x >= 0 && x < S.W)
                    expect(co.has(y * S.W + x), nhan).toBe(true);
                }
                // hài gọn ngang hài mẫu: chỉ đòi gần bằng và khác hình (hài 4-17 kiểm ở `hai-gon.test.ts`)
                const mau1 = ve(S, "1", g, d, a, f);
                expect(moi.length, nhan).toBeGreaterThanOrEqual(mau1.length * 0.9);
                expect(JSON.stringify(moi), nhan).not.toBe(JSON.stringify(mau1));
                // hài mẫu cỡ 48x64 đã chạm mép ở thế đâm: hài mới không được tệ hơn
                const mep = (o: D[]) => o.filter(([x]) => x === 0 || x === S.W - 1).length;
                expect(mep(moi), nhan).toBeLessThanOrEqual(mep(ve(S, "1", g, d, a, f)));
              }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: hài xích mãng: viền cổ ở ĐÚNG miệng ống, vảy so le, mũi bọc ở hướng xuống / ngang và vểnh ở hướng ngang",
    (_id, S) => {
      for (const g of GENDERS) {
        const J = skeleton(S, g, "down", "idle", 0) as any;
        const o = ve(S, "3", g, "down", "idle", 0);
        const tren = Math.min(...o.map((p) => p[1]));
        // hai hàng trên cùng là viền; ngay dưới là da hài
        for (const [x, y, c] of o) if (y === tren) expect(M.phu, `${x},${y}`).toContain(c);
        const than = o.filter(([, y]) => y > tren + 2 && y < J.legR.ankle.y - 1);
        expect(phu(than)).toEqual([]);
        expect(than.length).toBeGreaterThan(4);
        // vảy: so với chính hài đó khi TẮT vảy, chỉ tối đi ở các hàng cách nhau 2 px tính từ cổ chân, lệch nhau so le
        const H = (HAI as any)[3];
        H.vay = false;
        let tron: D[];
        try {
          tron = ve(S, "3", g, "down", "idle", 0);
        } finally {
          H.vay = true;
        }
        const nen = new Map(tron.map(([x, y, c]) => [y * S.W + x, c]));
        const cham = o.filter(([x, y, c]) => nen.get(y * S.W + x) !== c);
        expect(cham.every((p) => p[2] === M.chinh[2])).toBe(true);
        const hang = [...new Set(cham.map((p) => p[1]))].sort((p, q) => p - q);
        expect(hang.length, "số hàng vảy").toBeGreaterThanOrEqual(2);
        for (let i = 1; i < hang.length; i++) expect((hang[i]! - hang[i - 1]!) % 2).toBe(0);
        const cot = hang.map((y) => new Set(cham.filter((p) => p[1] === y).map((p) => p[0] & 1)));
        expect([...cot[0]!]).not.toEqual([...cot[1]!]);
        // mũi bọc
        const chan = (d: string) => {
          const K = skeleton(S, g, d, "idle", 0) as any;
          return phu(ve(S, "3", g, d, "idle", 0)).filter(([, y]) => y >= K.legR.ankle.y);
        };
        expect(chan("down").length).toBeGreaterThan(2);
        expect(chan("right").length).toBeGreaterThan(2);
        expect(chan("up")).toEqual([]);
        // vểnh: ở hướng ngang mũi bọc cao hơn chính hài đó khi TẮT vểnh; hướng xuống không đổi
        // (hai chân có hai viền cổ cao thấp khác nhau: chỉ nhìn từ trên cổ chân 3 px trở xuống)
        const dinhMui = (d: string) => {
          const y0 = (skeleton(S, g, d, "idle", 0) as any).legR.ankle.y - 3;
          return Math.min(
            ...phu(ve(S, "3", g, d, "idle", 0))
              .map((p) => p[1])
              .filter((y) => y > y0),
          );
        };
        const co = [dinhMui("right"), key(haiLayer(S, J, "3").paint())];
        const venh = H.venh;
        H.venh = 0;
        try {
          expect(co[0]).toBeLessThan(dinhMui("right"));
          expect(key(haiLayer(S, J, "3").paint())).toBe(co[1]);
        } finally {
          H.venh = venh;
        }
      }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: áo dài phủ TỰ NHIÊN (QUYET_DINH_M3 mục 102.3): đứng yên che hài, bước đi chỉ ló mũi hài; áo vải lửng thì thấy hài mà không lộ ống chân",
    (_id, S) => {
      // hai màu không lớp nào khác dùng: đếm đúng điểm hài còn lại sau khi ghép
      const haiMau = [0x00ff00, 0xff00ff];
      const mau = new Set(haiMau.flatMap((c) => rampOf(c) as number[]));
      const lo = (g: string, id: string, d: string, a: string, f: number) => {
        const l = { ...(LOOKS as any)[g], outfit: id, hai: "1", haiMau, kiem: null };
        return diemAnh(composeFrame(S, l, d, a, f) as Img).filter((p) => mau.has(p[2])).length;
      };
      const dai = [
        ...OUTFIT_BAC.filter((id) => id !== "vai_tho"),
        ...Y_PHUC_NT,
        ...MA_SHOP.outfit!,
        ...MA_OUTFIT_KD.filter((m) => m !== "9"),
        ...MA_AO_TB,
        ...MA_AO_TB2,
      ];
      expect(dai.length).toBeGreaterThan(20);
      for (const g of GENDERS) {
        for (const id of dai) {
          const dung = DRAWN_DIRS.map((d) => lo(g, id, d, "idle", 0));
          expect(Math.max(...dung), `${g} ${id}: đứng yên`).toBeLessThanOrEqual(3);
          const buoc = DRAWN_DIRS.map((d) =>
            Math.max(...[0, 1, 2, 3, 4, 5].map((f) => lo(g, id, d, "walk", f))),
          );
          expect(Math.max(...buoc), `${g} ${id}: bước`).toBeGreaterThanOrEqual(2);
          expect(Math.max(...buoc), `${g} ${id}: bước`).toBeLessThanOrEqual(11);
        }
        // áo vải: hài thấy rõ, gấu áo trùm qua miệng hài nên lúc bước không hở ống chân
        expect(lo(g, "vai_tho", "right", "idle", 0)).toBeGreaterThan(12);
        const day = Math.max(
          ...diemAnh(
            frameLayers(
              S,
              { ...(LOOKS as any)[g], outfit: "vai_tho" },
              "down",
              "idle",
              0,
            ).parts.outfit.layer.paint() as Img,
          ).map((q) => q[1]),
        );
        const mieng = Math.min(...ve(S, "1", g, "down", "idle", 0).map((q) => q[1]));
        expect(day - mieng, `${g}: gấu áo vải trùm miệng hài`).toBeGreaterThanOrEqual(3);
      }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: mọi hài (kể cả hài shop và khởi đầu) GỌN: miệng hài không cao hơn hài mẫu quá 2 px",
    (_id, S) => {
      const cao = (m: string, g: string, d: string) =>
        Math.min(...ve(S, m, g, d, "idle", 0).map((q) => q[1]));
      for (const m of [...HAI_MOI, ...MA_SHOP.boots!, ...MA_HAI_KD])
        for (const g of GENDERS)
          for (const d of DRAWN_DIRS)
            expect(cao("1", g, d) - cao(m, g, d), `${m} ${g} ${d}`).toBeLessThanOrEqual(2);
    },
  );

  it("bảng màu hài riêng: hài đổi màu theo ngoại trang, áo không đổi theo", () => {
    const l = { ...LOOKS.nam, outfit: "vai_tho", hai: "3", haiMau: HAI_MAU[3] };
    const c = colors(composeFrame(SZ[1], l, "down", "idle", 0) as Img);
    expect(c.has(HAI_MAU[3][0]!)).toBe(true);
    expect(c.has(LOOKS.nam.main[1]!)).toBe(true);
    expect(c.has(LOOKS.nam.boots[1]!)).toBe(false);
  });
});

// Mỗi bộ sinh MỘT ca riêng: dồn tám bộ vào một ca từng quá hạn 15 s trên runner CI chậm khi thêm mười món shop (#2583).
describe("sinh lại không lệch", () => {
  const taiTam = (chay: (tmp: string) => void) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-avatar-"));
    try {
      chay(tmp);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  };
  /** Thư mục vừa sinh và thư mục trong repo có ĐÚNG cùng danh sách tệp, từng tệp trùng từng byte. Trả danh sách tệp. */
  const khopRepo = (sinh: string, trongRepo: string): string[] => {
    const co = fs.readdirSync(sinh).sort();
    expect(co).toEqual(fs.readdirSync(repo(trongRepo)).sort());
    for (const f of co)
      expect(
        fs.readFileSync(path.join(sinh, f)).equals(fs.readFileSync(repo(`${trongRepo}/${f}`))),
        `${trongRepo}/${f}`,
      ).toBe(true);
    return co;
  };

  it.each([
    ["y-phuc", writeYPhuc, 2 * Y_PHUC_MOI.length],
    ["hai", writeHai, 2 * HAI_MOI.length],
    ["ngoai-trang", writeNgoaiTrang, 2 * (Y_PHUC_NT.length + MA_CHOANG.length)],
    ["mu", writeMu, MA_MU.length],
    ["phu-kien", writePhuKien, 2 * MA_PHU_KIEN.length],
    ["shop", writeShop, 2 * 7 + 3],
    ["l0", writeLayers, 7 + 2 * MA_TOC.length + MA_MAT.length + MA_KIEM.length], // mỗi kiểu tóc hai tệp, mỗi mặt / kiếm một tệp
  ] as const)("tờ %s trong repo khớp bản sinh (cả hai cỡ)", (d, ghi, soTep) => {
    taiTam((tmp) => {
      ghi(tmp);
      for (const S of SZ) {
        const co = khopRepo(path.join(tmp, S.id), `docs/art/ngoai-hinh/${d}/${S.id}`);
        expect(co).toHaveLength(soTep);
        if (d === "mu") expect(co).toEqual(MA_MU.map((m: string) => `hat-${m}.png`));
        if (d === "phu-kien")
          expect(co).toEqual(
            MA_PHU_KIEN.flatMap((m: string) =>
              GENDERS.map((g) => `accessory-${m}-${g}.png`),
            ).sort(),
          );
      }
    });
  });

  // Client giữ tờ ở dạng chỉ số màu (docs/art/NGOAI_HINH_LOP.md mục 8, #2584): một tờ không đổi được tốn gấp 4 lần RAM. Canh từ lúc VẼ, trước khi tờ vào gói game.
  it.each(["l0", "y-phuc", "hai", "ngoai-trang", "mu", "phu-kien", "shop", "khoi-dau"])(
    "tờ %s đổi được sang chỉ số màu: alpha chỉ 0 / 255, tối đa 255 màu đặc",
    (d) => {
      for (const S of SZ) {
        const thuMuc = `docs/art/ngoai-hinh/${d}/${S.id}`;
        const co = fs.readdirSync(repo(thuMuc)).filter((f) => f.endsWith(".png"));
        expect(co.length, thuMuc).toBeGreaterThan(0);
        for (const f of co) {
          const { data } = decodePNG(fs.readFileSync(repo(`${thuMuc}/${f}`)));
          const mau = new Set<number>();
          let banTrong = 0;
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] === 255) mau.add((data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!);
            else if (data[i + 3] !== 0) banTrong++;
          }
          expect(banTrong, `${thuMuc}/${f}: điểm bán trong suốt`).toBe(0);
          expect(mau.size, `${thuMuc}/${f}: số màu`).toBeGreaterThan(0);
          expect(mau.size, `${thuMuc}/${f}: số màu`).toBeLessThanOrEqual(255);
        }
      }
    },
  );

  it("bảng neo trong repo khớp bản sinh", () => {
    for (const S of SZ)
      expect(
        JSON.parse(fs.readFileSync(repo(`docs/art/ngoai-hinh/l0/${S.id}/anchors.json`), "utf-8")),
      ).toEqual(JSON.parse(JSON.stringify(anchorsOf(S))));
  });

  it("thẻ NV-05 (T = 48x64, U = 40x52) khớp và giữ mã khác", () => {
    taiTam((dir) => {
      fs.writeFileSync(
        path.join(dir, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "Q-02": { phuong_an: [{ chu: "T" }] } } }),
      );
      writeTuLam(dir);
      const m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8"));
      const real = JSON.parse(fs.readFileSync(repo("docs/art/tu-lam/manifest.json"), "utf-8"));
      expect(m.ma["Q-02"]).toEqual({ phuong_an: [{ chu: "T" }] });
      expect(m.ma[MA]).toEqual(real.ma[MA]);
      expect(m.ma[MA].phuong_an.map((p: any) => [p.chu, p.co_goc, p.so_khung])).toEqual([
        ["T", [48, 64], 54],
        ["U", [40, 52], 54],
      ]);
      for (const f of ["T.png", "U.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(dir, MA, f))
            .equals(fs.readFileSync(repo(`docs/art/tu-lam/${MA}/${f}`))),
          f,
        ).toBe(true);
    });
  });
});

// #1829 M6 (theo A 19/12): hiệu ứng chiêu xuất phát từ NEO của nhân vật lớp. Mẫu đầu: vệt chém bám mũi kiếm.
describe("vệt chém bám mũi kiếm (lớp hiệu ứng, #1829 M6)", () => {
  // Ba sắc ghi CỨNG (ba sắc đầu của dải trắng quy ước): client nhuộm vệt bằng thay màu chính xác.
  const SAC = [0xffffff, 0xe6e8ee, 0xb8bcc8];
  const count = (fx: { tone: Int8Array }) => fx.tone.reduce((n, t) => n + (t >= 0 ? 1 : 0), 0);

  it("tư thế nội suy: hai đầu trùng hai khung, giữa là trung bình; khung xương nhận tư thế ngoài", () => {
    const a = pose("slash", 1);
    const b = pose("slash", 2);
    expect(lerpPose(a, b, 0)).toEqual(a);
    expect(lerpPose(a, b, 1)).toEqual(b);
    expect(lerpPose(a, b, 0.5).wp.a).toBeCloseTo((a.wp.a + b.wp.a) / 2, 9);
    for (const S of SZ)
      expect(skeleton(S, "nam", "right", "slash", 2, pose("slash", 2)).weapon).toEqual(
        skeleton(S, "nam", "right", "slash", 2).weapon,
      );
  });

  it("quỹ đạo mũi kiếm của mỗi nhịp bắt đầu và kết thúc ĐÚNG ở mũi kiếm đã vẽ của hai khung", () => {
    for (const S of SZ)
      for (const d of DRAWN_DIRS)
        for (const f of [2, 3]) {
          const path = tipPath(S, d, f, 48); // 48 = số mẫu mà `slashFx` dùng để vẽ
          const a = tipOf(S, d, f - 1);
          const b = tipOf(S, d, f);
          expect(
            Math.hypot(path[0][0] - a[0], path[0][1] - a[1]),
            `${S.id} ${d} ${f} đầu`,
          ).toBeLessThan(1e-6);
          const end = path[path.length - 1];
          expect(Math.hypot(end[0] - b[0], end[1] - b[1]), `${S.id} ${d} ${f} cuối`).toBeLessThan(
            1e-6,
          );
          // quỹ đạo liền ở độ phân giải VẼ: không bước nào quá 3 điểm ảnh (góc không lật 360 độ; kiếm chĩa về người xem thì ngắn lại chứ không quét vụt qua: trước khi sửa hướng xuống nhảy ~4 px, vệt đứt)
          for (let i = 1; i < path.length; i++)
            expect(
              Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
              `${S.id} ${d} ${f} bước ${i}`,
            ).toBeLessThan(3);
        }
  });

  it("vệt chỉ có ở khung 2, 3, 4 của hàng chém, nhạt dần (2 > 3 > 4 > 0); cung bám mũi kiếm có mép dẫn sáng nhất ngay mũi kiếm", () => {
    expect(FX_KHUNG).toEqual([2, 3, 4]);
    for (const S of SZ)
      for (const d of DRAWN_DIRS) {
        const n = [0, 1, 2, 3, 4].map((f) => count(slashFx(S, d, f)));
        expect(n[0], `${S.id} ${d}`).toBe(0);
        expect(n[1], `${S.id} ${d}`).toBe(0);
        expect(n[2], `${S.id} ${d}`).toBeGreaterThan(n[3]);
        expect(n[3], `${S.id} ${d}`).toBeGreaterThan(n[4]);
        expect(n[4], `${S.id} ${d}`).toBeGreaterThan(0);
        if (FX_CUNG[d as keyof typeof FX_CUNG] === "mui_kiem")
          for (const f of [2, 3]) {
            const fx = slashFx(S, d, f);
            const [tx, ty] = tipOf(S, d, f);
            expect(
              fx.tone[(Math.round(ty) + fx.ly) * fx.w + Math.round(tx) + fx.le],
              `${S.id} ${d} ${f}`,
            ).toBe(0);
          }
        // khung 4 chỉ còn tàn: không còn sắc sáng nhất
        expect(Array.from(slashFx(S, d, 4).tone).includes(0), `${S.id} ${d} tàn`).toBe(false);
      }
  });

  it("A chốt (#2303): ngang bám mũi kiếm, xuống / lên là cung ƯỚC LỆ phía hướng nhìn, đủ dày ở khung 3, vẽ ĐÈ lên thân", () => {
    expect(FX_CUNG).toEqual({ down: "uoc_le", right: "mui_kiem", up: "uoc_le" });
    for (const S of SZ) {
      const info = fxInfo(S);
      expect(info.cung).toEqual(FX_CUNG);
      const tam = (d: string, f: number) => {
        const fx = slashFx(S, d, f);
        let n = 0;
        let sx = 0;
        let sy = 0;
        let trai = 0;
        let phai = 0;
        for (let y = 0; y < fx.h; y++)
          for (let x = 0; x < fx.w; x++)
            if (fx.tone[y * fx.w + x] >= 0) {
              n++;
              sx += x - fx.le;
              sy += y - fx.ly;
              if (x - fx.le < S.cx) trai++;
              else phai++;
            }
        return { n, x: sx / n, y: sy / n, trai, phai };
      };
      const head = skeleton(S, "nam", "down", "slash", 2).headAnchor.y;
      // xuống: cung nằm ở NỬA DƯỚI khung thân (dưới đầu, phía người xem), khung 2 vắt từ bên này sang bên kia thân
      for (const f of [2, 3])
        expect(tam("down", f).y, `${S.id} xuống ${f}`).toBeGreaterThan(S.H / 2);
      expect(tam("down", 2).y).toBeGreaterThan(head + S.headR);
      expect(tam("down", 2).trai).toBeGreaterThan(30);
      expect(tam("down", 2).phai).toBeGreaterThan(30);
      // lên: cung nằm ở NỬA TRÊN (quanh đầu / vai), cũng vắt qua hai bên
      for (const f of [2, 3]) expect(tam("up", f).y, `${S.id} lên ${f}`).toBeLessThan(S.H / 2);
      expect(tam("up", 2).trai).toBeGreaterThan(30);
      expect(tam("up", 2).phai).toBeGreaterThan(30);
      // khung 3 của hai hướng dọc đủ dày để thấy (bản đầu: xuống 31 điểm mảnh, lên 57 điểm phần lớn bị thân che)
      for (const d of ["down", "up"]) expect(tam(d, 3).n, `${S.id} ${d} 3`).toBeGreaterThan(70);
      // vệt luôn ở TRÊN thân ở MỌI hướng (kể cả khung mà kiếm ở sau lưng): bảng đi kèm không còn `z` theo khung, ảnh ghép thật sự để vệt đè lên thân
      for (const d of DRAWN_DIRS) {
        expect(info.slash[d].every((k: any) => !("z" in k))).toBe(true);
        const fx = slashFx(S, d, 2);
        const dye = [0x00ff00, 0x00ee00, 0x00dd00];
        const ghep = decodePNG(composeSlash(S, LOOKS.nam, d, 2, dye).toPNG());
        const than = decodePNG(composeSlash(S, LOOKS.nam, d, 2, null).toPNG());
        let de = 0;
        for (let y = 0; y < fx.h; y++)
          for (let x = 0; x < fx.w; x++) {
            if (fx.tone[y * fx.w + x] < 0) continue;
            expect(ghep.rgb(x, y), `${S.id} ${d} (${x}, ${y})`).toBe(dye[fx.tone[y * fx.w + x]]);
            if (than.alpha(x, y)) de++;
          }
        expect(de, `${S.id} ${d}: vệt phải có phần đè lên thân`).toBeGreaterThan(
          d === "right" ? 0 : 20,
        );
      }
      expect(skeleton(S, "nam", "up", "slash", 2).weapon.z).toBe("back");
      expect(skeleton(S, "nam", "right", "slash", 3).weapon.z).toBe("back");
      const fx3 = slashFx(S, "right", 3);
      const ghep3 = decodePNG(
        composeSlash(S, LOOKS.nam, "right", 3, [0x00ff00, 0x00ee00, 0x00dd00]).toPNG(),
      );
      for (let i = 0; i < fx3.tone.length; i++)
        if (fx3.tone[i] >= 0)
          expect([0x00ff00, 0x00ee00, 0x00dd00]).toContain(
            ghep3.rgb(i % fx3.w, Math.floor(i / fx3.w)),
          );
    }
  });

  it("khung vệt có lề đủ rộng: không điểm nào bị cắt, và cung chém hướng ngang THẬT SỰ vươn ra ngoài khung thân", () => {
    for (const S of SZ) {
      const le = fxLe(S);
      const ly = fxLeY(S);
      expect([le, ly]).toEqual([S.W / 4, S.W / 4]);
      for (const d of DRAWN_DIRS)
        for (const f of FX_KHUNG) {
          const fx = slashFx(S, d, f);
          expect([fx.w, fx.h, fx.le, fx.ly]).toEqual([S.W + 2 * le, S.H + 2 * ly, le, ly]);
          expect(fx.cat, `${S.id} ${d} ${f}`).toBe(0);
        }
      // cả BỐN hướng (trái = gương của phải): hàng / cột ngoài cùng của khung vệt trống, tức không điểm sáng nào chạm mép
      for (const d of ["down", "right", "up", "left"])
        for (const f of FX_KHUNG) {
          const im = decodePNG(
            composeSlash(S, LOOKS.nam, d, f, [0x00ff00, 0x00ee00, 0x00dd00]).toPNG(),
          );
          const khong = decodePNG(composeSlash(S, LOOKS.nam, d, f, null).toPNG());
          let sang = 0;
          for (let y = 0; y < im.h; y++)
            for (let x = 0; x < im.w; x++) {
              if (im.rgb(x, y) === khong.rgb(x, y) && im.alpha(x, y) === khong.alpha(x, y))
                continue;
              sang++;
              if (x === 0 || y === 0 || x === im.w - 1 || y === im.h - 1)
                throw new Error(`${S.id} ${d} ${f}: vệt chạm mép khung ở (${x}, ${y})`);
            }
          expect(sang, `${S.id} ${d} ${f}`).toBeGreaterThan(0);
        }
      const fx = slashFx(S, "right", 2);
      let ngoai = 0;
      for (let y = 0; y < fx.h; y++)
        for (let x = 0; x < fx.w; x++)
          if (fx.tone[y * fx.w + x] >= 0 && (x < le || y < ly || x >= le + S.W || y >= ly + S.H))
            ngoai++;
      expect(ngoai, S.id).toBeGreaterThan(20);
    }
  });

  it("tệp vệt + bảng đi kèm trong repo khớp bản sinh; tờ vệt chỉ dùng ba sắc dải trắng, không bán trong suốt, ô khớp `slashFx`", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-fx-"));
    try {
      writeFx(path.join(tmp, "fx"));
      writeFxShots(path.join(tmp, "anh"));
      for (const S of SZ) {
        const dir = repo(`docs/art/ngoai-hinh/fx/${S.id}`);
        expect(fs.readdirSync(dir).sort()).toEqual([
          "cast_channel.json",
          "cast_channel.png",
          "cast_raise.json",
          "cast_raise.png",
          "cast_slam.json",
          "cast_slam.png",
          "cast_sweep.json",
          "cast_sweep.png",
          "cast_thrust.json",
          "cast_thrust.png",
          "slash.json",
          "slash.png",
        ]);
        for (const f of ["slash.json", "slash.png"])
          expect(
            fs
              .readFileSync(path.join(tmp, "fx", S.id, f))
              .equals(fs.readFileSync(path.join(dir, f))),
            `${S.id}/${f}`,
          ).toBe(true);
        const shot = `FX-M6-vet-chem-neo-${S.id}.png`;
        expect(
          fs
            .readFileSync(path.join(tmp, "anh", shot))
            .equals(fs.readFileSync(repo(`docs/screenshots/tu-lam/${shot}`))),
          shot,
        ).toBe(true);
        const info = JSON.parse(fs.readFileSync(path.join(dir, "slash.json"), "utf-8"));
        expect(info).toEqual(JSON.parse(JSON.stringify(fxInfo(S))));
        const le = fxLe(S);
        expect(info.le).toEqual([le, fxLeY(S)]);
        expect(info.khung).toEqual([S.W + 2 * le, S.H + 2 * fxLeY(S)]);
        expect(info.khung_than).toEqual([S.W, S.H]);
        expect(info.sac).toEqual(["#ffffff", "#e6e8ee", "#b8bcc8"]);
        // B (#2303): client đối chiếu với bảng neo cùng cỡ; lệch thì bỏ vệt. Một nơi duy nhất ghi khung có vệt (`co_vet` từng khung).
        expect("khung_co_vet" in info).toBe(false);
        expect(info.anim).toBe("slash");
        // `z` và mũi kiếm của bảng đi kèm khớp bảng neo của lớp (cùng bộ xương)
        const neo = anchorsOf(S);
        expect(info.phien_ban).toBe(neo.phien_ban);
        expect(info.huong_ve).toEqual(neo.huong_ve);
        expect(info.so_khung).toBe(neo.hoat_anh.slash);
        expect(Object.keys(info.slash)).toEqual(info.huong_ve);
        for (const d of info.huong_ve) expect(info.slash[d]).toHaveLength(info.so_khung);
        const img = decodePNG(fs.readFileSync(path.join(dir, "slash.png")));
        expect([img.w, img.h]).toEqual([
          ANIMS.slash * info.khung[0],
          DRAWN_DIRS.length * info.khung[1],
        ]);
        DRAWN_DIRS.forEach((d: string, r: number) => {
          for (let f = 0; f < ANIMS.slash; f++) {
            const w = (neo.khung_hinh as any)[d].slash[f].weapon;
            expect(info.slash[d][f].co_vet).toBe(FX_KHUNG.includes(f));
            const R = 3.2 + S.blade;
            expect(info.slash[d][f].mui_kiem[0]).toBeCloseTo(
              w.x + R * Math.cos((w.ang * Math.PI) / 4),
              1,
            );
            expect(info.slash[d][f].mui_kiem[1]).toBeCloseTo(
              w.y + R * Math.sin((w.ang * Math.PI) / 4),
              1,
            );
            const fx = slashFx(S, d, f);
            for (let y = 0; y < fx.h; y++)
              for (let x = 0; x < fx.w; x++) {
                const X = f * fx.w + x;
                const Y = r * fx.h + y;
                const t = fx.tone[y * fx.w + x];
                const a = img.alpha(X, Y);
                if (t < 0) {
                  if (a !== 0) throw new Error(`${S.id} ${d} ${f}: điểm thừa (${x}, ${y})`);
                } else if (a !== 255 || img.rgb(X, Y) !== SAC[t])
                  throw new Error(`${S.id} ${d} ${f}: sai sắc ở (${x}, ${y})`);
              }
          }
        });
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

// Thẻ FX-01 ở trang duyệt (A giao 19/12): người dùng tick vệt chém TRƯỚC khi B nạp vào game.
describe("thẻ FX-01 ở trang duyệt (vệt chém bám mũi kiếm)", () => {
  it("thẻ trong repo khớp bản sinh, giữ mã khác; T = lớp 48x64, U = 40x52, năm khung cỡ ô VỆT; hình đang dùng ba khung 32x40", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-fx01-"));
    try {
      fs.writeFileSync(
        path.join(tmp, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "Q-02": { phuong_an: [{ chu: "T" }] } } }),
      );
      writeFxTuLam(tmp);
      const m = JSON.parse(fs.readFileSync(path.join(tmp, "manifest.json"), "utf-8"));
      const real = JSON.parse(fs.readFileSync(repo("docs/art/tu-lam/manifest.json"), "utf-8"));
      expect(FX_MA).toBe("FX-01");
      expect(m.ma["Q-02"]).toEqual({ phuong_an: [{ chu: "T" }] });
      expect(m.ma[FX_MA]).toEqual(real.ma[FX_MA]);
      expect(real.ma[MA]).toBeDefined(); // thẻ NV-05 không bị thẻ mới đè
      expect(m.ma[FX_MA].nhom).toBe("HU");
      expect([m.ma[FX_MA].hien_tai.co_goc, m.ma[FX_MA].hien_tai.so_khung]).toEqual([[32, 40], 3]);
      expect(m.ma[FX_MA].phuong_an.map((p: any) => [p.chu, p.co_goc, p.so_khung])).toEqual([
        ["T", [72, 88], 5],
        ["U", [60, 72], 5],
      ]);
      for (const f of ["T.png", "U.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(tmp, FX_MA, f))
            .equals(fs.readFileSync(repo(`docs/art/tu-lam/${FX_MA}/${f}`))),
          f,
        ).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("dải của thẻ: đúng cỡ ảnh, nền kín (không điểm trong suốt), khung 2-4 CÓ vệt nhuộm còn khung 0-1 thì không", () => {
    // ba sắc của màu nhuộm mẫu: tính từ CHÍNH hàm nhuộm, rồi đếm điểm ảnh mang các sắc đó ở phần vệt (khung có vệt trừ khung cùng tư thế không vệt)
    for (const S of SZ) {
      const fw = S.W + 2 * fxLe(S);
      const fh = S.H + 2 * fxLeY(S);
      const strip = fxStripOf(S);
      expect([strip.w, strip.h]).toEqual([5 * fw, fh]);
      const png = decodePNG(strip.toPNG());
      for (let y = 0; y < fh; y++)
        for (let x = 0; x < 5 * fw; x++) expect(png.alpha(x, y)).toBe(255);
      for (let f = 0; f < 5; f++) {
        const co = decodePNG(composeSlash(S, LOOKS.nam, "right", f, rampOf(0x9fdcff)).toPNG());
        const khong = decodePNG(composeSlash(S, LOOKS.nam, "right", f, null).toPNG());
        let vet = 0;
        let khop = 0;
        for (let y = 0; y < fh; y++)
          for (let x = 0; x < fw; x++) {
            const khac = co.alpha(x, y) !== khong.alpha(x, y) || co.rgb(x, y) !== khong.rgb(x, y);
            if (!khac) continue;
            vet++;
            // điểm của vệt nằm NGUYÊN trong dải (đè lên nền), đúng ô của khung f
            if (png.rgb(f * fw + x, y) === co.rgb(x, y)) khop++;
          }
        expect(vet > 0, `${S.id} khung ${f}`).toBe(FX_KHUNG.includes(f));
        expect(khop).toBe(vet);
      }
    }
  });
});

// #1829 làm rộng (A giao 19/12): vệt ĐÂM của tư thế `cast_thrust`, cùng dạng tệp với vệt chém; tư thế chỉ dùng trong bộ sinh, L0 không đổi.
describe("vệt đâm bám mũi kiếm (lớp hiệu ứng, #1829)", () => {
  const SAC = [0xffffff, 0xe6e8ee, 0xb8bcc8];
  const n = FX_ANIMS.cast_thrust;
  const reachOf = (S: { blade: number }) => 3.2 + S.blade;

  it("tên + số khung khớp hợp đồng `shared/` (cast_thrust, 4 khung) và KHÔNG vào bảng hoạt ảnh của L0", () => {
    expect(TH_ANIM).toBe("cast_thrust");
    expect(AVATAR_ANIMS.find((a) => a.state === TH_ANIM)?.frames).toBe(n);
    expect(n).toBe(4);
    expect(ANIMS).toEqual({ idle: 4, walk: 6, slash: 5 });
    expect(TH_KHUNG).toEqual([1, 2]);
  });

  it("khung đâm: kiếm chĩa đúng hướng nhìn (phải 0, xuống 2, lên 6) và tay với xa hơn khung lấy đà", () => {
    for (const S of SZ) {
      expect(skeleton(S, "nam", "right", TH_ANIM, TH_DAM).weapon.ang).toBe(0);
      expect(skeleton(S, "nam", "down", TH_ANIM, TH_DAM).weapon.ang).toBe(2);
      expect(skeleton(S, "nam", "up", TH_ANIM, TH_DAM).weapon.ang).toBe(6);
      // tầm với đo so với HÔNG (thân lùi ra sau ở khung đâm để vệt nằm trong khung)
      const voi = (f: number) => {
        const J = skeleton(S, "nam", "right", TH_ANIM, f);
        return J.armR.hand.x - J.hipC.x;
      };
      expect(voi(TH_DAM)).toBeGreaterThan(voi(0) + 8);
      // hai giới chung neo
      expect(skeleton(S, "nu", "right", TH_ANIM, TH_DAM).weapon).toEqual(
        skeleton(S, "nam", "right", TH_ANIM, TH_DAM).weapon,
      );
    }
  });

  it("vệt: khung 0 và khung cuối rỗng, khung 1-2 có; nằm trên trục kiếm của khung đâm, mũi khí vượt mũi kiếm, chừa lõi lưỡi kiếm, không bị cắt, không chạm mép", () => {
    for (const S of SZ)
      for (const d of DRAWN_DIRS) {
        const B = thrustBlade(S, d, TH_DAM);
        const R = reachOf(S);
        const ux = Math.cos(B.th);
        const uy = Math.sin(B.th);
        let truoc = Infinity;
        for (let f = 0; f < n; f++) {
          const fx = thrustFx(S, d, f);
          expect([fx.w, fx.h]).toEqual([S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)]);
          let dem = 0;
          let sMax = -Infinity;
          let sMin = Infinity;
          for (let y = 0; y < fx.h; y++)
            for (let x = 0; x < fx.w; x++) {
              if (fx.tone[y * fx.w + x] < 0) continue;
              dem++;
              const dx = x - fx.le - B.mui[0];
              const dy = y - fx.ly - B.mui[1];
              const s = (dx * ux + dy * uy) / R;
              const lech = Math.abs(-dx * uy + dy * ux);
              expect(lech, `${S.id} ${d} ${f} lệch trục`).toBeLessThanOrEqual(
                Math.max(2, TH_DAY * R) + 0.3,
              );
              // dọc lưỡi kiếm (sau mũi) phải chừa lõi: lưỡi kiếm đã vẽ vẫn thấy
              if (s < -0.05) expect(lech, `${S.id} ${d} ${f} lõi`).toBeGreaterThanOrEqual(1.2);
              sMax = Math.max(sMax, s);
              sMin = Math.min(sMin, s);
              expect(x > 0 && y > 0 && x < fx.w - 1 && y < fx.h - 1, `${S.id} ${d} ${f} mép`).toBe(
                true,
              );
            }
          expect(dem > 0, `${S.id} ${d} ${f}`).toBe(TH_KHUNG.includes(f));
          expect(fx.cat).toBe(0);
          if (!dem) continue;
          expect(sMax, `${S.id} ${d} ${f} mũi khí`).toBeGreaterThan(0.5);
          // vệt tan dần: khung sau ít điểm hơn khung trước, đuôi rời dần khỏi tay
          expect(dem).toBeLessThan(truoc);
          truoc = dem;
          if (f === TH_DAM) expect(sMin).toBeLessThan(-0.8);
          if (f === 2) expect(sMin).toBeGreaterThan(-0.6);
        }
      }
  });

  it("tờ vệt chỉ dùng ba sắc dải trắng (không bán trong suốt); ảnh ghép: vệt đè lên thân, hướng trái = gương hướng phải", () => {
    for (const S of SZ) {
      const png = decodePNG(fs.readFileSync(repo(`docs/art/ngoai-hinh/fx/${S.id}/${TH_ANIM}.png`)));
      const fw = S.W + 2 * fxLe(S);
      const fh = S.H + 2 * fxLeY(S);
      expect([png.w, png.h]).toEqual([n * fw, DRAWN_DIRS.length * fh]);
      for (let y = 0; y < png.h; y++)
        for (let x = 0; x < png.w; x++) {
          const a = png.alpha(x, y);
          expect(a === 0 || a === 255).toBe(true);
          if (a) expect(SAC).toContain(png.rgb(x, y));
        }
      const dye = rampOf(0x9fdcff);
      const co = decodePNG(composeThrust(S, LOOKS.nam, "right", TH_DAM, dye).toPNG());
      const fx = thrustFx(S, "right", TH_DAM);
      for (let y = 0; y < fh; y++)
        for (let x = 0; x < fw; x++) {
          const t = fx.tone[y * fw + x];
          if (t >= 0) expect(co.rgb(x, y)).toBe(dye[t]);
        }
      const trai = decodePNG(composeThrust(S, LOOKS.nam, "left", TH_DAM, dye).toPNG());
      for (let y = 0; y < fh; y++)
        for (let x = 0; x < fw; x++) {
          expect(trai.alpha(x, y)).toBe(co.alpha(fw - 1 - x, y));
          if (trai.alpha(x, y)) expect(trai.rgb(x, y)).toBe(co.rgb(fw - 1 - x, y));
        }
    }
  });

  it("bảng đi kèm cùng dạng `slash.json`; tệp + ảnh xem thử trong repo khớp bản sinh", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-thrust-"));
    try {
      writeThrust(path.join(tmp, "fx"));
      writeThrustShots(path.join(tmp, "anh"));
      for (const S of SZ) {
        const info = JSON.parse(JSON.stringify(thrustInfo(S)));
        const slash = JSON.parse(JSON.stringify(fxInfo(S)));
        expect(Object.keys(info)).toEqual(
          Object.keys(slash).map((k) => (k === "slash" ? TH_ANIM : k)),
        );
        expect([info.anim, info.so_khung, info.huong_ve]).toEqual([TH_ANIM, n, DRAWN_DIRS]);
        expect([info.khung, info.le, info.sac, info.khung_than]).toEqual([
          slash.khung,
          slash.le,
          slash.sac,
          slash.khung_than,
        ]);
        expect(info.cung).toEqual({ down: "mui_kiem", right: "mui_kiem", up: "mui_kiem" });
        expect(Object.keys(info[TH_ANIM])).toEqual(DRAWN_DIRS);
        for (const d of DRAWN_DIRS)
          expect(info[TH_ANIM][d].map((k: any) => k.co_vet)).toEqual([false, true, true, false]);
        expect(
          JSON.parse(
            fs.readFileSync(repo(`docs/art/ngoai-hinh/fx/${S.id}/${TH_ANIM}.json`), "utf-8"),
          ),
        ).toEqual(info);
        for (const [a, b] of [
          [`fx/${S.id}/${TH_ANIM}.png`, `docs/art/ngoai-hinh/fx/${S.id}/${TH_ANIM}.png`],
          [`fx/${S.id}/${TH_ANIM}.json`, `docs/art/ngoai-hinh/fx/${S.id}/${TH_ANIM}.json`],
          [`anh/FX-dam-neo-${S.id}.png`, `docs/screenshots/tu-lam/FX-dam-neo-${S.id}.png`],
        ])
          expect(fs.readFileSync(path.join(tmp, a)).equals(fs.readFileSync(repo(b))), a).toBe(true);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("thẻ FX-02 trong repo khớp bản sinh, giữ mã khác (kể cả FX-01); T = lớp 48x64, U = 40x52, bốn khung cỡ ô VỆT, nền kín, chỉ khung 1-2 có vệt", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-fx02-"));
    try {
      fs.writeFileSync(
        path.join(tmp, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "Q-02": { phuong_an: [{ chu: "T" }] } } }),
      );
      writeThrustTuLam(tmp);
      const m = JSON.parse(fs.readFileSync(path.join(tmp, "manifest.json"), "utf-8"));
      const real = JSON.parse(fs.readFileSync(repo("docs/art/tu-lam/manifest.json"), "utf-8"));
      expect(TH_MA).toBe("FX-02");
      expect(m.ma["Q-02"]).toEqual({ phuong_an: [{ chu: "T" }] });
      expect(m.ma[TH_MA]).toEqual(real.ma[TH_MA]);
      expect(real.ma[FX_MA]).toBeDefined();
      expect(real.ma[MA]).toBeDefined();
      expect(m.ma[TH_MA].nhom).toBe("HU");
      expect(m.ma[TH_MA].phuong_an.map((p: any) => [p.chu, p.co_goc, p.so_khung])).toEqual([
        ["T", [72, 88], 4],
        ["U", [60, 72], 4],
      ]);
      for (const f of ["T.png", "U.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(tmp, TH_MA, f))
            .equals(fs.readFileSync(repo(`docs/art/tu-lam/${TH_MA}/${f}`))),
          f,
        ).toBe(true);
      for (const S of SZ) {
        const fw = S.W + 2 * fxLe(S);
        const fh = S.H + 2 * fxLeY(S);
        const strip = thrustStripOf(S);
        expect([strip.w, strip.h]).toEqual([n * fw, fh]);
        const png = decodePNG(strip.toPNG());
        for (let f = 0; f < n; f++) {
          const khong = decodePNG(composeThrust(S, LOOKS.nam, "right", f, null).toPNG());
          let vet = 0;
          for (let y = 0; y < fh; y++)
            for (let x = 0; x < fw; x++) {
              expect(png.alpha(f * fw + x, y)).toBe(255);
              // điểm của dải khác khung không vệt (trên nền) = điểm của vệt
              if (khong.alpha(x, y) && png.rgb(f * fw + x, y) !== khong.rgb(x, y)) vet++;
              else if (!khong.alpha(x, y) && png.rgb(f * fw + x, y) !== 0x6f8f5a) vet++;
            }
          expect(vet > 0, `${S.id} khung ${f}`).toBe(TH_KHUNG.includes(f));
        }
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

// #1829 làm rộng, mẫu thứ ba: vệt BỔ XUỐNG của tư thế `cast_slam` (vòng sóng chấn quanh mũi kiếm); cùng dạng tệp, tư thế chỉ trong bộ sinh.
describe("vệt bổ xuống bám mũi kiếm (lớp hiệu ứng, #1829)", () => {
  const SAC = [0xffffff, 0xe6e8ee, 0xb8bcc8];
  const n = FX_ANIMS.cast_slam;
  const reachOf = (S: { blade: number }) => 3.2 + S.blade;

  it("tên + số khung khớp hợp đồng `shared/` (cast_slam, 4 khung), KHÔNG vào bảng hoạt ảnh của L0; chỉ khung 1-2 có vệt", () => {
    expect(SL_ANIM).toBe("cast_slam");
    expect(AVATAR_ANIMS.find((a) => a.state === SL_ANIM)?.frames).toBe(n);
    expect(n).toBe(4);
    expect(ANIMS).toEqual({ idle: 4, walk: 6, slash: 5 });
    expect(SL_KHUNG).toEqual([1, 2]);
  });

  it("tư thế: khung 0 kiếm giơ lên (mũi cao hơn đầu), khung bổ kiếm chĩa thẳng xuống và mũi sát mặt đất; hai giới chung neo", () => {
    for (const S of SZ)
      for (const d of DRAWN_DIRS) {
        const J0 = skeleton(S, "nam", d, SL_ANIM, 0);
        expect(slamBlade(S, d, 0).mui[1], `${S.id} ${d} giơ`).toBeLessThan(J0.head.y);
        expect(skeleton(S, "nam", d, SL_ANIM, SL_BO).weapon.ang).toBe(2);
        const mui = slamBlade(S, d, SL_BO).mui;
        // sát đất: hướng ngang / xuống mũi kiếm cách đường chân không quá 6 điểm; hướng lên điểm chạm nằm PHÍA TRƯỚC (cao hơn trên màn hình)
        expect(mui[1]).toBeLessThanOrEqual(S.ground);
        expect(mui[1]).toBeGreaterThan(S.ground - (d === "up" ? 13 : 6));
        expect(skeleton(S, "nu", d, SL_ANIM, SL_BO).weapon).toEqual(
          skeleton(S, "nam", d, SL_ANIM, SL_BO).weapon,
        );
      }
  });

  it("vệt: khung 0 và 3 rỗng; vòng sóng chấn có tâm ở mũi kiếm của khung bổ, dẹt, khung sau NỞ RỘNG và thưa hơn; không bị cắt, không chạm mép", () => {
    for (const S of SZ)
      for (const d of DRAWN_DIRS) {
        const mui = slamBlade(S, d, SL_BO).mui;
        const R = reachOf(S);
        const rong: number[] = [];
        const dem: number[] = [];
        for (let f = 0; f < n; f++) {
          const fx = slamFx(S, d, f);
          expect([fx.w, fx.h]).toEqual([S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)]);
          let c = 0;
          let x0 = Infinity;
          let x1 = -Infinity;
          let y1 = -Infinity;
          for (let y = 0; y < fx.h; y++)
            for (let x = 0; x < fx.w; x++) {
              if (fx.tone[y * fx.w + x] < 0) continue;
              c++;
              x0 = Math.min(x0, x);
              x1 = Math.max(x1, x);
              y1 = Math.max(y1, y);
              expect(x > 0 && y > 0 && x < fx.w - 1 && y < fx.h - 1, `${S.id} ${d} ${f} mép`).toBe(
                true,
              );
            }
          expect(c > 0, `${S.id} ${d} ${f}`).toBe(SL_KHUNG.includes(f));
          expect(fx.cat).toBe(0);
          if (!c) continue;
          const N = SL_NHIP[f as 1 | 2];
          // vòng đối xứng quanh mũi kiếm, bán trục ngang ~ rx, bán trục dọc ~ rx * SL_DET (dẹt)
          const tam = (x0 + x1) / 2 - fx.le;
          expect(Math.abs(tam - mui[0]), `${S.id} ${d} ${f} tâm`).toBeLessThanOrEqual(1);
          expect(Math.abs((x1 - x0) / 2 - N.rx * R)).toBeLessThanOrEqual(N.day);
          expect(Math.abs(y1 - fx.ly - mui[1] - N.rx * R * SL_DET)).toBeLessThanOrEqual(N.day);
          rong.push(x1 - x0);
          dem.push(c);
        }
        expect(rong[1]).toBeGreaterThan(rong[0] + 6);
        expect(dem[1]).toBeLessThan(dem[0]);
      }
  });

  it("tờ vệt chỉ dùng ba sắc dải trắng (không bán trong suốt); ảnh ghép: vệt đè lên thân, hướng trái = gương hướng phải", () => {
    for (const S of SZ) {
      const png = decodePNG(fs.readFileSync(repo(`docs/art/ngoai-hinh/fx/${S.id}/${SL_ANIM}.png`)));
      const fw = S.W + 2 * fxLe(S);
      const fh = S.H + 2 * fxLeY(S);
      expect([png.w, png.h]).toEqual([n * fw, DRAWN_DIRS.length * fh]);
      for (let y = 0; y < png.h; y++)
        for (let x = 0; x < png.w; x++) {
          const a = png.alpha(x, y);
          expect(a === 0 || a === 255).toBe(true);
          if (a) expect(SAC).toContain(png.rgb(x, y));
        }
      const dye = rampOf(0x9fdcff);
      const co = decodePNG(composeSlam(S, LOOKS.nam, "right", SL_BO, dye).toPNG());
      const fx = slamFx(S, "right", SL_BO);
      for (let y = 0; y < fh; y++)
        for (let x = 0; x < fw; x++) {
          const t = fx.tone[y * fw + x];
          if (t >= 0) expect(co.rgb(x, y)).toBe(dye[t]);
        }
      const trai = decodePNG(composeSlam(S, LOOKS.nam, "left", SL_BO, dye).toPNG());
      for (let y = 0; y < fh; y++)
        for (let x = 0; x < fw; x++) {
          expect(trai.alpha(x, y)).toBe(co.alpha(fw - 1 - x, y));
          if (trai.alpha(x, y)) expect(trai.rgb(x, y)).toBe(co.rgb(fw - 1 - x, y));
        }
    }
  });

  it("bảng đi kèm cùng dạng `slash.json`; tệp + ảnh xem thử trong repo khớp bản sinh", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-slam-"));
    try {
      writeSlam(path.join(tmp, "fx"));
      writeSlamShots(path.join(tmp, "anh"));
      for (const S of SZ) {
        const info = JSON.parse(JSON.stringify(slamInfo(S)));
        const slash = JSON.parse(JSON.stringify(fxInfo(S)));
        expect(Object.keys(info)).toEqual(
          Object.keys(slash).map((k) => (k === "slash" ? SL_ANIM : k)),
        );
        expect([info.anim, info.so_khung, info.huong_ve]).toEqual([SL_ANIM, n, DRAWN_DIRS]);
        expect([info.khung, info.le, info.sac, info.khung_than]).toEqual([
          slash.khung,
          slash.le,
          slash.sac,
          slash.khung_than,
        ]);
        expect(info.cung).toEqual({ down: "mui_kiem", right: "mui_kiem", up: "mui_kiem" });
        for (const d of DRAWN_DIRS)
          expect(info[SL_ANIM][d].map((k: any) => k.co_vet)).toEqual([false, true, true, false]);
        expect(
          JSON.parse(
            fs.readFileSync(repo(`docs/art/ngoai-hinh/fx/${S.id}/${SL_ANIM}.json`), "utf-8"),
          ),
        ).toEqual(info);
        for (const [a, b] of [
          [`fx/${S.id}/${SL_ANIM}.png`, `docs/art/ngoai-hinh/fx/${S.id}/${SL_ANIM}.png`],
          [`fx/${S.id}/${SL_ANIM}.json`, `docs/art/ngoai-hinh/fx/${S.id}/${SL_ANIM}.json`],
          [
            `anh/FX-bo-xuong-neo-${S.id}.png`,
            `docs/screenshots/tu-lam/FX-bo-xuong-neo-${S.id}.png`,
          ],
        ])
          expect(fs.readFileSync(path.join(tmp, a)).equals(fs.readFileSync(repo(b))), a).toBe(true);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("thẻ FX-03 trong repo khớp bản sinh, giữ mã khác (kể cả FX-01, FX-02); T = lớp 48x64, U = 40x52, bốn khung cỡ ô VỆT, nền kín, chỉ khung 1-2 có vệt", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-fx03-"));
    try {
      fs.writeFileSync(
        path.join(tmp, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "Q-02": { phuong_an: [{ chu: "T" }] } } }),
      );
      writeSlamTuLam(tmp);
      const m = JSON.parse(fs.readFileSync(path.join(tmp, "manifest.json"), "utf-8"));
      const real = JSON.parse(fs.readFileSync(repo("docs/art/tu-lam/manifest.json"), "utf-8"));
      expect(SL_MA).toBe("FX-03");
      expect(m.ma["Q-02"]).toEqual({ phuong_an: [{ chu: "T" }] });
      expect(m.ma[SL_MA]).toEqual(real.ma[SL_MA]);
      for (const ma of [FX_MA, TH_MA, MA]) expect(real.ma[ma], ma).toBeDefined();
      expect(m.ma[SL_MA].nhom).toBe("HU");
      expect(m.ma[SL_MA].phuong_an.map((p: any) => [p.chu, p.co_goc, p.so_khung])).toEqual([
        ["T", [72, 88], 4],
        ["U", [60, 72], 4],
      ]);
      for (const f of ["T.png", "U.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(tmp, SL_MA, f))
            .equals(fs.readFileSync(repo(`docs/art/tu-lam/${SL_MA}/${f}`))),
          f,
        ).toBe(true);
      for (const S of SZ) {
        const fw = S.W + 2 * fxLe(S);
        const fh = S.H + 2 * fxLeY(S);
        const strip = slamStripOf(S);
        expect([strip.w, strip.h]).toEqual([n * fw, fh]);
        const png = decodePNG(strip.toPNG());
        for (let f = 0; f < n; f++) {
          const khong = decodePNG(composeSlam(S, LOOKS.nam, "right", f, null).toPNG());
          let vet = 0;
          for (let y = 0; y < fh; y++)
            for (let x = 0; x < fw; x++) {
              expect(png.alpha(f * fw + x, y)).toBe(255);
              if (khong.alpha(x, y) && png.rgb(f * fw + x, y) !== khong.rgb(x, y)) vet++;
              else if (!khong.alpha(x, y) && png.rgb(f * fw + x, y) !== 0x6f8f5a) vet++;
            }
          expect(vet > 0, `${S.id} khung ${f}`).toBe(SL_KHUNG.includes(f));
        }
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

// #1829 làm rộng, mẫu thứ tư: vệt QUÉT NGANG của tư thế `cast_sweep` (cung ước lệ dẹt phía hướng nhìn); cùng dạng tệp, tư thế chỉ trong bộ sinh.
describe("vệt quét ngang (lớp hiệu ứng, #1829)", () => {
  const SAC = [0xffffff, 0xe6e8ee, 0xb8bcc8];
  const n = FX_ANIMS.cast_sweep;

  it("tên + số khung khớp hợp đồng `shared/` (cast_sweep, 4 khung), KHÔNG vào bảng hoạt ảnh của L0; chỉ khung 1-2 có vệt", () => {
    expect(SW_ANIM).toBe("cast_sweep");
    expect(AVATAR_ANIMS.find((a) => a.state === SW_ANIM)?.frames).toBe(n);
    expect(n).toBe(4);
    expect(ANIMS).toEqual({ idle: 4, walk: 6, slash: 5 });
    expect(SW_KHUNG).toEqual([1, 2]);
  });

  it("tư thế: kiếm quét NGANG từ bên phải người sang bên trái (mũi kiếm đổi bên qua thân, không giơ quá đầu); hai giới chung neo", () => {
    for (const S of SZ) {
      // nhìn xuống: bên phải người = bên TRÁI màn hình
      const a = sweepBlade(S, "down", 0).mui[0];
      const b = sweepBlade(S, "down", 2).mui[0];
      expect(a).toBeLessThan(S.cx - 4);
      expect(b).toBeGreaterThan(S.cx + 4);
      for (const d of DRAWN_DIRS)
        for (let f = 0; f < 3; f++) {
          const J = skeleton(S, "nam", d, SW_ANIM, f);
          // hướng lên: kiếm chĩa ra trước = lên trên màn hình, nên chỉ so ở hai hướng còn lại
          if (d !== "up")
            expect(sweepBlade(S, d, f).mui[1], `${S.id} ${d} ${f}`).toBeGreaterThan(J.head.y);
          expect(skeleton(S, "nu", d, SW_ANIM, f).weapon).toEqual(J.weapon);
        }
    }
  });

  it("vệt: khung 0 và 3 rỗng; cung DẸT nằm phía hướng nhìn, quanh tâm ở tầm tay; khung sau mép dẫn đi tiếp và đuôi rời điểm đầu; không cắt, không chạm mép", () => {
    for (const S of SZ)
      for (const d of DRAWN_DIRS) {
        const A = sweepArc(S, d);
        const hop: Record<number, { x0: number; x1: number; y0: number; y1: number }> = {};
        for (let f = 0; f < n; f++) {
          const fx = sweepFx(S, d, f);
          expect([fx.w, fx.h]).toEqual([S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)]);
          const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
          let c = 0;
          for (let y = 0; y < fx.h; y++)
            for (let x = 0; x < fx.w; x++) {
              if (fx.tone[y * fx.w + x] < 0) continue;
              c++;
              const px = x - fx.le;
              const py = y - fx.ly;
              b.x0 = Math.min(b.x0, px);
              b.x1 = Math.max(b.x1, px);
              b.y0 = Math.min(b.y0, py);
              b.y1 = Math.max(b.y1, py);
              // mọi điểm nằm TRONG elip của cung (bề dày đo vào trong) và không vào sát tâm
              const q = Math.hypot((px - A.x) / A.rx, (py - A.y) / A.ry);
              expect(q, `${S.id} ${d} ${f} ngoài`).toBeLessThanOrEqual(1.12);
              expect(q, `${S.id} ${d} ${f} trong`).toBeGreaterThan(0.45);
              expect(x > 0 && y > 0 && x < fx.w - 1 && y < fx.h - 1, `${S.id} ${d} ${f} mép`).toBe(
                true,
              );
            }
          expect(c > 0, `${S.id} ${d} ${f}`).toBe(SW_KHUNG.includes(f));
          expect(fx.cat).toBe(0);
          if (c) hop[f] = b;
        }
        // dẹt: bề cao của cả cung không quá 60 % đường kính ngang của elip (hướng ngang chỉ vẽ NỬA elip nên so với đường kính, không so với hộp bao)
        const doc = Math.max(hop[1].y1, hop[2].y1) - Math.min(hop[1].y0, hop[2].y0);
        expect(doc, `${S.id} ${d} dẹt`).toBeLessThan(2 * A.rx * 0.6);
        expect(doc).toBeLessThanOrEqual(2 * A.ry + 2);
        // phía hướng nhìn + chiều quét
        if (d === "down") {
          expect(hop[1].y0).toBeGreaterThanOrEqual(Math.floor(A.y - A.ry * 0.5));
          expect(hop[1].x0).toBeLessThan(A.x - A.rx * 0.8); // bắt đầu ở bên trái màn hình
          expect(hop[2].x1).toBeGreaterThan(A.x + A.rx * 0.8); // kết thúc ở bên phải
          expect(hop[2].x0).toBeGreaterThan(hop[1].x0 + 3); // đuôi đã rời điểm đầu
        } else if (d === "up") {
          expect(hop[1].y1).toBeLessThanOrEqual(Math.ceil(A.y + A.ry * 0.5));
          expect(hop[1].x1).toBeGreaterThan(A.x + A.rx * 0.8);
          expect(hop[2].x0).toBeLessThan(A.x - A.rx * 0.8);
          expect(hop[2].x1).toBeLessThan(hop[1].x1 - 3);
        } else {
          expect(hop[1].x0).toBeGreaterThanOrEqual(Math.floor(A.x - A.rx * 0.5));
          expect(hop[1].y1).toBeGreaterThan(A.y + A.ry * 0.7); // bắt đầu ở phía gần người xem (dưới)
          expect(hop[2].y0).toBeLessThan(A.y - A.ry * 0.7); // kết thúc ở phía xa (trên)
          expect(hop[2].y1).toBeLessThan(hop[1].y1 - 2);
        }
      }
    expect(Object.keys(SW_CUNG).sort()).toEqual([...DRAWN_DIRS].sort());
  });

  it("tờ vệt chỉ dùng ba sắc dải trắng (không bán trong suốt); ảnh ghép: vệt đè lên thân, hướng trái = gương hướng phải", () => {
    for (const S of SZ) {
      const png = decodePNG(fs.readFileSync(repo(`docs/art/ngoai-hinh/fx/${S.id}/${SW_ANIM}.png`)));
      const fw = S.W + 2 * fxLe(S);
      const fh = S.H + 2 * fxLeY(S);
      expect([png.w, png.h]).toEqual([n * fw, DRAWN_DIRS.length * fh]);
      for (let y = 0; y < png.h; y++)
        for (let x = 0; x < png.w; x++) {
          const a = png.alpha(x, y);
          expect(a === 0 || a === 255).toBe(true);
          if (a) expect(SAC).toContain(png.rgb(x, y));
        }
      const dye = rampOf(0x9fdcff);
      const co = decodePNG(composeSweep(S, LOOKS.nam, "right", 1, dye).toPNG());
      const fx = sweepFx(S, "right", 1);
      for (let y = 0; y < fh; y++)
        for (let x = 0; x < fw; x++) {
          const t = fx.tone[y * fw + x];
          if (t >= 0) expect(co.rgb(x, y)).toBe(dye[t]);
        }
      const trai = decodePNG(composeSweep(S, LOOKS.nam, "left", 1, dye).toPNG());
      for (let y = 0; y < fh; y++)
        for (let x = 0; x < fw; x++) {
          expect(trai.alpha(x, y)).toBe(co.alpha(fw - 1 - x, y));
          if (trai.alpha(x, y)) expect(trai.rgb(x, y)).toBe(co.rgb(fw - 1 - x, y));
        }
    }
  });

  it("bảng đi kèm cùng dạng `slash.json` (`cung` = uoc_le cả ba hướng); tệp + ảnh xem thử trong repo khớp bản sinh", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-sweep-"));
    try {
      writeSweep(path.join(tmp, "fx"));
      writeSweepShots(path.join(tmp, "anh"));
      for (const S of SZ) {
        const info = JSON.parse(JSON.stringify(sweepInfo(S)));
        const slash = JSON.parse(JSON.stringify(fxInfo(S)));
        expect(Object.keys(info)).toEqual(
          Object.keys(slash).map((k) => (k === "slash" ? SW_ANIM : k)),
        );
        expect([info.anim, info.so_khung, info.huong_ve]).toEqual([SW_ANIM, n, DRAWN_DIRS]);
        expect([info.khung, info.le, info.sac, info.khung_than]).toEqual([
          slash.khung,
          slash.le,
          slash.sac,
          slash.khung_than,
        ]);
        expect(info.cung).toEqual({ down: "uoc_le", right: "uoc_le", up: "uoc_le" });
        for (const d of DRAWN_DIRS)
          expect(info[SW_ANIM][d].map((k: any) => k.co_vet)).toEqual([false, true, true, false]);
        expect(
          JSON.parse(
            fs.readFileSync(repo(`docs/art/ngoai-hinh/fx/${S.id}/${SW_ANIM}.json`), "utf-8"),
          ),
        ).toEqual(info);
        for (const [a, b] of [
          [`fx/${S.id}/${SW_ANIM}.png`, `docs/art/ngoai-hinh/fx/${S.id}/${SW_ANIM}.png`],
          [`fx/${S.id}/${SW_ANIM}.json`, `docs/art/ngoai-hinh/fx/${S.id}/${SW_ANIM}.json`],
          [
            `anh/FX-quet-ngang-neo-${S.id}.png`,
            `docs/screenshots/tu-lam/FX-quet-ngang-neo-${S.id}.png`,
          ],
        ])
          expect(fs.readFileSync(path.join(tmp, a)).equals(fs.readFileSync(repo(b))), a).toBe(true);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("thẻ FX-04 trong repo khớp bản sinh, giữ mã khác (kể cả FX-01..03); T = lớp 48x64, U = 40x52, bốn khung cỡ ô VỆT, nền kín, chỉ khung 1-2 có vệt", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-fx04-"));
    try {
      fs.writeFileSync(
        path.join(tmp, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "Q-02": { phuong_an: [{ chu: "T" }] } } }),
      );
      writeSweepTuLam(tmp);
      const m = JSON.parse(fs.readFileSync(path.join(tmp, "manifest.json"), "utf-8"));
      const real = JSON.parse(fs.readFileSync(repo("docs/art/tu-lam/manifest.json"), "utf-8"));
      expect(SW_MA).toBe("FX-04");
      expect(m.ma["Q-02"]).toEqual({ phuong_an: [{ chu: "T" }] });
      expect(m.ma[SW_MA]).toEqual(real.ma[SW_MA]);
      for (const ma of [FX_MA, TH_MA, SL_MA, MA]) expect(real.ma[ma], ma).toBeDefined();
      expect(m.ma[SW_MA].nhom).toBe("HU");
      expect(m.ma[SW_MA].phuong_an.map((p: any) => [p.chu, p.co_goc, p.so_khung])).toEqual([
        ["T", [72, 88], 4],
        ["U", [60, 72], 4],
      ]);
      for (const f of ["T.png", "U.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(tmp, SW_MA, f))
            .equals(fs.readFileSync(repo(`docs/art/tu-lam/${SW_MA}/${f}`))),
          f,
        ).toBe(true);
      for (const S of SZ) {
        const fw = S.W + 2 * fxLe(S);
        const fh = S.H + 2 * fxLeY(S);
        const strip = sweepStripOf(S);
        expect([strip.w, strip.h]).toEqual([n * fw, fh]);
        const png = decodePNG(strip.toPNG());
        for (let f = 0; f < n; f++) {
          const khong = decodePNG(composeSweep(S, LOOKS.nam, "right", f, null).toPNG());
          let vet = 0;
          for (let y = 0; y < fh; y++)
            for (let x = 0; x < fw; x++) {
              expect(png.alpha(f * fw + x, y)).toBe(255);
              if (khong.alpha(x, y) && png.rgb(f * fw + x, y) !== khong.rgb(x, y)) vet++;
              else if (!khong.alpha(x, y) && png.rgb(f * fw + x, y) !== 0x6f8f5a) vet++;
            }
          expect(vet > 0, `${S.id} khung ${f}`).toBe(SW_KHUNG.includes(f));
        }
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

// #1829 làm rộng, mẫu thứ năm + thứ sáu (A chốt gộp một PR): QUẦNG SÁNG Ở TAY của `cast_raise` (bàn tay trái) và `cast_channel` (giữa hai tay); cùng dạng tệp, tư thế chỉ trong bộ sinh.
describe("quầng sáng ở tay: cast_raise + cast_channel (lớp hiệu ứng, #1829)", () => {
  const SAC = [0xffffff, 0xe6e8ee, 0xb8bcc8];
  const hop = (fx: any) => {
    const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, c: 0, loi: 0 };
    for (let y = 0; y < fx.h; y++)
      for (let x = 0; x < fx.w; x++) {
        const t = fx.tone[y * fx.w + x];
        if (t < 0) continue;
        b.c++;
        if (t === 0) b.loi++;
        b.x0 = Math.min(b.x0, x - fx.le);
        b.x1 = Math.max(b.x1, x - fx.le);
        b.y0 = Math.min(b.y0, y - fx.ly);
        b.y1 = Math.max(b.y1, y - fx.ly);
      }
    return b;
  };

  it("tên + số khung khớp hợp đồng `shared/` (cast_raise, cast_channel: 4 khung), KHÔNG vào bảng hoạt ảnh của L0; chỉ khung 1-2 có quầng; mã thẻ FX-05 / FX-06", () => {
    expect(GL_ANIMS).toEqual(["cast_raise", "cast_channel"]);
    for (const anim of GL_ANIMS) {
      expect(AVATAR_ANIMS.find((a) => a.state === anim)?.frames).toBe(FX_ANIMS[anim]);
      expect(FX_ANIMS[anim]).toBe(4);
      expect(Object.keys(GL[anim].nhip).map(Number)).toEqual(GL_KHUNG);
    }
    expect(ANIMS).toEqual({ idle: 4, walk: 6, slash: 5 });
    expect(GL_KHUNG).toEqual([1, 2]);
    expect([GL.cast_raise.ma, GL.cast_channel.ma]).toEqual(["FX-05", "FX-06"]);
    expect([GL.cast_raise.neo, GL.cast_channel.neo]).toEqual(["tay_trai", "hai_tay"]);
  });

  it("tư thế giơ tay: tay TRÁI giơ quá vai ở khung 1 rồi đẩy ra TRƯỚC ở khung 2 (hướng ngang: xa thân hơn, thấp hơn); kiếm không giơ lên; hai giới chung neo", () => {
    for (const S of SZ) {
      const J1 = skeleton(S, "nam", "right", "cast_raise", 1);
      const J2 = skeleton(S, "nam", "right", "cast_raise", 2);
      expect(J1.armL.hand.y).toBeLessThan(J1.shC.y);
      expect(J2.armL.hand.x).toBeGreaterThan(J1.armL.hand.x + 3);
      expect(J2.armL.hand.x).toBeGreaterThan(J2.shC.x + S.W * 0.2);
      expect(J2.armL.hand.y).toBeGreaterThan(J1.armL.hand.y + 3);
      for (const d of DRAWN_DIRS)
        for (let f = 0; f < 4; f++) {
          const J = skeleton(S, "nam", d, "cast_raise", f);
          // mũi kiếm không cao hơn vai (trừ hướng lên: không so, kiếm chĩa ra sau = xuống dưới màn hình)
          expect(glowBlade(S, "cast_raise", d, f)[1], `${S.id} ${d} ${f}`).toBeGreaterThan(J.shC.y);
          const N = skeleton(S, "nu", d, "cast_raise", f);
          expect([N.armL.hand.x, N.armL.hand.y]).toEqual([J.armL.hand.x, J.armL.hand.y]);
          expect(glowHand(S, "cast_raise", d, f)).toEqual([J.armL.hand.x, J.armL.hand.y]);
        }
    }
  });

  it("tư thế kết ấn: khung 1-2 hai bàn tay CHỤM trước ngực (gần nhau, giữa vai và hông), kiếm dựng đứng; tâm quầng = điểm giữa hai tay; chân đứng yên", () => {
    for (const S of SZ)
      for (const d of DRAWN_DIRS)
        for (let f = 0; f < 4; f++) {
          const J = skeleton(S, "nam", d, "cast_channel", f);
          const [x, y] = glowHand(S, "cast_channel", d, f);
          expect(x).toBeCloseTo((J.armL.hand.x + J.armR.hand.x) / 2, 6);
          expect(y).toBeCloseTo((J.armL.hand.y + J.armR.hand.y) / 2, 6);
          expect([J.pose.legL, J.pose.legR]).toEqual([
            { a: 0, k: 0 },
            { a: 0, k: 0 },
          ]);
          if (!GL_KHUNG.includes(f)) continue;
          const xa = Math.hypot(J.armL.hand.x - J.armR.hand.x, J.armL.hand.y - J.armR.hand.y);
          expect(xa, `${S.id} ${d} ${f} chụm`).toBeLessThan(S.W * 0.2);
          // hướng lên: tay đưa ra trước chiếu LÊN trên màn hình nên mốc trên là tâm đầu, không phải vai
          expect(y, `${S.id} ${d} ${f} cao`).toBeGreaterThan(d === "up" ? J.head.y : J.shC.y);
          expect(y).toBeLessThan(J.hipC.y);
          if (d !== "right") expect(Math.abs(x - S.cx)).toBeLessThan(3);
          // kiếm dựng đứng: 6 = chỉ lên (0 = sang phải, bước 45 độ theo chiều kim đồng hồ)
          expect(J.weapon.ang, `${S.id} ${d} ${f}`).toBe(6);
        }
  });

  it("quầng: khung 0 và 3 rỗng; NHỎ, tâm ở đúng neo tay, có lõi sáng; khung 2 lớn hơn khung 1 (tia loé / vòng khí dẹt); không cắt, không chạm mép", () => {
    for (const anim of GL_ANIMS)
      for (const S of SZ)
        for (const d of DRAWN_DIRS) {
          const b: Record<number, ReturnType<typeof hop>> = {};
          for (let f = 0; f < 4; f++) {
            const fx = glowFx(S, anim, d, f);
            expect([fx.w, fx.h]).toEqual([S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)]);
            expect(fx.cat).toBe(0);
            b[f] = hop(fx);
            const ten = `${anim} ${S.id} ${d} ${f}`;
            expect(b[f].c > 0, ten).toBe(GL_KHUNG.includes(f));
            if (!b[f].c) continue;
            const [hx, hy] = glowHand(S, anim, d, f).map(Math.round);
            // tâm hộp bao trùng neo (quầng đối xứng quanh bàn tay)
            expect((b[f].x0 + b[f].x1) / 2, ten).toBeCloseTo(hx, 6);
            expect((b[f].y0 + b[f].y1) / 2, ten).toBeCloseTo(hy, 6);
            expect(fx.tone[(hy + fx.ly) * fx.w + hx + fx.le], ten).toBe(0);
            expect(b[f].loi, ten).toBeGreaterThanOrEqual(5);
            // nhỏ: không quá nửa bề ngang khung thân, số điểm ít
            expect(b[f].x1 - b[f].x0, ten).toBeLessThan(S.W * 0.5);
            expect(b[f].c, ten).toBeLessThan(S.W * 4);
            expect(
              b[f].x0 + fx.le > 0 &&
                b[f].y0 + fx.ly > 0 &&
                b[f].x1 + fx.le < fx.w - 1 &&
                b[f].y1 + fx.ly < fx.h - 1,
              `${ten} mép`,
            ).toBe(true);
          }
          const rong = (f: number) => b[f].x1 - b[f].x0;
          const cao = (f: number) => b[f].y1 - b[f].y0;
          expect(rong(2)).toBeGreaterThan(rong(1) + 3);
          // khung 1: quầng tròn
          expect(Math.abs(rong(1) - cao(1))).toBeLessThanOrEqual(1);
          if (anim === "cast_raise")
            expect(cao(2)).toBe(rong(2)); // bốn tia đều
          else expect(cao(2)).toBeLessThan(rong(2) * 0.75); // vòng khí dẹt
        }
  });

  it("tờ quầng chỉ dùng ba sắc dải trắng (không bán trong suốt); ảnh ghép: quầng đè lên thân, hướng trái = gương hướng phải", () => {
    for (const anim of GL_ANIMS)
      for (const S of SZ) {
        const png = decodePNG(fs.readFileSync(repo(`docs/art/ngoai-hinh/fx/${S.id}/${anim}.png`)));
        const fw = S.W + 2 * fxLe(S);
        const fh = S.H + 2 * fxLeY(S);
        expect([png.w, png.h]).toEqual([4 * fw, DRAWN_DIRS.length * fh]);
        for (let y = 0; y < png.h; y++)
          for (let x = 0; x < png.w; x++) {
            const a = png.alpha(x, y);
            expect(a === 0 || a === 255).toBe(true);
            if (a) expect(SAC).toContain(png.rgb(x, y));
          }
        DRAWN_DIRS.forEach((d: string, r: number) => {
          for (let f = 0; f < 4; f++) {
            const fx = glowFx(S, anim, d, f);
            for (let y = 0; y < fh; y++)
              for (let x = 0; x < fw; x++)
                expect(png.alpha(f * fw + x, r * fh + y) > 0).toBe(fx.tone[y * fw + x] >= 0);
          }
        });
        const dye = rampOf(0x9fdcff);
        const co = decodePNG(composeGlow(S, LOOKS.nam, anim, "right", 2, dye).toPNG());
        const fx = glowFx(S, anim, "right", 2);
        for (let y = 0; y < fh; y++)
          for (let x = 0; x < fw; x++) {
            const t = fx.tone[y * fw + x];
            if (t >= 0) expect(co.rgb(x, y)).toBe(dye[t]);
          }
        const trai = decodePNG(composeGlow(S, LOOKS.nam, anim, "left", 2, dye).toPNG());
        for (let y = 0; y < fh; y++)
          for (let x = 0; x < fw; x++) {
            expect(trai.alpha(x, y)).toBe(co.alpha(fw - 1 - x, y));
            if (trai.alpha(x, y)) expect(trai.rgb(x, y)).toBe(co.rgb(fw - 1 - x, y));
          }
      }
  });

  it("bảng đi kèm cùng dạng `slash.json` + `tay` từng khung (`cung` = neo tay); tệp + ảnh xem thử trong repo khớp bản sinh", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-glow-"));
    try {
      writeGlow(path.join(tmp, "fx"));
      writeGlowShots(path.join(tmp, "anh"));
      for (const anim of GL_ANIMS)
        for (const S of SZ) {
          const info = JSON.parse(JSON.stringify(glowInfo(S, anim)));
          const slash = JSON.parse(JSON.stringify(fxInfo(S)));
          expect(Object.keys(info)).toEqual(
            Object.keys(slash).map((k) => (k === "slash" ? anim : k)),
          );
          expect([info.anim, info.so_khung, info.huong_ve]).toEqual([anim, 4, DRAWN_DIRS]);
          expect([info.khung, info.le, info.sac, info.khung_than]).toEqual([
            slash.khung,
            slash.le,
            slash.sac,
            slash.khung_than,
          ]);
          const neo = GL[anim].neo;
          expect(info.cung).toEqual({ down: neo, right: neo, up: neo });
          for (const d of DRAWN_DIRS) {
            expect(info[anim][d].map((k: any) => k.co_vet)).toEqual([false, true, true, false]);
            info[anim][d].forEach((k: any, f: number) => {
              expect(Object.keys(k)).toEqual(["mui_kiem", "tay", "co_vet"]);
              const h = glowHand(S, anim, d, f);
              expect(Math.abs(k.tay[0] - h[0])).toBeLessThanOrEqual(0.05001);
              expect(Math.abs(k.tay[1] - h[1])).toBeLessThanOrEqual(0.05001);
            });
          }
          expect(
            JSON.parse(
              fs.readFileSync(repo(`docs/art/ngoai-hinh/fx/${S.id}/${anim}.json`), "utf-8"),
            ),
          ).toEqual(info);
          for (const [a, b] of [
            [`fx/${S.id}/${anim}.png`, `docs/art/ngoai-hinh/fx/${S.id}/${anim}.png`],
            [`fx/${S.id}/${anim}.json`, `docs/art/ngoai-hinh/fx/${S.id}/${anim}.json`],
            [
              `anh/${GL[anim].anh}-${S.id}.png`,
              `docs/screenshots/tu-lam/${GL[anim].anh}-${S.id}.png`,
            ],
          ])
            expect(fs.readFileSync(path.join(tmp, a)).equals(fs.readFileSync(repo(b))), a).toBe(
              true,
            );
        }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("thẻ FX-05 + FX-06 trong repo khớp bản sinh, giữ mã khác (kể cả FX-01..04); T = lớp 48x64, U = 40x52, bốn khung cỡ ô VỆT, nền kín, chỉ khung 1-2 có quầng", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-fx05-"));
    try {
      fs.writeFileSync(
        path.join(tmp, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "Q-02": { phuong_an: [{ chu: "T" }] } } }),
      );
      writeGlowTuLam(tmp);
      const m = JSON.parse(fs.readFileSync(path.join(tmp, "manifest.json"), "utf-8"));
      const real = JSON.parse(fs.readFileSync(repo("docs/art/tu-lam/manifest.json"), "utf-8"));
      expect(m.ma["Q-02"]).toEqual({ phuong_an: [{ chu: "T" }] });
      for (const ma of [FX_MA, TH_MA, SL_MA, SW_MA, MA]) expect(real.ma[ma], ma).toBeDefined();
      for (const anim of GL_ANIMS) {
        const ma = GL[anim].ma;
        expect(m.ma[ma]).toEqual(real.ma[ma]);
        expect(m.ma[ma].nhom).toBe("HU");
        expect(m.ma[ma].phuong_an.map((p: any) => [p.chu, p.co_goc, p.so_khung])).toEqual([
          ["T", [72, 88], 4],
          ["U", [60, 72], 4],
        ]);
        for (const f of ["T.png", "U.png", "hien-tai.png"])
          expect(
            fs
              .readFileSync(path.join(tmp, ma, f))
              .equals(fs.readFileSync(repo(`docs/art/tu-lam/${ma}/${f}`))),
            `${ma}/${f}`,
          ).toBe(true);
        for (const S of SZ) {
          const fw = S.W + 2 * fxLe(S);
          const fh = S.H + 2 * fxLeY(S);
          const strip = glowStripOf(S, anim);
          expect([strip.w, strip.h]).toEqual([4 * fw, fh]);
          const png = decodePNG(strip.toPNG());
          for (let f = 0; f < 4; f++) {
            const khong = decodePNG(composeGlow(S, LOOKS.nam, anim, "right", f, null).toPNG());
            let vet = 0;
            for (let y = 0; y < fh; y++)
              for (let x = 0; x < fw; x++) {
                expect(png.alpha(f * fw + x, y)).toBe(255);
                if (khong.alpha(x, y) && png.rgb(f * fw + x, y) !== khong.rgb(x, y)) vet++;
                else if (!khong.alpha(x, y) && png.rgb(f * fw + x, y) !== 0x6f8f5a) vet++;
              }
            expect(vet > 0, `${anim} ${S.id} khung ${f}`).toBe(GL_KHUNG.includes(f));
          }
        }
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
