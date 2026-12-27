import { describe, expect, it } from "vitest";
import {
  JOIN_WRONG_MAP,
  TRAVEL_COMBAT_LOCK_MS,
  TRAVEL_COOLDOWN_MS,
  TRAVEL_JOIN_TIMEOUT_MS,
  parseWrongMap,
  roomNameOf,
  wrongMapMessage,
} from "./travel";
import {
  AM_SUONG_ID,
  DEFAULT_MAP_ID,
  HAC_PHONG_ID,
  MAPS,
  HAN_VAN_ID,
  HO_LAM_HAI_ID,
  LIET_HO_HOANG_ID,
  LANG_HOANG_ID,
  MA_XA_HOANG_ID,
  LINH_VIEN_SON_ID,
  U_HUNG_LINH_ID,
  TRIEU_KHU_ID,
  U_HON_DIEN_ID,
  KIEM_TRACH_ID,
  THIEN_MON_HA_ID,
  UY_VAN_ID,
} from "./map";
import { ROOM_NAME } from "./game";
import { NPCS, npcsOfMap } from "./npcs";

describe("chuyển bản đồ: hợp đồng (M3 bước 1)", () => {
  it("wrongMapMessage và parseWrongMap khứ hồi; chỉ nhận đúng mã lỗi và đúng tiền tố", () => {
    expect(wrongMapMessage(HAC_PHONG_ID)).toBe("wrong_map:hac_phong");
    expect(parseWrongMap(JOIN_WRONG_MAP, wrongMapMessage(HAC_PHONG_ID))).toBe(HAC_PHONG_ID);
    expect(parseWrongMap(JOIN_WRONG_MAP, wrongMapMessage(DEFAULT_MAP_ID))).toBe(DEFAULT_MAP_ID);
  });

  it("parseWrongMap: lỗi khác, thông điệp rác, id rỗng đều là undefined (không ném)", () => {
    expect(parseWrongMap(409, wrongMapMessage(HAC_PHONG_ID))).toBeUndefined();
    expect(parseWrongMap(JOIN_WRONG_MAP, "Nhân vật này đang ở trong game.")).toBeUndefined();
    expect(parseWrongMap(JOIN_WRONG_MAP, "wrong_map:")).toBeUndefined();
    expect(parseWrongMap(JOIN_WRONG_MAP, "xwrong_map:hac_phong")).toBeUndefined();
    for (const bad of [undefined, null, 5, {}, [], Symbol.iterator])
      expect(parseWrongMap(JOIN_WRONG_MAP, bad)).toBeUndefined();
    for (const bad of [undefined, null, "421", {}, Number.NaN])
      expect(parseWrongMap(bad, wrongMapMessage(HAC_PHONG_ID))).toBeUndefined();
  });

  it("mã lỗi không trùng các mã cũ của server (400, 403, 409)", () => {
    expect(new Set([JOIN_WRONG_MAP, 400, 403, 409]).size).toBe(4);
  });

  it("roomNameOf: bản đồ mặc định giữ ROOM_NAME; mỗi bản đồ một tên khác nhau, chỉ gồm chữ thường, số, gạch dưới", () => {
    expect(roomNameOf(DEFAULT_MAP_ID)).toBe(ROOM_NAME);
    expect(roomNameOf(HAC_PHONG_ID)).toBe("world_hac_phong");
    const names = MAPS.map((m) => roomNameOf(m.id));
    expect(new Set(names).size).toBe(MAPS.length);
    for (const n of names) expect(n).toMatch(/^[a-z0-9_]+$/);
    // Id bản đồ không được làm tên phòng của bản đồ này trùng tên phòng bản đồ kia
    for (const a of MAPS)
      for (const b of MAPS) if (a !== b) expect(roomNameOf(a.id)).not.toBe(roomNameOf(b.id));
  });

  it("hằng số hợp lý: hồi chiêu và khoá giao chiến dương, chờ vào phòng đích đủ lâu hơn hồi chiêu", () => {
    for (const v of [TRAVEL_COOLDOWN_MS, TRAVEL_COMBAT_LOCK_MS, TRAVEL_JOIN_TIMEOUT_MS])
      expect(Number.isFinite(v) && v > 0).toBe(true);
    expect(TRAVEL_JOIN_TIMEOUT_MS).toBeGreaterThan(TRAVEL_COOLDOWN_MS);
  });

  it("npcsOfMap: NPC không ghi mapId thuộc Lạc Hà; Hắc Phong Cốc có lái buôn + trạm úy Thanh Lộ (D7 #755); Âm Sương Trạch có ba NPC Vọng Sương; Hàn Vân Lĩnh có ba NPC Hàn Vân; id lạ rỗng", () => {
    expect(npcsOfMap(DEFAULT_MAP_ID)).toEqual(NPCS.filter((n) => n.mapId === undefined));
    expect(npcsOfMap(DEFAULT_MAP_ID).map((n) => n.id)).toEqual([
      "truong_tran",
      "duoc_su",
      "tho_ren",
      "cao_thi",
      "an_gia_van_mong", // Kỳ ngộ #2037 lát 1: ẩn giả Đỗ Tang (vách đá Vân Mộng)
      "an_gia_ho_dan", // Kỳ ngộ #2037 lát 1: ẩn giả Dạ Giang (bến hồ Lạc Hà)
      "thu_mon",
      "vo_nhai", // Thủ Môn Vô Nhai (Diêu Không, #2055 lát T4): NPC mở tháp Vô Nhai Uyên ở Lạc Hà Trấn
      "lao_dan", // Lò đan (nghề nhỏ lát 1, #763): NPC trạm alchemy ở Lạc Hà Trấn
      "lao_phu", // Bàn phù (nghề nhỏ lát 2, #817): NPC trạm talisman ở Lạc Hà Trấn
      "tong_cam_nhi", // Ngoại trang (#2003): người bán phục sức
      "cam_tu_guong", // Ngoại trang (#2003): Thợ Tóc
    ]);
    expect(npcsOfMap(HAC_PHONG_ID).map((n) => n.id)).toEqual(["lai_buon", "tran_uy"]); // D7 #755: thêm trạm úy giao việc hằng ngày
    expect(npcsOfMap(AM_SUONG_ID).map((n) => n.id)).toEqual([
      "tram_truong",
      "lai_buon_suong",
      "tho_ren_suong",
    ]);
    expect(npcsOfMap(HAN_VAN_ID).map((n) => n.id)).toEqual([
      "tram_truong_han",
      "lai_buon_han",
      "tho_ren_han",
      "uy_tri_han", // mục 83 #2036: sứ giả Huyền Vũ Môn (điểm đến tông môn nguồn) + 2 việc phụ
      "to_kiem_thanh", // mục 83 #3132: sứ giả Thanh Vân Kiếm Tông (điểm đến tông môn nguồn) + 1 việc phụ
      "yen_bac_quy", // mục 83 #3132 PR2: kiếm khách Ngân Hạc Kiếm Tông (liên lạc Ngân Hạc ↔ Huyền Vũ) + 1 việc phụ
    ]);
    // Lang Hoang: ẩn giả Sương Canh (kỳ ngộ #2037 lát 2) + thợ rèn Tuyết Đao (bộ V Hóa Thần, D1 #1466 lát A2) + ba NPC giao việc phụ (#1465 giai đoạn 2 lát 1) + hai cao nhân chuỗi chính (lát 2); Uy Vân Kinh chưa có NPC
    expect(npcsOfMap(LANG_HOANG_ID).map((n) => n.id)).toEqual([
      "an_gia_suong_canh", // Kỳ ngộ #2037 lát 2: ẩn giả Sương Canh (đài canh gò băng)
      "tho_ren_tuyet_dao",
      "quan_uy_tuyet_dao",
      "lai_buon_tuyet_dao",
      "do_thap_tam_nuong",
      "doan_moc_thu",
      "lac_thanh_son",
    ]);
    // Uy Vân Kinh: năm NPC giao / dẫn chuỗi chương 6 (#1465 giai đoạn 2 lát 3) + thợ rèn Mặc Lão Thiết (D1 #1466 lát D2)
    expect(npcsOfMap(UY_VAN_ID).map((n) => n.id)).toEqual([
      "do_uy_uy_van",
      "dam_ba",
      "co_tan",
      "dao_co_do_tin",
      "phong_chu",
      "tho_ren_uy_van",
    ]);
    // Triều Khư (#1663 lát 7-B1 / 7-C): ẩn giả Tro Viễn (kỳ ngộ #2037 lát 2) + thợ rèn Hải Lão Thiết (bộ VI) + năm NPC chương 7; U Hồn Điện (lát 8-B1): thợ rèn Sa Lão Thiết ở Vọng Quan (bộ VII)
    expect(npcsOfMap(TRIEU_KHU_ID).map((n) => n.id)).toEqual([
      "an_gia_binh_tro", // Kỳ ngộ #2037 lát 2: ẩn giả Tro Viễn (bến Vong Xuyên)
      "tho_ren_ben_vong_xuyen",
      "lao_do",
      "minh_do",
      "ong_chai_trieu_khu",
      "quy_tram",
      "nguoi_giu_den_ben",
    ]);
    expect(npcsOfMap(U_HON_DIEN_ID).map((n) => n.id)).toEqual([
      "tho_ren_vong_quan",
      "quan_uy_vong_quan",
      "bang_that",
      "tho_mo_ho_tam_chi",
      "lai_buon_vong_quan",
      "thu_bia_hat",
      "an_gia_thanh_xa",
      "an_gia_tam_thuy",
    ]);
    // Kiếm Trạch (#1703 lát 9-B1 / 9-C): thợ rèn Đoạn Lão Thiết (bộ VIII) và bốn NPC giao việc chương 9
    expect(npcsOfMap(KIEM_TRACH_ID).map((n) => n.id)).toEqual([
      "tho_ren_tieu_phong_quan",
      "quan_thu_tieu_phong",
      "kiem_nhan_gia",
      "sa_di_giu_bia",
      "doi_truong_tuan_tieu_phong",
    ]);
    // Thiên Môn Hạ (#1703 lát 10-B): thợ rèn Băng Lão Thiết (bộ IX) và bốn NPC giao việc chương 10 (#1703 lát 10-C)
    expect(npcsOfMap(THIEN_MON_HA_ID).map((n) => n.id)).toEqual([
      "tho_ren_ben_cuoi",
      "lao_do_ben_cuoi",
      "ninh_tam_sinh",
      "phong_chu_tam_thien",
      "nguoi_dem_nam",
    ]);
    // Liệt Hổ Hoang (#2496): hai NPC Tranh Cường Trạm
    expect(npcsOfMap(LIET_HO_HOANG_ID).map((n) => n.id)).toEqual([
      "tram_truong_tranh_cuong",
      "tho_san_tranh_cuong",
    ]);
    // Hồ Lâm Hải (#2106): hai NPC Mị Ảnh Trạm (trạm trưởng giao hai việc, chủ quán trà giao một việc) + ẩn giả kỳ ngộ Tịch Yên (lát 4)
    expect(npcsOfMap(HO_LAM_HAI_ID).map((n) => n.id)).toEqual([
      "tram_truong_mi_anh",
      "ba_tra_mi_anh",
      "an_gia_tich_yen",
    ]);
    // Ma Xà Hoang (#2036 lô 2 + lô ii): hai NPC trạm Hương Hỏa (CHỈ lời thoại) + sứ giả Huệ Nghiêm giao một việc phụ Kim Cương Tự (lô ii, #2820; việc phụ thứ hai để sau)
    expect(npcsOfMap(MA_XA_HOANG_ID).map((n) => n.id)).toEqual([
      "huong_hoa_tram_truong",
      "huong_hoa_mi_dien",
      "hue_nghiem",
    ]);
    // Linh Viên Sơn (#2499): hai NPC trạm, chỉ lời thoại
    expect(npcsOfMap(LINH_VIEN_SON_ID).map((n) => n.id)).toEqual([
      "thinh_kinh_tram_truong",
      "thinh_kinh_chep_kinh",
    ]);
    // U Hùng Lĩnh (#2514): hai NPC trạm, chỉ lời thoại
    expect(npcsOfMap(U_HUNG_LINH_ID).map((n) => n.id)).toEqual([
      "the_an_tram_truong",
      "the_an_giu_so",
    ]);
    // mọi NPC thuộc đúng một bản đồ có thật
    expect(
      npcsOfMap(DEFAULT_MAP_ID).length +
        npcsOfMap(HAC_PHONG_ID).length +
        npcsOfMap(AM_SUONG_ID).length +
        npcsOfMap(HAN_VAN_ID).length +
        npcsOfMap(LANG_HOANG_ID).length +
        npcsOfMap(UY_VAN_ID).length +
        npcsOfMap(TRIEU_KHU_ID).length +
        npcsOfMap(U_HON_DIEN_ID).length +
        npcsOfMap(KIEM_TRACH_ID).length +
        npcsOfMap(THIEN_MON_HA_ID).length +
        npcsOfMap(HO_LAM_HAI_ID).length +
        npcsOfMap(MA_XA_HOANG_ID).length +
        npcsOfMap(LINH_VIEN_SON_ID).length +
        npcsOfMap(LIET_HO_HOANG_ID).length +
        npcsOfMap(U_HUNG_LINH_ID).length,
    ).toBe(NPCS.length);
    expect(npcsOfMap("constructor")).toEqual([]);
  });
});
