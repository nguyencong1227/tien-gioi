/**
 * Bố cục kỳ cảnh Lang Hoang (#2964): trăng lớn nhô khỏi hồ đông bắc trấn (cột 88-102, hàng 81-90), tượng sói đá ngồi hú về phía trăng trên khối đá sát đường bắc (cột 68-72, hàng 82-89), cột đá treo trên các khối đá quanh trấn và dọc đường.
 * Trăng, tượng, cột đều nằm trên ô không ai tới được; quầng trăng và vệt trăng trên nước nằm sát đất, dưới mọi thực thể và cảnh báo đòn.
 */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

/** Tâm ngang của trăng và đường mặt nước (ô). */
const TX = 95.95;
const NUOC = 87.5;

const cot = (v: string, x: number, y: number, pha: number, lat = false): Vat[] => [
  { v: "bong_cot", x, y, dat: true },
  { v, x, y: y - 0.6, nhun: [3, 7, pha], z: 20, lat },
];

export const VAT_DAT: readonly Vat[] = [
  { v: "vet_trang", x: TX, y: NUOC, cap: 2, dat: true },
  { v: "vang", x: TX, y: NUOC, dat: true, mo: 0.8 },
  { v: "trang", x: TX, y: NUOC },
  { v: "soi", x: 70, y: 88.9, cap: 1 },
  // trên hồ, hai bên trăng
  ...cot("cot_nho", 88.6, 90.7, 0.4),
  // hai khối đá giữa đồng, tây và đông đường bắc (dời khỏi góc tây nam ải, mục 117)
  ...cot("cot_nho", 43.5, 57.4, 0.2),
  ...cot("cot_nho", 95.4, 57.4, 0.7, true),
  // hai khối đá đông đường bắc
  ...cot("cot_nho", 76.7, 46.9, 0.3),
  ...cot("cot_lon", 85.4, 44, 0.8, true),
  // khối đá lớn tây đường bắc: cụm ba cột
  ...cot("cot_nho", 41, 27.4, 0.5),
  ...cot("cot_lon", 38.8, 31.8, 0),
  ...cot("cot_lon", 43.4, 32.8, 0.35, true),
];
