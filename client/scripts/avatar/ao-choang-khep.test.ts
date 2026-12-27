// Áo choàng vẽ theo khuôn mới (mã 13 trở lên, #2831): vạt trước ôm sát người ở mọi khung, hình sau lưng không bị xén ở góc chéo sau.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CHOANG_GAME } from "./ao-choang.mjs";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { SHEET_ANIMS } from "./gen-avatar.mjs";
import { MARKER, RAMP } from "./layers.mjs";
import { SIZES } from "./rig.mjs";

const day = fileURLToPath(new URL(".", import.meta.url));
const bang: Record<string, any> = {};
for (const f of fs.readdirSync(day).filter((t) => /^trang-phuc-\d+\.mjs$/.test(t))) {
  const m = await import(/* @vite-ignore */ `./${f}`);
  for (const k in m) if (/^CHOANG_TP\d+$/.test(k)) Object.assign(bang, m[k]);
}
const MOI = Object.keys(bang).filter((m) => !CHOANG_GAME.has(m));
const CO = Object.values(SIZES as Record<string, any>).map((s) => [s.id, s] as const);

/** Cỡ các mảng rời (nối cả đường chéo) ngoài mảng lớn nhất. */
function mangRoi(s: any): number[] {
  const con = new Set<number>();
  for (let i = 0; i < s.w * s.h; i++) if (s.alpha(i % s.w, Math.floor(i / s.w))) con.add(i);
  const o: number[] = [];
  for (const dau of con) {
    con.delete(dau);
    const q = [dau];
    let n = 0;
    while (q.length) {
      const c = q.pop()!;
      n++;
      for (const a of [-1, 0, 1])
        for (const b of [-1, 0, 1]) if (con.delete(c + a * s.w + b)) q.push(c + a * s.w + b);
    }
    o.push(n);
  }
  return o.sort((a, b) => b - a).slice(1);
}

describe("áo choàng khuôn mới", () => {
  it("danh sách giữ hình khuôn cũ là các mã vào gói game trước mục 116 (2..12); món mới không được lọt vào", () => {
    const goi = fileURLToPath(new URL("../../public/assets/avatar/40x52", import.meta.url));
    const ma = fs.readdirSync(goi).flatMap((t) => /^cloak-(\d+)-nam\.png$/.exec(t)?.[1] ?? []);
    expect([...CHOANG_GAME].map(Number).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 11 }, (_, i) => i + 2),
    );
    expect(ma).toEqual(expect.arrayContaining([...CHOANG_GAME]));
    expect(MOI.length).toBeGreaterThan(40);
  });

  it.each(CO)(
    "%s: nhìn trước và chéo trước, vạt không rời khỏi người ở khung nào",
    (_i, S) => {
      // mỗi món đo ở giới của nó (món chung đo ở nam: vai rộng hơn, dễ hở hơn)
      for (const m of MOI)
        for (const g of [bang[m].cho === "nu" ? "nu" : "nam"])
          for (const d of ["down", "down_right"])
            for (const [a, n] of Object.entries(SHEET_ANIMS))
              for (let f = 0; f < (n as number); f++) {
                const look = { ...(LOOKS as any)[g], kiem: null, choang: m };
                // một điểm lẻ ở nếp gấu thì bỏ qua
                const roi = mangRoi(composeFrame(S, look, d, a, f)).filter((k) => k > 1);
                expect(roi, `${m} ${g} ${d} ${a}${f}`).toEqual([]);
              }
    },
    120000,
  );

  it.each(CO)(
    "%s: nhìn trước và chéo trước chỉ có nền và viền gấu, không mảnh hình sau lưng",
    (_i, S) => {
      const nen = (MARKER as any)[RAMP.MAIN] as number[];
      // hình một con vật / một vật ở giữa lưng, nền trơn: ngoài hai hàng viền gấu và cổ áo thì mặt trước không có màu nào khác nền
      for (const m of [29, 45, 50, 52, 53, 54])
        for (const d of ["down", "down_right"])
          for (const [a, f] of [
            ["idle", 0],
            ["walk", 4],
            ["cast_slam", 3],
          ] as const) {
            const F = frameLayers(S, { ...LOOKS.nam, choang: m }, d, a, f) as any;
            const L = F.parts.cloak.layer;
            const s = L.paint();
            const lech: string[] = [];
            let [day, gau] = [0, 0];
            for (let y = 0; y < s.h; y++)
              for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) day = Math.max(day, y);
            for (let y = Math.round(F.J.hipC.y); y <= day; y++)
              for (let x = 0; x < s.w; x++) {
                if (!s.alpha(x, y) || nen.includes(s.rgb(x, y))) continue;
                if (y >= day - 4) gau++;
                else lech.push(`${x},${y}`);
              }
            expect(lech, `${m} ${d} ${a}${f}`).toEqual([]);
            expect(gau, `${m} ${d} ${a}${f}: viền gấu`).toBeGreaterThanOrEqual(6);
          }
    },
  );

  it("40x52 chéo sau, tung chiêu bổ: mặt thỏ (53), sừng trâu (50), sừng quỷ (29) không bị mép vạt xén", () => {
    const dem = (m: number, r: string) => {
      const look = { ...LOOKS.nu, choang: m };
      const lop = (frameLayers((SIZES as any).S, look, "up_right", "cast_slam", 0).parts as any)
        .cloak.layer;
      const s = lop.paint();
      const mau = (MARKER as any)[(RAMP as any)[r]] as number[];
      let n = 0;
      for (let y = 0; y < s.h; y++)
        for (let x = 0; x < s.w; x++) if (s.alpha(x, y) && mau.includes(s.rgb(x, y))) n++;
      return n;
    };
    // bị xén thì còn 98 / 30 / 16 điểm
    expect(dem(53, "WHITE")).toBeGreaterThanOrEqual(104);
    expect(dem(50, "GOLD")).toBeGreaterThanOrEqual(33);
    expect(dem(29, "GOLD")).toBeGreaterThanOrEqual(20);
  });
});
