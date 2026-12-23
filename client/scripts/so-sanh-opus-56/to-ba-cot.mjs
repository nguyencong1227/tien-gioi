/* global console */
// Tờ so sánh BA CỘT Fable 5.2 | Opus 5.5 | Opus 5.6 (QUYET_DINH_M3 mục 93, #2369): mỗi món một hàng, cùng cỡ ô, cùng nền,
// dưới mỗi ô ghi số lượt vẽ và thời gian. Xuất 1x, 4x (phóng nguyên điểm) và một ảnh tổng `tong-4x.png`. KHÔNG vào game.
// Chạy: `node client/scripts/so-sanh-opus-56/to-ba-cot.mjs`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { CANH as CANH55 } from "../so-sanh-opus/canh.mjs";
import { oVet as vet55 } from "../so-sanh-opus/fx.mjs";
import { ICON as ICON55 } from "../so-sanh-opus/icon.mjs";
import { hoiLangDai as lang55 } from "../so-sanh-opus/lang.mjs";
import { CANH } from "./canh.mjs";
import { BANG, oVet, SAC } from "./fx.mjs";
import { ICON } from "./icon.mjs";
import { hoiLang } from "./lang.mjs";

const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const doc = (rel) => decodePNG(fs.readFileSync(repo(rel)));
const OUT = repo("docs/art/so-sanh-opus-fable");

/** Chữ 3x5 không dấu (chỉ để ghi nhãn tờ so sánh). */
const CHU = {
  A: "757557",
  B: "",
  E: "74647",
  F: "74644",
  H: "55755",
  I: "72227",
  K: "55655",
  L: "44447",
  N: "75555",
  O: "75557",
  P: "75744",
  R: "75655",
  S: "74717",
  T: "72222",
  U: "55557",
  G: "74557",
  0: "75557",
  1: "26227",
  2: "71747",
  3: "71717",
  4: "55711",
  5: "74717",
  6: "74757",
  7: "71111",
  8: "75757",
  9: "75717",
  ".": "00002",
  ":": "02020",
  "~": "00360",
  " ": "00000",
};
CHU.A = "75755";
CHU.B = "65656";
function chu(s, text, x, y, c) {
  [...text].forEach((k, i) => {
    if (!CHU[k]) throw new Error(`thiếu chữ '${k}'`);
    [...CHU[k]].forEach((h, r) => {
      for (let b = 0; b < 3; b++) if ((Number(h) >> (2 - b)) & 1) s.set(x + i * 4 + b, y + r, c);
    });
  });
}

const LE = 4;
const CHAN = 17;
function cot(mon, nen, ten, ghi) {
  const w = mon.reduce((a, m) => a + m.w + LE, LE);
  const cao = Math.max(...mon.map((m) => m.h)) + 2 * LE;
  const s = new Surface(w, cao + CHAN).fill(nen);
  let x = LE;
  for (const m of mon) {
    s.blit(m, x, cao - LE - m.h);
    x += m.w + LE;
  }
  for (let y = cao; y < s.h; y++) for (let xx = 0; xx < w; xx++) s.set(xx, y, 0x16181e);
  chu(s, ten, LE, cao + 3, 0xffd880);
  chu(s, ghi, LE, cao + 10, 0xd0d4dc);
  return s;
}
function ghep(ds, doc_) {
  const w = doc_ ? Math.max(...ds.map((d) => d.w)) : ds.reduce((a, d) => a + d.w + 1, -1);
  const h = doc_ ? ds.reduce((a, d) => a + d.h + 2, -2) : Math.max(...ds.map((d) => d.h));
  const s = new Surface(w, h).fill(0x08090c);
  let k = 0;
  for (const d of ds) {
    s.blit(d, doc_ ? 0 : k, doc_ ? k : 0);
    k += doc_ ? d.h + 2 : d.w + 1;
  }
  return s;
}

function canhFable() {
  const dir = "docs/art/tu-lam/canh-quan/";
  const src = doc(`${dir}to-ho_lam_hai.png`);
  const { frames } = JSON.parse(fs.readFileSync(repo(`${dir}to-ho_lam_hai.json`), "utf-8"));
  return CANH.map(({ id }) => {
    const f = frames[id];
    const s = new Surface(f.w, f.h);
    for (let y = 0; y < f.h; y++)
      for (let x = 0; x < f.w; x++)
        s.set(x, y, src.rgb(f.x + x, f.y + y), src.alpha(f.x + x, f.y + y));
    return s;
  });
}
function langDai() {
  const s = new Surface(80, 40);
  for (const n of [0, 1]) s.blit(hoiLang(n), n * 40, 0);
  return s;
}
/** Lưới FX: 5 khung x (xuống, phải, lên), thân L0 giống nhau, chỉ khác VỆT. */
function luoi(vet) {
  const S = Object.values(SIZES).find((s) => s.id === "40x52");
  const [KW, KH] = BANG.khung;
  const s = new Surface(BANG.so_khung * KW, BANG.huong_ve.length * KH);
  BANG.huong_ve.forEach((dir, r) => {
    for (let f = 0; f < BANG.so_khung; f++) {
      s.blit(composeFrame(S, LOOKS.nam, dir, "slash", f), f * KW + BANG.le[0], r * KH + BANG.le[1]);
      s.blit(vet(dir, f, r), f * KW, r * KH);
    }
  });
  return s;
}
const nhuom = rampOf(0x9fdcff);
const fableTo = doc("docs/art/ngoai-hinh/fx/40x52/slash.png");
function vetFable(dir, f, r) {
  const [KW, KH] = BANG.khung;
  const o = new Surface(KW, KH);
  for (let y = 0; y < KH; y++)
    for (let x = 0; x < KW; x++)
      if (fableTo.alpha(f * KW + x, r * KH + y))
        o.set(x, y, nhuom[Math.max(0, SAC.indexOf(fableTo.rgb(f * KW + x, r * KH + y)))]);
  return o;
}

const TEN = ["FABLE 5.2", "OPUS 5.5", "OPUS 5.6"];
const KHONG = "KHONG GHI LUOT";
const HANG = {
  "canh-quan": [
    0x5a7a48,
    [canhFable(), CANH55.map((c) => c.ve()), CANH.map((c) => c.ve())],
    [KHONG, "2 LUOT ~2 PHUT", "3 LUOT ~3 PHUT"],
  ],
  "hoi-lang": [
    0x5a7a48,
    [[doc("docs/art/tu-lam/Q-02/T.png")], [lang55()], [langDai()]],
    [KHONG, "2 LUOT ~1 PHUT", "3 LUOT ~2 PHUT"],
  ],
  "icon-vp": [
    0x3a3f4a,
    [
      ICON.map((i) => doc(`docs/art/tu-lam/${i.ma}/T.png`)),
      ICON55.map((i) => i.ve()),
      ICON.map((i) => i.ve()),
    ],
    [KHONG, "4 LUOT ~3 PHUT", "3 LUOT ~2 PHUT"],
  ],
  "fx-01": [
    0x6f8f5a,
    [[luoi(vetFable)], [luoi((d, f) => vet55(d, f, nhuom))], [luoi((d, f) => oVet(d, f, nhuom))]],
    [KHONG, "2 LUOT ~2 PHUT", "1 LUOT ~1 PHUT"],
  ],
};
const hang = Object.entries(HANG).map(([ten, [nen, ba, ghi]]) => {
  ba.forEach((mon) =>
    mon.forEach((m, i) => {
      if (m.w !== ba[0][i].w || m.h !== ba[0][i].h) throw new Error(`lệch cỡ ${ten} món ${i}`);
    }),
  );
  const s = ghep(ba.map((mon, i) => cot(mon, nen, TEN[i], ghi[i])));
  fs.writeFileSync(path.join(OUT, `ba-cot-${ten}-1x.png`), s.toPNG());
  fs.writeFileSync(path.join(OUT, `ba-cot-${ten}-4x.png`), s.scale(4).toPNG());
  console.log(`${ten}: ${s.w}x${s.h}`);
  return s;
});
fs.writeFileSync(path.join(OUT, "tong-4x.png"), ghep(hang, true).scale(4).toPNG());
