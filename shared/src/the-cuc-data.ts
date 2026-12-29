// Bảng thế cục đợt đầu (mục 121 B2): ý và lời lấy từ `world/the_cuc` của Vạn Kiếp Tu Tiên (bản sao trên máy, ghi `docs/NGUON_NOI_DUNG.md`),
// địa danh đổi thành nơi của Tiên Giới. Chỉ có lời báo; hiệu ứng từng loại làm ở lát máy chủ sau.
import type { TheCucDef } from "./the-cuc";

export const THE_CUC_EVENTS: readonly TheCucDef[] = [
  {
    id: "huyet_nguyet_hac_phong",
    loai: "huyet_nguyet",
    title: "Huyết nguyệt",
    bao: "Trăng trên trời Hắc Phong đỏ như máu. Người già bảo nhau: huyết nguyệt tới rồi.",
    mapId: "hac_phong",
    durationMin: 30,
    weight: 3,
  },
  {
    id: "thu_trieu_lac_ha",
    loai: "thu_trieu",
    title: "Thú triều",
    bao: "Thú triều từ núi sâu tràn xuống, Lạc Hà đang lâm nguy!",
    mapId: "lac_ha",
    durationMin: 25,
    weight: 3,
  },
  {
    id: "bao_vat_am_suong",
    loai: "bao_vat",
    title: "Bảo vật xuất thế",
    bao: "Dị quang xung thiên ở Âm Sương, nghe nói có bảo vật xuất thế.",
    mapId: "am_suong",
    durationMin: 20,
    weight: 2,
  },
  {
    id: "le_te_quan",
    loai: "le_hoi",
    title: "Lễ Tế Quan",
    bao: "Uy Vân mổ yêu thú, bày rượu mạnh trước cổng ải, cúng lính chết trận.",
    mapId: "uy_van",
    durationMin: 20,
    weight: 1,
  },
  {
    id: "hoi_ruoc_than",
    loai: "le_hoi",
    title: "Hội Rước Thần",
    bao: "Chiêng trống Lạc Hà vang: làng rước thần đi quanh ruộng, cầu một năm mưa thuận.",
    mapId: "lac_ha",
    durationMin: 20,
    weight: 1,
  },
];
