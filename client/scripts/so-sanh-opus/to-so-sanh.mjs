/* global console */
// Tờ so sánh Fable | Opus của bản thử mục 88 (#2369): mỗi món một tờ, BÊN TRÁI là bản Fable đang có trong repo,
// BÊN PHẢI là bản Opus vẽ lại từ cùng đặc tả (`so-sanh-opus/*.mjs`), cùng cỡ ô, cùng nền; xuất cỡ 1x và 4x.
// Chạy: `node client/scripts/so-sanh-opus/to-so-sanh.mjs` -> `docs/art/so-sanh-opus-fable/`. KHÔNG vào game.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { CANH } from "./canh.mjs";
import { BANG, oVet, SAC } from "./fx.mjs";
import { ICON } from "./icon.mjs";
import { hoiLangDai } from "./lang.mjs";

const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const docPNG = (rel) => decodePNG(fs.readFileSync(repo(rel)));
const OUT = repo("docs/art/so-sanh-opus-fable");

/** Cắt một vùng của tờ ảnh. */
function cat(src, f) {
  const s = new Surface(f.w, f.h);
  for (let y = 0; y < f.h; y++)
    for (let x = 0; x < f.w; x++) {
      const a = src.alpha(f.x + x, f.y + y);
      if (a) s.set(x, y, src.rgb(f.x + x, f.y + y), a);
    }
  return s;
}

const LE = 4;
/** Một nửa tờ: các món xếp ngang, cách `LE`, cùng đường đáy. */
function nua(mon) {
  const w = mon.reduce((a, m) => a + m.w + LE, LE);
  const h = Math.max(...mon.map((m) => m.h)) + 2 * LE;
  const s = new Surface(w, h);
  let x = LE;
  for (const m of mon) {
    s.blit(m, x, h - LE - m.h);
    x += m.w + LE;
  }
  return s;
}

/** Tờ hai nửa: Fable trái | Opus phải, vạch ngăn 1 điểm ảnh ở giữa. */
function to(fable, opus, nen) {
  const a = nua(fable);
  const b = nua(opus);
  const s = new Surface(a.w + 1 + b.w, Math.max(a.h, b.h)).fill(nen);
  s.blit(a, 0, 0);
  for (let y = 0; y < s.h; y++) s.set(a.w, y, 0x111111);
  s.blit(b, a.w + 1, 0);
  return s;
}

// --- (1) cảnh quan Hồ Lâm Hải: Fable cắt từ tờ cảnh quan đang có
function toCanh() {
  const dir = "docs/art/tu-lam/canh-quan/";
  const src = docPNG(`${dir}to-ho_lam_hai.png`);
  const bang = JSON.parse(fs.readFileSync(repo(`${dir}to-ho_lam_hai.json`), "utf-8"));
  const fable = CANH.map((c) => cat(src, bang.frames[c.id]));
  const opus = CANH.map((c) => c.ve());
  opus.forEach((o, i) => {
    if (o.w !== fable[i].w || o.h !== fable[i].h) throw new Error(`lệch cỡ ${CANH[i].id}`);
  });
  return to(fable, opus, 0x5a7a48);
}

// --- (2) Hôi Lang hai nhịp đi (dải 80x40)
const toLang = () => to([docPNG("docs/art/tu-lam/Q-02/T.png")], [hoiLangDai()], 0x5a7a48);

// --- (3) bốn icon 24x24
const toIcon = () =>
  to(
    ICON.map((it) => docPNG(`docs/art/tu-lam/${it.ma}/T.png`)),
    ICON.map((it) => it.ve()),
    0x3a3f4a,
  );

// --- (4) FX-01 vệt chém 40x52: lưới 5 khung x (xuống, phải, lên), vệt ghép TRÊN thân L0 (thân giống nhau hai bên,
// chỉ vệt là phần so sánh), nhuộm một màu mẫu như thẻ FX-01 ở trang duyệt.
function toFx() {
  const S = Object.values(SIZES).find((s) => s.id === "40x52");
  const [KW, KH] = BANG.khung;
  const [LX, LY] = BANG.le;
  const nhuom = rampOf(0x9fdcff);
  const fableTo = docPNG("docs/art/ngoai-hinh/fx/40x52/slash.png");
  const luoi = (vet) => {
    const s = new Surface(BANG.so_khung * KW, BANG.huong_ve.length * KH);
    BANG.huong_ve.forEach((dir, r) => {
      for (let f = 0; f < BANG.so_khung; f++) {
        s.blit(composeFrame(S, LOOKS.nam, dir, "slash", f), f * KW + LX, r * KH + LY);
        s.blit(vet(dir, f, r), f * KW, r * KH);
      }
    });
    return s;
  };
  const fable = luoi((dir, f, r) => {
    const o = new Surface(KW, KH);
    for (let y = 0; y < KH; y++)
      for (let x = 0; x < KW; x++) {
        if (!fableTo.alpha(f * KW + x, r * KH + y)) continue;
        const i = SAC.indexOf(fableTo.rgb(f * KW + x, r * KH + y));
        o.set(x, y, nhuom[Math.max(0, i)]);
      }
    return o;
  });
  const opus = luoi((dir, f) => oVet(dir, f, nhuom));
  return to([fable], [opus], 0x6f8f5a);
}

const TO = {
  "canh-quan-ho-lam-hai": toCanh,
  "hoi-lang-di": toLang,
  "icon-vp": toIcon,
  "fx-01-vet-chem": toFx,
};

fs.mkdirSync(OUT, { recursive: true });
for (const [ten, ve] of Object.entries(TO)) {
  const s = ve();
  fs.writeFileSync(path.join(OUT, `${ten}-1x.png`), s.toPNG());
  fs.writeFileSync(path.join(OUT, `${ten}-4x.png`), s.scale(4).toPNG());
  console.log(`${ten}: ${s.w}x${s.h}`);
}
