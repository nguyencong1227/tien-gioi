// Danh mục mã đồ hoạ: đọc `docs/art/huong-moi/duyet.json` (#1476) thành cấu trúc tra cứu AN TOÀN cho trang duyệt (Map, không phải object thường: mã đến từ client như "constructor" /
// "__proto__" không bao giờ trúng một khoá của prototype).
//
// Mỗi mã (NV-01, NPC-16, VP-...) ở đây chỉ có hình HIỆN TẠI; phương án duy nhất để chọn là bản TỰ LÀM của Dev I, gộp vào sau bởi `tu-lam.mjs` (QUYET_DINH_M3 mục 95: gỡ hết phương án
// lấy từ gói ngoài). Mã duy nhất nhưng `id` của NHÓM thì KHÔNG (nhiều nhóm cùng id "14"), nên nhóm được định danh bằng VỊ TRÍ (`idx`).

import { HIDDEN_CODES } from "./ma-an.mjs";

/** Đuôi ảnh được phép phục vụ (cũng là lớp chặn cuối của `images.mjs`). */
export const IMAGE_EXTENSIONS = Object.freeze([".png", ".jpg", ".jpeg", ".webp", ".gif"]);

const isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);

function cleanImage(v) {
  if (!isObj(v)) return null;
  const anh = typeof v.anh === "string" && v.anh !== "" ? v.anh : null;
  return {
    nguon: String(v.nguon ?? ""),
    ten_nguon: String(v.ten_nguon ?? ""),
    giay_phep: String(v.giay_phep ?? ""),
    rieng: v.rieng === true,
    goc_nhin: String(v.goc_nhin ?? ""),
    chu_thich: String(v.chu_thich ?? ""),
    co_hinh: v.co_hinh === true && anh !== null,
    anh,
    kho: "anh", // gốc phục vụ ảnh: "anh" = docs/art/huong-moi; bản tự làm (`tu-lam.mjs`) đặt "tulam" = docs/art/tu-lam
    ten: String(v.ten ?? ""),
    co_goc: Array.isArray(v.co_goc) ? v.co_goc.filter((n) => Number.isFinite(n)).slice(0, 2) : [],
    so_khung: Number.isFinite(v.so_khung) ? v.so_khung : 1,
  };
}

/**
 * Dựng danh mục từ nội dung `duyet.json` (đã `JSON.parse`). Ném lỗi (tiếng Việt) khi dữ liệu hỏng: mã trùng, thiếu `nhom` / `ma`, còn phương án gói ngoài.
 * Trả `{ phien_ban, nhom: [{ idx, id, kieu, tieu_de, ma: [mã...] }], codes: Map<mã, thẻ> }`; thẻ = `{ ma, nhom (idx), doi_tuong, moi, hien_tai, phuong_an: [] }`.
 */
export function buildCatalog(json) {
  if (!isObj(json) || !Array.isArray(json.nhom)) throw new Error("duyet.json: thiếu mảng `nhom`");
  const codes = new Map();
  const nhom = [];
  json.nhom.forEach((g, idx) => {
    if (!isObj(g) || !Array.isArray(g.ma))
      throw new Error(`duyet.json: nhóm #${idx} thiếu mảng \`ma\``);
    const maList = [];
    for (const m of g.ma) {
      if (!isObj(m) || typeof m.ma !== "string" || m.ma === "")
        throw new Error(`duyet.json: nhóm #${idx} có mã không hợp lệ`);
      if (codes.has(m.ma)) throw new Error(`duyet.json: mã trùng ${m.ma}`);
      if (Array.isArray(m.phuong_an) && m.phuong_an.length > 0)
        throw new Error(
          `duyet.json: ${m.ma} còn phương án gói ngoài (mục 95: chỉ có hình hiện tại, bản tự làm khai ở docs/art/tu-lam/manifest.json)`,
        );
      codes.set(m.ma, {
        ma: m.ma,
        nhom: idx,
        doi_tuong: String(m.doi_tuong ?? ""),
        moi: m.moi === true,
        hien_tai: cleanImage(m.hien_tai),
        phuong_an: [],
      });
      maList.push(m.ma);
    }
    nhom.push({
      idx,
      id: String(g.id ?? ""),
      kieu: String(g.kieu ?? ""),
      tieu_de: String(g.tieu_de ?? `Nhóm ${idx}`),
      ma: maList,
    });
  });
  return {
    phien_ban: String(json.phien_ban ?? ""),
    nhom,
    codes,
  };
}

/**
 * Bản gửi cho trình duyệt: danh mục không kèm Map (mỗi mã nằm trong `the`, tra theo mã ở phía trang). `tuLamLoi` = các dòng lỗi của manifest bản tự làm (`tu-lam.mjs`), trang hiện ở đầu để
 * Dev I thấy ngay mã nào hỏng. `hidden` = các mã ẩn (mục 123): bỏ khỏi `the` và khỏi `ma` từng nhóm nên thẻ ẩn KHÔNG hiện trên trang; giữ nguyên các nhóm (không bỏ nhóm) để `idx` vẫn khớp vị trí.
 */
export function catalogForClient(catalog, tuLamLoi = [], hidden = HIDDEN_CODES) {
  const the = {};
  for (const [ma, thẻ] of catalog.codes) if (!hidden.has(ma)) the[ma] = thẻ;
  const nhom = catalog.nhom.map((g) => ({ ...g, ma: g.ma.filter((m) => !hidden.has(m)) }));
  return {
    phien_ban: catalog.phien_ban,
    nhom,
    the,
    tu_lam_loi: tuLamLoi,
  };
}
