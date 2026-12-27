// Gói hình phiên bản 2 cho ĐỦ MỌI MÓN đang có trong game (mục 108, #2985): mỗi tệp của gói phiên bản 1 (`client/public/assets/avatar/40x52`) ra tờ v2 cùng tên, tờ lưới khung thêm tờ theo nhóm.
//   node client/scripts/avatar/goi-v2-du.mjs            chỉ ĐO (KB tải, MiB giải mã nguyên ô / cắt lề), không ghi gì
//   node client/scripts/avatar/goi-v2-du.mjs <thư mục>  đo và ghi gói
//   thêm `--vet`: ghi cả sáu tờ vệt mới (texture GPU, 1,4 MB nếu nạp hết): vào `fx/`, riêng gói trong game thì vào `assets/avatar-v2-fx/`
//   thêm `--lo 1` (1-5: chỉ các món tới hết lô đó, `LO`) và `--nhom co_ban,chieu` (chỉ các nhóm tờ đó)
// Gói ghi ra có `anchors.json` (bảng neo chung) và `manifest.json` (món nào CÓ ĐỦ tờ v2: client chọn gói theo ngoại hình, B ở #2987).
// Món mà mã vẽ đã KHÁC tờ đang trong game (vẽ lại, phương án mới chưa duyệt) thì báo tên và KHÔNG ghi: hình chưa duyệt không được lọt vào gói.
// Mỗi giới một tiến trình con để nhanh gấp đôi; các món cùng giới vẽ chung một lần dựng khung.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { replaceMarker } from "../sync-asset-docs.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { DON_CHEO } from "./fx-cheo.mjs";
import {
  DON_LEN,
  HUONG_VE,
  neoV2,
  NHOM,
  tenTo,
  toKiem,
  toMat,
  toMu,
  toThan,
  toTocSau,
  toTocTruoc,
  toVetCheo,
  toVetLen,
} from "./goi-v2.mjs";
import { SIZES } from "./rig.mjs";
import { decodePNG } from "./surface.mjs";

const S = SIZES.S;
export const GOI_GAME = fileURLToPath(new URL("../../public/assets/avatar/40x52", import.meta.url));
/** Gói phiên bản 2 trong game: thư mục RIÊNG, gói phiên bản 1 giữ nguyên. */
export const GOI_V2 = fileURLToPath(
  new URL("../../public/assets/avatar-v2/40x52", import.meta.url),
);
/** Tờ vệt mới của gói đó: thư mục riêng vì là texture GPU (`check:budget` quét), không phải tờ lớp giải mã ra RAM. */
export const GOI_V2_VET = fileURLToPath(
  new URL("../../public/assets/avatar-v2-fx/40x52", import.meta.url),
);
/** Tên lớp trong tên tệp -> [lớp của `frameLayers`, trường của look] (thân không có trường). */
const LUOI = {
  body: ["body", null],
  boots: ["boots", "hai"],
  outfit: ["outfit", "outfit"],
  cloak: ["cloak", "choang"],
  accessory: ["accessory", "phuKien"],
};

/** Tệp phiên bản 1 -> cách vẽ tờ v2: `{ loai: "luoi", lop, truong, ma, gioi }` | `{ loai: "dau" | "kiem", ve }`; tên lạ thì `null`. */
export function cachVe(tep) {
  let m = /^(body|boots|outfit|cloak|accessory)(?:-(.+))?-(nam|nu)\.png$/.exec(tep);
  if (m) return { loai: "luoi", lop: LUOI[m[1]][0], truong: LUOI[m[1]][1], ma: m[2], gioi: m[3] };
  m = /^hair-(\d+)-(back|front)\.png$/.exec(tep);
  if (m) return { loai: "dau", ve: () => (m[2] === "back" ? toTocSau : toTocTruoc)(+m[1]) };
  m = /^face-(\d+)\.png$/.exec(tep);
  if (m) return { loai: "dau", ve: () => toMat(+m[1]) };
  m = /^hat-(.+)\.png$/.exec(tep);
  if (m) return { loai: "dau", ve: () => toMu(m[1]) };
  m = /^weapon-(.+)\.png$/.exec(tep);
  if (m) return { loai: "kiem", ve: () => toKiem(m[1]) };
  return null;
}

/** Mã ngoại trang đang có trong game theo lớp, đọc thẳng `COSMETICS` (tệp .mjs không import được .ts): món mới mở bán tự vào lô 3. */
export const MA_BAN = (() => {
  const chu = fs.readFileSync(new URL("../../../shared/src/cosmetics.ts", import.meta.url), "utf8");
  const ra = {};
  for (const [, o, ma] of chu.matchAll(/slot: "(\w+)",\s*code: (\d+)/g))
    (ra[o === "weaponSkin" ? "weapon" : o] ??= new Set()).add(ma);
  return ra;
})();
/**
 * Thứ tự đưa vào game (B chốt ở #2987): 1 bộ mặc định; 2 bộ ô đầu + phụ kiện cơ bản; 3 mọi món còn lại người chơi MẶC ĐƯỢC
 * (trang bị rơi / rèn, mã chữ; ngoại trang có trong `COSMETICS`); 4 y phục chưa mở bán; 5 các món khác chưa mở bán.
 */
const so = (m, a, b) => /^\d+$/.test(m) && +m >= a && +m <= b;
export function loCua(tep) {
  const m = /^([a-z]+)(?:-(.+?))?(?:-(?:nam|nu|back|front))?\.png$/.exec(tep);
  const [lop, ma] = [m[1], m[2] ?? "1"];
  if (lop === "body" || (lop === "outfit" ? OUTFIT_BAC.includes(ma) : ["boots", "hair", "face", "weapon"].includes(lop) && ma === "1")) return 1; // prettier-ignore
  const co = { hair: [2, 8], face: [2, 6], hat: [1, 4], accessory: [1, 6], cloak: [2, 4] }[lop];
  if (co && so(ma, ...co)) return 2;
  if (!/^\d+$/.test(ma) || MA_BAN[lop]?.has(ma)) return 3;
  return lop === "outfit" ? 4 : 5;
}
/**
 * Nhóm tờ đang đưa vào gói game DỞ DANG (`{ nhom, lo }`, `null` = không có): `goi-v2-du.mjs` ghi tệp của nhóm này cho các món tới hết `lo` nhưng KHÔNG khai vào `manifest.json`, nên client chưa dùng.
 * Đủ mọi món thì đặt `null` và sinh lại với `--nhom` có nhóm đó. `kiem-goi-v2.mjs` canh đúng tập tệp này.
 */
/** @type {{ nhom: string, lo: number } | null} */
export const DANG_CHO = null;
/** Bảng kê `manifest.json`: `mon[lớp]` = các mã có đủ MỌI tờ (hai giới, sau và trước, mọi nhóm trong `nhom`) trong `co` (tên tệp đã ghi). */
export function keMon(co, nhom) {
  const du = new Set(co);
  const mon = {};
  for (const goc of dsGame()) {
    const m = /^([a-z]+)(?:-(.+?))?(?:-(?:nam|nu|back|front))?\.png$/.exec(goc);
    const cac = cachVe(goc).loai === "luoi" ? nhom.map((n) => tenTo(goc.slice(0, -4), n)) : [goc];
    const ma = m[2] ?? "1";
    const k = ((mon[m[1]] ??= {})[ma] ??= { du: true });
    k.du &&= cac.every((t) => du.has(t));
  }
  return {
    phien_ban: 2,
    nhom,
    mon: Object.fromEntries(
      Object.entries(mon).map(([l, o]) => [l, Object.keys(o).filter((ma) => o[ma].du)]),
    ),
  };
}

/** Tờ vệt mới mà `vet` trong bảng neo trỏ tới (vệt cũ đã ở `assets/avatar-fx/`). */
export const toVet = () =>
  Object.fromEntries([
    ...DON_LEN.map((d) => [`${d}-len.png`, toVetLen(d)]),
    ...DON_CHEO.map((d) => [`${d}-cheo.png`, toVetCheo(d)]),
  ]);

/** Gom món cùng giới thành từng lượt dựng khung: lượt thứ i vẽ món thứ i của mỗi lớp. */
export function chiaLuot(ds, gioi) {
  const theoLop = {};
  for (const tep of ds) {
    const c = cachVe(tep);
    if (c?.loai === "luoi" && c.gioi === gioi) (theoLop[c.lop] ??= []).push({ tep, ...c });
  }
  const n = Math.max(0, ...Object.values(theoLop).map((l) => l.length));
  return Array.from({ length: n }, (_, i) =>
    Object.values(theoLop).flatMap((l) => (l[i] ? [l[i]] : [])),
  );
}
export function lookCua(luot, gioi) {
  const look = { ...LOOKS[gioi] };
  for (const { truong, ma } of luot) if (truong) look[truong] = ma;
  return look;
}

/** Vài ô phiên bản 1 đủ để biết mã vẽ của món còn đúng là hình đang trong game. */
const O_SOI = [
  ["idle", 0],
  ["walk", 2],
  ["cast_sweep", 1],
];
const khacO = (a, ax, ay, b, bx, by, w, h) => {
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [i, j] = [((ay + y) * a.w + ax + x) * 4, ((by + y) * b.w + bx + x) * 4];
      if (!a.data[i + 3] && !b.data[j + 3]) continue;
      for (let k = 0; k < 4; k++) if (a.data[i + k] !== b.data[j + k]) return true;
    }
  return false;
};
/** Các tệp trong `ds` mà mã vẽ hôm nay cho hình KHÁC tờ phiên bản 1 (`doc(tệp)` = tờ đang trong game). */
export function lechNguon(ds, phan, doc) {
  const ra = [];
  if (phan === "chung") {
    for (const tep of ds) {
      const c = cachVe(tep);
      if (!c || c.loai === "luoi") continue;
      const [a, b] = [doc(tep), c.ve()];
      if (khacO(a, 0, 0, b, 0, 0, Math.min(a.w, b.w), a.h)) ra.push(tep);
    }
    return ra;
  }
  const { cot } = JSON.parse(fs.readFileSync(path.join(GOI_GAME, "anchors.json"), "utf8"));
  for (const luot of chiaLuot(ds, phan)) {
    const look = lookCua(luot, phan);
    const khung = ["down", "right", "up"].flatMap((dir, r) =>
      O_SOI.map(([a, f]) => [frameLayers(S, look, dir, a, f).parts, cot[a] + f, r]),
    );
    for (const { tep, lop } of luot) {
      const a = doc(tep);
      if (khung.some(([p, c, r]) => khacO(a, c * S.W, r * S.H, p[lop].layer.paint(), 0, 0, S.W, S.H))) ra.push(tep); // prettier-ignore
    }
  }
  return ra;
}

/** Số byte giải mã của tờ khi mỗi ô chỉ giữ hộp bao phần có hình: một byte mỗi điểm + 12 byte thư mục mỗi ô, như `toCropped` của client. */
export function byteCat(to, oW, oH) {
  let tong = 12 * Math.ceil(to.w / oW) * Math.ceil(to.h / oH);
  for (let y0 = 0; y0 < to.h; y0 += oH)
    for (let x0 = 0; x0 < to.w; x0 += oW) {
      let [x1, y1, x2, y2] = [oW, oH, -1, -1];
      for (let y = 0; y < oH; y++)
        for (let x = 0; x < oW; x++)
          if (to.data[((y0 + y) * to.w + x0 + x) * 4 + 3]) {
            x1 = Math.min(x1, x);
            x2 = Math.max(x2, x);
            y1 = Math.min(y1, y);
            y2 = y;
          }
      if (x2 >= 0) tong += (x2 - x1 + 1) * (y2 - y1 + 1);
    }
  return tong;
}

/** Sinh các tờ của một phần (`nam`, `nu` = tờ lưới khung; `chung` = tờ đầu và kiếm), gọi `nhan(tên tệp, tệp gốc, nhóm, tờ)`. */
export function sinhPhan(ds, phan, nhan, cacNhom = Object.keys(NHOM)) {
  if (phan === "chung") {
    for (const tep of ds) {
      const c = cachVe(tep);
      if (c && c.loai !== "luoi") nhan(tep, tep, "co_ban", c.ve());
    }
    return;
  }
  for (const luot of chiaLuot(ds, phan))
    for (const nhom of cacNhom) {
      const to = toThan(
        lookCua(luot, phan),
        luot.map((c) => c.lop),
        nhom,
      );
      for (const c of luot) nhan(tenTo(c.tep.slice(0, -4), nhom), c.tep, nhom, to[c.lop]);
    }
}
/** Sinh thêm tờ của nhóm `DANG_CHO` (không làm gì khi nhóm đó đã nằm trong `cacNhom` hoặc không còn nhóm dở). Tờ đầu và kiếm không chia nhóm nên không có phần này. */
export function sinhCho(ds, phan, nhan, cacNhom) {
  if (!DANG_CHO || phan === "chung" || cacNhom.includes(DANG_CHO.nhom)) return;
  sinhPhan(
    ds.filter((f) => loCua(f) <= DANG_CHO.lo),
    phan,
    nhan,
    [DANG_CHO.nhom],
  );
}
const docGame = (tep) => decodePNG(fs.readFileSync(path.join(GOI_GAME, tep)));
const PHAN = ["nam", "nu", "chung"];
export const dsGame = () =>
  fs
    .readdirSync(GOI_GAME)
    .filter((f) => f.endsWith(".png"))
    .sort();

function chayPhan(phan, ra, lo, cacNhom) {
  const ds = dsGame().filter((f) => loCua(f) <= lo);
  const ghi = [];
  const so = [];
  const lech = new Set(lechNguon(ds, phan, docGame));
  const nhan = (ten, goc, nhom, to) => {
    const png = to.toPNGBang();
    if (!lech.has(goc)) {
      ghi.push(ten);
      if (ra) fs.writeFileSync(path.join(ra, ten), png);
    }
    const luoi = phan !== "chung";
    so.push({
      goc,
      nhom,
      png: png.length,
      nguyen: to.w * to.h,
      cat: luoi ? byteCat(to, S.W, S.H) : to.w * to.h,
    });
  };
  sinhPhan(ds, phan, nhan, cacNhom);
  if (ra === GOI_V2) sinhCho(ds, phan, nhan, cacNhom);
  process.stdout.write(JSON.stringify({ so, ghi, lech: [...lech] }));
}

async function chinh(ra, lo, cacNhom, vet) {
  const ds = dsGame().filter((f) => loCua(f) <= lo);
  const la = ds.filter((f) => !cachVe(f));
  if (la.length) throw new Error(`Tệp chưa biết cách vẽ v2: ${la.join(", ")}`);
  if (ra) {
    fs.mkdirSync(ra, { recursive: true });
    if (vet) {
      const dir = ra === GOI_V2 ? GOI_V2_VET : path.join(ra, "fx");
      fs.mkdirSync(dir, { recursive: true });
      for (const [ten, to] of Object.entries(toVet())) fs.writeFileSync(path.join(dir, ten), to.toPNGBang()); // prettier-ignore
    }
    fs.writeFileSync(path.join(ra, "anchors.json"), `${JSON.stringify(neoV2())}\n`);
  }
  const con = PHAN.map(
    (p) =>
      new Promise((xong, loi) => {
        const c = spawn(
          process.execPath,
          [fileURLToPath(import.meta.url), "--phan", p, ra ?? "", lo, cacNhom.join(",")],
          {
            stdio: ["ignore", "pipe", "inherit"],
          },
        );
        let s = "";
        c.stdout.on("data", (d) => (s += d));
        c.on("error", loi);
        c.on("close", (ma) => (ma ? loi(new Error(`phần ${p} lỗi ${ma}`)) : xong(JSON.parse(s))));
      }),
  );
  const kq = await Promise.all(con);
  const so = kq.flatMap((k) => k.so);
  const lech = kq.flatMap((k) => k.lech);
  if (ra)
    fs.writeFileSync(path.join(ra, "manifest.json"), `${JSON.stringify(keMon(kq.flatMap((k) => k.ghi), cacNhom), null, 1)}\n`); // prettier-ignore
  if (ra === GOI_V2) {
    // tên từng tệp phải có trong CREDITS.md (`check:credits`): sinh cùng gói để khỏi lệch
    const f = fileURLToPath(new URL("../../../CREDITS.md", import.meta.url));
    const ten = [ra, GOI_V2_VET].flatMap((d) => (fs.existsSync(d) ? fs.readdirSync(d).sort() : [])).map((t) => `\`${t}\``).join(", "); // prettier-ignore
    fs.writeFileSync(f, replaceMarker(fs.readFileSync(f, "utf8"), "AUTO-AVATAR-V2-LIST", ten));
  }
  const kb = (n) => (n / 1024).toFixed(0).padStart(7);
  const mib = (n) => (n / 1048576).toFixed(3).padStart(7);
  const cong = (l, k) => l.reduce((a, x) => a + x[k], 0);
  const lopCua = (x) => x.goc.split("-")[0].replace(".png", "");
  const v1 = Object.fromEntries(ds.map((f) => [f, fs.statSync(path.join(GOI_GAME, f)).size]));
  const L = [
    "lớp        nhóm        tờ   KB tải   lớn nhất KB   MiB/tờ nguyên ô   MiB/tờ cắt lề (lớn nhất)",
  ];
  let [nangN, nangC] = [0, 0];
  for (const lop of [...new Set(so.map(lopCua))])
    for (const nhom of Object.keys(NHOM)) {
      const l = so.filter((x) => lopCua(x) === lop && x.nhom === nhom);
      if (!l.length) continue;
      const max = (k) => Math.max(...l.map((x) => x[k]));
      // tóc có hai tờ (sau, trước) cùng nằm trong một ngoại hình
      const doi = lop === "hair" ? 1 + 1 / 2 : 1;
      nangN += max("nguyen") * doi;
      nangC += max("cat") * doi;
      L.push(
        `${lop.padEnd(10)} ${nhom.padEnd(10)} ${String(l.length).padStart(3)} ${kb(cong(l, "png"))}  ${kb(max("png"))}       ${mib(max("nguyen"))}            ${mib(max("cat"))}`,
      );
    }
  L.push(`Tổng tải: ${kb(cong(so, "png"))} KB (${so.length} tờ), gói đang chạy ${kb(Object.values(v1).reduce((a, b) => a + b, 0))} KB (${ds.length} tờ)`); // prettier-ignore
  for (const nhom of Object.keys(NHOM))
    L.push(`  nhóm ${nhom}: ${kb(cong(so.filter((x) => x.nhom === nhom), "png"))} KB`); // prettier-ignore
  L.push(`Một ngoại hình nặng nhất, đủ ba nhóm: ${mib(nangN)} MiB nguyên ô, ${mib(nangC)} MiB cắt lề (${HUONG_VE.length} hướng)`); // prettier-ignore
  L.push(lech.length ? `KHÔNG ghi ${lech.length} tệp vì mã vẽ khác tờ đang trong game (bản vẽ lại chưa duyệt): ${lech.join(", ")}` : "Mã vẽ của mọi món khớp tờ đang trong game"); // prettier-ignore
  process.stdout.write(`${L.join("\n")}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const doi = process.argv.slice(2);
  if (doi[0] === "--phan") chayPhan(doi[1], doi[2] || null, +doi[3], doi[4].split(","));
  else {
    /** Lấy giá trị của cờ và gỡ nó khỏi danh sách tham số. */
    const co = (ten, mac) => {
      const i = doi.indexOf(ten);
      return i < 0 ? mac : doi.splice(i, 2)[1];
    };
    const i = doi.indexOf("--vet");
    const vet = i >= 0 && doi.splice(i, 1).length > 0;
    const lo = +co("--lo", 5);
    const nhom = co("--nhom", Object.keys(NHOM).join(",")).split(",");
    if (![1, 2, 3, 4, 5].includes(lo) || !nhom.includes("co_ban") || nhom.some((n) => !NHOM[n]))
      throw new Error(`--lo nhận 1-5; --nhom phải có co_ban, chọn trong ${Object.keys(NHOM)}`);
    await chinh(doi[0] ? path.resolve(doi[0]) : null, lo, nhom, vet);
  }
}
