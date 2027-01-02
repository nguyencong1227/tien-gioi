// ICON VẬT PHẨM TỰ LÀM (#1828, 2D-4; QUYET_DINH_M3 mục 78 / 79): mẫu phong cách (đan + bộ I) rồi trang bị bộ II / III (`drawItemIconTuLam` ở `client/scripts/gen-assets.mjs`). Giữ cỡ 24x24 và bóng đổ
// của `drawItemIcon` (thay được mà không sửa logic), chỉ vào TRANG DUYỆT (`docs/art/tu-lam/<mã>/T.png`), CHƯA vào `atlas.png` / `items/` khi người dùng chưa tick.
// Test chạy `--xem-thu-tu-lam` / `--tu-lam` rồi giải mã PNG.
import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import zlib from "node:zlib";
import { LEARNABLE_SKILLS } from "@tien-gioi/shared";
import { beforeAll, describe, expect, it } from "vitest";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá của `gen-assets.mjs`). */
function decode(b: Buffer): Img {
  const idat: Buffer[] = [];
  for (let off = 8; off < b.length;) {
    const len = b.readUInt32BE(off);
    if (b.toString("ascii", off + 4, off + 8) === "IDAT")
      idat.push(b.subarray(off + 8, off + 8 + len));
    off += 12 + len;
  }
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) raw.copy(data, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  return { w, h, data };
}
const sha = (p: Img) => crypto.createHash("sha256").update(p.data).digest("hex");
const SCRIPT = fileURLToPath(new URL("../scripts/gen-assets.mjs", import.meta.url));
const SCRIPT_TEXT = fs.readFileSync(SCRIPT, "utf-8");
const ASSETS = fileURLToPath(new URL("../public/assets/", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));

const solid = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3] === 255;
const hexAt = (p: Img, x: number, y: number) => {
  const i = (y * p.w + x) * 4;
  return (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!;
};
function count(p: Img, hex: number, rows?: [number, number]): number {
  let n = 0;
  for (let y = rows?.[0] ?? 0; y <= (rows?.[1] ?? p.h - 1); y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex) n++;
  return n;
}

/** Icon đã có bản tự làm: id vật phẩm -> [mã trang duyệt, màu viền] (thêm icon ở `VAT_PHAM_TU_LAM` thì thêm dòng ở đây). */
const CASES = [
  ["hoi_huyet_dan", "VP-001", 0x3a0f0d],
  ["lang_nha_kiem", "VP-079", 0x2a2018],
  ["lang_nha_phu", "VP-080", 0x26211c],
  ["tho_nhung_bao", "VP-081", 0x3a3226],
  ["hac_ho_kiem", "VP-083", 0x15110e],
  ["ho_hon_phu", "VP-085", 0x1f1810],
  ["hac_ho_bao", "VP-082", 0x120e0b],
  ["xich_mang_kiem", "VP-091", 0x3a0c0c],
  ["mang_dam_phu", "VP-089", 0x3a0c0c],
  ["xich_lan_bao", "VP-090", 0x3a0c0c],
  ["suong_vu_kiem", "VP-102", 0x1c2e38],
  ["ho_tam_phu", "VP-095", 0x1c2e38],
  ["suong_ho_bao", "VP-099", 0x1c2e38],
  ["huyen_quy_kiem", "VP-092", 0x1a2116],
  ["quy_tuc_phu", "VP-098", 0x1a2116],
  ["quy_giap_bao", "VP-097", 0x141a10],
  ["hac_giao_kiem", "VP-111", 0x0c141c],
  ["giao_long_phu", "VP-105", 0x0c141c],
  ["giao_lan_bao", "VP-106", 0x080e16],
  ["han_vu_kiem", "VP-110", 0x1c3048],
  ["phong_nha_phu", "VP-113", 0x23262c],
  ["han_lang_bao", "VP-108", 0x1c2a44],
  ["ho_bo_ngoa", "VP-084", 0x1f1810],
  ["mang_hanh_ngoa", "VP-087", 0x16240f],
  ["suong_van_ngoa", "VP-101", 0x1c2e38],
  ["giao_anh_ngoa", "VP-107", 0x0c141c],
  ["tuyet_hanh_ngoa", "VP-114", 0x1c2a44],
  ["tho_nguyet_boi", "VP-086", 0x3a3626],
  ["mang_tinh_boi", "VP-088", 0x16240f],
  ["suong_linh_boi", "VP-100", 0x1c2e38],
  ["giao_chau_boi", "VP-104", 0x0c141c],
  ["han_tinh_boi", "VP-109", 0x1c3048],
  ["ho_than_an", "VP-096", 0x1a2634],
  ["hap_linh_chau", "VP-094", 0x1e1838],
  ["xich_diem_an", "VP-103", 0x3a0c0c],
  ["han_bang_an", "VP-093", 0x1c3048],
  ["dinh_tam_chung", "VP-115", 0x33260c],
  ["phong_hanh_boi", "VP-112", 0x16302a],
  ["hoi_linh_dan", "VP-002", 0x0e2248],
  ["tu_khi_dan", "VP-003", 0x3a2c08],
  ["dai_hoi_huyet_dan", "VP-004", 0x3a0f0d],
  ["dai_hoi_linh_dan", "VP-005", 0x0e2248],
  ["thuong_hoi_huyet_dan", "VP-006", 0x3a0f0d],
  ["thuong_hoi_linh_dan", "VP-007", 0x0e2248],
  ["dot_pha_dan", "VP-008", 0x361f0a],
  ["kinh_chi_dan", "VP-009", 0x2c0f0b],
  ["duong_anh_dan", "VP-010", 0x210f1f],
  ["phu_hoa_dan", "VP-011", 0x3a2c12],
  ["phu_hoa_cuonghuyet", "VP-012", 0x3a2c12],
  ["phu_kim_phicham", "VP-013", 0x3a2c12],
  ["phu_kim_toagia", "VP-014", 0x3a2c12],
  ["phu_hoa_lieutiem", "VP-015", 0x3a2c12],
  ["phu_loi_loino", "VP-016", 0x3a2c12],
  ["phu_hoa_tammoi", "VP-017", 0x3a2c12],
  ["phu_moc_kimlan", "VP-018", 0x3a2c12],
  ["phu_tho_tocphong", "VP-019", 0x3a2c12],
  ["long_tho", "VP-116", 0x3a3226],
  ["nanh_soi", "VP-117", 0x2a2018],
  ["da_ho", "VP-118", 0x1f1810],
  ["vay_mang", "VP-119", 0x3a0c0c],
  ["suong_mao", "VP-120", 0x1c2e38],
  ["quy_giap", "VP-121", 0x1a2116],
  ["doc_nang", "VP-122", 0x1e1030],
  ["giao_lan", "VP-123", 0x0c141c],
  ["han_lang_mao", "VP-124", 0x1c2a44],
  ["phong_nha_vu", "VP-125", 0x23262c],
  ["tuong_cot", "VP-126", 0x3a3226],
  ["doc_tuoc_nang", "VP-127", 0x16240f],
  ["thien_han_chau", "VP-128", 0x0e2248],
  ["bi_lang_hoang", "VP-160", 0x2a2018],
  ["nanh_nguyet", "VP-161", 0x23262c],
  ["cot_lang_vuong", "VP-162", 0x2a2a1c],
  ["hon_tinh_thien_lang", "VP-163", 0x12302c],
  ["manh_ao_liet_duong", "VP-167", 0x3a0c0c],
  ["manh_so_tran", "VP-168", 0x3a2c12],
  ["bao_huyet_nguyet", "VP-157", 0x2a0f0c],
  ["kiem_nanh_nguyet", "VP-158", 0x1a2230],
  ["phu_hon_thien_lang", "VP-159", 0x12302c],
  ["kinh_hoa_van_kiem", "VP-020", 0x241a12],
  ["kinh_bon_thach_quyen", "VP-021", 0x241a12],
  ["kinh_ung_trao", "VP-022", 0x241a12],
  ["kinh_trong_nhac_tram", "VP-023", 0x241a12],
  ["kinh_huyen_bang_chi", "VP-024", 0x241a12],
  ["kinh_kim_chung_trao", "VP-025", 0x241a12],
  ["kinh_bich_thuy_hoi_xuan", "VP-026", 0x241a12],
  ["kinh_phieu_phong_bo", "VP-027", 0x241a12],
  ["kinh_thanh_tung_phi_cham", "VP-028", 0x241a12],
  ["kinh_lac_tuyet_phan_phi", "VP-029", 0x241a12],
  ["kinh_cuu_cung_khon_sat", "VP-030", 0x241a12],
  ["kinh_me_tung_bo", "VP-031", 0x241a12],
  ["kinh_han_quang_tien", "VP-032", 0x241a12],
  ["kinh_bach_kim_trao", "VP-033", 0x241a12],
  ["kinh_van_thach_tran", "VP-034", 0x241a12],
  ["kinh_bang_hoa_loan", "VP-035", 0x241a12],
  ["kinh_liet_hoa_kiem", "VP-036", 0x241a12],
  ["kinh_van_hanh_bo", "VP-037", 0x241a12],
  ["kinh_thanh_van_kiem_khi", "VP-038", 0x241a12],
  ["kinh_ban_thach_ho_the", "VP-039", 0x241a12],
  ["kinh_thu_thuy_kiem_anh", "VP-040", 0x241a12],
  ["kinh_liet_dia_nhat_quyen", "VP-041", 0x241a12],
  ["kinh_phan_nhac_tram", "VP-042", 0x241a12],
  ["kinh_van_kiem_quy_tong", "VP-043", 0x241a12],
  ["kinh_kim_thoa_xuyen_tam", "VP-044", 0x241a12],
  ["kinh_thuc_giap_phi_tan", "VP-045", 0x241a12],
  ["kinh_thiet_sa_chuong", "VP-046", 0x241a12],
  ["kinh_chuong_vu_phong_lam", "VP-047", 0x241a12],
  ["kinh_hu_thuy_chuong", "VP-048", 0x241a12],
  ["kinh_trien_xa_thu", "VP-049", 0x241a12],
  ["kinh_hac_sa_doc_chuong", "VP-050", 0x241a12],
  ["kinh_thi_doc_am_chuong", "VP-051", 0x241a12],
  ["kinh_thiem_to_cong", "VP-052", 0x241a12],
  ["kinh_doan_truong_chi_phap", "VP-053", 0x241a12],
  ["kinh_kho_moc_phung_xuan_quyet", "VP-054", 0x241a12],
  ["kinh_man_da_hoa_kinh", "VP-055", 0x241a12],
  ["kinh_me_hon_huong_quyet", "VP-056", 0x241a12],
  ["kinh_liet_diem_chuong", "VP-057", 0x241a12],
  ["kinh_xich_tuoc_phu", "VP-058", 0x241a12],
  ["kinh_phuong_minh_cau_hoang", "VP-059", 0x241a12],
  ["kinh_han_bang_nhat_chuong", "VP-060", 0x241a12],
  ["kinh_minh_anh_phuc_chuong", "VP-061", 0x241a12],
  ["kinh_loi_dinh_nhat_miet", "VP-062", 0x241a12],
  ["kinh_hoi_phong_lien_chuong", "VP-063", 0x241a12],
  ["kinh_thien_la_loi_cam", "VP-064", 0x241a12],
  ["kinh_chuong_tam_loi_bao", "VP-065", 0x241a12],
  ["kinh_bach_thu_khieu_phong", "VP-066", 0x241a12],
  ["kinh_minh_vu_lac_hon", "VP-067", 0x241a12],
  ["kinh_huyet_anh_xuyen_tam", "VP-068", 0x241a12],
  ["kinh_su_tu_hong", "VP-069", 0x241a12],
  ["kinh_cam_long_khau", "VP-070", 0x241a12],
  ["kinh_hoa_huyet_phe_nguyen", "VP-071", 0x241a12],
  ["kinh_long_tuong_ho_the", "VP-072", 0x241a12],
  ["kinh_doc_dang_phuc", "VP-073", 0x241a12],
  ["kinh_phi_kiem_tam_lien", "VP-074", 0x241a12],
  ["kinh_liet_diem_tran", "VP-075", 0x241a12],
  ["kinh_loi_lien_chau", "VP-076", 0x241a12],
  ["kinh_hon_phien_tuong", "VP-077", 0x241a12],
  ["kinh_pha_son_nhat_kich", "VP-078", 0x241a12],
  ["kinh_thai_hoa_bo_nguyen", "VP-129", 0x241a12],
  ["kinh_huyet_co_bi_kinh", "VP-130", 0x241a12],
  ["kinh_toa_long_cam_na", "VP-131", 0x241a12],
  ["kinh_huyet_ti_phuoc_than", "VP-132", 0x241a12],
  ["kinh_no_dao_bai_khong", "VP-133", 0x241a12],
  ["kinh_huyet_trao_pha_mach", "VP-134", 0x241a12],
  ["kinh_bach_cot_hong_nhan", "VP-135", 0x241a12],
  ["kinh_niep_hon_doat_phat", "VP-136", 0x241a12],
  ["kinh_loi_hoa_pha_ta_chuong", "VP-137", 0x241a12],
  ["kinh_chan_hon_loi_phap", "VP-138", 0x241a12],
  ["kinh_thuc_hon_nhat_chi", "VP-139", 0x241a12],
  ["kinh_tich_da_phan_anh", "VP-140", 0x241a12],
  ["kinh_thuc_phat_am_trao", "VP-141", 0x241a12],
  ["kinh_kho_mach_dan_luu", "VP-142", 0x241a12],
  ["kinh_giao_can_cung", "VP-143", 0x241a12],
  ["kinh_han_suong_toa", "VP-144", 0x241a12],
  ["kinh_bang_phach_than_cham", "VP-145", 0x241a12],
  ["kinh_loi_am_an", "VP-146", 0x241a12],
  ["kinh_tu_dien_thoa", "VP-147", 0x241a12],
  ["kinh_xich_viem", "VP-148", 0x241a12],
  ["kinh_chu_canh_dao_hong", "VP-149", 0x241a12],
  ["kinh_hoa_duoc_no", "VP-150", 0x241a12],
  ["kinh_quy_hoa_phe_hon", "VP-151", 0x241a12],
  ["kinh_ma_trao_phe_huyet", "VP-152", 0x241a12],
  ["kinh_phat_hoa_hang_ma", "VP-153", 0x241a12],
  ["kinh_huyet_mang_pha_giap", "VP-154", 0x241a12],
  ["kinh_quy_anh_me_tung", "VP-155", 0x241a12],
  ["kinh_am_phong_quyen_hon", "VP-156", 0x241a12],
  ["kinh_xich_luyen_doan_hon", "VP-164", 0x241a12],
  ["kinh_tam_kiem_vo_hinh", "VP-165", 0x241a12],
  ["kinh_thai_son_ap_dinh", "VP-166", 0x241a12],
  ["kinh_huyet_ma_thon_thien", "VP-169", 0x241a12],
  ["kinh_am_hoa_thieu_cot", "VP-170", 0x241a12],
  ["kinh_huyet_lao_khon_thien", "VP-171", 0x241a12],
  ["manh_bia_vuc_sau", "VP-172", 0x22262a],
  ["manh_bia_chan_cua", "VP-173", 0x382f1a],
  ["manh_tan_bia_kiem_trach", "VP-174", 0x2b2d30],
  ["manh_xich_phong_an", "VP-175", 0x262a2f],
  ["la_kho_hinh_cua", "VP-176", 0x38311a],
  ["an_phong_tiep", "VP-177", 0x262a2f],
  ["an_mo_ra", "VP-178", 0x3e331a],
  ["an_dung_nhin", "VP-179", 0x2b2b2f],
  ["huyet_anh_tinh", "VP-180", 0x311014],
  ["tuy_phi_cuong", "VP-181", 0x222622],
  ["gan_giao_han", "VP-182", 0x28353c],
  ["lan_giao_long", "VP-183", 0x0d1a29],
  ["giac_giao_long", "VP-184", 0x394043],
  ["cot_long_huyet", "VP-185", 0x311419],
  ["xac_tram_ho", "VP-186", 0x1f2825],
  ["nang_doc_hat", "VP-187", 0x2b2f14],
  ["gai_doc_hat_vuong", "VP-188", 0x192214],
  ["duoi_cuu_tiet", "VP-189", 0x1d2f1d],
  ["tuy_tu_sa", "VP-190", 0x2b193a],
  ["kim_vi_cat", "VP-191", 0x3e3314],
  ["tan_kiem_y", "VP-192", 0x393c3f],
  ["co_khoi_tan_giap", "VP-193", 0x26282b],
  ["co_khoi_hach", "VP-194", 0x2b3a40],
  ["hon_nguyen_kim_tuy", "VP-195", 0x3c3314],
  ["am_binh_lenh", "VP-196", 0x1a282b],
  ["tan_anh_phach", "VP-197", 0x2f3236],
  ["khoen_xich_phong_an", "VP-198", 0x23262b],
  ["manh_hao_quang", "VP-199", 0x434031],
  ["con_bang_tan_vu", "VP-200", 0x333b42],
  ["bach_ho_sat_cot", "VP-201", 0x43423e],
  ["huyet_anh_ngoa", "VP-202", 0x2f1014],
  ["huyet_tinh_boi", "VP-203", 0x351418],
  ["kiem_giac_giao", "VP-204", 0x394043],
  ["bao_lan_giao", "VP-205", 0x0d1a29],
  ["phu_cot_long", "VP-206", 0x33221d],
  ["trieu_hanh_ngoa", "VP-207", 0x16262c],
  ["vong_xuyen_boi", "VP-208", 0x10222b],
  ["kiem_hat_vi", "VP-209", 0x192214],
  ["bao_sa_giap", "VP-210", 0x2b2214],
  ["kim_sa_phu", "VP-211", 0x3a3114],
  ["sa_hanh_ngoa", "VP-212", 0x312614],
  ["tu_sa_boi", "VP-213", 0x261431],
  ["kiem_tan_y", "VP-214", 0x393c3f],
  ["bao_khoi_giap", "VP-215", 0x26282b],
  ["phu_khoi_hach", "VP-216", 0x2b3a40],
  ["hanh_quan_ngoa", "VP-217", 0x26282c],
  ["tuong_lenh_boi", "VP-218", 0x2b3a41],
  ["kiem_pha_an", "VP-219", 0x43423e],
  ["bao_hao_quang", "VP-220", 0x23262b],
  ["phu_phong_an", "VP-221", 0x434031],
  ["thien_giai_ngoa", "VP-222", 0x38352c],
  ["thien_mon_boi", "VP-223", 0x333b42],
  ["kinh_thai_am_han_vuc", "VP-224", 0x241a12],
  ["kinh_cuu_minh_truy_hon", "VP-225", 0x241a12],
  ["kinh_quy_xa_ho_the", "VP-226", 0x241a12],
  ["kinh_am_nguyet_phuoc_hon", "VP-227", 0x241a12],
  ["kinh_doc_hoa_khai_no", "VP-228", 0x241a12],
  ["kinh_bao_cat_phong_toa", "VP-229", 0x241a12],
  ["kinh_giap_cat_ho_the", "VP-230", 0x241a12],
  ["kinh_van_kiem_quy_phong", "VP-231", 0x241a12],
  ["kinh_khoi_loi_ho_phap", "VP-232", 0x241a12],
  ["kinh_am_binh_khoa_tran", "VP-233", 0x241a12],
  ["kinh_xich_phong_an_toa", "VP-234", 0x241a12],
  ["kinh_hao_quang_chieu_the", "VP-235", 0x241a12],
  ["kinh_loi_kiep_giang_the", "VP-236", 0x241a12],
  ["kinh_am_han_quyet", "VP-237", 0x241a12],
  ["kinh_ngu_phong_quyet", "VP-238", 0x241a12],
  ["kinh_phong_nguyet_quyet", "VP-239", 0x241a12],
  ["kinh_bang_co_ngoc_cot", "VP-240", 0x241a12],
  ["kinh_han_phach_chu", "VP-241", 0x241a12],
  ["kinh_cau_hon_toa", "VP-242", 0x241a12],
  ["hoan_hon_dan", "VP-243", 0x33141a],
  ["tai_tao_dan", "VP-244", 0x36121c],
  ["tu_linh_dan", "VP-245", 0x14243a],
  ["nap_linh_dan", "VP-246", 0x121f36],
  ["trang_dam_dan", "VP-247", 0x3a2410],
  ["bao_huyet_dan", "VP-248", 0x3a1a10],
  ["loi_am_dan", "VP-249", 0x3a2c0c],
  ["phu_thuy_thanhuyen", "VP-250", 0x12283a],
  ["phu_bang_huyenbang", "VP-251", 0x1c2c3a],
  ["phu_tho_nhambich", "VP-252", 0x33281a],
  ["phu_phong_thanhphong", "VP-253", 0x183024],
  ["phu_am_uhon", "VP-254", 0x24183a],
  ["phu_thuy_thanhlien", "VP-255", 0x10243a],
  ["phu_bang_tuyetvuc", "VP-256", 0x20303c],
  ["phu_am_doansinh", "VP-257", 0x1c1230],
  ["kinh_thanh_minh_phong_kinh", "VP-258", 0x241a12],
  ["kinh_cuu_u_han_ma_kinh", "VP-259", 0x241a12],
  ["kinh_cuu_thien_cuong_phong", "VP-260", 0x241a12],
  // Đợt 7 (21/12; sách chiêu lấp ô hệ mỏng reqRealm 5-6 #2039): cùng khung sách khâu chỉ, bìa màu theo hệ, dấu sinh từ id
  ["kinh_kho_hon_an_than", "VP-261", 0x241a12],
  ["kinh_cuu_tieu_than_loi", "VP-262", 0x241a12],
  ["kinh_phan_thien_liet_diem", "VP-263", 0x241a12],
  ["kinh_huyet_son_bat_dong", "VP-264", 0x241a12],
  // Đợt 8 (22/12; sách chiêu lấp ô hệ mỏng kim r6 / mộc r5-6 / lôi r6 #2039): cùng khung sách khâu chỉ, bìa màu theo hệ, dấu sinh từ id
  ["kinh_thi_hong_chan_hon", "VP-265", 0x241a12],
  ["kinh_tu_truc_phi_diep", "VP-266", 0x241a12],
  ["kinh_kho_vinh_nhat_niem", "VP-267", 0x241a12],
  ["kinh_thien_loi_cuu_giang", "VP-268", 0x241a12],
  // Đợt 9 (24/12; hai chiêu vô sắc none r5/r6 lấp ô ZERO #2039): cùng khung sách khâu chỉ, bìa màu xám theo hệ none, dấu sinh từ id
  ["kinh_van_hon_chu", "VP-269", 0x241a12],
  ["kinh_khai_thien_quyen", "VP-270", 0x241a12],
  // Đợt 10 (24/12; ba chiêu vô sắc none GỐC r7/r8/r9 lấp ô ZERO #2039): cùng khung sách khâu chỉ, bìa màu xám theo hệ none, dấu sinh từ id
  ["kinh_huyen_hon_tru_mo", "VP-271", 0x241a12],
  ["kinh_vong_xuyen_hu_mo", "VP-272", 0x241a12],
  ["kinh_minh_khong_miet_hon", "VP-273", 0x241a12],
  // Đợt 11 (02/01; sáu sách chiêu Phong / Băng thêm sau đợt 10, CHỜ tick): cùng khung sách khâu chỉ
  ["kinh_phong_lam_phuc", "VP-308", 0x241a12],
  ["kinh_han_tiem_phuc", "VP-309", 0x241a12],
  ["kinh_bang_tien_vu", "VP-310", 0x241a12],
  ["kinh_cuong_phong_vu", "VP-311", 0x241a12],
  ["kinh_han_thi_chuong", "VP-312", 0x241a12],
  ["kinh_phong_huyen_hao", "VP-313", 0x241a12],
] as const;
/** Lần duyệt 14/12 (QUYET_DINH_M3 mục 81) gồm VP-001..236 và lần duyệt 21/12 (mục 86, #2366) gồm VP-237..264, lần duyệt 25/12 (mục 102.2, #2840) gồm VP-265..273: các mã này ĐÃ vào game. `CHO_TICK` = mã CHỜ người dùng tick (chỉ ở trang duyệt, `VAT_PHAM_CHO_TICK` trong gen-assets.mjs): VP-308..313 (kinh quyển đợt 11). */
const MA_DA_DUYET_TOI = 273;
const DA_TICK = CASES.filter(([, ma]) => Number(ma.slice(3)) <= MA_DA_DUYET_TOI);
const CHO_TICK = CASES.filter(([, ma]) => Number(ma.slice(3)) > MA_DA_DUYET_TOI);
const FANG = 0xf6f0e2;

let img: Record<string, Img>;
let outDir: string;
beforeAll(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vp-"));
  outDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vp-out-"));
  // hai lượt vẽ độc lập: chạy song song (#2724)
  const chay = promisify(execFile);
  await Promise.all([
    chay(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir]),
    chay(process.execPath, [SCRIPT, "--tu-lam", outDir]),
  ]);
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("vp-"))
      img[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
  return () => fs.rmSync(outDir, { recursive: true, force: true });
}, 180_000);

const cu = (id: string) => img[`vp-cu-${id}`]!;
const moi = (id: string) => img[`vp-moi-${id}`]!;
function tones(p: Img): number {
  const s = new Set<number>();
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y)) s.add(hexAt(p, x, y));
  return s.size;
}
const alphaAt = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3]!;
/** Số điểm đặc KHÔNG phải viền mà chạm nền trong suốt / bóng (4 hướng): thân lộ ra ngoài viền. */
function bare(p: Img, out: number): number {
  let n = 0;
  for (let y = 1; y < p.h - 1; y++)
    for (let x = 1; x < p.w - 1; x++) {
      if (!solid(p, x, y) || hexAt(p, x, y) === out) continue;
      if (!solid(p, x - 1, y) || !solid(p, x + 1, y) || !solid(p, x, y - 1) || !solid(p, x, y + 1))
        n++;
    }
  return n;
}

describe("icon vật phẩm tự làm: khung chung", () => {
  it("bảng CASES khớp VAT_PHAM_TU_LAM trong gen-assets.mjs (thêm icon mà quên ca canh thì đỏ)", () => {
    const block = /const VAT_PHAM_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT);
    expect(block, "không thấy VAT_PHAM_TU_LAM").not.toBeNull();
    const ids = [...block![1]!.matchAll(/^ {2}([a-z_]+): \{/gm)].map((m) => m[1]);
    const mas = [...block![1]!.matchAll(/ma: "([A-Z]+-\d+)"/g)].map((m) => m[1]);
    // kinh quyển không nằm trong khối chữ trên: nối từ bảng `KINH_QUYEN_TU_LAM` (vòng `for` ngay sau bảng), theo đúng thứ tự
    const kq = /const KINH_QUYEN_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT);
    expect(kq, "không thấy KINH_QUYEN_TU_LAM").not.toBeNull();
    const sach = [...kq![1]!.matchAll(/^ {2}([a-z_]+): "([A-Z]+-\d+)"/gm)].map((m) => [m[1], m[2]]);
    // nguyên liệu + vật phẩm cốt truyện đợt 2 (mã mới VP-172..): bảng `NGUYEN_LIEU_2_TU_LAM`, nạp sau kinh quyển
    const nl2 = /const NGUYEN_LIEU_2_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT);
    expect(nl2, "không thấy NGUYEN_LIEU_2_TU_LAM").not.toBeNull();
    const tb2 = /const TRANG_BI_2_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT);
    expect(tb2, "không thấy TRANG_BI_2_TU_LAM").not.toBeNull();
    const moiMa = [
      ...nl2![1]!.matchAll(/^ {2}([a-z_]+): \["([A-Z]+-\d+)", (0x[0-9a-f]{6}),/gm),
      ...tb2![1]!.matchAll(/^ {2}([a-z_]+): \["([A-Z]+-\d+)", (0x[0-9a-f]{6}),/gm),
    ];
    // kinh quyển đợt 4 (mã mới VP-224..): bảng `KINH_QUYEN_2_TU_LAM`, nạp sau trang bị đợt 2
    const kq2 = /const KINH_QUYEN_2_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT);
    expect(kq2, "không thấy KINH_QUYEN_2_TU_LAM").not.toBeNull();
    const sach2 = [...kq2![1]!.matchAll(/^ {2}([a-z_]+): \["([A-Z]+-\d+)", "/gm)].map((m) => [
      m[1],
      m[2],
    ]);
    // kinh quyển đợt 4+5 (VP-224..242) đứng trước đan phù đợt 3, đợt 6 (VP-258..260) đứng sau — theo thứ tự mã trong CASES
    const sach2a = sach2.filter(([, ma]) => Number(ma.slice(3)) <= 242);
    const sach2b = sach2.filter(([, ma]) => Number(ma.slice(3)) >= 258);
    // đan dược + phù đợt 3 (mã mới VP-243..): bảng `DAN_PHU_3_TU_LAM`, nạp sau kinh quyển đợt 5
    const dp3 = /const DAN_PHU_3_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT);
    expect(dp3, "không thấy DAN_PHU_3_TU_LAM").not.toBeNull();
    const moiMa3 = [...dp3![1]!.matchAll(/^ {2}([a-z_]+): \["([A-Z]+-\d+)", (0x[0-9a-f]{6}),/gm)];
    expect([
      ...ids.map((id, i) => [id, mas[i]]),
      ...sach,
      ...moiMa.map((m) => [m[1], m[2]]),
      ...sach2a,
      ...moiMa3.map((m) => [m[1], m[2]]),
      ...sach2b,
    ]).toEqual(CASES.map((c) => [c[0], c[1]]));
    // màu viền trong bảng mã vẽ khớp `CASES`
    for (const m of [...moiMa, ...moiMa3])
      expect(Number(m[3]), m[1]).toBe(CASES.find((c) => c[0] === m[1])![2]);
  });

  it.each(CASES)("%s: 24x24 như bản đang dùng, không chạm mép khung", (id) => {
    const p = moi(id);
    expect([p.w, p.h]).toEqual([24, 24]);
    expect([cu(id).w, cu(id).h]).toEqual([24, 24]);
    for (let i = 0; i < 24; i++) {
      expect(solid(p, 0, i) || solid(p, 23, i), `hàng ${i}`).toBe(false);
      expect(solid(p, i, 0) || solid(p, i, 23), `cột ${i}`).toBe(false);
    }
  });

  it.each(CASES)(
    "%s: giữ bóng đổ dưới chân của bản đang dùng (đen bán trong suốt quanh hàng 21), bóng không đè lên thân",
    (id) => {
      const p = moi(id);
      let shadow = 0;
      for (let y = 19; y <= 23; y++)
        for (let x = 0; x < 24; x++) {
          const a = alphaAt(p, x, y);
          if (a > 0 && a < 255) {
            expect(hexAt(p, x, y), `${x},${y}`).toBe(0);
            shadow++;
          }
        }
      // lá phù giấy rộng 16 px che gần hết bóng (bản đang dùng cũng vậy): chỉ đòi còn bóng ló ra; món khác phải thấy rõ bóng.
      // Cũng vậy với món có ĐÁY RỘNG chạm tới hàng bóng (tấm da sói, mảnh áo: hàng 20 đặc từ 14 px trở lên, bản đang dùng cũng che bóng).
      let day = 0;
      for (let x = 0; x < 24; x++) if (solid(p, x, 20)) day++;
      expect(shadow).toBeGreaterThanOrEqual(
        (id.startsWith("phu_") &&
          moi(id).w === 24 &&
          maskOf(moi(id)) === maskOf(moi("phu_loi_loino"))) ||
          day >= 14
          ? 1
          : day >= 11
            ? 4 // lá bùa treo rộng 11-13 px (Kim Sa Phù, Phù Phong Ấn): đáy che phần giữa bóng, còn hai mép bóng ló ra
            : 8,
      );
      // phía trên hàng 19 không có điểm bán trong suốt nào (thân là điểm đặc, không răng cưa mờ)
      for (let y = 0; y < 19; y++)
        for (let x = 0; x < 24; x++) expect([0, 255], `${x},${y}`).toContain(alphaAt(p, x, y));
    },
  );

  it.each(CASES)(
    "%s: viền tối KÍN quanh thân (không điểm thân nào lộ ra nền), nhiều tông hơn bản cũ, khác hẳn bản cũ",
    (id, _ma, out) => {
      expect(count(moi(id), out)).toBeGreaterThan(30);
      expect(bare(moi(id), out)).toBe(0);
      // nhiều tông hơn bản cũ ít nhất 3, hoặc đã đủ 6 tông (đan dược bản cũ vốn nhiều tông do vòng sáng / tia: không đòi hơn nữa)
      expect(tones(moi(id))).toBeGreaterThanOrEqual(Math.min(tones(cu(id)) + 3, 6));
      expect(sha(moi(id))).not.toBe(sha(cu(id)));
    },
  );

  it("MỌI icon tự làm là những hình khác nhau; bản đang dùng thì có hai cặp phù trùng hình (đã vẽ riêng theo tên)", () => {
    expect(new Set(CASES.map(([id]) => sha(moi(id)))).size).toBe(CASES.length);
    // bản nền: hai phù hoả cũ + tám phù hệ đợt 2 / 3 chung MỘT hình lá phù ngọn lửa (10 lá, -9); cặp phù kim trùng nhau (-1); hai cặp đan hồi Trúc Cơ trùng nhau (-2)
    expect(sha(cu("phu_am_doansinh"))).toBe(sha(cu("phu_hoa_dan")));
    expect(new Set(CASES.map(([id]) => sha(cu(id)))).size).toBe(CASES.length - 12);
    expect(
      new Set(DP3.filter(([id]) => id.startsWith("phu_")).map(([id]) => sha(cu(id)))).size,
    ).toBe(1);
    expect(sha(cu("hoan_hon_dan"))).toBe(sha(cu("tai_tao_dan")));
    expect(sha(cu("tu_linh_dan"))).toBe(sha(cu("nap_linh_dan")));
    expect(sha(cu("phu_hoa_dan"))).toBe(sha(cu("phu_hoa_cuonghuyet")));
    expect(sha(cu("phu_kim_phicham"))).toBe(sha(cu("phu_kim_toagia")));
  });

  it.each(DA_TICK)(
    "%s: ĐÃ thay hình thật (người dùng duyệt, QUYET_DINH_M3 mục 81 và 86): khung `item-<id>` trong atlas.png và tệp `items/<id>.png` là bản TỰ LÀM",
    (id) => {
      const atlas = JSON.parse(fs.readFileSync(path.join(ASSETS, "atlas.json"), "utf-8")) as {
        frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
      };
      const sheet = decode(fs.readFileSync(path.join(ASSETS, "atlas.png")));
      const f = atlas.frames[`item-${id}`]!.frame;
      const data = new Uint8Array(f.w * f.h * 4);
      for (let y = 0; y < f.h; y++) {
        const src = ((f.y + y) * sheet.w + f.x) * 4;
        data.set(sheet.data.subarray(src, src + f.w * 4), y * f.w * 4);
      }
      const cut = { w: f.w, h: f.h, data };
      expect(sha(cut)).toBe(sha(moi(id)));
      expect(sha(cut)).not.toBe(sha(cu(id)));
      expect(sha(decode(fs.readFileSync(path.join(ASSETS, "items", `${id}.png`))))).toBe(
        sha(moi(id)),
      );
      const build = /function buildAtlas\(\) \{[\s\S]*?\n\}\n/.exec(SCRIPT_TEXT);
      expect(build![0]).toMatch(
        /const icon = VAT_PHAM_CHO_TICK\.has\(id\) \? drawItemIcon\(id\) : drawItemIconTuLam\(id\)/,
      );
      expect(build![0]).not.toMatch(/const icon = drawItemIcon\(id\)/);
    },
  );
  it("bảng `VAT_PHAM_CHO_TICK` của gen-assets.mjs khớp đúng các dòng `CASES` chưa tick (VP-001..273 đã duyệt, đã vào game; sáu kinh quyển đợt 11 VP-308..313 chờ tick)", () => {
    const m = /const VAT_PHAM_CHO_TICK = new Set\(\[([\s\S]*?)\]\);/.exec(SCRIPT_TEXT);
    expect(m, "không thấy VAT_PHAM_CHO_TICK").not.toBeNull();
    expect([...m![1]!.matchAll(/"([a-z_]+)"/g)].map((x) => x[1])).toEqual(
      CHO_TICK.map(([id]) => id),
    );
    expect(CHO_TICK.map(([, ma]) => ma)).toEqual(
      Array.from({ length: 6 }, (_, i) => `VP-${308 + i}`),
    );
    expect(DA_TICK.length).toBe(273);
  });
  it("lần duyệt 25/12 (mục 102.2, #2840): đủ 9 mã VP-265..273 ĐÃ vào game", () => {
    const moi9 = DA_TICK.filter(([, ma]) => Number(ma.slice(3)) >= 265);
    expect(moi9.map(([, ma]) => ma)).toEqual(Array.from({ length: 9 }, (_, i) => `VP-${265 + i}`));
  });
  it("lần duyệt 21/12 (mục 86): đủ 28 mã VP-237..264 ĐÃ vào game", () => {
    const moi28 = DA_TICK.filter(
      ([, ma]) => Number(ma.slice(3)) >= 237 && Number(ma.slice(3)) <= 264,
    );
    expect(moi28.map(([, ma]) => ma)).toEqual(
      Array.from({ length: 28 }, (_, i) => `VP-${237 + i}`),
    );
  });
});

describe("Hồi Huyết Đan tự làm (VP-001)", () => {
  const p = () => moi("hoi_huyet_dan");
  it("khối cầu bốn tông đỏ, sáng ở TRÊN-TRÁI và tối ở DƯỚI-PHẢI", () => {
    for (const t of [0x7a1a17, 0xb02a25, 0xd9433b, 0xf0736a])
      expect(count(p(), t), t.toString(16)).toBeGreaterThan(8);
    const quarter = (hex: number, x0: number, y0: number) => {
      let n = 0;
      for (let y = y0; y < y0 + 12; y++)
        for (let x = x0; x < x0 + 12; x++) if (solid(p(), x, y) && hexAt(p(), x, y) === hex) n++;
      return n;
    };
    expect(quarter(0xf0736a, 0, 0)).toBeGreaterThan(8);
    expect(quarter(0xf0736a, 12, 12)).toBe(0);
    expect(quarter(0x7a1a17, 12, 12)).toBeGreaterThan(quarter(0x7a1a17, 0, 0) + 8);
  });
  it("đốm sáng trắng ở trên-trái; vân đan là MỘT cung LỆCH phải (không cân giữa như miệng cười), không có chấm sáng nào phía trên cung", () => {
    expect(count(p(), 0xffffff, [5, 8])).toBeGreaterThanOrEqual(4);
    expect(count(p(), 0xffffff, [9, 23])).toBe(0);
    expect(count(p(), 0xffb3a6, [10, 16])).toBeGreaterThanOrEqual(10);
    expect(count(p(), 0xffb3a6, [0, 9])).toBe(0);
    // lệch phải: nửa phải (x >= 12) nhiều điểm cung hơn hẳn nửa trái
    let left = 0;
    let right = 0;
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++)
        if (solid(p(), x, y) && hexAt(p(), x, y) === 0xffb3a6) {
          if (x < 12) left++;
          else right++;
        }
    expect(right).toBeGreaterThanOrEqual(left + 4);
    expect(count(p(), 0xffc9b8)).toBe(0);
  });
});

describe("Lang Nha Kiếm tự làm (VP-079)", () => {
  const p = () => moi("lang_nha_kiem");
  it("lưỡi chéo dưới-trái -> trên-phải như bản đang dùng: mũi kiếm ở góc trên-phải, đầu chuôi ở góc dưới-trái", () => {
    const has = (x0: number, y0: number) => {
      for (let y = y0; y < y0 + 8; y++)
        for (let x = x0; x < x0 + 8; x++) if (solid(p(), x, y)) return true;
      return false;
    };
    expect(has(16, 0)).toBe(true);
    expect(has(0, 16)).toBe(true);
    expect(has(0, 0)).toBe(false);
    expect(has(16, 16)).toBe(false);
  });
  it("lưỡi hai mặt: mặt sáng và mặt tối đều có, ngăn bởi sống kiếm sẫm; nanh ngà ở chắn kiếm + đầu chuôi + ba đốm khảm", () => {
    expect(count(p(), 0xece4d4)).toBeGreaterThan(12);
    expect(count(p(), 0xada186)).toBeGreaterThan(8);
    expect(count(p(), 0x6c6554)).toBeGreaterThan(5);
    expect(count(p(), FANG)).toBeGreaterThanOrEqual(10);
    // chắn kiếm có lõi đồng, chuôi gỗ quấn dây
    expect(count(p(), 0xb8862e)).toBeGreaterThan(3);
    expect(count(p(), 0x7a5a3a)).toBeGreaterThan(3);
    expect(count(p(), 0x3e2c1c)).toBeGreaterThanOrEqual(1);
  });
});

describe("Lang Nha Phù tự làm (VP-080)", () => {
  const p = () => moi("lang_nha_phu");
  it("thẻ đá ba tông (mép trái sáng, mép phải tối), dây + tua đỏ, HAI nanh ngà nằm TRÊN MẶT THẺ (trái và phải đều có, không còn xâu ngoài thẻ)", () => {
    expect(count(p(), 0x9c9585)).toBeGreaterThan(30);
    expect(count(p(), 0xbfbab0)).toBeGreaterThan(8);
    expect(count(p(), 0x6a655a)).toBeGreaterThan(8);
    expect(count(p(), 0xb3261e)).toBeGreaterThanOrEqual(8);
    const [left, right] = halves(p(), FANG, [9, 16]);
    expect(left).toBeGreaterThanOrEqual(6);
    expect(right).toBeGreaterThanOrEqual(6);
    expect(count(p(), FANG, [0, 8])).toBe(0);
    // nanh thu nhọn dần: gốc (hàng 9) rộng hơn mũi (hàng 14)
    expect(count(p(), FANG, [9, 9])).toBeGreaterThan(count(p(), FANG, [14, 14]));
  });
  it("linh văn lam là nét TRỪU TƯỢNG đối xứng trái-phải quanh trục dọc (không thành hình chữ)", () => {
    const RUNE = 0x9fd0ea;
    expect(count(p(), RUNE)).toBeGreaterThanOrEqual(7);
    expect(longestRun(p(), RUNE)).toBeLessThanOrEqual(3);
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++)
        if (solid(p(), x, y) && hexAt(p(), x, y) === RUNE)
          expect(hexAt(p(), 24 - x, y), `${x},${y}`).toBe(RUNE);
  });
});

describe("Thố Nhung Bào tự làm (VP-081)", () => {
  const p = () => moi("tho_nhung_bao");
  it("áo ba tông (nửa phải tối hơn nửa trái), cổ + đai lục, nút đai vàng", () => {
    const side = (hex: number, x0: number, x1: number) => {
      let n = 0;
      for (let y = 0; y < 24; y++)
        for (let x = x0; x <= x1; x++) if (solid(p(), x, y) && hexAt(p(), x, y) === hex) n++;
      return n;
    };
    expect(side(0xe9e1cf, 0, 11)).toBeGreaterThan(side(0xe9e1cf, 12, 23) + 15);
    expect(side(0xb6b0a1, 12, 23)).toBeGreaterThan(side(0xb6b0a1, 0, 11) + 15);
    expect(count(p(), 0x4ba368)).toBeGreaterThan(12);
    expect(count(p(), 0xe8c25a)).toBeGreaterThanOrEqual(2);
  });
  it("viền LÔNG trắng (lông Linh Thố): gấu áo so le hai hàng 19-20 và ở cả hai cổ tay", () => {
    expect(count(p(), 0xffffff, [19, 20])).toBeGreaterThanOrEqual(10);
    expect(count(p(), 0xffffff, [19, 19])).toBeGreaterThanOrEqual(4);
    expect(count(p(), 0xffffff, [20, 20])).toBeGreaterThanOrEqual(4);
    let left = 0;
    let right = 0;
    for (let y = 12; y <= 16; y++)
      for (let x = 0; x < 24; x++)
        if (solid(p(), x, y) && hexAt(p(), x, y) === 0xffffff) {
          if (x < 12) left++;
          else right++;
        }
    expect(left).toBeGreaterThanOrEqual(2);
    expect(right).toBeGreaterThanOrEqual(2);
  });
});

/** Đếm điểm đặc màu `hex` ở nửa trái (x < 12) và nửa phải. */
function halves(p: Img, hex: number, rows: [number, number] = [0, 23]): [number, number] {
  let left = 0;
  let right = 0;
  for (let y = rows[0]; y <= rows[1]; y++)
    for (let x = 0; x < 24; x++)
      if (solid(p, x, y) && hexAt(p, x, y) === hex) {
        if (x < 12) left++;
        else right++;
      }
  return [left, right];
}
/** Đoạn ngang liền dài nhất của màu `hex` (nét chữ thường có nét ngang dài; nét trừu tượng thì không). */
function longestRun(p: Img, hex: number): number {
  let best = 0;
  for (let y = 0; y < p.h; y++) {
    let run = 0;
    for (let x = 0; x < p.w; x++) {
      run = solid(p, x, y) && hexAt(p, x, y) === hex ? run + 1 : 0;
      best = Math.max(best, run);
    }
  }
  return best;
}
/** Có điểm đặc nào trong ô vuông 8x8 bắt đầu ở (x0, y0) không. */
function anyIn(p: Img, x0: number, y0: number): boolean {
  for (let y = y0; y < y0 + 8; y++)
    for (let x = x0; x < x0 + 8; x++) if (solid(p, x, y)) return true;
  return false;
}

describe("trang bị bộ II Hắc Hổ tự làm (VP-082 / 083 / 085)", () => {
  it("Hắc Hổ Kiếm: cùng hướng chéo; lưỡi thép đen hai mặt, mép viền hổ phách; chuôi DA HỔ (nền vàng có vằn đen)", () => {
    const p = moi("hac_ho_kiem");
    expect([anyIn(p, 16, 0), anyIn(p, 0, 16), anyIn(p, 0, 0), anyIn(p, 16, 16)]).toEqual([
      true,
      true,
      false,
      false,
    ]);
    expect(count(p, 0x8a7c6c)).toBeGreaterThan(12);
    expect(count(p, 0x453b32)).toBeGreaterThan(8);
    expect(count(p, 0xe8a838)).toBeGreaterThanOrEqual(10);
    expect(count(p, 0xc99636, [15, 21])).toBeGreaterThanOrEqual(2);
    expect(count(p, 0x1c1612, [15, 21])).toBeGreaterThanOrEqual(3);
  });
  it("Hổ Hồn Phù: thẻ có HAI TAI HỔ nhô lên ở hai góc trên, ba vết vuốt vàng XIÊN (không có nét ngang dài: không thành chữ)", () => {
    const p = moi("ho_hon_phu");
    const [l, r] = halves(p, 0x6b5a44, [4, 5]);
    expect(l).toBeGreaterThanOrEqual(2);
    expect(r).toBeGreaterThanOrEqual(2);
    // giữa hai tai là khe trống (không phải một thanh ngang)
    expect(solid(p, 12, 5) && hexAt(p, 12, 5) === 0x6b5a44).toBe(false);
    expect(count(p, 0xffd34d)).toBeGreaterThanOrEqual(12);
    expect(longestRun(p, 0xffd34d)).toBeLessThanOrEqual(2);
    // ba vết: hàng 12 có đúng ba cụm vàng rời nhau
    let groups = 0;
    for (let x = 1; x < 24; x++)
      if (hexAt(p, x, 12) === 0xffd34d && hexAt(p, x - 1, 12) !== 0xffd34d) groups++;
    expect(groups).toBe(3);
  });
  it("Hắc Hổ Bào: thân nâu đen (nửa phải tối hơn), cầu vai, vằn hổ phách ở CẢ hai tay áo, gấu nẹp da không có lông trắng", () => {
    const p = moi("hac_ho_bao");
    expect(halves(p, 0x4a3d32)[0]).toBeGreaterThan(halves(p, 0x4a3d32)[1] + 10);
    expect(count(p, 0x7a6450, [3, 6])).toBeGreaterThanOrEqual(4);
    // vằn trên TAY ÁO (cột 0-7 và 16-23, hàng 9-13: ngoài cổ chữ Y và đai)
    const sleeve = (x0: number, x1: number) => {
      let n = 0;
      for (let y = 9; y <= 13; y++)
        for (let x = x0; x <= x1; x++) if (solid(p, x, y) && hexAt(p, x, y) === 0xe8a838) n++;
      return n;
    };
    expect(sleeve(0, 6)).toBeGreaterThanOrEqual(3);
    expect(sleeve(17, 23)).toBeGreaterThanOrEqual(3);
    expect(count(p, 0xe8a838)).toBeGreaterThan(25);
    expect(count(p, 0xffffff)).toBe(0);
  });
});

describe("trang bị bộ III Xích Mãng tự làm (VP-089 / 090 / 091)", () => {
  it("Xích Mãng Kiếm: cùng hướng chéo; lưỡi đỏ hai mặt có vảy sẫm so le, chắn + đầu chuôi vàng", () => {
    const p = moi("xich_mang_kiem");
    expect([anyIn(p, 16, 0), anyIn(p, 0, 16), anyIn(p, 0, 0), anyIn(p, 16, 16)]).toEqual([
      true,
      true,
      false,
      false,
    ]);
    expect(count(p, 0xff8a5a)).toBeGreaterThan(12);
    expect(count(p, 0xc0342a)).toBeGreaterThan(8);
    expect(count(p, 0x781818, [4, 14])).toBeGreaterThanOrEqual(6);
    // vảy sẫm so le trên mặt tối (màu riêng, khác sống kiếm) + vảy sáng trên mặt sáng
    expect(count(p, 0x5a1010, [5, 14])).toBeGreaterThanOrEqual(4);
    expect(count(p, 0xffc9a0, [4, 12])).toBeGreaterThanOrEqual(4);
    expect(count(p, 0xd9a520)).toBeGreaterThanOrEqual(6);
    expect(count(p, 0xffd34d)).toBeGreaterThanOrEqual(4);
  });
  it("Mãng Đảm Phù: thẻ đỏ dải vàng cam, ba hàng vảy gấp khúc đối xứng trái-phải (không thành chữ), không còn vảy xâu ngoài thẻ", () => {
    const p = moi("mang_dam_phu");
    expect(count(p, 0xc0392b)).toBeGreaterThan(30);
    expect(count(p, 0xe8a23a)).toBe(0);
    expect(count(p, 0xd9861e, [7, 7])).toBeGreaterThanOrEqual(9);
    const RUNE = 0xffb23f;
    expect(count(p, RUNE)).toBeGreaterThanOrEqual(24);
    expect(longestRun(p, RUNE)).toBe(1);
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++)
        if (solid(p, x, y) && hexAt(p, x, y) === RUNE)
          expect(hexAt(p, 24 - x, y), `${x},${y}`).toBe(RUNE);
  });
  it("Xích Lân Bào: thân đỏ, VẢY sáng ở nửa trái và vảy sẫm hơn ở nửa phải (theo hướng sáng), gấu vảy vàng xen kẽ", () => {
    const p = moi("xich_lan_bao");
    expect(halves(p, 0xa32a22)[0]).toBeGreaterThan(halves(p, 0xa32a22)[1] + 10);
    expect(halves(p, 0xe0685a, [8, 18])).toEqual([expect.any(Number), 0]);
    expect(halves(p, 0xe0685a, [8, 18])[0]).toBeGreaterThanOrEqual(6);
    expect(halves(p, 0xc0443a, [8, 18])[0]).toBe(0);
    expect(halves(p, 0xc0443a, [8, 18])[1]).toBeGreaterThanOrEqual(6);
    expect(count(p, 0xffd34d, [20, 20])).toBeGreaterThanOrEqual(5);
  });
});

/** Số điểm đặc (kể cả viền) của icon: đo độ "nặng" của hình. */
function mass(p: Img): number {
  let n = 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (solid(p, x, y)) n++;
  return n;
}
const DIAG = [true, true, false, false];
const diag = (p: Img) => [anyIn(p, 16, 0), anyIn(p, 0, 16), anyIn(p, 0, 0), anyIn(p, 16, 16)];

describe("trang bị ba bộ Kim Đan + bộ Nguyên Anh tự làm (kiếm / phù / áo)", () => {
  it.each(["suong_vu_kiem", "huyen_quy_kiem", "hac_giao_kiem", "han_vu_kiem"])(
    "%s: cùng hướng chéo dưới-trái -> trên-phải với bản đang dùng",
    (id) => expect(diag(moi(id))).toEqual(DIAG),
  );
  it("kiếm khác nhau về DÁNG, không chỉ màu: Sương Vũ mảnh nhất trong mọi kiếm tự làm; Huyền Quy bản rộng hơn hẳn Sương Vũ và hơn Lang Nha", () => {
    const m = (id: string) => mass(moi(id));
    for (const id of [
      "lang_nha_kiem",
      "hac_ho_kiem",
      "xich_mang_kiem",
      "huyen_quy_kiem",
      "hac_giao_kiem",
      "han_vu_kiem",
    ])
      expect(m("suong_vu_kiem"), id).toBeLessThan(m(id) - 15);
    expect(m("huyen_quy_kiem")).toBeGreaterThan(m("suong_vu_kiem") + 25);
    expect(m("huyen_quy_kiem")).toBeGreaterThan(m("lang_nha_kiem"));
  });
  it("Sương Vũ Kiếm: khuyên bạc tròn có lỗ ở chắn kiếm, hạt sương trắng trên lưỡi", () => {
    const p = moi("suong_vu_kiem");
    expect(count(p, 0xb4cfd9)).toBeGreaterThanOrEqual(8);
    expect(hexAt(p, 9, 15)).toBe(0x2c4a5a);
    expect(count(p, 0xffffff, [3, 11])).toBeGreaterThanOrEqual(4);
  });
  it("Huyền Quy Kiếm: ô mai sáng / sẫm xen kẽ trên lưỡi, hai đinh vàng lục ở chắn", () => {
    const p = moi("huyen_quy_kiem");
    expect(count(p, 0xa9b88c, [4, 13])).toBeGreaterThanOrEqual(3);
    expect(count(p, 0xc9d36a, [11, 19])).toBeGreaterThanOrEqual(6);
  });
  it("Hắc Giao Kiếm: BA vây trên sống lưng (ba chóp lam rời nhau), mép dưới ánh lam", () => {
    const p = moi("hac_giao_kiem");
    for (const [x, y] of [
      [9, 8],
      [12, 5],
      [15, 2],
    ] as const)
      expect(hexAt(p, x, y), `${x},${y}`).toBe(0x6fc3e6);
    expect(halves(p, 0x6fc3e6, [7, 13])[1]).toBeGreaterThanOrEqual(4);
  });
  it("Hàn Vũ Kiếm: hai nhũ băng rủ DƯỚI lưỡi, hạt châu trắng ở chắn", () => {
    const p = moi("han_vu_kiem");
    expect(count(p, 0xcfeeff, [9, 16])).toBeGreaterThanOrEqual(6);
    expect(hexAt(p, 9, 15)).toBe(0xffffff);
    expect(hexAt(p, 9, 14)).toBe(0xffffff);
  });

  it("Hồ Tâm Phù: tinh thể hình thoi RỖNG đối xứng (không thành chữ), dưới chân là chóp đuôi trắng RỘNG TRÊN NHỌN DƯỚI (không phải đáy tròn của lọ đan)", () => {
    const p = moi("ho_tam_phu");
    const R = 0xeaf6fa;
    expect(count(p, R, [9, 16])).toBeGreaterThanOrEqual(12);
    expect(longestRun(p, R)).toBeLessThanOrEqual(2);
    for (let y = 9; y <= 16; y++)
      for (let x = 9; x <= 15; x++)
        if (hexAt(p, x, y) === R) expect(hexAt(p, 24 - x, y), `${x},${y}`).toBe(R);
    expect(hexAt(p, 12, 10)).not.toBe(R);
    expect(count(p, 0xffffff, [18, 21])).toBeGreaterThanOrEqual(10);
    expect(count(p, 0xffffff, [18, 18])).toBeGreaterThanOrEqual(4);
    expect(count(p, 0xffffff, [21, 21])).toBe(1);
  });
  it("Quy Tức Phù: CON RÙA nhìn từ trên (mai có MỘT ô mai giữa sáng viền khe tối, đầu nhú trên mai, đuôi dưới mai, bốn chân hai bên); không còn khe chữ thập chia bốn (đọc ra cỏ bốn lá)", () => {
    const p = moi("quy_tuc_phu");
    const R = 0xc9d36a;
    const KHE = 0x4b5840;
    const O = 0xf0f6c0;
    const DA = 0x8fb85a;
    // ô mai giữa: khối sáng 3x2 liền, bao kín bởi khe tối (mọi láng giềng 8 hướng của ô sáng là khe hoặc ô sáng)
    expect(count(p, O)).toBe(6);
    for (let y = 12; y <= 13; y++)
      for (let x = 11; x <= 13; x++) {
        expect(hexAt(p, x, y), `ô ${x},${y}`).toBe(O);
        for (const [dx, dy] of [
          [-1, -1],
          [0, -1],
          [1, -1],
          [-1, 0],
          [1, 0],
          [-1, 1],
          [0, 1],
          [1, 1],
        ])
          expect([O, KHE], `quanh ${x},${y}`).toContain(hexAt(p, x + dx!, y + dy!));
      }
    // vành mai bao ngoài khe, cả hai nửa
    const [l, r] = halves(p, R, [10, 15]);
    expect(l).toBeGreaterThanOrEqual(5);
    expect(r).toBeGreaterThanOrEqual(5);
    // KHÔNG còn khe chữ thập: tâm mai (12, 12) không phải khe, khe không chạy suốt cột 12 lẫn suốt hàng 12
    expect(hexAt(p, 12, 12)).not.toBe(KHE);
    // đầu ở trên mai (hàng 8-9), đuôi ngay dưới mai (12, 16), bốn chân: hai trái hai phải, hai trên hai dưới
    expect(count(p, DA, [8, 9])).toBeGreaterThanOrEqual(5);
    expect(hexAt(p, 12, 16)).toBe(DA);
    expect(halves(p, DA, [10, 10])).toEqual([1, 1]);
    expect(halves(p, DA, [15, 15])).toEqual([1, 1]);
    // đầu hẹp hơn mai
    expect(count(p, DA, [9, 9])).toBeLessThan(count(p, R, [10, 10]) + count(p, 0xe6ee9a, [10, 10]));
  });
  it("Giao Long Phù: hai sừng NẰM TRONG thẻ ngay trên đầu giao (không chĩa ra ngoài góc thẻ), thân giao gấp khúc (mỗi hàng một điểm), hạt treo là giọt huyết đỏ; dây KHÔNG đỏ", () => {
    const p = moi("giao_long_phu");
    const R = 0x6fc3e6;
    for (const x of [10, 14]) {
      expect(hexAt(p, x, 9), `sừng ${x}`).toBe(R);
      expect(hexAt(p, x, 8), `mũi sừng ${x}`).toBe(0xbfe8f4);
    }
    // phía trên thẻ (hàng 0..3, ngoài dây + nút) không có gì: không còn hai "cánh tay"
    for (let y = 0; y <= 3; y++)
      for (let x = 0; x < 24; x++)
        if (x < 10 || x > 14) expect(solid(p, x, y), `${x},${y}`).toBe(false);
    for (let y = 11; y <= 16; y++) {
      let n = 0;
      for (let x = 9; x <= 15; x++) if (hexAt(p, x, y) === R) n++;
      expect(n, `hàng ${y}`).toBe(1);
    }
    expect(count(p, 0xd9433b, [18, 18])).toBeGreaterThanOrEqual(2);
    expect(count(p, 0xd9433b, [0, 17])).toBe(0);
    expect(count(p, 0xb3261e)).toBe(0);
  });
  it("Phong Nha Phù: ba chữ V ngược vàng xếp tầng đối xứng, HAI lông vũ trắng treo choãi DƯỚI CHÂN (không còn cài hai bên thẻ)", () => {
    const p = moi("phong_nha_phu");
    const R = 0xe8c25a;
    for (const y of [9, 12, 15]) expect(hexAt(p, 12, y), `đỉnh ${y}`).toBe(R);
    for (let y = 9; y <= 17; y++)
      for (let x = 9; x <= 15; x++)
        if (hexAt(p, x, y) === R) expect(hexAt(p, 24 - x, y), `${x},${y}`).toBe(R);
    expect(longestRun(p, R)).toBe(1);
    expect(count(p, 0xe6e9ee, [0, 18])).toBe(0);
    const [l, r] = halves(p, 0xe6e9ee, [19, 21]);
    expect(l).toBeGreaterThanOrEqual(5);
    expect(r).toBeGreaterThanOrEqual(5);
    // choãi ra: hàng dưới cùng của lông nằm xa trục hơn hàng trên cùng
    const xa = (y: number) => {
      let m = 0;
      for (let x = 0; x < 24; x++)
        if (hexAt(p, x, y) === 0xe6e9ee) m = Math.max(m, Math.abs(x - 12));
      return m;
    };
    expect(xa(21)).toBeGreaterThan(xa(19));
  });

  it("KHUNG CHUNG của tám phù trang bị (bảy phù bộ I-VIII + Phù Hồn Thiên Lang): thẻ RỘNG (hàng giữa đặc >= 13 px, bản đầu 8 px đọc ra đèn lồng / lọ đan), đầu thẻ có DẢI NGANG khác màu thân, hai bên thẻ không có gì chìa ra", () => {
    for (const id of [
      "lang_nha_phu",
      "ho_hon_phu",
      "mang_dam_phu",
      "ho_tam_phu",
      "quy_tuc_phu",
      "giao_long_phu",
      "phong_nha_phu",
      "phu_hon_thien_lang",
    ]) {
      const p = moi(id);
      let w = 0;
      for (let x = 0; x < 24; x++) if (solid(p, x, 12)) w++;
      expect(w, `${id}: bề rộng`).toBeGreaterThanOrEqual(13);
      // dải ngang: hàng 7 (cột 8..16) một màu, khác màu thân ở hàng 8
      const band = hexAt(p, 8, 7);
      for (let x = 8; x <= 16; x++) expect(hexAt(p, x, 7), `${id}: dải ${x}`).toBe(band);
      expect(hexAt(p, 7, 8), `${id}: thân`).not.toBe(band);
      for (let y = 6; y <= 17; y++)
        for (const x of [0, 1, 2, 3, 4, 20, 21, 22, 23])
          expect(solid(p, x, y), `${id}: ${x},${y}`).toBe(false);
    }
  });

  it("Sương Hồ Bào: cổ lông trắng quanh vai (hàng 4-6, cả hai bên), cổ tay lông, không gấu lông (khác Thố Nhung Bào)", () => {
    const p = moi("suong_ho_bao");
    const [l, r] = halves(p, 0xffffff, [4, 6]);
    expect(l).toBeGreaterThanOrEqual(3);
    expect(r).toBeGreaterThanOrEqual(3);
    expect(count(p, 0xffffff, [12, 16])).toBeGreaterThanOrEqual(6);
    expect(count(p, 0xffffff, [19, 20])).toBe(0);
  });
  it("Quy Giáp Bào: hai cầu vai mai + ba tấm mai ở vạt, tấm bên phải tối hơn bên trái", () => {
    const p = moi("quy_giap_bao");
    expect(halves(p, 0x7f9068, [4, 6])[0]).toBeGreaterThanOrEqual(3);
    expect(halves(p, 0x637051, [4, 6])[1]).toBeGreaterThanOrEqual(3);
    expect(count(p, 0x7f9068, [15, 18]) + count(p, 0x637051, [15, 18])).toBeGreaterThanOrEqual(6);
    expect(count(p, 0x2f3a28, [17, 20])).toBeGreaterThanOrEqual(12);
  });
  it("Giao Lân Bào: vảy lam sáng bên trái / sẫm bên phải, gấu LƯỢN SÓNG (lam ở cả hai hàng 19 và 20)", () => {
    const p = moi("giao_lan_bao");
    expect(halves(p, 0x5aa6cc, [9, 18])).toEqual([expect.any(Number), 0]);
    expect(halves(p, 0x5aa6cc, [9, 18])[0]).toBeGreaterThanOrEqual(6);
    expect(halves(p, 0x3f7ea8, [9, 18])[1]).toBeGreaterThanOrEqual(6);
    expect(count(p, 0x6fc3e6, [19, 19])).toBeGreaterThanOrEqual(4);
    expect(count(p, 0x6fc3e6, [20, 20])).toBeGreaterThanOrEqual(4);
  });
  it("Hàn Lang Bào: khăn lông phủ KÍN hai vai (hàng 4-5 gần như liền từ trái sang phải), khuy xương ngà dọc vạt, gấu lông", () => {
    const p = moi("han_lang_bao");
    const fur = (x: number, y: number) =>
      [0xffffff, 0xe2e8f0, 0xb8c4d2].includes(hexAt(p, x, y)) && solid(p, x, y);
    let n = 0;
    for (let x = 5; x <= 18; x++) if (fur(x, 4)) n++;
    expect(n).toBeGreaterThanOrEqual(13);
    expect(count(p, 0xf6f0e2, [15, 17])).toBeGreaterThanOrEqual(4);
    expect(count(p, 0xffffff, [19, 20])).toBeGreaterThanOrEqual(6);
  });
});

/** Cột đặc xa nhất bên phải / bên trái của hình (kể cả viền). */
function extentX(p: Img): [number, number] {
  let lo = p.w;
  let hi = -1;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++)
      if (solid(p, x, y)) {
        lo = Math.min(lo, x);
        hi = Math.max(hi, x);
      }
  return [lo, hi];
}
const BOOTS = [
  "ho_bo_ngoa",
  "mang_hanh_ngoa",
  "suong_van_ngoa",
  "giao_anh_ngoa",
  "tuyet_hanh_ngoa",
] as const;

describe("hài tự làm (năm đôi tới Nguyên Anh): cùng dáng nghiêng mũi hướng phải, mỗi đôi một điểm nhận diện", () => {
  it.each(BOOTS)(
    "%s: ống đứng bên TRÁI, mũi hài bên PHẢI ở nửa dưới (như bản đang dùng); góc trên-phải trống",
    (id) => {
      const p = moi(id);
      expect(anyIn(p, 6, 2)).toBe(true);
      expect(anyIn(p, 15, 13)).toBe(true);
      // mũi hài vươn tới cột 20 trở đi ở nửa dưới; phía sau gót (cột 0-3) không có gì
      let toe = false;
      for (let y = 13; y <= 20; y++) {
        for (let x = 20; x < 24; x++) toe ||= solid(p, x, y);
        for (let x = 0; x <= 3; x++) expect(solid(p, x, y), `sau gót ${x},${y}`).toBe(false);
      }
      expect(toe).toBe(true);
      for (let y = 0; y < 11; y++)
        for (let x = 17; x < 24; x++) expect(solid(p, x, y), `${x},${y}`).toBe(false);
    },
  );
  it("năm đôi là năm hình KHÁC nhau cả khi bỏ màu (so mặt nạ điểm đặc): không chỉ đổi bảng màu", () => {
    const mask = (id: string) => {
      const p = moi(id);
      let m = "";
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) m += solid(p, x, y) ? "1" : "0";
      return m;
    };
    expect(new Set(BOOTS.map(mask)).size).toBe(BOOTS.length);
    // bản đang dùng thì năm đôi CÙNG một mặt nạ (chỉ đổi màu): đó là điều nhóm này sửa
    const old = (id: string) => {
      const p = cu(id);
      let m = "";
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) m += solid(p, x, y) ? "1" : "0";
      return m;
    };
    expect(new Set(BOOTS.map(old)).size).toBe(1);
  });
  it("Hổ Bộ Ngoa: vằn đen trên ống (ba vằn rời theo chiều dọc) và trên bàn", () => {
    const p = moi("ho_bo_ngoa");
    for (const y of [7, 10, 13])
      expect(count(p, 0x241e20, [y, y + 1]), `vằn ${y}`).toBeGreaterThanOrEqual(3);
    expect(count(p, 0x241e20, [9, 9])).toBe(0);
    expect(count(p, 0x241e20, [15, 17])).toBeGreaterThanOrEqual(3);
  });
  it("Mãng Hành Ngoa: mũi NHỌN vươn xa hơn mọi đôi khác, vảy sáng phủ ống + bàn, nẹp vàng ở miệng", () => {
    const p = moi("mang_hanh_ngoa");
    for (const id of BOOTS)
      if (id !== "mang_hanh_ngoa") expect(extentX(p)[1], id).toBeGreaterThan(extentX(moi(id))[1]);
    expect(count(p, 0x86b46a, [6, 13])).toBeGreaterThanOrEqual(6);
    expect(count(p, 0x86b46a, [15, 17])).toBeGreaterThanOrEqual(5);
    expect(count(p, 0xffd34d, [3, 3])).toBeGreaterThanOrEqual(6);
  });
  it("Sương Vân Ngoa: thân lam sương ĐẬM hơn hẳn lông + mây trắng (bản đầu 0xa9c6d8 chìm trên ô túi sáng)", () => {
    const p = moi("suong_van_ngoa");
    expect(count(p, 0x7fa6c6)).toBeGreaterThanOrEqual(30);
    // thân bản đầu không còn là màu thân (chỉ còn vài chấm bóng dưới dải mây)
    expect(count(p, 0xa9c6d8, [0, 19])).toBe(0);
    const lum = (h: number) => ((h >> 16) & 255) * 0.3 + ((h >> 8) & 255) * 0.59 + (h & 255) * 0.11;
    expect(255 - lum(0x7fa6c6)).toBeGreaterThanOrEqual(90);
  });
  it("Sương Vân Ngoa: miệng hài lông xù (mép trên so le hai hàng), đế là dải mây trắng dày hai hàng có mép dưới lượn", () => {
    const p = moi("suong_van_ngoa");
    expect(count(p, 0xffffff, [2, 2])).toBeGreaterThanOrEqual(4);
    expect(count(p, 0xffffff, [3, 3])).toBeGreaterThanOrEqual(8);
    expect(count(p, 0xffffff, [19, 19])).toBeGreaterThanOrEqual(12);
    expect(count(p, 0xffffff, [21, 21])).toBe(4);
  });
  it("Giao Ảnh Ngoa: HAI vây lam chĩa ra SAU gót (vươn sang trái hơn mọi đôi khác), vảy lam thưa", () => {
    const p = moi("giao_anh_ngoa");
    for (const id of BOOTS)
      if (id !== "giao_anh_ngoa") expect(extentX(p)[0], id).toBeLessThan(extentX(moi(id))[0]);
    let fin = 0;
    for (let y = 5; y <= 16; y++)
      for (let x = 0; x < 8; x++) if (hexAt(p, x, y) === 0x6fc3e6 && solid(p, x, y)) fin++;
    expect(fin).toBeGreaterThanOrEqual(5);
    // hai vây rời nhau: hàng 11 phía sau gót không có lam
    for (let x = 0; x < 7; x++)
      expect(hexAt(p, x, 11) === 0x6fc3e6 && solid(p, x, 11), `${x}`).toBe(false);
  });
  it("Tuyết Hành Ngoa: miệng hài lông DÀY (ba hàng, rộng hơn ống), ba nút dây buộc lam sẫm, ba đinh băng dưới đế", () => {
    const p = moi("tuyet_hanh_ngoa");
    expect(count(p, 0xffffff, [2, 3])).toBeGreaterThanOrEqual(16);
    for (const y of [7, 10, 13])
      expect(count(p, 0x2f5f9a, [y, y + 1]), `dây ${y}`).toBeGreaterThanOrEqual(4);
    expect(count(p, 0xeaf6ff, [20, 20])).toBe(3);
  });
});

const KEEP_SHAPE = [
  ["tho_nguyet_boi", 0x3a3626],
  ["mang_tinh_boi", 0x16240f],
  ["suong_linh_boi", 0x1c2e38],
  ["giao_chau_boi", 0x0c141c],
  ["han_tinh_boi", 0x1c3048],
  ["ho_than_an", 0x1a2634],
  ["hap_linh_chau", 0x1e1838],
  ["xich_diem_an", 0x3a0c0c],
  ["han_bang_an", 0x1c3048],
  ["dinh_tam_chung", 0x33260c],
  ["phong_hanh_boi", 0x16302a],
] as const;
/** Bốn lá phù VẼ LẠI biểu tượng giữa thẻ theo tên (A quyết 06/12: hai cặp vốn trùng hình ở bản đang dùng phải khác nhau). */
const PHU_VE_LAI = [
  "phu_hoa_dan",
  "phu_hoa_cuonghuyet",
  "phu_kim_phicham",
  "phu_kim_toagia",
] as const;
/** Năm lá phù còn lại: giữ nguyên hình đang dùng (lá bùa giấy + hình hệ + chấm bậc). */
const KEEP_PHU = [
  ["phu_hoa_lieutiem", 0x3a2c12],
  ["phu_loi_loino", 0x3a2c12],
  ["phu_hoa_tammoi", 0x3a2c12],
  ["phu_moc_kimlan", 0x3a2c12],
  ["phu_tho_tocphong", 0x3a2c12],
] as const;
/** Mười sáu nguyên liệu đã có dáng riêng: giữ dáng của hình đang dùng (ba món sơ sài lông thỏ / nanh sói / da hổ vẽ mới, có ca riêng). */
const KEEP_NL = [
  ["vay_mang", 0x3a0c0c],
  ["suong_mao", 0x1c2e38],
  ["quy_giap", 0x1a2116],
  ["doc_nang", 0x1e1030],
  ["giao_lan", 0x0c141c],
  ["han_lang_mao", 0x1c2a44],
  ["phong_nha_vu", 0x23262c],
  ["tuong_cot", 0x3a3226],
  ["doc_tuoc_nang", 0x16240f],
  ["thien_han_chau", 0x0e2248],
  ["bi_lang_hoang", 0x2a2018],
  ["nanh_nguyet", 0x23262c],
  ["cot_lang_vuong", 0x2a2a1c],
  ["hon_tinh_thien_lang", 0x12302c],
  ["manh_ao_liet_duong", 0x3a0c0c],
  ["manh_so_tran", 0x3a2c12],
] as const;
/** Bộ Thiên Lang (Hóa Thần): áo giữ dáng riêng của hình đang dùng (kiếm + phù vẽ lại, có ca riêng). */
const KEEP_TL = [["bao_huyet_nguyet", 0x2a0f0c]] as const;
/** Mã MỚI do Dev I cấp (VP-172 trở đi; chưa có thẻ ở `duyet.json`): manifest phải khai `doi_tuong` + `nhom` + `hien_tai`. */
const MA_MOI = CASES.filter(([, ma]) => Number(ma.slice(3)) >= 172);
/** Mã mới GIỮ dáng: nguyên liệu + vật phẩm cốt truyện đợt 2 (VP-172..201) và trang bị đợt 2 (VP-202..223); ba món khắc lại hình (nét cũ đọc ra chữ) và hai món sửa theo nit của B ở #1884 (tàn ảnh, vết kiếm chém) có ca riêng. */
const KHAC_LAI = [
  "am_binh_lenh",
  "phu_cot_long",
  "huyet_anh_ngoa",
  "tan_anh_phach",
  "manh_tan_bia_kiem_trach",
];
const KEEP_NL2 = MA_MOI.filter(
  ([id, ma]) => !KHAC_LAI.includes(id) && Number(ma.slice(3)) <= 223,
).map(([id, , ink]) => [id, ink] as const);
const NL2 = MA_MOI.filter(([, ma]) => Number(ma.slice(3)) <= 201);
const TB2 = MA_MOI.filter(([, ma]) => Number(ma.slice(3)) >= 202 && Number(ma.slice(3)) <= 223);
/** Kinh quyển đợt 4 (Luyện Hư -> Độ Kiếp; mã mới VP-224..236): cùng khung sách khâu chỉ, các ca kinh quyển chung tự áp qua `SACH`. */
const KQ4 = MA_MOI.filter(([, ma]) => Number(ma.slice(3)) >= 224 && Number(ma.slice(3)) <= 236);
/** Kinh quyển đợt 5 (sách của chiêu thêm sau đợt 4: Luyện Khí hệ Phong / Băng, Trúc Cơ hệ Băng; mã mới VP-237..242): cùng khung, cùng bảng `KINH_QUYEN_2_TU_LAM`. */
const KQ5 = MA_MOI.filter(([, ma]) => Number(ma.slice(3)) >= 237 && Number(ma.slice(3)) <= 242);
/** Kinh quyển đợt 6 (sách của chiêu thêm sau đợt 5: Phong / Băng cao cảnh; mã mới VP-258..260): cùng khung, cùng bảng `KINH_QUYEN_2_TU_LAM`. */
const KQ6 = MA_MOI.filter(([, ma]) => Number(ma.slice(3)) >= 258 && Number(ma.slice(3)) <= 260);
/** Kinh quyển đợt 7 (sách của chiêu lấp ô hệ mỏng reqRealm 5-6 #2039; mã mới VP-261..264): cùng khung sách khâu chỉ, bìa màu theo hệ, dấu sinh từ id. */
const KQ7 = MA_MOI.filter(([, ma]) => Number(ma.slice(3)) >= 261 && Number(ma.slice(3)) <= 264);
/** Kinh quyển đợt 8 (sách của chiêu lấp ô hệ mỏng kim r6 / mộc r5-6 / lôi r6 #2039; mã mới VP-265..268): cùng khung sách khâu chỉ, bìa màu theo hệ, dấu sinh từ id. */
const KQ8 = MA_MOI.filter(([, ma]) => Number(ma.slice(3)) >= 265 && Number(ma.slice(3)) <= 268);
/** Kinh quyển đợt 9 (hai chiêu vô sắc none r5/r6 lấp ô ZERO #2039; mã mới VP-269..270): cùng khung sách khâu chỉ, bìa màu xám theo hệ none, dấu sinh từ id. */
const KQ9 = MA_MOI.filter(([, ma]) => Number(ma.slice(3)) >= 269 && Number(ma.slice(3)) <= 270);
/** Đan dược + phù đợt 3 (món thêm sau lần duyệt 14/12; mã mới VP-243..257): giữ dáng + khối + viền; tám phù hệ có dải đầu + dấu riêng, hai đan bậc trên có đai kim, Lôi Âm Đan có tia sét. Kinh quyển đợt 6 (VP-258..260) cũng mã >= 243 nhưng KHÔNG thuộc đợt này nên giới hạn trên ở 257. */
const DP3 = MA_MOI.filter(([, ma]) => Number(ma.slice(3)) >= 243 && Number(ma.slice(3)) <= 257);
const KEEP_ALL = [...KEEP_SHAPE, ...KEEP_PHU, ...KEEP_NL, ...KEEP_TL, ...KEEP_NL2] as const;

/** Món SÁNG MÀU bị nhạt trên ô túi thật (B soi ảnh thật ở #1868): vùng bên trong thân được tối đi một nấc (cùng luật với `MAT_TOI_TU_LAM` của `gen-assets.mjs`). */
const MAT_TOI: Record<string, (x: number, y: number) => boolean> = {
  tho_nguyet_boi: (_x, y) => y >= 12,
  ho_than_an: (x, y) => x >= 12 || y >= 15,
};

/** Kinh quyển tự làm: mọi dòng của `CASES` có viền màu bìa da sách (cùng bảng `KINH_QUYEN_TU_LAM` của `gen-assets.mjs`; KHÔNG lọc theo tiền tố `kinh_`: Kinh Chỉ Đan là đan dược). */
const SACH = CASES.filter(([, , ink]) => ink === 0x241a12);
const KINH_QUYEN = SACH.map(([id]) => id);
const CHI = [0xe8dcb8, 0xb8a888];
const RUOT = [0xd8ceb0, 0xa89c7c];

describe("kinh quyển tự làm: một khung SÁCH KHÂU CHỈ chung, giữ bìa + dấu riêng từng quyển", () => {
  it("bảng trong test khớp bảng `KINH_QUYEN_TU_LAM` của mã vẽ (cùng id, cùng mã, cùng thứ tự)", () => {
    const m = /const KINH_QUYEN_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT)![1]!;
    const rows = [...m.matchAll(/^\s+(kinh_\w+): "(VP-\d+)"/gm)].map((x) => [x[1], x[2]]);
    expect(rows.length).toBe(93);
    // đợt 4 (mã mới, có tên) ở bảng riêng `KINH_QUYEN_2_TU_LAM`: hai bảng nối lại = mọi dòng viền bìa da sách của `CASES`
    const m2 = /const KINH_QUYEN_2_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT)![1]!;
    const rows2 = [...m2.matchAll(/^\s+(kinh_\w+): \["(VP-\d+)", "([^"]+)"\]/gm)].map((x) => [
      x[1],
      x[2],
    ]);
    expect(rows2.length).toBe(41);
    expect([...rows, ...rows2]).toEqual(SACH.map(([id, ma]) => [id, ma]));
  });
  it("đợt 4: đủ 13 quyển Luyện Hư -> Độ Kiếp, mã liền nhau VP-224..236, tên sách ở trang duyệt không trùng và đúng `bookName` của chiêu", () => {
    expect(KQ4.map(([, ma]) => ma)).toEqual(Array.from({ length: 13 }, (_, i) => `VP-${224 + i}`));
    expect(KQ4.every(([id, , ink]) => id.startsWith("kinh_") && ink === 0x241a12)).toBe(true);
    const mf = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string }>;
    };
    expect(new Set(KQ4.map(([, ma]) => mf.ma[ma]!.doi_tuong)).size).toBe(13);
    for (const [id, ma] of KQ4) {
      const skill = LEARNABLE_SKILLS.find((s) => `kinh_${s.id}` === id);
      expect(skill, id).toBeDefined();
      expect(mf.ma[ma]!.doi_tuong, id).toBe(skill!.bookName);
    }
  });
  it("đợt 11: đủ 6 quyển Phong / Băng thêm sau, tên sách ở trang duyệt đúng `bookName` của chiêu", () => {
    const mf = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string }>;
    };
    const kq = SACH.filter(([, ma]) => Number(ma.slice(3)) >= 308);
    expect(kq).toHaveLength(6);
    for (const [id, ma] of kq)
      expect(mf.ma[ma]!.doi_tuong, id).toBe(
        LEARNABLE_SKILLS.find((s) => `kinh_${s.id}` === id)?.bookName,
      );
  });
  it("đợt 5: đủ 6 quyển mới (Luyện Khí hệ Phong / Băng, Trúc Cơ hệ Băng), mã liền nhau VP-237..242, tên sách ở trang duyệt không trùng và đúng `bookName` của chiêu", () => {
    expect(KQ5.map(([, ma]) => ma)).toEqual(Array.from({ length: 6 }, (_, i) => `VP-${237 + i}`));
    expect(KQ5.every(([id, , ink]) => id.startsWith("kinh_") && ink === 0x241a12)).toBe(true);
    const mf = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string }>;
    };
    expect(new Set(KQ5.map(([, ma]) => mf.ma[ma]!.doi_tuong)).size).toBe(6);
    for (const [id, ma] of KQ5) {
      const skill = LEARNABLE_SKILLS.find((s) => `kinh_${s.id}` === id);
      expect(skill, id).toBeDefined();
      expect(mf.ma[ma]!.doi_tuong, id).toBe(skill!.bookName);
    }
  });
  it("đợt 6: đủ 3 quyển mới (Phong / Băng cao cảnh), mã liền nhau VP-258..260, tên sách ở trang duyệt không trùng và đúng `bookName` của chiêu", () => {
    expect(KQ6.map(([, ma]) => ma)).toEqual(Array.from({ length: 3 }, (_, i) => `VP-${258 + i}`));
    expect(KQ6.every(([id, , ink]) => id.startsWith("kinh_") && ink === 0x241a12)).toBe(true);
    const mf = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string }>;
    };
    expect(new Set(KQ6.map(([, ma]) => mf.ma[ma]!.doi_tuong)).size).toBe(3);
    for (const [id, ma] of KQ6) {
      const skill = LEARNABLE_SKILLS.find((s) => `kinh_${s.id}` === id);
      expect(skill, id).toBeDefined();
      expect(mf.ma[ma]!.doi_tuong, id).toBe(skill!.bookName);
    }
  });
  it("đợt 7: đủ 4 quyển mới (lấp ô hệ mỏng am / lôi / hoa / thổ), mã liền nhau VP-261..264, tên sách ở trang duyệt không trùng và đúng `bookName` của chiêu", () => {
    expect(KQ7.map(([, ma]) => ma)).toEqual(Array.from({ length: 4 }, (_, i) => `VP-${261 + i}`));
    expect(KQ7.every(([id, , ink]) => id.startsWith("kinh_") && ink === 0x241a12)).toBe(true);
    const mf = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string }>;
    };
    expect(new Set(KQ7.map(([, ma]) => mf.ma[ma]!.doi_tuong)).size).toBe(4);
    for (const [id, ma] of KQ7) {
      const skill = LEARNABLE_SKILLS.find((s) => `kinh_${s.id}` === id);
      expect(skill, id).toBeDefined();
      expect(mf.ma[ma]!.doi_tuong, id).toBe(skill!.bookName);
    }
  });
  it("đợt 8: đủ 4 quyển mới (lấp ô hệ mỏng kim r6 / mộc r5-6 / lôi r6), mã liền nhau VP-265..268, tên sách ở trang duyệt không trùng và đúng `bookName` của chiêu", () => {
    expect(KQ8.map(([, ma]) => ma)).toEqual(Array.from({ length: 4 }, (_, i) => `VP-${265 + i}`));
    expect(KQ8.every(([id, , ink]) => id.startsWith("kinh_") && ink === 0x241a12)).toBe(true);
    const mf = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string }>;
    };
    expect(new Set(KQ8.map(([, ma]) => mf.ma[ma]!.doi_tuong)).size).toBe(4);
    for (const [id, ma] of KQ8) {
      const skill = LEARNABLE_SKILLS.find((s) => `kinh_${s.id}` === id);
      expect(skill, id).toBeDefined();
      expect(mf.ma[ma]!.doi_tuong, id).toBe(skill!.bookName);
    }
  });
  it("đợt 9: đủ 2 quyển mới (lấp hai ô vô sắc none r5/r6), mã liền nhau VP-269..270, tên sách ở trang duyệt không trùng và đúng `bookName` của chiêu", () => {
    expect(KQ9.map(([, ma]) => ma)).toEqual(Array.from({ length: 2 }, (_, i) => `VP-${269 + i}`));
    expect(KQ9.every(([id, , ink]) => id.startsWith("kinh_") && ink === 0x241a12)).toBe(true);
    const mf = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string }>;
    };
    expect(new Set(KQ9.map(([, ma]) => mf.ma[ma]!.doi_tuong)).size).toBe(2);
    for (const [id, ma] of KQ9) {
      const skill = LEARNABLE_SKILLS.find((s) => `kinh_${s.id}` === id);
      expect(skill, id).toBeDefined();
      expect(mf.ma[ma]!.doi_tuong, id).toBe(skill!.bookName);
    }
  });
  it.each(KINH_QUYEN)(
    "%s: bìa + DẤU giữa bìa giữ đúng từng điểm của hình đang dùng (vùng trong bìa, cột 8..17 hàng 6..18)",
    (id) => {
      const p = moi(id);
      const c = cu(id);
      let n = 0;
      for (let y = 6; y <= 18; y++)
        for (let x = 8; x <= 17; x++) {
          // Băng Cơ Ngọc Cốt: dấu của hình đang dùng đọc ra chữ W / Y nên ô dấu (cột 8..15, hàng 10..16) được khắc lại (ca riêng bên dưới); phần còn lại của bìa vẫn giữ
          if (!(id === "kinh_bang_co_ngoc_cot" && x <= 15 && y >= 10 && y <= 16))
            expect(hexAt(p, x, y), `${x},${y}`).toBe(hexAt(c, x, y));
          n++;
        }
      expect(n).toBe(130);
      // có dấu thật (không phải bìa trơn): vùng dấu có từ hai màu trở lên
      const set = new Set<number>();
      for (let y = 9; y <= 17; y++) for (let x = 8; x <= 16; x++) set.add(hexAt(p, x, y));
      expect(set.size).toBeGreaterThanOrEqual(2);
    },
  );
  it("Băng Cơ Ngọc Cốt (VP-240): dấu đọc ra chữ W / Y của hình đang dùng được thay bằng viên ngọc cắt giác ĐỐI XỨNG trái-phải và trên-dưới (49 ô, 21 nét), khác dấu cũ", () => {
    const p = moi("kinh_bang_co_ngoc_cot");
    const c = cu("kinh_bang_co_ngoc_cot");
    const NET = 0xe2f4ff;
    let net = 0;
    let khac = 0;
    for (let r = 0; r < 7; r++)
      for (let k = 0; k < 7; k++) {
        const v = hexAt(p, 9 + k, 10 + r);
        expect([NET, 0x8ec8e6], `${9 + k},${10 + r}`).toContain(v);
        expect(v, `gương ngang ${k},${r}`).toBe(hexAt(p, 15 - k, 10 + r));
        expect(v, `gương dọc ${k},${r}`).toBe(hexAt(p, 9 + k, 16 - r));
        if (v === NET) net++;
        if (v !== hexAt(c, 9 + k, 10 + r)) khac++;
      }
    expect(net).toBe(21);
    expect(khac).toBeGreaterThanOrEqual(10);
    // cột 8 (sát đường chỉ) của ô dấu là bìa trơn: nét cũ ở đó đã xoá
    for (let y = 10; y <= 16; y++) expect(hexAt(p, 8, y)).toBe(0x8ec8e6);
  });
  it.each(KINH_QUYEN)(
    "%s: gáy khâu chỉ (đường chỉ dọc kín cột 7 hàng 5..19, đúng BỐN mũi chỉ ở cột 6, mép gáy cột 5 không có chỉ), ruột giấy ló kín đáy bìa (hàng 20)",
    (id) => {
      const p = moi(id);
      for (let y = 5; y <= 19; y++) expect(CHI, `chỉ dọc ${y}`).toContain(hexAt(p, 7, y));
      let mui = 0;
      for (let y = 2; y <= 21; y++) {
        if (CHI.includes(hexAt(p, 6, y))) mui++;
        expect(CHI, `mép gáy ${y}`).not.toContain(hexAt(p, 5, y));
      }
      expect(mui).toBe(4);
      for (let x = 8; x <= 18; x++) expect(RUOT, `ruột ${x}`).toContain(hexAt(p, x, 20));
      // bản đang dùng không có chỉ khâu
      for (let y = 5; y <= 19; y++) expect(CHI).not.toContain(hexAt(cu(id), 7, y));
    },
  );
  it("mọi quyển cùng MỘT dáng sách (mặt nạ trùng nhau) nhưng không quyển nào trùng hình quyển nào", () => {
    const mask = (id: string) => {
      const p = moi(id);
      let s = "";
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) s += solid(p, x, y) ? "1" : "0";
      return s;
    };
    expect(new Set(KINH_QUYEN.map(mask)).size).toBe(1);
    expect(new Set(KINH_QUYEN.map((id) => sha(moi(id)))).size).toBe(KINH_QUYEN.length);
  });
});

describe("bộ Thiên Lang tự làm (VP-157 / 158 / 159)", () => {
  it("Phù Hồn Thiên Lang: MẶT SÓI trắng đối xứng trên thẻ (hai tai nhọn TÁCH nhau ở trên, má rộng hơn mõm), hai mắt xếch + mũi sẫm, dưới chân treo mảnh hồn tinh nhọn hai đầu (không tua dây)", () => {
    const p = moi("phu_hon_thien_lang");
    const F = 0xeaf6f2;
    const E = 0x1f4a44;
    // đối xứng quanh cột 12 (trừ hai điểm bóng má phải)
    for (let y = 9; y <= 16; y++)
      for (let x = 8; x <= 11; x++)
        if (hexAt(p, x, y) === F || hexAt(p, x, y) === E)
          expect([F, E, 0xc4dcd6], `${x},${y}`).toContain(hexAt(p, 24 - x, y));
    // hai tai: hàng 9 có đúng hai điểm trắng rời nhau, giữa là nền thẻ
    expect(count(p, F, [9, 9])).toBe(2);
    expect(hexAt(p, 12, 9)).not.toBe(F);
    expect(hexAt(p, 12, 10)).not.toBe(F);
    // má (hàng 12) rộng hơn mõm (hàng 16)
    const w = (y: number) => count(p, F, [y, y]) + count(p, E, [y, y]);
    expect(w(12)).toBeGreaterThanOrEqual(7);
    expect(w(16)).toBeLessThanOrEqual(3);
    expect(w(16)).toBeGreaterThanOrEqual(1);
    // mắt xếch: mỗi bên hai điểm chéo nhau (không nằm ngang), mũi một điểm giữa
    expect(halves(p, E, [12, 13])).toEqual([2, 2]);
    expect(count(p, E, [12, 12])).toBe(2);
    expect(count(p, E, [13, 13])).toBe(2);
    // mũi ở CHÓT mõm; mõm dài thu nhọn dần 5 - 3 - 1 (hàng 14 / 15 / 16), không cụt như mặt mèo
    expect(hexAt(p, 12, 16)).toBe(E);
    // (tính cả điểm bóng má phải 0xc4dcd6)
    const wm = (y: number) => w(y) + count(p, 0xc4dcd6, [y, y]);
    expect([wm(14), wm(15), wm(16)]).toEqual([5, 3, 1]);
    // tai HẠ ra hai bên: chóp tai ở cột 8 và 16 (xa trục 4 px), lông má chĩa ngang ở hàng 13
    expect(hexAt(p, 8, 9)).toBe(F);
    expect(hexAt(p, 16, 9)).toBe(F);
    expect(hexAt(p, 8, 13)).toBe(F);
    expect(hexAt(p, 16, 13)).toBe(F);
    // mảnh hồn tinh: hình thoi (1 - 3 - 1 điểm thân ở hàng 19 / 20 / 21), không có tua đỏ dưới hàng 18
    const than = (y: number) => {
      let n = 0;
      for (let x = 0; x < 24; x++) if (solid(p, x, y) && hexAt(p, x, y) !== 0x12302c) n++;
      return n;
    };
    expect([than(19), than(20), than(21)]).toEqual([1, 3, 1]);
    expect(count(p, 0xb3261e, [19, 23])).toBe(0);
  });
  it("Kiếm Nanh Trăng: LƯỠI MẢNH cong (bề dày thân theo hàng ngang <= 4 px ở mọi hàng của lưỡi, không phình giữa như lông vũ), mũi ở trên-phải, CHẮN TAY vàng vắt ngang gốc lưỡi, núm chuôi vàng ở dưới-trái", () => {
    const p = moi("kiem_nanh_nguyet");
    const INK = 0x1a2230;
    const BLADE = [0xdfe6f2, 0xffffff, 0x8a96aa];
    // lưỡi: mỗi hàng 5..12 có thân lưỡi, đoạn liền dài nhất không quá 5 px (bản giữ dáng cũ phình tới 7-8 px)
    for (let y = 5; y <= 12; y++) {
      let run = 0;
      let best = 0;
      for (let x = 0; x < 24; x++) {
        run = solid(p, x, y) && BLADE.includes(hexAt(p, x, y)) ? run + 1 : 0;
        best = Math.max(best, run);
      }
      expect(best, `lưỡi hàng ${y}`).toBeGreaterThanOrEqual(1);
      expect(best, `lưỡi hàng ${y}`).toBeLessThanOrEqual(5);
    }
    // cong: lưỡi ở hàng 5 nằm bên phải, ở hàng 12 nằm bên trái (mũi trên-phải)
    const cx = (y: number) => {
      let sx = 0;
      let n = 0;
      for (let x = 0; x < 24; x++)
        if (BLADE.includes(hexAt(p, x, y)) && solid(p, x, y)) {
          sx += x;
          n++;
        }
      return sx / n;
    };
    expect(cx(5)).toBeGreaterThan(cx(12) + 5);
    // chắn tay vàng: vắt chéo qua gốc lưỡi, trải >= 4 cột và >= 4 hàng
    const G = 0xe8c25a;
    let x0 = 24;
    let x1 = -1;
    let y0 = 24;
    let y1 = -1;
    for (let y = 13; y <= 19; y++)
      for (let x = 4; x <= 11; x++)
        if (hexAt(p, x, y) === G) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
    expect(x1 - x0).toBeGreaterThanOrEqual(3);
    expect(y1 - y0).toBeGreaterThanOrEqual(3);
    // núm chuôi vàng ở góc dưới-trái, chuôi sẫm nối chắn tay với núm
    expect(count(p, G, [20, 21])).toBeGreaterThanOrEqual(2);
    expect(count(p, 0x3a4658)).toBeGreaterThanOrEqual(4);
    expect(count(p, INK)).toBeGreaterThan(30);
  });
  it("áo + kiếm Thiên Lang: hai dáng khác nhau, khác hẳn bản đang dùng (có viền + khối)", () => {
    expect(maskOf(moi("bao_huyet_nguyet"))).not.toBe(maskOf(moi("kiem_nanh_nguyet")));
    expect(count(moi("bao_huyet_nguyet"), 0x2a0f0c)).toBeGreaterThan(30);
    expect(count(moi("kiem_nanh_nguyet"), 0x1a2230)).toBeGreaterThan(30);
  });
});

describe("đan dược + phù đợt 3 tự làm (mã mới VP-243..257)", () => {
  const PHU3 = DP3.filter(([id]) => id.startsWith("phu_")).map(([id]) => id);
  it("đủ 15 món (7 đan dược + 8 phù), mã liền nhau VP-243..257, tên ở trang duyệt không trùng", () => {
    expect(DP3.map(([, ma]) => ma)).toEqual(Array.from({ length: 15 }, (_, i) => `VP-${243 + i}`));
    expect(PHU3.length).toBe(8);
    const m = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string }>;
    };
    expect(new Set(DP3.map(([, ma]) => m.ma[ma]!.doi_tuong)).size).toBe(15);
  });
  it("tám phù hệ: bản nền chung MỘT hình, bản tự làm là tám hình khác nhau; DẤU giữa lá (cột 6..17, hàng 7..20) khác nhau từng lá", () => {
    const dau = (id: string) => {
      const p = moi(id);
      let k = "";
      for (let y = 7; y <= 20; y++)
        for (let x = 6; x <= 17; x++) k += hexAt(p, x, y).toString(16) + ",";
      return k;
    };
    expect(new Set(PHU3.map(dau)).size).toBe(8);
    expect(new Set(PHU3.map((id) => sha(moi(id)))).size).toBe(8);
  });
  it("tám phù hệ: dải đầu phù (hàng 3) nhuộm theo HỆ: hai lá cùng hệ cùng màu dải, khác hệ khác màu; không còn dải đỏ lửa của hình nền", () => {
    const dai = (id: string) => hexAt(moi(id), 12, 3);
    expect(dai("phu_thuy_thanhuyen")).toBe(dai("phu_thuy_thanhlien"));
    expect(dai("phu_bang_huyenbang")).toBe(dai("phu_bang_tuyetvuc"));
    expect(dai("phu_am_uhon")).toBe(dai("phu_am_doansinh"));
    expect(new Set(PHU3.map(dai)).size).toBe(5);
    for (const id of PHU3) expect(dai(id), id).not.toBe(0xd9532a);
  });
  it("phù bậc cao (đợt 3) có vạch kim dưới dải đầu, phù đợt 2 thì không", () => {
    for (const id of ["phu_thuy_thanhlien", "phu_bang_tuyetvuc", "phu_am_doansinh"])
      expect(hexAt(moi(id), 12, 6), id).toBe(0xd9a82a);
    for (const id of [
      "phu_thuy_thanhuyen",
      "phu_bang_huyenbang",
      "phu_tho_nhambich",
      "phu_phong_thanhphong",
      "phu_am_uhon",
    ])
      expect(hexAt(moi(id), 12, 6), id).not.toBe(0xd9a82a);
  });
  it("đan hồi cùng màu không trùng hình: Tái Tạo / Nạp Linh có ĐAI KIM ngang thân, Hoàn Hồn / Tụ Linh thì không; Lôi Âm Đan có tia sét sáng", () => {
    for (const id of ["tai_tao_dan", "nap_linh_dan"]) {
      expect(hexAt(moi(id), 12, 12), id).toBe(0xffe27a);
      expect(hexAt(moi(id), 12, 13), id).toBe(0xb8780a);
    }
    for (const id of ["hoan_hon_dan", "tu_linh_dan"])
      expect(hexAt(moi(id), 12, 12), id).not.toBe(0xffe27a);
    expect(count(moi("loi_am_dan"), 0xfffbe0)).toBeGreaterThanOrEqual(12);
    expect(count(moi("bao_huyet_dan"), 0xfffbe0)).toBe(0);
  });
});

describe("nguyên liệu + vật phẩm cốt truyện đợt 2 tự làm (mã mới VP-172..201)", () => {
  it("đủ 30 món, mã liền nhau VP-172..201, 30 dáng khác nhau, tên ở trang duyệt không trùng", () => {
    expect(NL2.map(([, ma]) => ma)).toEqual(Array.from({ length: 30 }, (_, i) => `VP-${172 + i}`));
    expect(new Set(NL2.map(([id]) => maskOf(moi(id)))).size).toBe(30);
    const m = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string }>;
    };
    expect(new Set(NL2.map(([, ma]) => m.ma[ma]!.doi_tuong)).size).toBe(30);
  });
  it("Tàn Ảnh Phách: giữ hạt phách của hình đang dùng, thêm lại hai TÀN ẢNH đặc tối dần lệch lên trái (hình đang dùng vẽ bán trong suốt, bản đầu bỏ mất), không tàn ảnh nào ở phía dưới-phải hạt", () => {
    const p = moi("tan_anh_phach");
    const INK = CASES.find(([id]) => id === "tan_anh_phach")![2];
    const XA = 0x5f6a7e;
    const GAN = 0x8590a4;
    // hạt phách giữ nguyên: mọi điểm thân của hình đang dùng vẫn là thân
    let cuBody = 0;
    let moiBody = 0;
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        const body = solid(p, x, y) && hexAt(p, x, y) !== INK;
        if (oldBodyOf("tan_anh_phach", x, y)) {
          expect(body, `${x},${y}`).toBe(true);
          cuBody++;
        }
        if (body) moiBody++;
        // tàn ảnh chỉ ở phía trên-trái tâm hạt (14, 13.6)
        if (solid(p, x, y) && [XA, GAN].includes(hexAt(p, x, y)))
          expect(x + y, `${x},${y}`).toBeLessThan(27);
      }
    expect(moiBody).toBeGreaterThanOrEqual(cuBody + 30);
    // hai tàn ảnh đều thấy rõ, đĩa xa tối hơn đĩa gần; hình đang dùng không có điểm ĐẶC nào hai màu này
    expect(count(p, XA)).toBeGreaterThanOrEqual(8);
    expect(count(p, GAN)).toBeGreaterThanOrEqual(20);
    // vành tối tách hai tàn ảnh: có điểm màu viền nằm GIỮA thân (bốn phía đều đặc)
    let vanh = 0;
    for (let y = 3; y <= 14; y++)
      for (let x = 3; x <= 14; x++)
        if (
          hexAt(p, x, y) === INK &&
          [XA, GAN].includes(hexAt(p, x - 1, y - 1)) &&
          [XA, GAN].includes(hexAt(p, x + 1, y + 1))
        )
          vanh++;
    expect(vanh).toBeGreaterThanOrEqual(3);
  });
  it("Mảnh tàn bia Đoạn Thiên: giữ dáng phiến bia, thêm VẾT KIẾM CHÉM chéo tám điểm sáng cắt qua các dòng khắc (tách khỏi Mảnh bia vực sâu cùng họ bia xám vạch ngang)", () => {
    const p = moi("manh_tan_bia_kiem_trach");
    const SANG = 0xe4ecf4;
    for (let i = 0; i <= 7; i++) expect(hexAt(p, 16 - i, 10 + i), `vết ${i}`).toBe(SANG);
    expect(count(cu("manh_tan_bia_kiem_trach"), SANG)).toBe(0);
    // dáng phiến bia giữ nguyên từng điểm
    const INK = CASES.find(([id]) => id === "manh_tan_bia_kiem_trach")![2];
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        const body = solid(p, x, y) && hexAt(p, x, y) !== INK;
        expect(body, `${x},${y}`).toBe(oldBodyOf("manh_tan_bia_kiem_trach", x, y));
      }
    expect(count(moi("manh_bia_vuc_sau"), SANG)).toBe(0);
  });
  it("Âm Binh Lệnh: GIỮ dáng thẻ đồng (thân = thân hình đang dùng), nhưng ba nét khắc đọc ra CHỮ (hai nét ngang 5 px + một nét dọc) được thay bằng ngọn giáo: mũi tam giác 1-3-5 + cán thẳng, không còn hai nét ngang song song", () => {
    const p = moi("am_binh_lenh");
    const c = cu("am_binh_lenh");
    const NET = 0x3a5a56;
    // bản đang dùng: hai nét ngang 5 px ở hàng 10 và 13 (đây là thứ phải bỏ)
    const ngang = (im: Img, y: number) =>
      [10, 11, 12, 13, 14].every((x) => hexAt(im, x, y) === NET);
    expect(ngang(c, 10) && ngang(c, 13)).toBe(true);
    // bản tự làm: đúng MỘT hàng có nét ngang 5 px (đáy mũi giáo), không có hàng thứ hai
    let hang = 0;
    for (let y = 8; y <= 18; y++) if (ngang(p, y)) hang++;
    expect(hang).toBe(1);
    // mũi tam giác: 1 - 3 - 5 điểm ở hàng 9 / 10 / 11, cán một cột ở hàng 12..17
    const dem = (y: number) => count(p, NET, [y, y]);
    expect([dem(9), dem(10), dem(11)]).toEqual([1, 3, 5]);
    for (let y = 12; y <= 17; y++) {
      expect(dem(y), `cán ${y}`).toBe(1);
      expect(hexAt(p, 12, y)).toBe(NET);
    }
    // dáng thẻ giữ nguyên
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        const body = solid(p, x, y) && hexAt(p, x, y) !== 0x1a282b;
        expect(body, `${x},${y}`).toBe(oldBodyOf("am_binh_lenh", x, y));
      }
  });
});

describe("trang bị đợt 2 tự làm (bộ V hài / bội tới bộ IX; mã mới VP-202..223)", () => {
  it("đủ 22 món, mã liền nhau VP-202..223, 22 hình khác nhau, tên ở trang duyệt không trùng", () => {
    expect(TB2.map(([, ma]) => ma)).toEqual(Array.from({ length: 22 }, (_, i) => `VP-${202 + i}`));
    expect(new Set(TB2.map(([id]) => sha(moi(id)))).size).toBe(22);
    // hai lá bùa treo (Kim Sa Phù, Phù Phong Ấn) chung dáng lá bùa như hình đang dùng, khác nhau ở màu + hình khắc: 21 dáng
    expect(new Set(TB2.map(([id]) => maskOf(moi(id)))).size).toBe(21);
    expect(maskOf(moi("kim_sa_phu"))).toBe(maskOf(moi("phu_phong_an")));
    const m = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string }>;
    };
    expect(new Set(TB2.map(([, ma]) => m.ma[ma]!.doi_tuong)).size).toBe(22);
  });
  it("Phù Cốt Long: GIỮ dáng đốt xương, nét khắc cũ (một nét DỌC liền + nét xiên: đọc ra chữ R / K) thay bằng đường rồng lượn mỗi hàng MỘT điểm, uốn sang cả hai bên", () => {
    const p = moi("phu_cot_long");
    const c = cu("phu_cot_long");
    const NET = 0xf2d6c8;
    // bản đang dùng có nét dọc liền ở cột 10: thứ phải bỏ
    let docCu = 0;
    for (let y = 7; y <= 17; y++)
      if (alphaAt(c, 10, y) === 255 && hexAt(c, 10, y) !== 0xb04a5a) docCu++;
    expect(docCu).toBeGreaterThanOrEqual(8);
    const xs: number[] = [];
    for (let y = 8; y <= 18; y++) {
      const hang: number[] = [];
      for (let x = 8; x <= 16; x++) if (hexAt(p, x, y) === NET) hang.push(x);
      expect(hang.length, `hàng ${y}`).toBe(1);
      xs.push(hang[0]!);
    }
    // không còn nét dọc: không có 3 hàng liền nào cùng một cột
    for (let i = 2; i < xs.length; i++)
      expect(xs[i] === xs[i - 1] && xs[i] === xs[i - 2], `hàng ${8 + i}`).toBe(false);
    // uốn hai bên
    expect(Math.min(...xs)).toBeLessThanOrEqual(10);
    expect(Math.max(...xs)).toBeGreaterThanOrEqual(13);
    expect(hexAt(p, 11, 7)).toBe(0xffffff);
    // dáng giữ nguyên
    const INK = CASES.find(([id]) => id === "phu_cot_long")![2];
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++)
        expect(solid(p, x, y) && hexAt(p, x, y) !== INK, `${x},${y}`).toBe(
          oldBodyOf("phu_cot_long", x, y),
        );
  });
  it("Huyết Ảnh Ngoa: nét DỌC dưới nẹp cổ hài (cùng nẹp ngang đọc ra chữ T) thay bằng mũi chỉ gấp khúc (không hai hàng liền nào cùng cột); ba vệt bóng ĐẶC sau gót (cột <= 5)", () => {
    const p = moi("huyet_anh_ngoa");
    const CHI = 0xff6a78;
    expect(count(p, CHI, [8, 8])).toBeGreaterThanOrEqual(4);
    const xs: number[] = [];
    for (let y = 9; y <= 13; y++) {
      const hang: number[] = [];
      for (let x = 8; x <= 13; x++) if (hexAt(p, x, y) === CHI) hang.push(x);
      expect(hang.length, `hàng ${y}`).toBe(1);
      xs.push(hang[0]!);
    }
    for (let i = 1; i < xs.length; i++) expect(xs[i], `hàng ${9 + i}`).not.toBe(xs[i - 1]);
    let vet = 0;
    for (let y = 2; y <= 21; y++) {
      let n = 0;
      for (let x = 0; x <= 5; x++) if (solid(p, x, y) && hexAt(p, x, y) === 0x68242d) n++;
      if (n >= 2) vet++;
    }
    expect(vet).toBe(3);
    // bản đang dùng không có điểm ĐẶC nào ở cột <= 5 (vệt cũ bán trong suốt)
    for (let y = 0; y < 24; y++)
      for (let x = 0; x <= 5; x++) expect(alphaAt(cu("huyet_anh_ngoa"), x, y)).toBeLessThan(200);
  });
});

describe("nguyên liệu tự làm (VP-116..128, 160..163, 167, 168)", () => {
  const mask = (id: string) => {
    const p = moi(id);
    let m = "";
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) m += solid(p, x, y) ? "1" : "0";
    return m;
  };
  it("mười chín món mười chín DÁNG khác nhau (mặt nạ không trùng đôi nào)", () => {
    const ids = [...KEEP_NL.map(([id]) => id), "long_tho", "nanh_soi", "da_ho"];
    expect(ids.length).toBe(19);
    expect(new Set(ids.map(mask)).size).toBe(19);
  });
  it("Lông thỏ: chùm bông ba tông (trắng ở trên-trái, kem giữa, bụng chùm tối ở dưới), có NGỌN LÔNG vểnh lên trên thân (không còn là một hình bầu dục trơn)", () => {
    const p = moi("long_tho");
    expect(count(p, 0xffffff)).toBeGreaterThanOrEqual(20);
    expect(count(p, 0xf4efe2)).toBeGreaterThanOrEqual(30);
    expect(count(p, 0xcfc4ac, [15, 19])).toBeGreaterThanOrEqual(10);
    expect(count(p, 0xcfc4ac, [0, 8])).toBe(0);
    // ngọn lông: các hàng 5-7 có ít nhất hai cụm thân rời nhau (bầu dục trơn chỉ có một cụm)
    let twoTufts = false;
    for (let y = 5; y <= 8; y++) {
      let groups = 0;
      for (let x = 1; x < 24; x++) if (solid(p, x, y) && !solid(p, x - 1, y)) groups++;
      twoTufts ||= groups >= 2;
    }
    expect(twoTufts).toBe(true);
  });
  it("Nanh sói: nanh cong THU NHỌN từ gốc (trên-trái) xuống mũi (dưới-phải), gốc nanh nâu ở trên cùng, mặt trong tối", () => {
    const p = moi("nanh_soi");
    // bề dày thân (không tính viền) ở ba đoạn, đo theo hai hàng liền
    const width = (y: number) => {
      let n = 0;
      for (const yy of [y, y + 1])
        for (let x = 0; x < 24; x++) if (solid(p, x, yy) && hexAt(p, x, yy) !== 0x2a2018) n++;
      return n;
    };
    // (gốc và giữa cắt ngang một nét chéo nên gần bằng nhau; cả hai phải dày hơn hẳn mũi)
    expect(width(7)).toBeGreaterThan(width(17) + 3);
    expect(width(12)).toBeGreaterThan(width(17) + 3);
    expect(width(17)).toBeGreaterThanOrEqual(2);
    const cx = (y: number) => {
      let s = 0;
      let n = 0;
      for (let x = 0; x < 24; x++)
        if (solid(p, x, y)) {
          s += x;
          n++;
        }
      return s / n;
    };
    // cong sang phải khi đi xuống
    expect(cx(18)).toBeGreaterThan(cx(7) + 5);
    expect(count(p, 0x8a6a4a, [2, 6])).toBeGreaterThanOrEqual(8);
    expect(count(p, 0x8a6a4a, [8, 23])).toBe(0);
    expect(count(p, FANG)).toBeGreaterThanOrEqual(40);
    expect(count(p, 0xcfc4ac)).toBeGreaterThanOrEqual(8);
  });
  it("Da hổ: dáng TẤM DA căng (bốn chân choãi ra hai bên ở trên và dưới, eo giữa hẹp hơn), vằn đen hai bên SO LE (không thẳng hàng thành nét ngang qua thân: không thành chữ)", () => {
    const p = moi("da_ho");
    const ext = (y: number) => {
      let lo = 24;
      let hi = -1;
      for (let x = 0; x < 24; x++)
        if (solid(p, x, y) && hexAt(p, x, y) !== 0x1f1810) {
          lo = Math.min(lo, x);
          hi = Math.max(hi, x);
        }
      return hi - lo + 1;
    };
    // bề ngang THÂN (không tính viền): hàng có chân (8 = chân trước, 17 = chân sau) rộng hơn eo (hàng 12) từ 4 px
    expect(ext(8)).toBeGreaterThanOrEqual(ext(12) + 4);
    expect(ext(17)).toBeGreaterThanOrEqual(ext(12) + 4);
    const S = 0x241e20;
    expect(count(p, S)).toBeGreaterThanOrEqual(24);
    expect(longestRun(p, S)).toBeLessThanOrEqual(3);
    // so le: hàng nào có vằn 3 px bên trái thì bên phải (cột 14..16) hàng đó không có vằn 3 px
    for (let y = 5; y <= 19; y++) {
      const l = [7, 8, 9].every((x) => hexAt(p, x, y) === S);
      const r = [14, 15, 16].every((x) => hexAt(p, x, y) === S);
      expect(l && r, `hàng ${y}`).toBe(false);
    }
    // sáng từ trên-trái: nửa phải có tông tối, nửa trái không
    expect(halves(p, 0xa87a26)[1]).toBeGreaterThanOrEqual(20);
    expect(halves(p, 0xa87a26)[0]).toBe(0);
  });
});

/** Thân của bản đang dùng: điểm gần đặc (alpha >= 200) cách mép từ 2 px. */
const oldBodyOf = (id: string, x: number, y: number) =>
  x >= 2 && y >= 2 && x <= 21 && y <= 21 && alphaAt(cu(id), x, y) >= 200;

describe("ngọc bội + pháp bảo + phù tự làm: GIỮ dáng riêng từng món của hình đang dùng, thêm khối + viền", () => {
  it.each(Object.keys(MAT_TOI))(
    "%s: món sáng màu có MẶT TỐI bên trong thân (>= 8 điểm tối hơn màu gốc, không phải mép) và vẫn còn vùng giữ màu gốc",
    (id) => {
      const p = moi(id);
      const c = cu(id);
      const lum = (h: number) => ((h >> 16) & 255) + ((h >> 8) & 255) + (h & 255);
      const inner = (x: number, y: number) =>
        [
          [0, 0],
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ].every(([dx, dy]) => oldBodyOf(id, x + dx!, y + dy!));
      let toi = 0;
      let goc = 0;
      for (let y = 2; y <= 21; y++)
        for (let x = 2; x <= 21; x++) {
          if (!inner(x, y)) continue;
          if (lum(hexAt(p, x, y)) < lum(hexAt(c, x, y))) toi++;
          else goc++;
        }
      expect(toi).toBeGreaterThanOrEqual(8);
      expect(goc).toBeGreaterThanOrEqual(8);
    },
  );
  it("các món KHÁC không bị tối bên trong (mặt tối chỉ dành cho món sáng màu đã nêu tên)", () => {
    expect(Object.keys(MAT_TOI).sort()).toEqual(["ho_than_an", "tho_nguyet_boi"]);
    const m = /const MAT_TOI_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT)![1]!;
    expect([...m.matchAll(/^\s+(\w+):/gm)].map((x) => x[1]).sort()).toEqual(
      Object.keys(MAT_TOI).sort(),
    );
  });

  /** Thân của bản đang dùng: điểm gần đặc (alpha >= 200) cách mép từ 2 px. */
  const oldBody = (id: string, x: number, y: number) =>
    x >= 2 && y >= 2 && x <= 21 && y <= 21 && alphaAt(cu(id), x, y) >= 200;

  it.each(KEEP_ALL)(
    "%s: thân bản mới = ĐÚNG thân bản đang dùng (từng điểm), viền nằm ngoài thân",
    (id, out) => {
      const p = moi(id);
      let body = 0;
      for (let y = 0; y < 24; y++)
        for (let x = 0; x < 24; x++) {
          const isBody = solid(p, x, y) && hexAt(p, x, y) !== out;
          expect(isBody, `${x},${y}`).toBe(oldBody(id, x, y));
          if (isBody) body++;
        }
      expect(body).toBeGreaterThan(60);
    },
  );

  it.each(KEEP_ALL)(
    "%s: có khối: mép trên-trái sáng hơn màu gốc, mép dưới-phải tối hơn (sáng từ trên-trái); bên trong giữ màu gốc",
    (id, out) => {
      const p = moi(id);
      const c = cu(id);
      const lum = (h: number) => ((h >> 16) & 255) + ((h >> 8) & 255) + (h & 255);
      let lit = 0;
      let dark = 0;
      let same = 0;
      for (let y = 2; y <= 21; y++)
        for (let x = 2; x <= 21; x++) {
          if (!oldBody(id, x, y)) continue;
          const d = lum(hexAt(p, x, y)) - lum(hexAt(c, x, y));
          const openBelow = !oldBody(id, x, y + 1) || !oldBody(id, x + 1, y);
          const openAbove = !oldBody(id, x, y - 1) || !oldBody(id, x - 1, y);
          if (openBelow) {
            expect(d, `tối ${x},${y}`).toBeLessThanOrEqual(0);
            dark++;
          } else if (openAbove) {
            expect(d, `sáng ${x},${y}`).toBeGreaterThanOrEqual(0);
            lit++;
          } else if (MAT_TOI[id]?.(x, y)) {
            // món sáng màu có MẶT TỐI thêm (xem ca riêng bên dưới): điểm trong vùng đó tối hơn màu gốc
            expect(d, `mặt tối ${x},${y}`).toBeLessThan(0);
            same++;
          } else {
            expect(hexAt(p, x, y), `giữa ${x},${y}`).toBe(hexAt(c, x, y));
            same++;
          }
        }
      expect(lit).toBeGreaterThan(5);
      expect(dark).toBeGreaterThan(8);
      // nhúm lông sương là các sợi mảnh 1-2 px: gần như mọi điểm đều là mép, phần "bên trong" ít hơn món đặc
      expect(same).toBeGreaterThan(id === "suong_mao" ? 12 : 20);
      expect(count(p, out)).toBeGreaterThan(30);
    },
  );

  it("dáng vẫn riêng từng món: mười MẶT NẠ khác nhau; riêng hai ấn vuông (Xích Diễm / Hàn Băng) cùng khung ấn như bản đang dùng, khác nhau ở hình khắc + màu", () => {
    const mask = (id: string) => {
      const p = moi(id);
      let m = "";
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) m += solid(p, x, y) ? "1" : "0";
      return m;
    };
    expect(new Set(KEEP_SHAPE.map(([id]) => mask(id))).size).toBe(KEEP_SHAPE.length - 1);
    expect(mask("xich_diem_an")).toBe(mask("han_bang_an"));
    expect(sha(moi("xich_diem_an"))).not.toBe(sha(moi("han_bang_an")));
    // hình khắc khác nhau thật: lửa có lõi vàng nhạt, hoa tuyết có nét trắng
    expect(count(moi("xich_diem_an"), 0xfff0d0)).toBeGreaterThanOrEqual(6);
    expect(count(moi("han_bang_an"), 0xfff0d0)).toBe(0);
    expect(count(moi("han_bang_an"), 0xffffff)).toBeGreaterThanOrEqual(12);
  });
});

/** Mặt nạ điểm đặc (kể cả viền) dạng chuỗi: so DÁNG, bỏ màu. */
function maskOf(p: Img): string {
  let m = "";
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) m += solid(p, x, y) ? "1" : "0";
  return m;
}
/** Hàng đặc cao nhất của hình. */
function topRow(p: Img): number {
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (solid(p, x, y)) return y;
  return -1;
}
/** Bề rộng đặc của một hàng. */
function rowWidth(p: Img, y: number): number {
  let n = 0;
  for (let x = 0; x < p.w; x++) if (solid(p, x, y)) n++;
  return n;
}

describe("đan dược tự làm: phân biệt LOẠI bằng dáng, phân biệt BẬC bằng dấu đếm được (điều kiện của A ở #1861)", () => {
  it("ba loại đan bậc 1 là ba DÁNG khác nhau khi bỏ màu: viên cầu (huyết), giọt nhọn đầu (linh), hồ lô hai bầu (tụ khí)", () => {
    const ids = ["hoi_huyet_dan", "hoi_linh_dan", "tu_khi_dan"];
    expect(new Set(ids.map((id) => maskOf(moi(id)))).size).toBe(3);
    // bản đang dùng: ba loại CÙNG một viên tròn (chỉ đổi màu)
    expect(new Set(ids.map((id) => maskOf(cu(id)))).size).toBe(1);
    // giọt: đỉnh hẹp (<= 3 điểm) rồi phình ra; cầu: đỉnh đã rộng
    const drop = moi("hoi_linh_dan");
    expect(rowWidth(drop, topRow(drop))).toBeLessThanOrEqual(3);
    expect(rowWidth(moi("hoi_huyet_dan"), topRow(moi("hoi_huyet_dan")))).toBeGreaterThanOrEqual(6);
    // hồ lô: bầu trên NHỎ hơn hẳn bầu dưới (hai bầu chồng nhau), dây đỏ thắt ở chỗ nối, nút gỗ trên đỉnh
    const g = moi("tu_khi_dan");
    expect(rowWidth(g, 7)).toBeLessThanOrEqual(rowWidth(g, 15) - 3);
    // bầu trên CÓ THẬT (hàng 7 rộng ít nhất 6 điểm) và nối liền bầu dưới (không hàng trống nào giữa hai bầu)
    expect(rowWidth(g, 7)).toBeGreaterThanOrEqual(6);
    for (let y = 5; y <= 18; y++) expect(rowWidth(g, y), `hàng ${y}`).toBeGreaterThan(0);
    expect(rowWidth(g, 3)).toBeLessThanOrEqual(4);
    expect(count(g, 0xb3261e, [10, 12])).toBeGreaterThanOrEqual(5);
    expect(count(g, 0x7a5a3a, [2, 3])).toBeGreaterThanOrEqual(2);
  });

  it.each([
    ["hoi_linh_dan", "dai_hoi_linh_dan", "thuong_hoi_linh_dan"],
    ["hoi_huyet_dan", "dai_hoi_huyet_dan", "thuong_hoi_huyet_dan"],
  ])(
    "%s -> %s -> %s: bậc 1 không vòng, bậc 2 có vòng vàng, bậc 3 vòng vàng nạm BỐN hạt sáng",
    (t1, t2, t3) => {
      const GOLD = 0xd9a520;
      const GEM = 0xfff3b0;
      expect(count(moi(t1), GOLD)).toBe(0);
      expect(count(moi(t2), GOLD)).toBeGreaterThan(30);
      expect(count(moi(t3), GOLD)).toBeGreaterThan(20);
      expect(count(moi(t2), GEM)).toBe(0);
      // bốn hạt 2x2 ở bốn góc phần tư
      const p = moi(t3);
      for (const [x0, y0] of [
        [0, 0],
        [12, 0],
        [0, 12],
        [12, 12],
      ] as const) {
        let n = 0;
        for (let y = y0; y < y0 + 12; y++)
          for (let x = x0; x < x0 + 12; x++) if (solid(p, x, y) && hexAt(p, x, y) === GEM) n++;
        expect(n, `góc ${x0},${y0}`).toBe(4);
      }
      // vòng bao quanh: có vàng ở cả bốn phía của tâm
      for (const [x, y] of [
        [11, 3],
        [11, 21],
        [2, 12],
        [20, 12],
      ] as const)
        expect(
          [hexAt(moi(t2), x, y), hexAt(moi(t2), x + 1, y), hexAt(moi(t2), x, y - 1)],
          `${x},${y}`,
        ).toContain(GOLD);
    },
  );

  it("giọt lam giữ dáng giọt ở cả ba bậc (đỉnh hẹp nằm TRÊN tâm), không có cung sáng cân giữa (đọc thành miệng cười)", () => {
    for (const id of ["hoi_linh_dan", "dai_hoi_linh_dan", "thuong_hoi_linh_dan"]) {
      const p = moi(id);
      // lam sáng nhất chỉ ở nửa trái-trên; vệt sáng là ba điểm chéo, mỗi hàng một điểm
      expect(count(p, 0x7fb0f0), id).toBeGreaterThan(6);
      expect(count(p, 0xbfe0ff), id).toBe(3);
      expect(longestRun(p, 0xbfe0ff), id).toBe(1);
    }
  });

  it.each([
    ["dot_pha_dan", 1],
    ["kinh_chi_dan", 2],
    ["duong_anh_dan", 3],
  ] as const)(
    "%s: VÀNH LỬA ba lưỡi THẤP ôm nửa trên viên đan (không còn một ngọn lửa cao dựng giữa đỉnh như bấc đèn) + đúng %i mũi tên lên vàng (đếm theo cột giữa)",
    (id, tier) => {
      const p = moi(id);
      const LUA = 0xff8a2a;
      expect(count(p, LUA, [4, 12])).toBeGreaterThanOrEqual(10);
      expect(count(p, 0xffe27a, [5, 9])).toBeGreaterThanOrEqual(3);
      // THẤP: không có lửa ở hàng 0..3 (bản đầu ngọn lửa lên tới hàng 2); lưỡi giữa chỉ nhô 3-5 hàng trên đỉnh viên đan
      expect(count(p, LUA, [0, 3])).toBe(0);
      expect(count(p, 0xffe27a, [0, 3])).toBe(0);
      // BA lưỡi: lửa có ở cả bên trái (cột <= 8), giữa (cột 11..13) và bên phải (cột >= 15), hai lưỡi bên thấp hơn lưỡi giữa
      const dinh = (x0: number, x1: number) => {
        for (let y = 0; y < 24; y++)
          for (let x = x0; x <= x1; x++) if (solid(p, x, y) && hexAt(p, x, y) === LUA) return y;
        return 99;
      };
      expect(dinh(11, 13)).toBeLessThanOrEqual(6);
      expect(dinh(4, 8)).toBeGreaterThan(dinh(11, 13));
      expect(dinh(15, 19)).toBeGreaterThan(dinh(11, 13));
      expect(dinh(4, 8)).toBeLessThanOrEqual(10);
      expect(dinh(15, 19)).toBeLessThanOrEqual(10);
      let tips = 0;
      for (let y = 9; y < 23; y++) if (solid(p, 12, y) && hexAt(p, 12, y) === 0xfff3b0) tips++;
      expect(tips).toBe(tier);
      // mỗi mũi tên rộng 7 điểm: tổng điểm vàng nhạt = 7 x bậc
      expect(count(p, 0xfff3b0, [9, 22])).toBe(7 * tier);
    },
  );

  it("mũi tên của đan hộ đạo DÀY 2 px (nét sáng trên nét vàng đậm): đếm được ở cỡ thật", () => {
    for (const [id, tier] of [
      ["dot_pha_dan", 1],
      ["kinh_chi_dan", 2],
      ["duong_anh_dan", 3],
    ] as const) {
      const p = moi(id);
      expect(count(p, 0xe8b830, [9, 22]), id).toBe(7 * tier);
      for (let y = 9; y < 22; y++)
        for (let x = 0; x < 24; x++)
          if (solid(p, x, y) && hexAt(p, x, y) === 0xfff3b0)
            expect(hexAt(p, x, y + 1), `${id} ${x},${y}`).toBe(0xe8b830);
    }
  });

  it("chín lá phù: CÙNG khung giấy (một mặt nạ), CHÍN hình khác nhau; chấm bậc (ô 2x2 ở hàng 18-19) và dải màu hệ ở đầu lá còn nguyên như bản đang dùng", () => {
    const ids = [...PHU_VE_LAI, ...KEEP_PHU.map(([id]) => id)];
    expect(ids).toHaveLength(9);
    expect(new Set(ids.map((id) => maskOf(moi(id)))).size).toBe(1);
    expect(new Set(ids.map((id) => sha(moi(id)))).size).toBe(9);
    for (const id of ids) {
      expect(count(moi(id), 0xb8780a, [18, 19]), id).toBe(count(cu(id), 0xb8780a, [18, 19]));
      // dải màu hệ: hàng 3 (giữa dải) giữ đúng màu của bản đang dùng
      for (let x = 7; x <= 16; x++)
        expect(hexAt(moi(id), x, 3), `${id} ${x}`).toBe(hexAt(cu(id), x, 3));
    }
  });

  it("bốn lá vẽ lại: biểu tượng RIÊNG theo tên, không còn mẩu nào của hình hệ chung; màu chủ Cuồng Huyết đậm hơn Hỏa Đạn, Toái Giáp tối hơn Phi Châm", () => {
    const PAPER = 0xf0dfa0;
    const glyph = (id: string) => {
      const out: number[] = [];
      for (let y = 5; y <= 17; y++)
        for (let x = 6; x <= 17; x++) {
          const h = hexAt(moi(id), x, y);
          if (h !== PAPER) out.push(h);
        }
      return out;
    };
    const lum = (h: number) => ((h >> 16) & 255) + ((h >> 8) & 255) + (h & 255);
    const mean = (a: number[]) => a.reduce((s, h) => s + lum(h), 0) / a.length;
    for (const id of PHU_VE_LAI) expect(glyph(id).length, id).toBeGreaterThanOrEqual(20);
    // hàng 17 (sát chấm bậc) sạch: không sót chân của hình hệ cũ
    for (const id of PHU_VE_LAI)
      for (let x = 6; x <= 17; x++) expect(hexAt(moi(id), x, 17), `${id} ${x}`).toBe(PAPER);
    expect(mean(glyph("phu_hoa_cuonghuyet"))).toBeLessThan(mean(glyph("phu_hoa_dan")) - 60);
    expect(mean(glyph("phu_kim_toagia"))).toBeLessThan(mean(glyph("phu_kim_phicham")) - 20);
    // Hỏa Đạn: cầu lửa ở TRÊN-PHẢI (lõi vàng), vệt đuôi ở dưới-trái
    const hd = moi("phu_hoa_dan");
    expect(halves(hd, 0xffe27a, [6, 11])[1]).toBeGreaterThanOrEqual(4);
    expect(halves(hd, 0xd9532a, [12, 17])[0]).toBeGreaterThanOrEqual(5);
    // không sót hình ngọn lửa đứng của bản đang dùng: lõi vàng chỉ có ở cầu lửa (hàng 6-11), phía dưới không còn vàng
    expect(count(hd, 0xffe27a, [12, 17])).toBe(0);
    // Cuồng Huyết: giọt đỏ sẫm ở giữa, lửa cam ở CẢ hai bên
    const ch = moi("phu_hoa_cuonghuyet");
    expect(count(ch, 0xa01818)).toBeGreaterThanOrEqual(20);
    expect(halves(ch, 0xe8742a, [5, 10])).toEqual([4, 4]);
    // Phi Châm: BA mũi kim (ba mũi sẫm rời nhau ở hàng 6), mỗi kim có đuôi sáng ở hàng 16
    const pc = moi("phu_kim_phicham");
    expect(count(pc, 0x3a4050, [6, 6])).toBe(3);
    expect(count(pc, 0xc8cede, [16, 16])).toBe(3);
    expect(longestRun(pc, 0x7a8094)).toBeLessThanOrEqual(2);
    // Toái Giáp: tấm giáp bị vết nứt xẻ từ trên xuống dưới (mỗi hàng 6-15 có điểm giấy nằm GIỮA hai phần giáp), có mảnh vỡ rời
    const tg = moi("phu_kim_toagia");
    for (let y = 6; y <= 12; y++) {
      let seen = 0;
      let crack = false;
      for (let x = 7; x <= 15; x++) {
        const steel = hexAt(tg, x, y) !== PAPER;
        if (steel && crack && seen === 1) seen = 2;
        else if (steel && seen === 0) seen = 1;
        else if (!steel && seen === 1) crack = true;
      }
      expect(seen, `hàng ${y}`).toBe(2);
    }
    expect(hexAt(tg, 17, 15)).toBe(0x565c6e);
  });

  it("ba đan hộ đạo khác màu thân theo bậc (cam / đỏ gạch / tím) như bản đang dùng", () => {
    expect(count(moi("dot_pha_dan"), 0xe0953f)).toBeGreaterThan(15);
    expect(count(moi("kinh_chi_dan"), 0xc8503f)).toBeGreaterThan(15);
    expect(count(moi("duong_anh_dan"), 0xa655a0)).toBeGreaterThan(15);
  });
});

const { DO_RIENG } = (await import(
  new URL("../scripts/vat-pham-tu-lam/do-rieng.mjs", import.meta.url).href
)) as { DO_RIENG: Record<string, unknown> };

describe("trang duyệt: mọi icon tự làm vào manifest thành phương án T", () => {
  it.each(CASES)("%s -> %s/T.png 24x24 đúng bản tự làm; tệp trong repo khớp bản sinh", (id, ma) => {
    const m = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string; phuong_an: Array<Record<string, unknown>> }>;
    };
    const e = m.ma[ma]!;
    if (Number(ma.slice(3)) >= 172) {
      // mã MỚI (chưa có thẻ ở duyet.json): khai đối tượng (tên tiếng Việt, không chữ Hán) + nhóm VP + hình hiện tại = đúng icon đang dùng
      const en = e as unknown as { doi_tuong: string; nhom: string; hien_tai: { anh: string } };
      expect(en.doi_tuong.length).toBeGreaterThan(2);
      expect(en.doi_tuong).not.toMatch(/[\u3400-\u9fff]/);
      expect(en.nhom).toBe("VP");
      expect(en.hien_tai.anh).toBe(`${ma}/hien-tai.png`);
      const ht = decode(fs.readFileSync(path.join(outDir, ma, "hien-tai.png")));
      expect(sha(ht)).toBe(sha(cu(id)));
      expect(sha(decode(fs.readFileSync(path.join(REPO_TU_LAM, ma, "hien-tai.png"))))).toBe(
        sha(ht),
      );
    } else {
      // thẻ VP đã có ở duyet.json: không khai doi_tuong / hien_tai
      expect(e.doi_tuong).toBeUndefined();
    }
    // hài, ngọc bội, pháp bảo có thêm bản vẽ mới U chờ tick (#3861, `nguyen-lieu-toc-icon.test.ts` kiểm hình); món khác chỉ có T
    expect(e.phuong_an.map((p) => p.chu)).toEqual(DO_RIENG[id] ? ["T", "U"] : ["T"]);
    expect(e.phuong_an[0]).toMatchObject({
      chu: "T",
      anh: `${ma}/T.png`,
      co_goc: [24, 24],
      so_khung: 1,
    });
    for (const p of e.phuong_an) {
      expect(String(p.chu_thich)).not.toMatch(/[\u3400-\u9fff]/);
      // trang duyệt từ chối chú thích dài quá 200 ký tự (`tools/duyet-do-hoa`): canh ngay ở đây để không lọt tới bước ghép
      expect(String(p.chu_thich).length).toBeLessThanOrEqual(200);
    }
    const t = decode(fs.readFileSync(path.join(outDir, ma, "T.png")));
    expect(sha(t)).toBe(sha(moi(id)));
    expect(sha(decode(fs.readFileSync(path.join(REPO_TU_LAM, ma, "T.png"))))).toBe(sha(t));
    const repo = JSON.parse(fs.readFileSync(path.join(REPO_TU_LAM, "manifest.json"), "utf-8")) as {
      ma: Record<string, unknown>;
    };
    expect(repo.ma[ma]).toEqual(e);
  });
});
