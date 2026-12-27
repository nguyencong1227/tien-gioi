// Món ngoại hình người dùng GIỮ (QUYET_DINH_M3 mục 116 điểm 2): mã lớn nhất của từng ô và các mã mũ bị bỏ ở giữa. Món ngoài danh sách không được có tệp trong gói game.
const TOI = { hair: 75, face: 70, outfit: 55, cloak: 34, accessory: 60, weapon: 55, hat: 36 };
const MU_BO = [22, 26, 28, 29, 35];

/** Tờ lớp `<ô>-<mã>...png` có thuộc món được giữ không. Tệp không theo mã số (thân, bảng neo, áo theo tên món) và hài thì luôn có. */
export function duocGiu(tep) {
  const m = /^([a-z]+)-(\d+)(?:-|\.)/.exec(tep);
  if (!m || !(m[1] in TOI)) return true;
  return +m[2] <= TOI[m[1]] && !(m[1] === "hat" && MU_BO.includes(+m[2]));
}
