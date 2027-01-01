/**
 * Ba khoảnh khắc của trùm (#2900; người dùng duyệt 25/12, mục 106): XUẤT HIỆN, CHUYỂN PHA, GỤC. Phần THUẦN: trùm nào dùng tờ nào, khung nào, lúc nào.
 * Tờ ở `assets/boss-moment/` là bản sao byte-giống `docs/art/tu-lam/<mã>/T.png` (`npm run cong -w client`); bảng khớp `scripts/hieu-ung/khoanh-khac-ho.mjs` (test canh).
 * KT-01, 02, 03, 06 (rồng / rắn vẽ lại) là bản `U.png`, duyệt 27/12 (mục 115.4).
 */

export type Moment = "appear" | "phase" | "fall";

/** Ô 152x156, neo chân trùm ở (76, 122), tám khung 95 ms chạy một lượt. */
export const MOMENT_FRAME = { w: 152, h: 156, ax: 76, ay: 122, count: 8, ms: 95 };

/** Số tờ phát cùng lúc theo bậc: bậc Vừa sát trần bộ nhớ hình, bậc Thấp giữ hiệu ứng cũ. */
export const MOMENT_LIVE = { low: 0, mid: 1, high: 2, ultra: 2 } as const;

interface Family {
  sheets: Readonly<Record<Moment, string>>;
  /** kind -> hệ số phóng quanh neo */
  bosses: Readonly<Record<string, number>>;
}
const family = (
  appear: string,
  phase: string,
  fall: string,
  bosses: Readonly<Record<string, number>>,
): Family => ({ sheets: { appear, phase, fall }, bosses });

export const FAMILIES: readonly Family[] = [
  family("kt-01", "kt-02", "kt-03", {
    mang: 1,
    thanh_xa: 1,
    huyen_lan_xa_quan: 1,
    bach_mieu_xa_vuong: 1,
  }),
  family("kt-04", "kt-05", "kt-06", {
    hac_giao: 1,
    tram_uyen_lao_giao: 1,
    long_huyet_giao_vuong: 1,
    giao_hoang: 1,
    tran_uyen_giao: 1.5,
    phuc_hai_giao: 1.5,
    giao_thu_mo: 1.5,
  }),
  family("kt-07", "kt-08", "kt-09", { lang_vuong: 1, thien_lang_vuong: 1 }),
  family("kt-10", "kt-11", "kt-12", { ho_hoang_tan_hon: 1, bach_sat_ho_vuong: 1 }),
  family("kt-13", "kt-14", "kt-15", { ngoc_dien_ho_co: 1, van_tuong_ho_vuong: 1 }),
  family("kt-16", "kt-17", "kt-18", { vien_lao_to: 1, thinh_phap_vien_vuong: 1 }),
  family("kt-19", "kt-20", "kt-21", { u_hung_vuong: 1 }),
  family("kt-22", "kt-23", "kt-24", { tu_sa_hat_vuong: 1, hat_hoang_thu_lang: 1.5 }),
  family("kt-25", "kt-26", "kt-27", { huyet_hai_lao_ma: 1, huyet_ma_ho_phap: 1 }),
  family("kt-28", "kt-29", "kt-30", {
    co_chien_khoi_tuong: 1,
    doan_thien_chien_hon: 1,
    van_kiem_oan_hon: 1.5,
    ngu_to_tan_tran: 1.5,
  }),
  family("kt-31", "kt-32", "kt-33", {
    thien_han_vuong: 1,
    tan_bang_lao_to: 1,
    ngu_nhan_thong_linh: 1,
    hai_ca_ngu_co: 1,
  }),
  family("kt-34", "kt-35", "kt-36", { yeu_vuong: 1, tan_hon_yeu_hoang: 1 }),
];

/** Tờ vẽ SAU lưng trùm; còn lại vẽ phía trước. */
export const BACK_SHEETS: ReadonlySet<string> = new Set(["kt-14", "kt-26", "kt-35"]);

/** Khung của tờ xuất hiện mà trùm bắt đầu hiện: lúc hiệu ứng che dày nhất, ngay sau đó màn mở ra (đôi mãng rời miệng hang sớm hơn các tờ khác). */
export const revealFrame = (sheet: string): number => (sheet === "kt-01" ? 3 : 4);

export interface MomentArt {
  sheet: string;
  zoom: number;
  back: boolean;
}

export function momentArt(kind: string | undefined, moment: Moment): MomentArt | null {
  for (const f of FAMILIES) {
    if (kind === undefined || !Object.hasOwn(f.bosses, kind)) continue;
    const sheet = f.sheets[moment];
    return { sheet, zoom: f.bosses[kind]!, back: BACK_SHEETS.has(sheet) };
  }
  return null;
}

/** Khung sau `since` ms; `null` khi đã hết. */
export function momentFrame(since: number): number | null {
  const k = Math.floor(Math.max(0, since) / MOMENT_FRAME.ms);
  return k < MOMENT_FRAME.count ? k : null;
}

/** Trùm vừa vào state ở khoảng cách này (px) trở lại thì là vừa SINH RA; người chơi đi tới thì trùm vào vùng nhìn từ mép (`VIEW_ENTER` 1100 của máy chủ). */
export const SPAWN_NEAR = 800;
/** Sau khi vào phòng, nối lại hay sống lại thì chờ chừng này (ms): lúc đó mọi trùm ở gần đều "vừa vào state". */
export const SPAWN_SETTLE_MS = 3000;

export const justSpawned = (dist: number, hp: number, maxHp: number, settledMs: number): boolean =>
  settledMs >= SPAWN_SETTLE_MS && dist < SPAWN_NEAR && hp >= maxHp;
