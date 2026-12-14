// Danh mục mã đồ hoạ: đọc `docs/art/huong-moi/duyet.json` (#1476) thành cấu trúc tra cứu AN TOÀN cho trang duyệt (Map, không phải object thường: mã đến từ client như "constructor" /
// "__proto__" không bao giờ trúng một khoá của prototype).
//
// Mỗi mã (NV-01, NPC-16, VP-...) có hình HIỆN TẠI + các phương án A / B / C. Trong `duyet.json` mã duy nhất nhưng `id` của NHÓM thì KHÔNG (nhiều nhóm cùng id "14"), nên nhóm được
// định danh bằng VỊ TRÍ (`idx`).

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
    kho: "anh", // gốc phục vụ ảnh: "anh" = preview riêng; bản tự làm (`tu-lam.mjs`) đặt "tulam" = docs/art/tu-lam
    ten: String(v.ten ?? ""),
    co_goc: Array.isArray(v.co_goc) ? v.co_goc.filter((n) => Number.isFinite(n)).slice(0, 2) : [],
    so_khung: Number.isFinite(v.so_khung) ? v.so_khung : 1,
  };
}

/**
 * Dựng danh mục từ nội dung `duyet.json` (đã `JSON.parse`). Ném lỗi (tiếng Việt) khi dữ liệu hỏng: mã trùng, phương án trùng chữ, thiếu `nhom` / `ma`.
 * Trả `{ phien_ban, nguon, nhom: [{ idx, id, kieu, tieu_de, to_cong_khai, ma: [mã...] }], codes: Map<mã, thẻ> }`; thẻ = `{ ma, nhom (idx), doi_tuong, moi, khuyen_nghi, hien_tai, phuong_an: [{ chu, ... }] }`.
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
      const phuong_an = [];
      const seen = new Set();
      for (const p of Array.isArray(m.phuong_an) ? m.phuong_an : []) {
        const chu = isObj(p) && typeof p.chu === "string" ? p.chu : "";
        if (!/^[A-Z]$/.test(chu))
          throw new Error(`duyet.json: ${m.ma} có phương án thiếu chữ cái A-Z`);
        if (seen.has(chu)) throw new Error(`duyet.json: ${m.ma} trùng phương án ${chu}`);
        seen.add(chu);
        phuong_an.push({ chu, ...cleanImage(p) });
      }
      codes.set(m.ma, {
        ma: m.ma,
        nhom: idx,
        doi_tuong: String(m.doi_tuong ?? ""),
        moi: m.moi === true,
        khuyen_nghi: String(m.khuyen_nghi ?? ""),
        hien_tai: cleanImage(m.hien_tai),
        phuong_an,
      });
      maList.push(m.ma);
    }
    nhom.push({
      idx,
      id: String(g.id ?? ""),
      kieu: String(g.kieu ?? ""),
      tieu_de: String(g.tieu_de ?? `Nhóm ${idx}`),
      to_cong_khai: typeof g.to_cong_khai === "string" ? g.to_cong_khai : "",
      ma: maList,
    });
  });
  return {
    phien_ban: String(json.phien_ban ?? ""),
    nguon: isObj(json.nguon) ? json.nguon : {},
    nhom,
    codes,
  };
}

/**
 * Bản gửi cho trình duyệt: danh mục không kèm Map (mỗi mã nằm trong `the`, tra theo mã ở phía trang). `tuLamLoi` = các dòng lỗi của manifest bản tự làm (`tu-lam.mjs`), trang hiện ở đầu để
 * Dev I thấy ngay mã nào hỏng.
 */
export function catalogForClient(catalog, tuLamLoi = []) {
  return {
    phien_ban: catalog.phien_ban,
    nguon: catalog.nguon,
    nhom: catalog.nhom,
    the: Object.fromEntries(catalog.codes),
    tu_lam_loi: tuLamLoi,
  };
}
