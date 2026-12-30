// BẢNG NỐI khoảnh khắc của trùm (#2900): loại quái -> họ, dữ liệu để nối vào game khi hình được duyệt. Game CHƯA đọc tệp này.
// - `the`: mã tờ [xuất hiện, chuyển pha, gục]; lớp vẽ (`lop` trước / sau thân) nằm ở từng mục của `KHOANH_KHAC`.
// - `lo_dien`: khung của tờ xuất hiện mà trùm bắt đầu HIỆN (trước đó ẩn): lúc hiệu ứng còn che dày nhất, ngay sau đó màn mở ra.
// - `than`: bề ngang x cao (px) của hình trùm lúc đứng; `phong`: hệ số phóng tờ quanh NEO chân (76, 122), 1.5 khi thân rộng > 110 hoặc cao > 100.

export const HO_TRUM = {
  xa: {
    ten: "Họ Xà",
    the: ["KT-01", "KT-02", "KT-03"],
    lo_dien: 3,
    trum: {
      mang: { than: [45, 55], phong: 1 },
      thanh_xa: { than: [52, 39], phong: 1 },
      huyen_lan_xa_quan: { than: [50, 49], phong: 1 },
      bach_mieu_xa_vuong: { than: [52, 59], phong: 1 },
    },
  },
  giao: {
    ten: "Họ Giao",
    the: ["KT-04", "KT-05", "KT-06"],
    lo_dien: 4,
    trum: {
      hac_giao: { than: [67, 57], phong: 1 },
      tram_uyen_lao_giao: { than: [75, 53], phong: 1 },
      long_huyet_giao_vuong: { than: [74, 67], phong: 1 },
      giao_hoang: { than: [88, 87], phong: 1 },
      tran_uyen_giao: { than: [75, 104], phong: 1.5 },
      phuc_hai_giao: { than: [120, 71], phong: 1.5 },
      giao_thu_mo: { than: [121, 68], phong: 1.5 },
    },
  },
  soi: {
    ten: "Họ Sói",
    the: ["KT-07", "KT-08", "KT-09"],
    lo_dien: 4,
    trum: {
      lang_vuong: { than: [53, 43], phong: 1 },
      thien_lang_vuong: { than: [76, 61], phong: 1 },
    },
  },
  ho: {
    ten: "Họ Hổ",
    the: ["KT-10", "KT-11", "KT-12"],
    lo_dien: 4,
    trum: {
      ho_hoang_tan_hon: { than: [106, 66], phong: 1 },
      bach_sat_ho_vuong: { than: [82, 62], phong: 1 },
    },
  },
  ho_ly: {
    ten: "Họ Hồ",
    the: ["KT-13", "KT-14", "KT-15"],
    lo_dien: 4,
    trum: {
      ngoc_dien_ho_co: { than: [52, 51], phong: 1 },
      van_tuong_ho_vuong: { than: [60, 62], phong: 1 },
    },
  },
  vien: {
    ten: "Họ Viên",
    the: ["KT-16", "KT-17", "KT-18"],
    lo_dien: 4,
    trum: {
      vien_lao_to: { than: [61, 57], phong: 1 },
      thinh_phap_vien_vuong: { than: [61, 69], phong: 1 },
    },
  },
  hung: {
    ten: "Họ Hùng",
    the: ["KT-19", "KT-20", "KT-21"],
    lo_dien: 4,
    trum: { u_hung_vuong: { than: [83, 74], phong: 1 } },
  },
  hat: {
    ten: "Họ Hạt",
    the: ["KT-22", "KT-23", "KT-24"],
    lo_dien: 4,
    trum: {
      tu_sa_hat_vuong: { than: [98, 81], phong: 1 },
      hat_hoang_thu_lang: { than: [120, 97], phong: 1.5 },
    },
  },
  huyet_ma: {
    ten: "Họ Huyết Ma",
    the: ["KT-25", "KT-26", "KT-27"],
    lo_dien: 4,
    trum: {
      huyet_hai_lao_ma: { than: [64, 49], phong: 1 },
      huyet_ma_ho_phap: { than: [58, 68], phong: 1 },
    },
  },
  chien_hon: {
    ten: "Họ Chiến Hồn",
    the: ["KT-28", "KT-29", "KT-30"],
    lo_dien: 4,
    trum: {
      co_chien_khoi_tuong: { than: [62, 94], phong: 1 },
      doan_thien_chien_hon: { than: [46, 94], phong: 1 },
      van_kiem_oan_hon: { than: [90, 107], phong: 1.5 },
      ngu_to_tan_tran: { than: [130, 100], phong: 1.5 },
    },
  },
  han_bang: {
    ten: "Họ Hàn Băng",
    the: ["KT-31", "KT-32", "KT-33"],
    lo_dien: 4,
    trum: {
      thien_han_vuong: { than: [72, 63], phong: 1 },
      tan_bang_lao_to: { than: [93, 62], phong: 1 },
      ngu_nhan_thong_linh: { than: [79, 96], phong: 1 },
      hai_ca_ngu_co: { than: [101, 76], phong: 1 },
    },
  },
  yeu_hoang: {
    ten: "Họ Yêu Hoàng",
    the: ["KT-34", "KT-35", "KT-36"],
    lo_dien: 4,
    trum: {
      yeu_vuong: { than: [61, 58], phong: 1 },
      tan_hon_yeu_hoang: { than: [62, 96], phong: 1 },
    },
  },
};

/** Trùm chưa có tờ khoảnh khắc: hiện không còn con nào; trùm mới chưa vẽ thì ghi vào đây, game giữ cách hiện nay. */
export const TRUM_CHUA_CO = [];
