// Mã ẨN khỏi trang duyệt (QUYET_DINH_M3 mục 123): thẻ hết cần người dùng duyệt. Chỉ ẩn THẺ: hình, mã vẽ và dòng `manifest.json` giữ nguyên vì game còn dùng; không ghi tick thay người dùng.
// Thẻ nào hết cần duyệt thì thêm vào đây trong cùng PR, kèm lý do. Muốn hỏi lại một mã thì bỏ nó khỏi danh sách.

/** `PRE-tu` .. `PRE-den`, số hai chữ số như trong manifest. */
const dai = (pre, tu, den) =>
  Array.from({ length: den - tu + 1 }, (_, i) => `${pre}-${String(tu + i).padStart(2, "0")}`);

/** Từng nhóm mã ẩn kèm lý do. */
export const NHOM_AN = Object.freeze([
  {
    ly_do: "Chân dung hộp thoại: thẻ cũ, người dùng bỏ 29/12 (mục 123)",
    ma: dai("CD", 1, 27),
  },
  {
    ly_do: "Hài: thẻ cũ, người dùng bỏ 29/12 (mục 123); hình đang dùng trong game",
    ma: dai("HAI", 4, 19),
  },
  {
    ly_do: "Khu dân cư: thẻ cũ, người dùng bỏ 29/12 (mục 123); hình đang dùng ở các trấn",
    ma: dai("KC", 7, 21),
  },
  {
    ly_do: "Năm trùm Hàn Giao Lĩnh: người dùng đã duyệt hình 29/12 (mục 127)",
    ma: dai("T", 30, 34),
  },
  {
    ly_do: "Năm quái thường Hàn Giao Lĩnh: người dùng đã duyệt hình 29/12 (mục 127)",
    ma: dai("Q", 82, 86),
  },
  {
    ly_do: "Tiểu Hàn Giao, Thanh Lân Giao: người dùng đã duyệt hình 01/01/2027 (mục 132)",
    ma: dai("Q", 87, 88),
  },
]);

export const MA_AN = new Set(NHOM_AN.flatMap((n) => n.ma));

/** Bản sao danh mục không còn các mã trong `an`. Nhóm hết mã vẫn giữ chỗ vì trang tra nhóm theo vị trí. */
export function boMaAn(catalog, an = MA_AN) {
  return {
    ...catalog,
    nhom: catalog.nhom.map((g) => ({ ...g, ma: g.ma.filter((m) => !an.has(m)) })),
    codes: new Map([...catalog.codes].filter(([m]) => !an.has(m))),
  };
}
