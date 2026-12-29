/* global console */
/**
 * Vẽ bản phác Hàn Giao Lĩnh (#3426): `npx tsx client/scripts/khu-dan-cu/xem-phac-han-giao.ts <thư mục ra>`.
 * Ra `nen.png` (cả bản đồ, 8 px mỗi ô), `trai.png` (trại, 32 px mỗi ô) và `phac.html` (ảnh kèm số, chú giải) để chụp bằng Chrome.
 * Cây, đá, thảm và đồ cảnh là hình riêng của vùng; bảng màu nền là bản thử, chưa có trong game.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { T, TILE } from "@tien-gioi/shared";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import { CO_CAO } from "../canh-quan/vung/han-giao-linh.mjs";
import * as D from "./do-giao.mjs";
import { congGiao, dienGiao, nhaGiao, raoGiaoDoc, raoGiaoNgang } from "./giao-toc.mjs";
import * as P from "./phac-han-giao-rong";
import { SAU, vachBang } from "./vach-bang.mjs";
import { kheNut } from "./do-vuc.mjs";
import { KHE } from "./phac-vung-an-giao";
import { khungNhin } from "./phoi-canh";
import { hinhLoai, MAU, veNen } from "./ve-nen-giao";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";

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
for (const [ten, cho] of P.DICH_CHUYEN) console.log("dịch chuyển:", ten, quang(cho));
for (const c of [...P.HAI, ...P.KY_NGO])
  if (d[Math.floor(c[1]) * W + Math.floor(c[0])]! < 0) console.log("KHÔNG TỚI", c.join(","));
for (const [vai, cho] of P.NPC) console.log("npc:", vai, d[Math.floor(cho[1]) * W + Math.floor(cho[0])]); // prettier-ignore

const anh = veNen(g, W, H, 20350001, MAU);
const ds: { s: Surface; x: number; y: number; z: number }[] = [];
const dat = (s: Surface, px: number, py: number, z = py) =>
  ds.push({ s: s.scale(2), x: Math.round(px - s.w), y: Math.round(py - s.h * 2), z });
const lech = (x: number, y: number, k: number) => (bam(x, y, k) - 0.5) * 14;
/** Đặt thảm lệch cả hai trục tới gần nửa ô như `nudgeTiles` của game, để khóm cỏ không thẳng hàng. */
const datTham = (s: Surface, x: number, y: number, z?: number) => {
  const py = (y + 1) * TILE + lech(x, y, 44) * 2.1;
  dat(s, (x + 0.5) * TILE + lech(x, y, 43) * 2.1, py, z ?? py);
};
const xong = new Set<number>();
// tường gãy của Thuỷ Phủ: đoạn ngang và cột dọc của rào Giao tộc, không cổng, không mái
const gay = (x: number, y: number) => g[y * W + x] === T.Rock && P.tuongGay(x, y);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (!gay(x, y) || xong.has(y * W + x)) continue;
    let [n, m] = [1, 1];
    while (gay(x + n, y)) n++;
    if (n === 1) while (gay(x, y + m) && !gay(x + 1, y + m)) m++;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) xong.add((y + j) * W + x + i);
    dat((n > 1 ? raoGiaoNgang(n) : raoGiaoDoc(m)).s, (x + n / 2) * TILE, (y + m) * TILE);
  }
/** Khối `a` x `b` ô từ (x, y) toàn ô `loai` chưa dùng. */
const khoiO = (x: number, y: number, a: number, b: number, loai = T.Rock) => {
  const l: number[] = [];
  for (let q = 0; q < b; q++)
    for (let p = 0; p < a; p++) {
      const i = (y + q) * W + x + p;
      if (x + p >= W || y + q >= H || g[i] !== loai || xong.has(i)) return null;
      l.push(i);
    }
  return l;
};
// Hẻm Băng Vọng: ốp vách từ mép khe lùi vào trong núi; đá rời chỉ còn ở chỗ hẹp không đủ khối
for (let y = H - 1; y >= SAU; y--)
  for (let x = 0; x < W; x++) {
    if (!P.trongHem(x, y)) continue;
    const muon = 2 + Math.floor(bam(x, y, 71) * 3);
    for (let a = muon; a >= 2; a--) {
      const l = khoiO(x, y - SAU + 1, a, SAU);
      if (!l) continue;
      for (const i of l) xong.add(i);
      dat(vachBang(a, 1 + Math.floor(bam(x, y, 72) * 9)).s, (x + a / 2) * TILE, (y + 1) * TILE);
      break;
    }
  }
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const t = g[y * W + x];
    const r = bam(x, y, 41);
    const quanh = (loai: T) => [1, -1, W, -W].some((k) => g[y * W + x + k] === loai);
    if (xong.has(y * W + x)) continue;
    if (t === T.Tree && r < 0.7 && khoiO(x, y, 2, 2, T.Tree)) {
      for (const i of khoiO(x, y, 2, 2, T.Tree)!) xong.add(i);
      dat(hinhLoai("tung_vay_co_thu", x, y), (x + 1) * TILE, (y + 2) * TILE);
    } else if (t === T.Tree) {
      const l = P.loaiCay(x, y);
      dat(hinhLoai(l[Math.floor(bam(x, y, 46) * l.length)]!, x, y), (x + 0.5) * TILE + lech(x, y, 43), (y + 1) * TILE); // prettier-ignore
    } else if (t === T.Rock) {
      const [ten, a, b] = ([["da_tang_vay", 2, 2], ["tru_bang", 1, 2], ["da_dai_vay", 2, 1], ["da_vay", 1, 1]] as const) // prettier-ignore
        .find(([n, p, q]) => (n === "tru_bang" ? r > 0.86 : n !== "da_tang_vay" || r < 0.62) && khoiO(x, y, p, q))!; // prettier-ignore
      for (const i of khoiO(x, y, a, b)!) xong.add(i);
      if (bam(x, y, 48) < 0.14) continue; // hở vài chỗ để bãi đá không thành hàng gạch
      dat(hinhLoai(ten === "da_vay" ? [ten, "da_vay_lam", "da_vun"][Math.floor(bam(x, y, 49) * 3)]! : ten, x, y), (x + a / 2) * TILE + lech(x, y, 43) * 1.7, (y + b) * TILE + lech(x, y, 44) * 1.5); // prettier-ignore
    } else if (t === T.TallGrass) {
      datTham(CO_CAO.ve(Math.floor(r * CO_CAO.so)).s, x, y); // prettier-ignore
    } else if (t === T.Water && P.coSen(x, y) && r < 0.16) {
      datTham(hinhLoai("sen_lanh", x, y), x, y, y * TILE - 40);
    } else if (t === T.Sand && quanh(T.Water) && r < 0.4) {
      datTham(hinhLoai("lau_gia", x, y), x, y);
    } else if (t === T.Grass && quanh(T.Rock) && r < 0.35) {
      datTham(hinhLoai("reu_bang", x, y), x, y, y * TILE);
    } else if (t === T.Grass && r < 0.13) {
      const n = bam(x, y, 47);
      const ten = n < 0.55 ? "co_bac" : n < 0.7 ? "hoa_muoi" : n < 0.86 ? "bang_vun" : n < 0.93 ? "vay_giao_rung" : "vo_oc_xuong_ca"; // prettier-ignore
      datTham(hinhLoai(ten, x, y), x, y, y * TILE);
    }
  }
const cau = D.cauXuong(16);
dat(cau.s, P.CAU[0] * TILE, P.CAU[1] * TILE, -1);
const veDo = D as unknown as Record<string, (...p: unknown[]) => { s: Surface }>;
for (const [ten, [x, y], p = []] of P.DO)
  dat((ten === "cong" ? congGiao(...(p as [number])) : veDo[ten]!(...p)).s, x * TILE, y * TILE, ten === "senLanh" ? y * TILE - 40 : y * TILE); // prettier-ignore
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
dat(congGiao(5).s, P.CONG_TRAI[0] * TILE, P.CONG_TRAI[1] * TILE);
// bốn NPC: hình một khung của thẻ chờ duyệt, cỡ và chỗ đặt như `spawnNpcs` của game (1x, tâm hình cao hơn chân 12 px)
for (const [, [x, y], ma] of P.NPC) {
  const h = decodePNG(
    readFileSync(new URL(`../../../docs/art/tu-lam/${ma}/T.png`, import.meta.url)),
  );
  const s = new Surface(h.w, h.h);
  s.data.set(h.data);
  ds.push({ s, x: Math.round(x * TILE - s.w / 2), y: Math.round(y * TILE - 12 - s.h / 2), z: y * TILE }); // prettier-ignore
}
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
// khung nhìn trong game (1366 x 768, đúng độ phóng của máy tính), có một nhân vật đứng giữa để so cỡ
const nguoi = composeFrame(SIZES.S, LOOKS.nam, "down", "idle", 0) as Surface;
for (const [ten, [x, y]] of P.KHUNG) {
  const giu = new Surface(anh.w, anh.h);
  giu.data.set(anh.data);
  giu.blit(nguoi, Math.round(x * TILE - 20), Math.round(y * TILE - 46));
  writeFileSync(path.join(ra, `khung-${ten}.png`), khungNhin({ anh: giu, X0: 0, Y0: 0 }, x, y, 1366, 768).toPNG()); // prettier-ignore
}
// khe nứt lối vào vùng ẩn: chỉ vẽ ở khung riêng, không vẽ lên toàn cảnh
{
  const giu = new Surface(anh.w, anh.h);
  giu.data.set(anh.data);
  const khe = (kheNut().s as Surface).scale(2);
  for (const [, [x, y]] of KHE) giu.blit(khe, Math.round(x * TILE - khe.w / 2), y * TILE - khe.h);
  const [x, y] = KHE[0]![1];
  giu.blit(nguoi, Math.round(x * TILE - 20), Math.round((y + 1) * TILE - 46));
  writeFileSync(path.join(ra, "khung-khe-an.png"), khungNhin({ anh: giu, X0: 0, Y0: 0 }, x, y, 1366, 768).toPNG()); // prettier-ignore
}
writeFileSync(path.join(ra, "nen.png"), thu([0, 0, W, H], 4).toPNG());
const KT = [86 + P.OX, 68 + P.OY, 38, 44] as const;
writeFileSync(path.join(ra, "trai.png"), thu(KT, 2).toPNG());

// ảnh có chữ
const so = (n: number | string, x: number, y: number, c = "") => `<b class="${c}" style="left:${x}px;top:${y}px">${n}</b>`; // prettier-ignore
const vung = P.VUNG_QUAI.map(([, [x, y], rx, ry, t], i) => `<i style="left:${(x - rx) * 8}px;top:${(y - ry) * 8}px;width:${rx * 16}px;height:${ry * 16}px"></i>${so("Q" + (i + 1), (x + rx * 0.7) * 8, (y - ry * 0.7) * 8, "q")}${t ? so("T", t[0] * 8, t[1] * 8, "t") : ""}`).join(""); // prettier-ignore
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;width:2172px;background:#1d2730;color:#e9eff2;font:17px/1.45 "Noto Sans","DejaVu Sans",sans-serif}
.k{position:relative;display:inline-block;vertical-align:top}img{display:block}
b{position:absolute;transform:translate(-50%,-50%);min-width:18px;padding:1px 6px;border-radius:14px;background:#fff;color:#16222b;text-align:center;border:2px solid #16222b;font-size:16px}
b.q{background:#ffe08a}b.t{background:#d8453b;color:#fff}b.n{background:#9fe3c0}b.d{background:#6fb7ff}b.k2{background:#d9b3ff}
i{position:absolute;border:2px dashed #ffe08a;border-radius:50%;box-sizing:border-box}
.p{display:inline-block;width:612px;vertical-align:top;padding-left:16px}h1{font-size:23px;margin:10px 14px}h2{font-size:18px;margin:10px 0 2px}ol{margin:0;padding-left:26px}p{margin:4px 0}
</style><h1>Hàn Giao Lĩnh: bản phác bố cục, 192 × 168 ô (chưa nối vào game)</h1>
<div class="k"><img src="nen.png">${vung}${P.MOC.map(([, [x, y]], i) => so(i + 1, x * 8, y * 8)).join("")}${P.DICH_CHUYEN.map(([, [x, y]]) => so("D", x * 8, y * 8, "d")).join("")}${P.HAI.map(([x, y]) => so("H", x * 8, y * 8, "n")).join("")}${P.KY_NGO.map(([x, y]) => so("K", x * 8, y * 8, "k2")).join("")}</div><div class="p">
<div class="k"><img src="trai.png">${P.NPC.map(([, [x, y]], i) => so("N" + (i + 1), (x - KT[0]) * 16, (y - KT[1]) * 16, "n")).join("")}</div>
<p>NPC: ${P.NPC.map(([v], i) => `N${i + 1} ${v}`).join(" · ")}</p></div>
<div style="columns:2;padding:0 14px 14px"><h2>Điểm mốc</h2><ol>${P.MOC.map(([t]) => `<li>${t}</li>`).join("")}</ol>
<h2 style="break-before:column">Vùng quái đề xuất (T đỏ: chỗ trùm; D: điểm dịch chuyển; H: điểm hái; K: kỳ ngộ)</h2>${P.VUNG_QUAI.map(([t, , , , c], i) => `<p>Q${i + 1} ${t}${c ? " (trùm)" : ""}</p>`).join("")}</div>`; // prettier-ignore
writeFileSync(path.join(ra, "phac.html"), html);
