/* global console */
/**
 * Vẽ bản phác Hàn Giao Lĩnh (#3426): `npx tsx client/scripts/khu-dan-cu/xem-phac-han-giao.ts <thư mục ra>`.
 * Ra `nen.png` (cả bản đồ, 8 px mỗi ô), `trai.png` (trại, 32 px mỗi ô) và `phac.html` (ảnh kèm số, chú giải) để chụp bằng Chrome.
 * Cây và đá MƯỢN của U Hùng Lĩnh, bảng màu nền là bản thử: cả hai sẽ vẽ riêng sau khi bố cục được chốt.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { T, TILE } from "@tien-gioi/shared";
import { GroundPainter } from "../../src/gfx/ground/ground-paint";
import { GROUND_PALETTES } from "../../src/gfx/ground/ground-palette";
import { Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import { veBanDo } from "../canh-quan/to-canh-quan.mjs";
import { congGiao, dienGiao, nhaGiao, raoGiaoDoc, raoGiaoNgang } from "./giao-toc.mjs";
import * as P from "./phac-han-giao";
import { cayCua } from "./vat-khu";

const ra = process.argv[2] ?? "/var/tmp/han-giao";
mkdirSync(ra, { recursive: true });
const { W, H } = P;
const g = P.luoi();
const d = P.buocTuCong(g);

// số đo
const dem = (f: (t: T) => boolean) => ((g.filter(f).length / g.length) * 100).toFixed(1);
let [thoang, toi] = [0, 0];
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++)
    if (!P.chanO(g, x, y)) {
      thoang++;
      if (d[y * W + x]! >= 0) toi++;
    }
const lien = ((toi / thoang) * 100).toFixed(1);
console.log(`nước ${dem((t) => t === T.Water)}% · đá ${dem((t) => t === T.Rock)}% · cây ${dem((t) => t === T.Tree)}% · liên thông ${lien}%`); // prettier-ignore
/** Quãng đi ngắn nhất từ cổng tới quanh một điểm (ô), -1 nếu không tới. */
const quang = ([x, y]: readonly [number, number]) => {
  let m = Infinity;
  for (let b = -2; b <= 2; b++)
    for (let a = -2; a <= 2; a++) {
      const v = d[(Math.floor(y) + b) * W + Math.floor(x) + a] ?? -1;
      if (v >= 0) m = Math.min(m, v);
    }
  return m === Infinity ? -1 : m;
};
for (const [ten, cho] of P.MOC) console.log(ten, cho.join(","), "đi bộ", quang(cho));
for (const [ten, , , , trum] of P.VUNG_QUAI) if (trum) console.log("trùm:", ten, quang(trum));
for (const [vai, cho] of P.NPC) console.log("npc:", vai, d[Math.floor(cho[1]) * W + Math.floor(cho[0])]); // prettier-ignore

// nền thật của game với bảng màu thử: đá phiến xanh xám lấm sương, hồ sâu gần đen
const MAU = {
  ...GROUND_PALETTES.u_hung_linh!,
  grass: { ...GROUND_PALETTES.u_hung_linh!.grass, base: 0x8b9da3, dark: 0x6b7f88, light: 0xb4c3c8, alt: 0xa2aeb8, blade: 0x5d7480, tip: 0xcfdde1, density: 0.25 },
  dirt: { base: 0x767a80, dark: 0x565b63, light: 0x969ba1 },
  sand: { base: 0xc3d0d6, dark: 0xa0b0b9, light: 0xe0e9ec },
  stone: { base: 0x68747f, dark: 0x3c4752, light: 0x93a0aa },
  water: { base: 0x4d8199, shallow: 0x8fbccb, deep: 0x264f69, foam: 0xe6f3f7 },
}; // prettier-ignore
const anh = new Surface(W * TILE, H * TILE);
const gp = new GroundPainter(g, W, H, 20350001, MAU);
const M = 256;
const buf = new Uint8ClampedArray(M * M * 4);
for (let y = 0; y < anh.h; y += M)
  for (let x = 0; x < anh.w; x += M) {
    gp.paint(x, y, M, buf);
    for (let b = 0; b < M && y + b < anh.h; b++)
      anh.data.set(buf.subarray(b * M * 4, (b * M + Math.min(M, anh.w - x)) * 4), ((y + b) * anh.w + x) * 4); // prettier-ignore
  }
const ds: { s: Surface; x: number; y: number; z: number }[] = [];
const dat = (s: Surface, px: number, py: number, z = py) =>
  ds.push({ s: s.scale(2), x: Math.round(px - s.w), y: Math.round(py - s.h * 2), z });
const cay = cayCua("u_hung_linh") as { surf: Surface }[];
const da = (veBanDo("u_hung_linh") as { kind: string; surf: Surface }[]).filter((e) =>
  /\.canh\.da_/.test(e.kind),
);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const t = g[y * W + x];
    const l = t === T.Tree ? cay : t === T.Rock ? da : undefined;
    if (!l) continue;
    if (t === T.Rock && bam(x, y, 41) < 0.35) continue; // nền đã vẽ bãi đá
    dat(l[Math.floor(bam(x, y, 42) * l.length)]!.surf, (x + 0.5) * TILE + (bam(x, y, 43) - 0.5) * 14, (y + 1) * TILE); // prettier-ignore
  }
for (const [i, [, [x, y, rong, sau], hat]] of P.NHA.entries())
  dat((i ? nhaGiao({ rong, hat }) : dienGiao({ rong, hat })).s, (x + rong / 2) * TILE, (y + sau) * TILE); // prettier-ignore
// rào: gộp ô liền nhau thành đoạn ngang, còn lại là đoạn dọc
const ngang = (x: number, y: number) =>
  P.raoTrai(x, y) && (P.raoTrai(x - 1, y) || P.raoTrai(x + 1, y));
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (ngang(x, y) && !ngang(x - 1, y)) {
      let n = 1;
      while (ngang(x + n, y)) n++;
      dat(raoGiaoNgang(n).s, (x + n / 2) * TILE, (y + 1) * TILE);
    }
    const doc = (b: number) => P.raoTrai(x, b) && !ngang(x, b);
    if (doc(y) && !doc(y - 1)) {
      let n = 1;
      while (doc(y + n)) n++;
      dat(raoGiaoDoc(n).s, (x + 0.5) * TILE, (y + n) * TILE);
    }
  }
dat(congGiao(5).s, 104.5 * TILE, 101 * TILE);
ds.sort((a, b) => a.z - b.z);
for (const v of ds) anh.blit(v.s, v.x, v.y);

/** Thu nhỏ `k` lần bằng trung bình khối, cắt khung ô [x, y, w, h]. */
function thu([x0, y0, w, h]: readonly [number, number, number, number], k: number) {
  const s = new Surface((w * TILE) / k, (h * TILE) / k);
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) {
      const c = [0, 0, 0];
      for (let b = 0; b < k; b++)
        for (let a = 0; a < k; a++) {
          const i = ((y0 * TILE + y * k + b) * anh.w + x0 * TILE + x * k + a) * 4;
          for (let j = 0; j < 3; j++) c[j]! += anh.data[i + j]!;
        }
      const m = c.map((v) => Math.round(v / (k * k)));
      s.set(x, y, (m[0]! << 16) | (m[1]! << 8) | m[2]!);
    }
  return s;
}
writeFileSync(path.join(ra, "nen.png"), thu([0, 0, W, H], 4).toPNG());
const KT = [86, 68, 38, 44] as const;
writeFileSync(path.join(ra, "trai.png"), thu(KT, 2).toPNG());

// ảnh có chữ
const so = (n: number | string, x: number, y: number, c = "") => `<b class="${c}" style="left:${x}px;top:${y}px">${n}</b>`; // prettier-ignore
const vung = P.VUNG_QUAI.map(([, [x, y], rx, ry, t], i) => `<i style="left:${(x - rx) * 8}px;top:${(y - ry) * 8}px;width:${rx * 16}px;height:${ry * 16}px"></i>${so("Q" + (i + 1), (x + rx * 0.7) * 8, (y - ry * 0.7) * 8, "q")}${t ? so("T", t[0] * 8, t[1] * 8, "t") : ""}`).join(""); // prettier-ignore
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;width:1660px;background:#1d2730;color:#e9eff2;font:17px/1.45 "Noto Sans","DejaVu Sans",sans-serif}
.k{position:relative;display:inline-block;vertical-align:top}img{display:block}
b{position:absolute;transform:translate(-50%,-50%);min-width:18px;padding:1px 6px;border-radius:14px;background:#fff;color:#16222b;text-align:center;border:2px solid #16222b;font-size:16px}
b.q{background:#ffe08a}b.t{background:#d8453b;color:#fff}b.n{background:#9fe3c0}
i{position:absolute;border:2px dashed #ffe08a;border-radius:50%;box-sizing:border-box}
.p{display:inline-block;width:612px;vertical-align:top;padding-left:16px}h1{font-size:23px;margin:10px 14px}h2{font-size:18px;margin:10px 0 2px}ol{margin:0;padding-left:26px}p{margin:4px 0}
</style><h1>Hàn Giao Lĩnh: bản phác bố cục, 128 × 112 ô (cây đá mượn tạm, màu nền thử)</h1>
<div class="k"><img src="nen.png">${vung}${P.MOC.map(([, [x, y]], i) => so(i + 1, x * 8, y * 8)).join("")}</div><div class="p">
<div class="k"><img src="trai.png">${P.NPC.map(([, [x, y]], i) => so("N" + (i + 1), (x - KT[0]) * 16, (y - KT[1]) * 16, "n")).join("")}</div>
<p>NPC: ${P.NPC.map(([v], i) => `N${i + 1} ${v}`).join(" · ")}</p></div>
<div style="columns:2;padding:0 14px 14px"><h2>Điểm mốc</h2><ol>${P.MOC.map(([t]) => `<li>${t}</li>`).join("")}</ol>
<h2 style="break-before:column">Vùng quái đề xuất (T đỏ: chỗ trùm)</h2>${P.VUNG_QUAI.map(([t, , , , c], i) => `<p>Q${i + 1} ${t}${c ? " (trùm)" : ""}</p>`).join("")}</div>`; // prettier-ignore
writeFileSync(path.join(ra, "phac.html"), html);
