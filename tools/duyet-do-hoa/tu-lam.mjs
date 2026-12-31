/* global console */
// Phương án "TỰ LÀM" của Dev I (QUYET_DINH_M3 mục 78 / 79 / 95, issue #1831): phương án DUY NHẤT của trang duyệt, đi vào bằng một đường riêng, không đụng `duyet.json` (chỉ có hình hiện tại):
//   docs/art/tu-lam/manifest.json            { "phien_ban": 1, "ma": { "NV-01": { "doi_tuong", "nhom", "hien_tai", "phuong_an": [ { "chu": "T", ... } ] } } }
//   docs/art/tu-lam/<đường dẫn>/<tên>.png    ảnh nằm TRONG repo (đồ tự làm, không phải gói riêng); phục vụ ở `/tulam/...`
// Quy ước: chữ phương án tự làm chỉ là T-Z (A-C từng dành cho gói ngoài, đã gỡ; không dùng lại để quyết định cũ không đổi nghĩa); phương án được GỘP vào thẻ CÙNG mã (mã chưa có trong `duyet.json` thì tạo thẻ mới); mọi thứ đọc LẠI mỗi lần
// hỏi (`createCatalogSource`) nên Dev I thả tệp vào repo là trang thấy, không cần khởi động lại dịch vụ (dev không tự khởi động lại dịch vụ systemd).
// Manifest hỏng KHÔNG làm sập trang: lỗi từng mã được báo ở đầu trang (`tu_lam_loi`), mã hợp lệ vẫn hiện, mã hỏng bị bỏ (không tick được).
import fs from "node:fs/promises";
import { IMAGE_EXTENSIONS, catalogForClient } from "./catalog.mjs";
import { createHash } from "node:crypto";
import path from "node:path";
import { MA_AN, boMaAn } from "./ma-an.mjs";

/** Tiền tố phục vụ ảnh tự làm (`images.mjs`, thư mục `docs/art/tu-lam/`). */
export const TULAM_KHO = "tulam";
/** Chữ phương án dành cho tự làm. */
export const TULAM_LETTERS = Object.freeze(["T", "U", "V", "W", "X", "Y", "Z"]);
/** Nhóm tạo cho mã MỚI không chỉ được nhóm có sẵn. */
export const TULAM_GROUP = Object.freeze({
  id: "tu-lam",
  kieu: "TL",
  tieu_de: "Mã mới do bản tự làm (docs/art/tu-lam)",
});
export const TEXT_MAX = 200;
export const FRAMES_MAX = 64;
export const SIZE_MAX = 1024;
export const ERRORS_MAX = 20;

const isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
// Một đoạn đường dẫn / mã: chữ số ASCII, gạch nối, gạch dưới, chấm (không ở đầu): KHÔNG có "%", khoảng trắng, "\", NUL, dấu lạ => không có cách nào dựng ".." hay tên tệp đặc biệt.
const SEGMENT_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const CODE_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Chuỗi ngắn một dòng cho chú thích / tên (bỏ ký tự điều khiển, cắt khoảng trắng); quá dài thì ném lỗi (không cắt lặng lẽ). */
function text(v, what) {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") throw new Error(`${what} phải là chuỗi`);
  // ký tự điều khiển, DEL và hai ký tự ngắt dòng của Unicode (U+2028 / U+2029), dựng bằng mã để tệp không chứa ký tự ngắt dòng thật
  const sep = String.fromCharCode(0x2028, 0x2029);
  const s = v.replace(new RegExp(`[\\x00-\\x1f\\x7f${sep}]+`, "g"), " ").trim();
  if (s.length > TEXT_MAX) throw new Error(`${what} quá dài (tối đa ${TEXT_MAX} ký tự)`);
  return s;
}

/** Đường dẫn ảnh tương đối trong `docs/art/tu-lam/`: từng đoạn an toàn, đuôi ảnh được phép. Trả mảng đoạn hoặc ném lỗi. */
export function safeImagePath(anh) {
  if (typeof anh !== "string" || anh === "") throw new Error("`anh` thiếu");
  if (anh.length > 160) throw new Error("`anh` quá dài");
  const segs = anh.split("/");
  for (const s of segs)
    if (!SEGMENT_RE.test(s))
      throw new Error(`\`anh\` có đoạn không hợp lệ (${JSON.stringify(s).slice(0, 40)})`);
  const ext = path.extname(segs[segs.length - 1]).toLowerCase();
  if (!IMAGE_EXTENSIONS.includes(ext))
    throw new Error(`\`anh\` phải có đuôi ${IMAGE_EXTENSIONS.join(" / ")}`);
  return segs;
}

function int(v, what, min, max) {
  if (!Number.isInteger(v) || v < min || v > max)
    throw new Error(`${what} phải là số nguyên từ ${min} đến ${max}`);
  return v;
}

/** Cỡ gốc MỘT khung `[w, h]` (điểm ảnh), tuỳ chọn; nhiều khung thì bắt buộc. */
function frameSize(v, soKhung) {
  if (v === undefined || v === null) {
    if (soKhung > 1)
      throw new Error("`co_goc` [rộng, cao] của MỘT khung là bắt buộc khi `so_khung` > 1");
    return [];
  }
  if (!Array.isArray(v) || v.length !== 2) throw new Error("`co_goc` phải là [rộng, cao]");
  return [int(v[0], "`co_goc` rộng", 1, SIZE_MAX), int(v[1], "`co_goc` cao", 1, SIZE_MAX)];
}

/**
 * Các động tác nối nhau trong dải (tuỳ chọn): `[{ ten, khung, ms, lap }]`, tổng `khung` phải ĐÚNG bằng `so_khung`; trang chạy riêng từng động tác.
 */
function actions(v, soKhung) {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v) || v.length === 0 || v.length > 16)
    throw new Error("`dong_tac` phải là mảng 1-16 động tác");
  const out = v.map((d) => {
    if (!isObj(d)) throw new Error("`dong_tac`: mỗi động tác phải là một đối tượng");
    const ten = text(d.ten, "`dong_tac.ten`");
    if (ten === "") throw new Error("`dong_tac`: thiếu `ten`");
    return {
      ten,
      khung: int(d.khung, "`dong_tac.khung`", 1, FRAMES_MAX),
      ms: int(d.ms, "`dong_tac.ms`", 20, 2000),
      lap: d.lap === true,
    };
  });
  const tong = out.reduce((n, d) => n + d.khung, 0);
  if (tong !== soKhung)
    throw new Error(`\`dong_tac\` có ${tong} khung, \`so_khung\` là ${soKhung}`);
  return out;
}

/** Một ảnh (phương án hoặc hình hiện tại): phần dùng chung đã kiểm. */
function parseImage(p) {
  if (!isObj(p)) throw new Error("mục ảnh phải là một đối tượng");
  const anh = safeImagePath(p.anh).join("/");
  const so_khung = p.so_khung === undefined ? 1 : int(p.so_khung, "`so_khung`", 1, FRAMES_MAX);
  const co_goc = frameSize(p.co_goc, so_khung);
  const dong_tac = actions(p.dong_tac, so_khung);
  return { anh, so_khung, co_goc, dong_tac, chu_thich: text(p.chu_thich, "`chu_thich`") };
}

/**
 * Kiểm manifest (đã `JSON.parse`), KHÔNG chạm đĩa. Trả `{ ma: Map<mã, mục>, loi: string[] }`; mỗi mã hỏng bị bỏ và ghi một dòng lỗi (mã khác vẫn dùng được).
 * Hỏng cấu trúc cả tệp thì ném lỗi. Mục = `{ ma, doi_tuong, nhom, hien_tai: ảnh | null, phuong_an: [{ chu, ten, ngay, ...ảnh }] }`, `phuong_an` đã xếp theo chữ.
 */
export function parseManifest(json) {
  if (!isObj(json)) throw new Error("manifest phải là một đối tượng JSON");
  if (json.phien_ban !== 1 && json.phien_ban !== "1")
    throw new Error("manifest: `phien_ban` phải là 1");
  if (!isObj(json.ma)) throw new Error("manifest: thiếu đối tượng `ma`");
  const out = new Map();
  const loi = [];
  for (const [ma, e] of Object.entries(json.ma)) {
    try {
      if (!CODE_RE.test(ma)) throw new Error("mã không hợp lệ (chữ số ASCII, gạch nối, tối đa 32)");
      if (!isObj(e)) throw new Error("mục phải là một đối tượng");
      if (!Array.isArray(e.phuong_an) || e.phuong_an.length === 0)
        throw new Error("thiếu mảng `phuong_an` (ít nhất một phương án)");
      const seen = new Set();
      const phuong_an = [];
      for (const p of e.phuong_an) {
        if (!isObj(p)) throw new Error("phương án phải là một đối tượng");
        const chu = typeof p.chu === "string" ? p.chu : "";
        if (!TULAM_LETTERS.includes(chu))
          throw new Error(
            `chữ phương án tự làm phải là ${TULAM_LETTERS[0]}-${TULAM_LETTERS.at(-1)} (nhận ${JSON.stringify(p.chu)})`,
          );
        if (seen.has(chu)) throw new Error(`trùng phương án ${chu}`);
        seen.add(chu);
        const ngay = p.ngay === undefined ? "" : text(p.ngay, "`ngay`");
        if (ngay !== "" && !DATE_RE.test(ngay)) throw new Error("`ngay` phải có dạng YYYY-MM-DD");
        try {
          phuong_an.push({ chu, ten: text(p.ten, "`ten`"), ngay, ...parseImage(p) });
        } catch (x) {
          throw new Error(`phương án ${chu}: ${x.message}`, { cause: x });
        }
      }
      phuong_an.sort((a, b) => (a.chu < b.chu ? -1 : 1));
      let hien_tai = null;
      if (e.hien_tai !== undefined && e.hien_tai !== null) {
        try {
          hien_tai = parseImage(e.hien_tai);
        } catch (x) {
          throw new Error(`hien_tai: ${x.message}`, { cause: x });
        }
      }
      const nhom = e.nhom === undefined ? "" : text(e.nhom, "`nhom`");
      out.set(ma, { ma, doi_tuong: text(e.doi_tuong, "`doi_tuong`"), nhom, hien_tai, phuong_an });
    } catch (x) {
      loi.push(`${ma}: ${x.message}`);
    }
  }
  return { ma: out, loi };
}

const imageUrlPath = (anh) => `/${TULAM_KHO}/${anh.split("/").map(encodeURIComponent).join("/")}`;

/** Bản sao sâu vừa đủ của danh mục (nhóm + thẻ + mảng phương án) để gộp mà không đụng danh mục gốc. */
function cloneCatalog(c) {
  const codes = new Map();
  for (const [k, v] of c.codes) codes.set(k, { ...v, phuong_an: [...v.phuong_an] });
  return { ...c, nhom: c.nhom.map((g) => ({ ...g, ma: [...g.ma] })), codes };
}

/**
 * Gộp các mã đã kiểm của manifest vào MỘT BẢN SAO của danh mục. `images` = bộ phục vụ ảnh (`createImageResolver`) để kiểm tệp có thật: thiếu tệp thì phương án vẫn hiện nhưng `co_hinh` = false
 * (không tick được, như phương án không có hình ở `duyet.json`). Trả `{ catalog, loi }`; lỗi từng mã (chữ trùng với phương án có sẵn, thiếu `doi_tuong` của mã mới...) bỏ mã đó.
 */
export async function mergeTuLam(base, parsed, images) {
  const catalog = cloneCatalog(base);
  const loi = [...parsed.loi];
  async function hasFile(anh) {
    try {
      return (await images.resolve(imageUrlPath(anh))) !== null;
    } catch {
      return false;
    }
  }
  async function toImage(img, extra) {
    const co_hinh = await hasFile(img.anh);
    return {
      ...extra,
      giay_phep: "tự làm (Dev I, vẽ bằng mã)",
      rieng: false,
      goc_nhin: "",
      chu_thich: img.chu_thich,
      co_hinh,
      anh: img.anh,
      kho: TULAM_KHO,
      co_goc: img.co_goc,
      so_khung: img.so_khung,
      dong_tac: img.dong_tac,
    };
  }
  let groupIdx = -1;
  for (const e of parsed.ma.values()) {
    const the = catalog.codes.get(e.ma);
    if (the) {
      const clash = e.phuong_an.find((p) => the.phuong_an.some((q) => q.chu === p.chu));
      if (clash) {
        loi.push(`${e.ma}: chữ ${clash.chu} đã dùng ở \`duyet.json\` (chỉ được T-Z mới)`);
        continue;
      }
    } else if (e.doi_tuong === "") {
      loi.push(`${e.ma}: mã chưa có trong \`duyet.json\` nên cần \`doi_tuong\``);
      continue;
    }
    const phuong_an = [];
    for (const p of e.phuong_an) {
      const v = await toImage(p, {
        chu: p.chu,
        nguon: "tu-lam",
        ten_nguon: "Tự làm",
        ten: p.ten,
        ngay: p.ngay,
      });
      if (!v.co_hinh)
        loi.push(`${e.ma}/${p.chu}: thiếu tệp ${p.anh} trong docs/art/tu-lam (không tick được)`);
      phuong_an.push(v);
    }
    if (the) {
      the.phuong_an = [...the.phuong_an, ...phuong_an];
      if (!the.hien_tai?.co_hinh && e.hien_tai)
        the.hien_tai = await toImage(e.hien_tai, {
          nguon: "cur",
          ten_nguon: "Hiện tại",
          ten: "",
          ngay: "",
        });
      continue;
    }
    let idx = catalog.nhom.findIndex((g) => g.kieu === e.nhom && e.nhom !== "");
    if (idx < 0) {
      if (groupIdx < 0) {
        groupIdx = catalog.nhom.length;
        catalog.nhom.push({ idx: groupIdx, ...TULAM_GROUP, ma: [] });
      }
      idx = groupIdx;
    }
    catalog.nhom[idx].ma.push(e.ma);
    catalog.codes.set(e.ma, {
      ma: e.ma,
      nhom: idx,
      doi_tuong: e.doi_tuong,
      moi: true,
      hien_tai: e.hien_tai
        ? await toImage(e.hien_tai, { nguon: "cur", ten_nguon: "Hiện tại", ten: "", ngay: "" })
        : null,
      phuong_an,
    });
  }
  return { catalog, loi };
}

/**
 * Nguồn danh mục SỐNG: `get()` dựng lại từ `baseCatalog` (duyet.json, đọc một lần lúc khởi động) + manifest tự làm đọc TƯƠI mỗi lần (rẻ: vài trăm mục). Không có manifest = chỉ danh mục gốc;
 * manifest hỏng / không đọc được = danh mục gốc kèm một dòng lỗi (KHÔNG ném). Mã trong `an` (`ma-an.mjs`) bị bỏ ở mọi trường hợp. Trả `{ catalog, loi, ma_so }`; `ma_so` đổi khi nội dung gửi trình duyệt đổi (trang tự tải lại khi quay lại).
 */
export function createCatalogSource({
  baseCatalog,
  manifestFile,
  images,
  an = MA_AN,
  log = (m) => console.warn(m),
}) {
  let lastLog = "";
  const note = (loi) => {
    const s = loi.join("\n");
    if (s !== lastLog) {
      lastLog = s;
      for (const l of loi) log(`Bản tự làm: ${l}`);
    }
  };
  return {
    async get() {
      let json;
      try {
        json = JSON.parse(await fs.readFile(manifestFile, "utf8"));
      } catch (e) {
        const hong = e && e.code !== "ENOENT";
        const loi = hong
          ? [`manifest không đọc / không hiểu được (${e?.code ?? "JSON hỏng"})`]
          : [];
        note(loi);
        return done(baseCatalog, loi, an);
      }
      try {
        const r = await mergeTuLam(baseCatalog, parseManifest(json), images);
        note(r.loi);
        return done(r.catalog, r.loi, an);
      } catch (x) {
        const loi = [x instanceof Error ? x.message : String(x)];
        note(loi);
        return done(baseCatalog, loi, an);
      }
    },
  };
}

function done(goc, loi, an) {
  const catalog = boMaAn(goc, an);
  const shown = loi.slice(0, ERRORS_MAX);
  if (loi.length > ERRORS_MAX) shown.push(`… và ${loi.length - ERRORS_MAX} lỗi nữa`);
  const ma_so = createHash("sha1")
    .update(JSON.stringify(catalogForClient(catalog, shown)))
    .digest("hex")
    .slice(0, 12);
  return { catalog, loi: shown, ma_so };
}
