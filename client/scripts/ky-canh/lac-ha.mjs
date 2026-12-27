// Trấn Lạc Hà sống động (#2943). Bộ vẽ ở `do-tran.mjs`, bố cục ở `bo-cuc-lac-ha.ts`.
import {
  coPhuon,
  denLong,
  dinhHuong,
  DO,
  khung,
  LAM,
  loDan,
  loRen,
  qua,
  sap,
  vai,
} from "./do-tran.mjs";

export const VAT = {
  den_long: { khung: khung(denLong), neo: [10, 59] },
  co_phuon: { khung: khung(coPhuon), neo: [6, 71] },
  dinh_huong: { khung: khung(dinhHuong), neo: [17, 53] },
  lo_ren: { khung: khung(loRen), neo: [30, 67] },
  lo_dan: { khung: khung(loDan), neo: [28, 62] },
  sap_vai: { khung: khung((k) => sap(k, DO, vai)), neo: [29, 54] },
  sap_qua: { khung: khung((k) => sap(k, LAM, qua)), neo: [29, 54] },
};
