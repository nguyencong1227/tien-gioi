/**
 * Chỗ đặt đồ cảnh riêng (KC-58, KC-59, KC-67, KC-68) trên bản phác Hắc Phong, Âm Sương, Hồ Lâm Hải, Ma Xà Hoang 192 x 168 (mục 134, 144): game chưa đọc. Ghi chỗ MUỐN đặt, `xepDo` dời tới ô hợp lệ gần nhất.
 * Ba điều N dặn: vách khe thành dải liền, thác tựa vào vách đá, cầu khỉ nằm trong nước (không thành lối đi).
 */
import { BLOCKING, T } from "@tien-gioi/shared";
import * as A from "./do-am-suong.mjs";
import * as H from "./do-hac-phong.mjs";
import * as L from "./do-ho-lam-hai.mjs";
import * as X from "./do-ma-xa-hoang.mjs";
import { nhaRan } from "./nha-vung-3.mjs";
import type { Diem } from "./phac-han-giao";
import { CAU, PHU } from "./phac-ho-lam-hai-rong";
import { DUONG, MIEU } from "./phac-ma-xa-hoang-rong";
import { luoi, toiDuong, type BanPhac } from "./phac-rong";

type Ve = { s: { w: number; h: number }; w: number; h: number };
interface Loai {
  ve: (hat: number) => Ve;
  /** Ô chặn: [lệch trái so với giữa chân, rộng, sâu]; sâu đếm từ chân lên bắc. Rỗng = đi xuyên được. */
  chan: readonly (readonly [lech: number, rong: number, sau: number])[];
  /** Nền đứng được; `san` là đất nện trong sân chợ, không lấn lối lát đá; `kho` là đất khô bất kỳ (kể cả sân đất) ngoài đường; `phu` là hình phủ lên ô đá có sẵn. */
  nen: "dat" | "da" | "nuoc" | "bo" | "moi" | "san" | "kho" | "phu";
}
const mot = (rong: number, sau = 1) => [[-rong / 2, rong, sau]] as const;
/** Cửa đá và vòm sườn: hai chân, lòng giữa 3 ô để trống. */
const cua = (rong: number) => [[-1.5 - rong, rong, 1], [1.5, rong, 1]] as const; // prettier-ignore
/** Cổng, dây đèn: hai chân rộng `chan`, lòng `long` ô. */
const hai = (long: number, chan: number) => [[-long / 2 - chan, chan, 1], [long / 2, chan, 1]] as const; // prettier-ignore
const v = (ve: unknown, chan: Loai["chan"], nen: Loai["nen"] = "dat"): Loai => ({ ve: ve as Loai["ve"], chan, nen }); // prettier-ignore

export const LOAI = {
  cu_kiem: v(H.cuKiem, mot(3)),
  co_tran: v(H.coTran, mot(1)),
  kiem_cam: v(H.kiemCam, []),
  mo_kiem: v(H.moKiem, mot(2)),
  khe_1: v(() => H.vachKhe(1), mot(8, H.KHUC_KHE), "moi"),
  khe_2: v(() => H.vachKhe(2), mot(8, H.KHUC_KHE), "moi"),
  khe_3: v(() => H.vachKhe(3), mot(8, H.KHUC_KHE), "moi"),
  khe_4: v(() => H.vachKhe(4), mot(8, H.KHUC_KHE), "moi"),
  da_hu: v(H.daHu, mot(4)),
  phong_linh: v(H.phongLinh, mot(1)),
  lau_say: v(H.lauSay, [], "nuoc"),
  o_mang: v(H.oMang, mot(4, 2)),
  da_lot: v(H.daLot, mot(5)),
  xuong_mang: v(H.xuongMang, mot(7)),
  tung_co: v(H.tungCo, [[-4, 3, 1]]),
  tung_do: v(H.tungDo, mot(4)),
  tru_da: v(H.truDa, mot(3), "moi"),
  da_chong: v(H.daChong, mot(2), "moi"),
  cua_da: v(H.cuaDa, cua(2)),
  thac: v(A.thac, mot(7, 3), "da"),
  da_ghenh: v(A.daGhenh, mot(2), "nuoc"),
  den_suong: v(A.denSuong, mot(1)),
  duoc_to: v(A.duocTo, mot(8), "nuoc"),
  re_tho: v(A.reTho, mot(2), "nuoc"),
  cau_khi: v(() => A.cauKhi(5), mot(5), "bo"),
  lo_ca: v(A.loCa, mot(2)),
  so_rong: v(A.soRong, mot(8, 2)),
  suon_rong: v(A.suonRong, cua(1)),
  song_rong: v(A.songRong, mot(6)),
  bia_rong: v(A.biaRong, mot(3)),
  xac_thuyen: v(A.xacThuyen, mot(10, 2)),
  vo_oc: v(A.voOc, []),
  mo_neo: v(A.moNeo, mot(2)),
  go_troi: v(A.goTroi, mot(4)),
  choi_hoang: v(A.choiHoang, mot(4, 2)),
  gian_luoi: v(A.gianLuoi, mot(5)),
  thuyen_up: v(A.thuyenUp, mot(4)),
  chum_gio: v(A.chumGio, mot(2)),
  cau_gay: v(A.cauGay, [], "moi"),
  phong_me: v(L.phongMe, mot(4)),
  dong_la: v(L.dongLa, mot(2)),
  cong_trang: v(L.congTrang, hai(L.LONG_TRANG, 2)),
  cao_cau: v(L.caoCau, mot(2), "moi"),
  coc_cau: v(L.cocCau, mot(1)),
  lan_can: v(L.lanCan, mot(3), "moi"),
  sung_trang: v(L.sungTrang, [], "nuoc"),
  cua_dong: v(L.cuaDong, mot(5, L.SAU_DONG), "moi"),
  dai_cuu_vi: v(L.daiCuuVi, mot(6, 2)),
  o_xuong: v(L.oXuong, mot(3)),
  cong_phu: v(L.congPhu, hai(4, 2), "moi"),
  tuong_phu: v(L.tuongPhu, mot(3), "moi"),
  tuong_doc: v(L.tuongDoc, mot(1, 3), "moi"),
  nha_do: v(L.nhaDo, mot(7, 2)),
  kieu_cuoi: v(L.kieuCuoi, mot(5)),
  mo_phu: v(L.moPhu, mot(2)),
  sap_dem: v(L.sapDem, mot(4), "san"),
  day_den: v(() => L.dayDen(5), hai(4, 1), "moi"),
  do_cho: v(L.doCho, mot(2), "san"),
  cau_van: v(() => X.cauVan(5), [], "phu"),
  cau_van_hong: v(() => X.cauVan(4, 2), [], "phu"),
  coc_dam: v(X.cocDam, mot(1)),
  o_trung: v(X.oTrung, mot(3)),
  xac_lot: v(X.xacLot, mot(5)),
  cong_lang: v(X.congLang, hai(4, 1), "kho"),
  mieu_lang: v(X.mieuLang, mot(6, 3)),
  nha_ran: v(() => nhaRan({ rong: 5 }), mot(5, 3)),
  trau_da: v(X.trauDa, mot(4), "kho"),
  chum_ran: v(() => X.doLang(1), mot(2), "kho"),
  gian_da: v(() => X.doLang(2), mot(4), "kho"),
  long_ran: v(() => X.doLang(3), mot(2), "kho"),
  mieu_chay: v(X.mieuChay, mot(6, 3), "kho"),
  lu_tro: v(X.luTro, mot(2), "kho"),
  dau_ran: v(X.dauRanDa, hai(4, 2), "moi"),
  khuc_cuon: v((i: number) => X.khucCuon()[i - 1]![0], [], "phu"),
  cot_ran: v(X.cotRan, mot(2), "kho"),
  man_luoi: v(X.manLuoi, mot(6)),
  ken_to: v(X.kenTo, mot(2)),
  cay_to: v(X.cayTo, mot(2)),
} as const;
export type TenDo = keyof typeof LOAI;
/** Loài, dáng (từ 1), giữa chân hình (ô). */
export type Do = readonly [loai: TenDo, dang: number, cho: Diem];

/** Muốn đặt ở đâu: xếp theo khu. */
export const MUON: Record<string, readonly Do[]> = {
  hac_phong: [
    // Bãi Kiếm Gãy
    ["cu_kiem", 1, [160, 15]], ["co_tran", 1, [155, 14]], ["co_tran", 2, [172, 15]], ["co_tran", 1, [165, 28]], ["co_tran", 2, [148, 19]],
    ["mo_kiem", 1, [152, 15]], ["mo_kiem", 1, [167, 14]], ["mo_kiem", 1, [162, 25]], ["mo_kiem", 1, [175, 21]],
    ["kiem_cam", 1, [156, 17]], ["kiem_cam", 2, [164, 16]], ["kiem_cam", 3, [150, 13]], ["kiem_cam", 4, [170, 18]], ["kiem_cam", 2, [158, 24]], ["kiem_cam", 1, [168, 24]], ["kiem_cam", 3, [172, 24]], ["kiem_cam", 4, [147, 15]], ["kiem_cam", 2, [162, 12]], ["kiem_cam", 1, [174, 17]], ["kiem_cam", 2, [155, 11]], ["kiem_cam", 3, [165, 21]],
    // Khe Gió Hú: sườn khe ở `KHE`
    ["da_hu", 1, [157, 72]], ["da_hu", 2, [164, 47]], ["phong_linh", 1, [155.5, 43]], ["phong_linh", 2, [163, 56]], ["phong_linh", 1, [156, 65]], ["da_hu", 1, [163, 33]],
    // Đầm Mãng
    ["o_mang", 1, [185, 134]], ["xuong_mang", 1, [172, 133]], ["da_lot", 1, [148, 117]], ["o_mang", 1, [174, 126]], ["da_lot", 1, [164, 149]], ["xuong_mang", 1, [140, 138]],
    ["lau_say", 1, [144, 129]], ["lau_say", 2, [146, 126]], ["lau_say", 3, [153, 124]], ["lau_say", 4, [160, 127]], ["lau_say", 1, [162, 134]], ["lau_say", 2, [157, 138]], ["lau_say", 3, [170, 142]], ["lau_say", 4, [168, 124]], ["lau_say", 1, [151, 139]], ["lau_say", 3, [148, 134]], ["lau_say", 2, [176, 143]], ["lau_say", 4, [159, 144]],
    // Rừng Tùng Nghiêng
    ["tung_co", 1, [93, 139]], ["tung_co", 1, [110, 144]], ["tung_co", 1, [83, 158]], ["tung_co", 1, [78, 133]], ["tung_do", 1, [87, 143]], ["tung_do", 2, [104, 147]], ["tung_do", 1, [103, 138]], ["tung_do", 2, [90, 131]], ["tung_do", 1, [114, 151]],
    // Hoang Thạch Lâm
    ["cua_da", 1, [34, 134]], ["tru_da", 2, [28, 139]], ["tru_da", 1, [40, 138]], ["tru_da", 2, [22, 133]], ["tru_da", 1, [18, 129]], ["tru_da", 3, [30, 128]], ["tru_da", 2, [42, 129]], ["tru_da", 3, [46, 133]], ["tru_da", 1, [24, 145]], ["tru_da", 2, [48, 141]], ["tru_da", 3, [33, 144]], ["tru_da", 1, [12, 136]], ["tru_da", 2, [36, 119]], ["da_chong", 1, [26, 131]], ["da_chong", 1, [44, 138]], ["da_chong", 1, [20, 139]], ["da_chong", 1, [39, 128]],
  ],
  am_suong: [
    // Ghềnh Sương
    ["thac", 1, [169.5, 11]], ["da_ghenh", 2, [166, 14]], ["da_ghenh", 1, [172, 15]], ["da_ghenh", 3, [168, 18]], ["da_ghenh", 1, [168, 27]], ["da_ghenh", 2, [172, 31]], ["da_ghenh", 3, [176, 34]], ["da_ghenh", 1, [179, 40]],
    ["den_suong", 1, [161, 20]], ["den_suong", 2, [172, 20]], ["den_suong", 1, [155, 27]], ["den_suong", 2, [150, 34]],
    // Rừng Đước Ngập
    ["duoc_to", 1, [163, 64]], ["duoc_to", 1, [175, 74]], ["duoc_to", 1, [168, 89]], ["duoc_to", 1, [178, 58]],
    ["cau_khi", 1, [158.5, 78]], ["cau_khi", 1, [168.5, 73]], ["re_tho", 1, [158, 62]], ["re_tho", 2, [170, 62]], ["re_tho", 3, [170, 76]], ["re_tho", 4, [179, 71]], ["re_tho", 1, [158, 77]], ["re_tho", 2, [164, 90]], ["re_tho", 3, [177, 57]], ["re_tho", 4, [164, 59]], ["lo_ca", 1, [157, 74]], ["lo_ca", 2, [168, 80]], ["lo_ca", 1, [150, 70]],
    // Mộ Rồng: một bộ xương cuộn, sọ quay về tây, sườn, lưng rồi đuôi vòng lại phía dưới
    ["so_rong", 1, [169, 129]], ["suon_rong", 1, [175.5, 130]], ["suon_rong", 1, [180.5, 133]], ["song_rong", 2, [178.5, 137]], ["song_rong", 3, [171.5, 138]], ["bia_rong", 1, [166, 134]], ["bia_rong", 1, [183, 125]],
    // Bãi Triều Rút
    ["xac_thuyen", 1, [106, 153]], ["mo_neo", 1, [96, 151]], ["go_troi", 1, [90, 155]], ["go_troi", 2, [116, 158]], ["go_troi", 1, [128, 152]], ["thuyen_up", 1, [136, 158]],
    ["vo_oc", 1, [99, 155]], ["vo_oc", 2, [113, 149]], ["vo_oc", 3, [94, 147]], ["vo_oc", 4, [102, 147]], ["vo_oc", 1, [121, 161]], ["vo_oc", 3, [109, 158]], ["vo_oc", 2, [87, 158]], ["vo_oc", 4, [131, 158]],
    // Xóm Chài Bỏ Hoang
    ["choi_hoang", 1, [40, 135]], ["choi_hoang", 2, [51, 136]], ["choi_hoang", 2, [37, 145]], ["choi_hoang", 1, [26, 142]], ["choi_hoang", 1, [51, 146]],
    ["gian_luoi", 1, [44, 141]], ["gian_luoi", 1, [31, 150]], ["thuyen_up", 2, [40, 152]], ["thuyen_up", 1, [56, 150]], ["chum_gio", 1, [36, 136]], ["chum_gio", 2, [55, 137]], ["chum_gio", 1, [47, 147]], ["chum_gio", 2, [30, 143]],
  ],
  ho_lam_hai: [
    // Rừng Phong Lửa
    ["phong_me", 1, [162, 22]], ["dong_la", 3, [157, 23]], ["dong_la", 1, [166, 25]], ["dong_la", 2, [154, 28]], ["dong_la", 1, [165, 32]], ["dong_la", 3, [170, 20]], ["dong_la", 2, [150, 35]], ["dong_la", 1, [158, 38]], ["dong_la", 2, [174, 28]], ["dong_la", 1, [148, 24]], ["dong_la", 3, [160, 14]],
    // Hồ Nguyệt Ảnh: cầu và lan can ở `coDinh`
    ["cao_cau", 1, [152, 79]], ["cao_cau", 1, [152, 82]], ["cao_cau", 2, [184, 74]], ["cao_cau", 2, [184, 77]], ["coc_cau", 1, [164.5, 76]], ["coc_cau", 2, [171.5, 80]],
    ["sung_trang", 1, [158, 75]], ["sung_trang", 2, [161, 85]], ["sung_trang", 3, [166, 84]], ["sung_trang", 1, [174, 81]], ["sung_trang", 2, [177, 70]], ["sung_trang", 3, [169, 67]], ["sung_trang", 2, [156, 84]], ["sung_trang", 1, [179, 79]], ["sung_trang", 3, [173, 65]], ["sung_trang", 1, [163, 88]], ["sung_trang", 3, [160, 76]],
    // Cửu Động: cửa nhìn ra nam nên chỉ các hõm bắc, đông, tây có cửa; ba hõm nam là ổ xương
    ["dai_cuu_vi", 1, [167, 144]], ["cua_dong", 1, [170.5, 130]], ["cua_dong", 2, [177.5, 134]], ["cua_dong", 3, [180.5, 142]], ["cua_dong", 2, [154.5, 138]], ["cua_dong", 1, [154.5, 145]],
    ["o_xuong", 1, [162.5, 153]], ["o_xuong", 2, [172.5, 151]], ["o_xuong", 1, [176.5, 147]], ["o_xuong", 2, [160, 147]],
    // Phủ Vô Chủ: tường và cổng ở `coDinh`
    ["nha_do", 1, [86.5, 145]], ["nha_do", 2, [105.5, 145]], ["nha_do", 2, [87.5, 155]], ["kieu_cuoi", 1, [100.5, 146]],
    ["mo_phu", 1, [101, 153]], ["mo_phu", 2, [104, 153]], ["mo_phu", 1, [107, 153]], ["mo_phu", 2, [102, 156]], ["mo_phu", 1, [106, 156]], ["mo_phu", 1, [109, 156]],
    // Chợ Đêm Hồ Ảnh: mỗi ô sân một sạp, lối lát đá để trống
    ["sap_dem", 1, [21, 138]], ["sap_dem", 2, [29, 138]], ["sap_dem", 3, [37, 138]], ["sap_dem", 2, [45, 138]], ["sap_dem", 3, [21, 145]], ["sap_dem", 1, [29, 145]], ["sap_dem", 2, [37, 145]], ["sap_dem", 1, [45, 145]], ["sap_dem", 1, [29, 152]], ["sap_dem", 3, [37, 152]],
    ["do_cho", 1, [20, 140]], ["do_cho", 2, [30, 140]], ["do_cho", 1, [36, 140]], ["do_cho", 2, [46, 140]], ["do_cho", 1, [28, 148]], ["do_cho", 2, [38, 147]], ["do_cho", 3, [23, 150]],
    ["day_den", 1, [33, 134]], ["day_den", 1, [25, 142]], ["day_den", 1, [41, 142]], ["day_den", 1, [33, 149]],
  ],
  ma_xa_hoang: [
    // Đầm Xà Quật: cầu ván ở `coDinh`
    ["coc_dam", 1, [151, 46]], ["coc_dam", 2, [145, 42]], ["coc_dam", 3, [156, 30]], ["coc_dam", 1, [172, 30]], ["coc_dam", 2, [166, 47]], ["coc_dam", 3, [157, 13]], ["coc_dam", 1, [176, 14]], ["coc_dam", 2, [184, 31]],
    ["o_trung", 1, [165, 24]], ["o_trung", 2, [161, 39]], ["o_trung", 1, [174, 23]], ["o_trung", 2, [151, 29]], ["o_trung", 1, [172, 46]], ["o_trung", 2, [164, 13]], ["xac_lot", 1, [173, 39]], ["xac_lot", 1, [156, 21]], ["xac_lot", 1, [143, 30]],
    // Làng Thờ Xà: nhà và miếu ở `coDinh`
    ["trau_da", 1, [159, 80]], ["trau_da", 2, [173, 81]], ["chum_ran", 1, [162, 79]], ["chum_ran", 1, [177, 80]], ["gian_da", 1, [169, 89]], ["long_ran", 1, [154, 85]], ["long_ran", 1, [178, 84]], ["chum_ran", 1, [153, 82]], ["coc_dam", 3, [157, 72]], ["coc_dam", 3, [175, 72]],
    // Chín Miếu Tro: miếu ở `coDinh`
    ["lu_tro", 1, [165, 133]], ["lu_tro", 2, [155, 135]], ["lu_tro", 1, [180, 136]], ["lu_tro", 2, [171, 144]], ["lu_tro", 1, [154, 145]], ["lu_tro", 1, [166, 155]], ["lu_tro", 2, [179, 155]],
    // Bàn Xà Cổ Miếu: rắn cuộn ở `coDinh`
    ["lu_tro", 1, [97, 144]], ["cot_ran", 1, [94, 146]], ["cot_ran", 1, [100, 146]], ["cot_ran", 1, [77, 134]], ["cot_ran", 2, [87, 133]], ["cot_ran", 2, [98, 131]], ["cot_ran", 2, [107, 133]],
    // Rừng Tơ Chu Tộc
    ["cay_to", 1, [32, 140]], ["cay_to", 2, [22, 135]], ["cay_to", 2, [42, 147]], ["cay_to", 1, [20, 150]], ["cay_to", 2, [41, 134]], ["cay_to", 1, [34, 155]], ["cay_to", 2, [12, 140]],
    ["man_luoi", 1, [25, 142]], ["man_luoi", 2, [36, 132]], ["man_luoi", 1, [40, 141]], ["man_luoi", 2, [26, 151]], ["man_luoi", 1, [15, 146]],
    ["ken_to", 1, [29, 143]], ["ken_to", 2, [36, 144]], ["ken_to", 3, [30, 136]], ["ken_to", 1, [19, 140]], ["ken_to", 2, [24, 147]], ["ken_to", 3, [44, 142]], ["ken_to", 1, [38, 150]], ["ken_to", 2, [30, 130]], ["ken_to", 1, [14, 135]], ["ken_to", 3, [32, 149]],
  ],
}; // prettier-ignore

/** Món phải đứng ĐÚNG chỗ: lan can hai mép cầu, cổng trăng trên gò, tường và cổng phủ; rắn cuộn, nhà và miếu trên nền có sẵn, cầu ván bắc trên nước. */
function coDinh(id: string): Do[] {
  if (id === "ma_xa_hoang")
    return [
      ...(X.khucCuon() as [unknown, Diem][]).map(([, c], i): Do => ["khuc_cuon", i + 1, c]),
      ["dau_ran", 1, [X.CUON.dau_ran[0]!, X.CUON.dau_ran[1]!]],
      ["mieu_lang", 1, [166, 76]],
      ...([[157.5, 77], [174.5, 78], [157.5, 88], [173.5, 87]] as const).map((c): Do => ["nha_ran", 1, c]),
      ["cong_lang", 1, [164, 87]],
      ...MIEU.map(([x, y], i): Do => ["mieu_chay", [1, 3, 2, 3, 2, 3, 2, 3, 1][i]!, [x + 1, y + 2]]),
      // cầu cụt: một đầu gác bờ, đầu kia chìa ra đầm
      ["cau_van", 1, [171.3, 18.3]], ["cau_van", 1, [178.7, 20.3]], ["cau_van_hong", 1, [140.7, 29.3]], ["cau_van_hong", 1, [171.8, 34.3]], ["cau_van", 1, [178.7, 36.3]],
    ]; // prettier-ignore
  if (id !== "ho_lam_hai") return [];
  const ra: Do[] = [["cong_trang", 1, [168, 78]], ["cong_phu", 1, [PHU.cong, PHU.y + 1]]]; // prettier-ignore
  // nhịp tây bắt đầu sau hai con cáo đá ở đầu cầu; mỗi nhịp có một tấm vỡ
  for (const [n, [x, y]] of CAU.entries())
    for (let k = 0; k < 4; k++) {
      const a = x + 1.5 + k * 3 + (n ? 0 : 2);
      ra.push(["lan_can", k === 2 && !n ? 2 : 1, [a, y]], ["lan_can", k === 1 && n ? 2 : 1, [a, y + 3]]); // prettier-ignore
    }
  const { x, y, w, h, cong } = PHU;
  // dáng đổ xen dáng nguyên, hai đầu quãng tường luôn nguyên để góc không hở
  const DANG = [1, 3, 4, 1, 1, 2, 1, 1, 2, 1];
  for (const hang of [0, 10, h - 1])
    for (let i = 0, a = x; a < x + w; a += 3, i++) {
      if (hang < h - 1 && a === cong - 4) a = cong + 4;
      if (hang === h - 1 && a === cong - 1) a = cong + 1;
      ra.push(["tuong_phu", DANG[(i + hang) % DANG.length]!, [a + 1.5, y + hang + 1]]);
    }
  for (const a of [x, x + w - 1])
    for (const [i, b] of [4, 7, 10, 14, 17, 20].entries())
      ra.push(["tuong_doc", (i + a) % 5 === 1 ? 2 : 1, [a + 0.5, y + b]]);
  return ra;
}

/** Khe Gió Hú: mỗi sườn là [giữa sườn, hàng chân đầu nam, số khúc], các khúc nối khít từ nam lên bắc thành một dải. */
const KHE = [[150, 66, 3], [171, 74, 4], [184, 70, 3]] as const; // prettier-ignore

/** Xếp đồ: trả chỗ thật, ô bị chặn (`chan`) và ô không để cây mọc (`don`). Ưu tiên chỗ muốn, không được thì ô hợp lệ gần nhất trong 5 ô. */
export function xepDo(p: BanPhac, g = luoi(p)) {
  const [W, Ho] = p.moi;
  const chan = new Uint8Array(W * Ho);
  const ra: Do[] = [];
  const thuoc = (loai: TenDo, [x, y]: Diem): number[] =>
    LOAI[loai].chan.flatMap(([l, r, s]) =>
      Array.from({ length: r * s }, (_, i) => (y - 1 - Math.floor(i / r)) * W + Math.round(x + l) + (i % r))); // prettier-ignore
  const duoc = (loai: TenDo, c: Diem) => {
    const { nen, chan: ch, ve: _ } = LOAI[loai];
    const o = ch.length ? thuoc(loai, c) : [(c[1] - 1) * W + Math.floor(c[0])];
    const hop = (i: number) => {
      const t = g[i]! as T;
      if (nen === "san") return !chan[i] && t === T.Dirt;
      if (nen === "kho") return !chan[i] && t !== T.Water && t !== T.Rock && toiDuong((i % W) + 0.5, Math.floor(i / W) + 0.5, DUONG) >= 1.35; // prettier-ignore
      if (chan[i] || t === T.Dirt) return false;
      if (nen === "moi") return true;
      if (nen === "nuoc") return t === T.Water;
      // cầu khỉ: đầu tây gác lên bờ, còn lại trên nước
      if (nen === "bo") return i === o[0] ? t !== T.Water && t !== T.Rock : t === T.Water;
      return t !== T.Water && (nen === "da" ? t === T.Rock : t !== T.Rock);
    };
    // ổ trứng, vỏ ốc nằm hẳn trên đất, không thò ra mặt nước
    if ((loai === "o_mang" || loai === "vo_oc" || loai === "o_trung") && o.some((i) => [-W, -1, 1, W].some((e) => g[i + e] === T.Water))) return false; // prettier-ignore
    // hai chân rời là cửa để đi qua: lòng cửa cũng phải trống
    const [trai, phai] = ch;
    const long = phai ? Array.from({ length: phai[0] - trai![0] - trai![1] }, (_, k) => (c[1] - 1) * W + Math.round(c[0] + trai![0] + trai![1]) + k) : []; // prettier-ignore
    return o.every(hop) && long.every((i) => g[i] === T.Tree || !BLOCKING.has(g[i]! as T));
  };
  const dat = (d: Do) => {
    ra.push(d);
    for (const i of thuoc(d[0], d[2])) chan[i] = 1;
  };
  coDinh(p.id).forEach(dat);
  if (p.id === "hac_phong")
    for (const [i, [x, y, n]] of KHE.entries())
      for (let k = 0; k < n; k++)
        dat([
          k === 0 ? "khe_3" : k === n - 1 ? "khe_1" : (i + k) % 2 ? "khe_2" : "khe_4",
          1,
          [x, y - k * H.KHUC_KHE],
        ]);
  const LECH = Array.from({ length: 121 }, (_, i) => [(i % 11) - 5, Math.floor(i / 11) - 5] as const)
    .sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); // prettier-ignore
  const hong: Do[] = [];
  for (const d of MUON[p.id] ?? []) {
    const [x, y] = d[2];
    // thác tựa vách: cho chân lấn vũng nước, không đòi đủ ô đá
    const l = d[0] === "thac" ? LECH[0] : LECH.find(([a, b]) => duoc(d[0], [x + a, y + b]));
    if (l) dat([d[0], d[1], [x + l[0], y + l[1]]]);
    else hong.push(d);
  }
  // chừa cây quanh đồ cảnh một ô, phía trước (nam) hai ô vì tán cây cao che mất chân đồ
  const don = new Uint8Array(W * Ho);
  for (const [loai, , c] of ra) {
    const o = LOAI[loai].chan.length ? thuoc(loai, c) : [(c[1] - 1) * W + Math.floor(c[0])];
    for (const i of o)
      for (let b = -1; b <= 2; b++) for (let a = -1; a <= 1; a++) don[i + b * W + a] = 1;
  }
  return { do: ra, chan, don, hong };
}

/** Lưới ô đưa vào game (chỉ sửa ở đất mới): bỏ cây quanh chân đồ cảnh; đá cuội dưới và sát sườn khe cũng bỏ, để sườn tựa thẳng lên cỏ. */
export function luoiGame(p: BanPhac, g = luoi(p)): Uint8Array {
  const { do: ds, don } = xepDo(p, g);
  const [[cw, ch], [W]] = [p.cu, p.moi];
  // cây sát trụ dịch chuyển (kể cả hai hàng phía trước, tán che ngược lên) cũng dọn
  for (const [, [x, y]] of p.dichChuyen)
    for (let b = -1; b <= 2; b++)
      for (let a = -2; a <= 2; a++) don[(Math.floor(y) + b) * W + Math.floor(x) + a] = 1;
  const da = new Uint8Array(g.length);
  for (const [loai, , [x, y]] of ds)
    if (loai.startsWith("khe_"))
      for (let b = -H.KHUC_KHE - 3; b < 2; b++) for (let a = -7; a < 7; a++) da[(y + b) * W + x + a] = 1; // prettier-ignore
  return g.map((t, i) => {
    if (i % W < cw && i < ch * W) return t;
    return (don[i] && t === T.Tree) || (da[i] && (t === T.Rock || t === T.Tree)) ? T.Grass : t;
  });
}
