// Thẻ NV-37 .. NV-39 ở trang duyệt: BA VẬT ĐỂ BAY ngoài phi kiếm (`ngu-vat.mjs`, mục 147, 148), mẫu đạo bào + tóc 1, nam và nữ.
// `node client/scripts/avatar/the-ngu-vat.mjs [thư mục tu-lam]`.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS } from "./compose.mjs";
import { TAM_HUONG } from "./goc-cheo.mjs";
import { NGOI_VAT } from "./ngoi-vat.mjs";
import { CAO_BAY, choKiem, NGU_KIEM } from "./ngu-kiem.mjs";
import { dangHac, hinhVat, NGU_VAT, O_VAT, tuTheNguVat } from "./ngu-vat.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { Surface } from "./surface.mjs";
import { khungNK, LE as LE_NK } from "./the-ngu-kiem.mjs";

const S = SIZES.S;
const NEN = 0x6f8f5a;
const BONG = 0x55703f;
const BONG_XA = 0x607c49;
const KHI = 0xbfeaff;
const NGAY = "2027-01-02";
/** Lề [ngang, trên, dưới] quanh khung thân: đủ cho sải cánh hạc. */
export const LE = [26, 34, 26];
const O = [S.W + 2 * LE[0], S.H + LE[1] + LE[2]];
const doanCua = (a, ma) => (NGU_VAT[ma].dang === "dung" ? NGU_KIEM : NGOI_VAT)[a];
/** Mỗi thẻ: bay tới đủ năm hướng vẽ (xen nam, nữ), rồi cất cánh và đáp nhìn ngang; vừa trần 64 khung của trang duyệt. */
const DOAN = [
  ["nam", "bay", "down"],
  ["nu", "bay", "down_right"],
  ["nam", "bay", "right"],
  ["nu", "bay", "up_right"],
  ["nam", "bay", "up"],
  ["nu", "cat_canh", "right"],
  ["nam", "dap", "right"],
];
const TEN = { down: "xuống", down_right: "chéo xuống phải", right: "phải", up_right: "chéo lên phải", up: "lên" }; // prettier-ignore
const GIOI = { nam: "Nam", nu: "Nữ" };
export const THE_NV = {
  "NV-37": {
    ma: "ho_lo",
    ghi: "đứng trên bầu hồ lô, miệng quay về sau phun khí đẩy đi, dải lụa đỏ ở eo bay theo",
  },
  "NV-38": {
    ma: "dai_sen",
    ghi: "ngồi xếp bằng giữa đài sen, cánh trước khum lên che gối, cánh hoa và đốm sáng rơi lại phía sau",
  },
  "NV-39": {
    ma: "bach_hac",
    ghi: "cưỡi trên lưng hạc đập cánh, cổ vươn tới, chân duỗi sau; lúc dưới đất hạc nằm phục, sải cánh dần khi cất lên",
  },
};

/** Vệt theo sau khi bay tới, vẽ dưới người. */
export function vet(o, ma, x, y, dir, f) {
  const t = choKiem({ toi: 100, ben: 0, cao: 0 }, dir);
  const b = choKiem({ toi: 0, ben: 100, cao: 0 }, dir);
  const cho = (toi, ben, cao) => [
    Math.round(x + (t.x * toi + b.x * ben) / 100),
    Math.round(y + (t.y * toi + b.y * ben) / 100 - cao),
  ];
  const ngang = NGU_VAT[ma].xoay?.[dir] ? 0.6 : 0; // vật đặt chếch thì khói đi theo miệng vật
  const lop = new Surface(o.w, o.h);
  const dom = ([cx, cy], r, mau, mo) => {
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r) lop.set(cx + i, cy + j, mau, mo);
  };
  if (ma === "ho_lo")
    // khói phun từ miệng hồ lô: sáu cụm nối đuôi, càng xa càng to và nhạt
    for (let i = 5; i >= 0; i--) {
      const k = (i + (f % 4) / 4) / 6;
      dom(cho(-27 - k * 15, Math.sin(i * 2.4) * 3 * k + ngang * (27 + k * 15), -5 + k * 2), 1.2 + k * 1.9, k < 0.35 ? 0xffffff : KHI, Math.round(235 * (1 - k))); // prettier-ignore
    }
  else {
    for (let i = 0; i < 4; i++) {
      // gió lướt ngược hai bên
      const dau = 22 - ((f * 5 + i * 13) % 40);
      for (let u = 0; u < 9; u += 0.5) lop.set(...cho(dau - u, [-22, 20, -17, 25][i], 12 - i * 4), KHI, Math.round(190 * (1 - u / 9))); // prettier-ignore
    }
    if (ma === "dai_sen")
      for (let i = 0; i < 4; i++) {
        const k = ((f / 8 + i / 4) % 1) * 1;
        const c = cho(-14 - k * 16, [-9, 6, 10, -4][i], -6 - k * 9 + Math.sin(k * 6 + i) * 2);
        const mo = Math.round(255 * (1 - k * k));
        if (i % 2) lop.set(...c, 0xfff2b0, mo);
        else {
          lop.set(...c, 0xffd4e4, mo);
          lop.set(c[0] + 1, c[1], 0xf394b8, mo);
          lop.set(c[0], c[1] + 1, 0xf394b8, mo);
        }
      }
  }
  // nền còn trong suốt thì chép thẳng, hoà màu với ô trống sẽ ra màu tối
  for (let j = 0; j < o.h; j++)
    for (let i = 0; i < o.w; i++)
      if (lop.alpha(i, j) && !o.alpha(i, j)) o.set(i, j, lop.rgb(i, j), lop.alpha(i, j));
}

/** Một khung `[giới, đoạn, hướng]` khi ngự vật `ma`: bóng, vệt, vật (lớp dưới), người, vật (lớp đè lên người). */
export function khungNV(ma, [g, a, d], f, look = {}) {
  const [le, tren] = LE;
  const o = new Surface(...O);
  const [, h, lat] = TAM_HUONG.find(([ten]) => ten === d);
  const P = tuTheNguVat(ma, a, f, h);
  const cao = P.doi?.cao ?? 0;
  const v = P.vatBay;
  const [cx, dat] = [le + S.cx, tren + S.ground - 1];
  const rong = v && !v.tay && v.toi < 5 ? { ho_lo: 12, dai_sen: 15, bach_hac: 16 }[ma] : 9;
  const r = rong * (1 - (0.3 * Math.min(cao, CAO_BAY)) / CAO_BAY);
  for (let j = -4; j <= 4; j++)
    for (let i = -rong; i < rong; i++)
      if (((i + 0.5) / r) ** 2 + (j / (r * 0.27)) ** 2 < 1) o.set(cx + i, dat + j, cao > CAO_BAY / 2 ? BONG_XA : BONG); // prettier-ignore
  const mac = { ...LOOKS[g], ...look, kiem: null };
  const than = composeFrame(S, mac, h, "idle", f, P);
  if (!v) return lat ? o.blit(than, le, tren - cao).flipX() : o.blit(than, le, tren - cao);
  const lap = a === "bay" || a === "lo_lung";
  const pha = ((lap ? f : f * 1.6) / 8) * 2 * Math.PI;
  const im = hinhVat(ma, h, { bay: a === "bay", pha, to: v.to, ...(ma === "bach_hac" ? dangHac(a, f) : ma === "dai_sen" && v.to < 1 ? { no: Math.max(0, v.to * 2 - 1) } : {}) }); // prettier-ignore
  let [x, y] = [cx, dat];
  if (v.tay) {
    const { hand } = skeleton(S, g, h, "idle", f, P).armR;
    [x, y] = [le + Math.round(hand.x), tren - cao + Math.round(hand.y)];
  } else {
    const c = choKiem(v, h);
    [x, y] = [cx + c.x, dat + c.y];
  }
  const dan = (lop) =>
    o.blit(
      lop,
      x - O_VAT / 2,
      y - O_VAT / 2 - (v.tay ? 0 : Math.round((NGU_VAT[ma].len ?? 0) * v.to)),
    );
  const truoc = (v.tay && h !== "up" && h !== "up_right") || (v.toi > 5 && (h === "down" || h === "down_right")); // prettier-ignore
  if (a === "bay") vet(o, ma, x, y, h, f);
  if (!truoc) dan(im.duoi);
  o.blit(than, le, tren - cao);
  dan(truoc ? im.duoi : im.tren);
  return lat ? o.flipX() : o;
}
/** Dải khung của thẻ. `cu` = đang có: cùng các đoạn đó trên phi kiếm, đặt vào ô cùng cỡ. */
export function daiNV(the, cu = false) {
  const { ma } = THE_NV[the];
  const doan = (a) => (cu ? NGU_KIEM[a] : doanCua(a, ma));
  const n = DOAN.reduce((t, [, a]) => t + doan(a).khung, 0);
  const out = new Surface(n * O[0], O[1]).fill(NEN);
  let i = 0;
  for (const D of DOAN)
    for (let f = 0; f < doan(D[1]).khung; f++) {
      const x = i++ * O[0];
      if (cu) out.blit(khungNK(D, f), x + LE[0] - LE_NK[0], LE[1] - LE_NK[1]);
      else out.blit(khungNV(ma, D, f), x, 0);
    }
  const dong_tac = DOAN.map(([g, a, d]) => ({
    ten: `${GIOI[g]}, ${doan(a).ten}, ${TEN[d]}`,
    khung: doan(a).khung,
    ms: doan(a).ms,
    lap: doan(a).lap,
  }));
  return { out, co_goc: O, so_khung: n, dong_tac };
}

export function writeNguVat(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(file, "utf-8"));
  for (const [the, t] of Object.entries(THE_NV)) {
    fs.mkdirSync(path.join(dir, the), { recursive: true });
    const muc = ({ out, ...kem }, ten, chu_thich) => {
      fs.writeFileSync(path.join(dir, the, ten), out.toPNGBang());
      return { anh: `${the}/${ten}`, chu_thich, ...kem };
    };
    const { ten } = NGU_VAT[t.ma];
    manifest.ma[the] = {
      doi_tuong: `Ngự vật: ${ten} (mẫu một bộ)`,
      nhom: "NV",
      hien_tai: muc(daiNV(the, true), "hien-tai.png", "đang có: phi kiếm, cùng các động tác"),
      phuong_an: [
        { chu: "T", ten, ...muc(daiNV(the), "T.png", `${t.ghi}; mẫu đạo bào + tóc 1`), ngay: NGAY },
      ],
    };
  }
  // đặt ngay sau NV-36 chứ không ở cuối tệp: mọi dev đều thêm vào cuối nên hay xung đột khi ghép
  const muc = Object.entries(manifest.ma).filter(([ma]) => !THE_NV[ma]);
  const sau = muc.findIndex(([ma]) => ma === "NV-36") + 1 || muc.length;
  muc.splice(sau, 0, ...Object.keys(THE_NV).map((ma) => [ma, manifest.ma[ma]]));
  manifest.ma = Object.fromEntries(muc);
  fs.writeFileSync(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  writeNguVat(
    path.resolve(
      process.argv[2] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
    ),
  );
