// NGỒI TRÊN VẬT BAY (QUYET_DINH_M3 mục 147, 148): dáng người cho đài sen, mây lành, cổ cầm, cuộn tranh. CHƯA nối vào game; hình vật do Dev I vẽ, tệp này chỉ lo NGƯỜI.
// Cùng khung 40x52 và các lớp đang có như `ngu-kiem.mjs`. Tệp này KHÔNG có trong `DONG_TAC`: bộ sinh gói không đụng tới khi chưa duyệt.
import { nacToc } from "./dong-tac.mjs";
import { laCheo } from "./goc-cheo.mjs";
import { CAO_BAY, NGU_KIEM, tuTheNguKiem } from "./ngu-kiem.mjs";
import { lerpPose, pose } from "./rig.mjs";

/** Các đoạn: số khung, thời lượng mỗi khung (ms), lặp. Cất cánh và đáp cùng nhịp, cùng mốc với ngự kiếm nên máy chủ và client không cần biết đang ngự vật gì. */
export const NGOI_VAT = {
  cat_canh: { ...NGU_KIEM.cat_canh },
  bay: { ten: "bay", khung: 8, ms: 110, lap: true },
  lo_lung: { ten: "lơ lửng tại chỗ", khung: 8, ms: 200, lap: true },
  dap: { ...NGU_KIEM.dap },
};
/** Dáng ngồi -> tên và các vật hợp dáng. */
export const DANG_NGOI = {
  thien: { ten: "xếp bằng, hai tay kết ấn", vat: ["đài sen", "cuộn tranh"] },
  tua: { ten: "ngồi thong thả, một gối co", vat: ["mây lành", "cuộn tranh"] },
  dan: { ten: "xếp bằng gảy đàn", vat: ["cổ cầm"] },
  cuoi: {
    ten: "cưỡi, hai chân kẹp hai bên lưng thú",
    vat: ["bạch hạc", "hổ có cánh", "giao long"],
  },
};
/** Cưỡi: hông cao hơn bàn chân chừng này px, nên mặt lưng thú (`vatBay.cao`) cao hơn `doi.cao` bấy nhiêu. */
export const YEN = 12;
const XEP_BANG = { a: 66, k: 10, s: 60, s2: -74 };
const tay = (a, s, e, s2 = s * 0.7) => ({ a, s, e, s2 });

const DANG = {
  // cưỡi: người đổ tới theo nhịp cánh, hai tay vịn cổ thú; lơ lửng thì thẳng lưng
  cuoi: (t, tre, bay) => ({
    lean: 4 + bay * 14 + tre * 2,
    L: tay(46 + bay * 8 - tre * 3, 2, 14, 0),
    R: tay(40 + bay * 8 - tre * 3, 2, 18, 0),
    chanL: { a: 74, k: 84 + bay * 14, s: 34, s2: 4 },
    chanR: { a: 74, k: 84 + bay * 14, s: 34, s2: 4 },
    mat: 0,
  }),
  thien: (t, tre, bay) => ({
    lean: bay * 5 + tre * 0.6,
    L: tay(10, 12 + tre * 2, 58 + tre * 2, -40),
    R: tay(10, 12 + tre * 2, 58 + tre * 2, -40),
    chanL: XEP_BANG,
    chanR: XEP_BANG,
    mat: bay ? 0 : 1,
  }),
  tua: (t, tre, bay) => ({
    lean: bay * 4 - 7 + tre,
    L: tay(58, 16, 34 + tre * 3, 10), // tay gác lên gối co
    R: tay(-26, 30, 4, 18), // tay chống bên hông
    chanL: { a: 134, k: 128, s: 14, s2: 4 },
    chanR: XEP_BANG,
    mat: 0,
  }),
  dan: (t, tre, bay) => ({
    lean: 7 + bay * 3 + tre * 1.2,
    // tay trái nhấn dây, tay phải gảy ra rồi khép lại
    L: tay(34 + Math.sin(t) * 5, 20 + Math.sin(t) * 7, 44, 6),
    R: tay(34 + Math.max(0, Math.sin(2 * t)) * 12, 18 + Math.cos(t) * 8, 46, 4),
    chanL: XEP_BANG,
    chanR: XEP_BANG,
    mat: 0,
  }),
};

/** Khung của hai đoạn lặp: ngồi yên trên vật, `cao` = mặt vật cách đất (px). */
function dangNgoi(dang, a, f, h, them = {}) {
  const t = (2 * Math.PI * f) / NGOI_VAT[a].khung;
  const tre = Math.sin(t - 0.9);
  const bay = a === "bay" ? 1 : 0;
  const K = DANG[dang](t, tre, bay);
  const ngang = h === "right" || laCheo(h);
  const toc = them.toc ?? (bay ? [2.2 + Math.sin(t - 0.5) * 1.6, tre * 2.4] : [0.6 + tre, tre * 1.3]); // prettier-ignore
  const cao = them.cao ?? CAO_BAY + Math.round(Math.sin(t) * 1.4);
  return Object.assign(pose("meditate", 0), {
    lean: K.lean + (them.lean ?? 0),
    breath: 0.6 + tre * 0.5,
    armL: K.L,
    armR: K.R,
    legL: { ...K.chanL },
    legR: { ...K.chanR },
    mat: them.mat ?? K.mat,
    hair: nacToc(ngang ? toc[0] : toc[1] * (h === "down" ? -1 : 1)),
    tayKhong: true,
    doi: { x: 0, y: 0, cao },
    vatBay: { toi: 0, ben: 0, cao: cao + (dang === "cuoi" ? YEN : 0), to: 1 },
  });
}
/** Khung ngồi trong lúc lên / xuống: [độ cao, người ngả thêm, tóc [ngang, dọc], trộn từ dáng đứng khuỵu (bỏ trống = đã ngồi hẳn)]. */
const LEN = { 7: [5, 6, [1, -1], 0.5], 8: [9, 7, [0, 1], 0.85], 9: [14, 5, [1, 1]], 10: [20, 2, [1, -1]], 11: [24, 0, [1, 0]] }; // prettier-ignore
const XUONG = { 0: [21, -8, [-1, 1]], 1: [15, -2, [0, -1]], 2: [9, 4, [0, 1], 0.6] };
/** Cưỡi: lưng thú đứng dưới đất đã cao `YEN`, người nhảy LÊN lưng rồi mới buông chân xuống hai bên. Khung còn đứng: [chân người, lưng thú]. */
const LEN_THU = { 4: [0, 12], 5: [19, 12], 6: [13, 13] };
const XUONG_THU = { 3: [13, 13], 4: [17, 12] };
/** Độ cao chân của hai khung nửa đứng nửa ngồi khi cưỡi. */
const TRON_THU = { cat_canh: { 7: 9, 8: 10 }, dap: { 2: 9 } };
/** Cỡ vật khi còn nằm trong lòng bàn tay. */
export const TO_TAY = 0.3;

/**
 * Tư thế khung `f` của đoạn `a`, dáng `dang`, nhìn từ `dir`; cùng dạng với `tuTheNguKiem` nhưng không bao giờ cầm kiếm. `vatBay` = chỗ của vật (`choKiem` đổi ra px):
 * `{toi, ben, cao, to}` khi vật ở ngoài, `{tay: true, to}` khi vật thu nhỏ trong tay phải (khớp `armR.hand`), `null` = đã cất.
 */
export function tuTheNgoi(dang, a, f, dir) {
  const h = dir === "left" ? "right" : dir;
  if (NGOI_VAT[a].lap) return dangNgoi(dang, a, f, h);
  const moc = (a === "cat_canh" ? LEN : XUONG)[f];
  const dung = (i) => {
    const { kiemBay: k, ...p } = tuTheNguKiem(a, i, h);
    delete p.kiem;
    const het = a === "dap" && i === NGOI_VAT.dap.khung - 1;
    const vatBay = het ? null : k ? { toi: k.toi, ben: k.ben, cao: k.cao, to: k.to } : { tay: true, to: TO_TAY }; // prettier-ignore
    const thu = dang === "cuoi" && (a === "cat_canh" ? LEN_THU : XUONG_THU)[i];
    if (thu) {
      p.doi = { ...p.doi, cao: thu[0] };
      vatBay.cao = thu[1];
    }
    return { ...p, tayKhong: true, vatBay };
  };
  if (!moc) return dung(f);
  const [cao, lean, toc, tron] = moc;
  const ngoi = dangNgoi(dang, "lo_lung", 0, h, { cao, lean, toc, mat: 0 });
  if (tron === undefined) return ngoi;
  // nửa đứng nửa ngồi: trộn góc các khớp với khung khuỵu gối trên mặt vật
  const dau = dung(a === "cat_canh" ? 6 : 3);
  const khop = (p) => Object.fromEntries(["lean", "breath", "armL", "armR", "legL", "legR"].map((k) => [k, k.startsWith("leg") ? { s: 0, s2: 0, ...p[k] } : p[k]])); // prettier-ignore
  const p = { ...ngoi, ...lerpPose(khop(dau), khop(ngoi), tron) };
  if (dang === "cuoi") {
    p.doi = { ...p.doi, cao: TRON_THU[a][f] };
    p.vatBay = { ...p.vatBay, cao: Math.round(TRON_THU[a][f] + YEN * tron) };
  }
  return p;
}
