// HÀI 4-19 (QUYET_DINH_M3 mục 115 điểm 3, #2986): nhân từ mẫu HM-01, HM-02 đã duyệt (`hai-mau.mjs`): hai bàn chân cạnh nhau dưới gấu áo, đủ năm hướng vẽ.
// Mỗi món = khuôn điểm ảnh khung 40x52 cho năm hướng, hàng CUỐI là đế; nhìn thẳng / sau lưng vẽ cho chân bên PHẢI màn hình (chân kia là gương), nhìn ngang và chéo mũi về bên PHẢI.
// Khuôn viết cho nam (rộng 5 / 7 / 6 cột); nữ bỏ cột giữa (`giua`) trừ hướng có khuôn riêng ở `nu`; cỡ 48x64 nhân đôi cột giữa và hàng thứ hai.
import { datKhuon } from "./hai-mau.mjs";

/** `le`: số cột nằm NGOÀI bàn chân ở bên trái khuôn (cánh, đuôi lửa); nhìn thẳng / sau lưng phần thừa luôn ở mép ngoài (bên phải khuôn). */
const KHUON = {
  // hài xích mãng: vảy đan so le
  3: {
    down: ["kssk.", "kasak", "ksask", "kasak", "kkkkk"],
    up: ["kzzk.", "kazak", "kzazk", "kazbk", ".kkk."],
    right: ["kssk...", "kasak..", "ksasakk", "kasasak", "kkkkkkk"],
    down_right: ["kssk..", "kasak.", "ksasak", "kasabk", ".kkkkk"],
    up_right: ["kzzk..", "kazak.", "kzazbk", "kazabk", ".kkkk."],
    nu: {
      down: ["kssk", "kask", "ksak", "kask", ".kk."],
      up: ["kzzk", "kazk", "kzak", "kazk", ".kk."],
      right: ["kssk..", "kask..", "ksaskk", "kasask", ".kkkk."],
      down_right: ["kssk.", "kask.", "ksask", "kasak", ".kkk."],
      up_right: ["kzzk.", "kazk.", "kzazk", "kazbk", ".kkk."],
    },
  },
  // hài da nhẹ: cổ gập màu sáng
  4: {
    down: ["kssk.", "kSssk", "kAaak", "kaabk", "kkkkk"],
    up: ["kzzk.", "kzzzk", "kaabk", "kabbk", ".kkk."],
    right: ["kssk...", "kSssk..", "kAaaakk", "kaaaabk", "kkkkkkk"],
    down_right: ["kssk..", "kSssk.", "kAaaak", "kaaabk", ".kkkkk"],
    up_right: ["kzzk..", "kzzzk.", "kaabbk", "kabbbk", ".kkkk."],
  },
  // hài phi vân: vân mây ở mu, mũi vểnh
  5: {
    down: ["kaak.", "kAaak", "ksSsk", "kasak", "kkkkk"],
    up: ["kaak.", "kaabk", "kaabk", "kszbk", ".kkk."],
    right: ["kaak...", "kAaak.k", "kAsSskk", "kassaak", "kkkkkk."],
    down_right: ["kaak..", "kAaak.", "kasSsk", "kaasak", ".kkkkk"],
    up_right: ["kaak..", "kaabk.", "kaabbk", "kszbbk", ".kkkk."],
  },
  // hài tuyết lí: cổ lông trắng
  6: {
    down: ["vWwv.", "nWwwn", "kAaak", "kaabk", "kkkkk"],
    up: ["vwwv.", "nwwvn", "kaabk", "kabbk", ".kkk."],
    right: ["vWwv...", "nWwwn..", "kAaaakk", "kaaaabk", "kkkkkkk"],
    down_right: ["vWwv..", "nWwwn.", "kAaaak", "kaaabk", ".kkkkk"],
    up_right: ["vwwv..", "nwwvn.", "kaabbk", "kabbbk", ".kkkk."],
  },
  // hài vải: đế vải trắng ngà
  7: {
    down: ["nwvn.", "kAaak", "kAaak", "kaabk", "nwwvn"],
    up: ["nvvn.", "kaabk", "kaabk", "kabbk", "nvvvn"],
    right: ["nwvn...", "kAaak..", "kAaaakk", "kaaaabk", "nwwwwvn"],
    down_right: ["nwvn..", "kAaak.", "kAaaak", "kaaabk", "nwwwvn"],
    up_right: ["nvvn..", "kaabk.", "kaabbk", "kabbbk", "nvvvvn"],
  },
  // giày cỏ: tất lộ giữa quai, đế bện xen sợi
  8: {
    down: ["nwvn.", "nWwvn", "zwsvz", "zsSsz", "babab"],
    up: ["nvvn.", "nwvvn", "zvsvz", "zsssz", "babab"],
    right: ["nwvn...", "nWwvn..", "zwswvzz", "zsSsszz", "bababab"],
    down_right: ["nwvn..", "nWwvn.", "zwswvz", "zsSssz", "bababa"],
    up_right: ["nvvn..", "nvvvn.", "zvsvvz", "zssssz", "bababa"],
  },
  // ủng da: hai đai khoá đồng
  9: {
    down: ["kaak.", "kszgk", "kAaak", "kszgk", "kkkkk"],
    up: ["kaak.", "kzzzk", "kaabk", "kzzzk", ".kkk."],
    right: ["kaak...", "kszgk..", "kAaaakk", "kszgabk", "kkkkkkk"],
    down_right: ["kaak..", "kszgk.", "kAaaak", "kszgbk", ".kkkkk"],
    up_right: ["kaak..", "kzzzk.", "kaabbk", "kzzzbk", ".kkkk."],
  },
  // hài thêu hoa: một bông ở mu, mũi cong
  10: {
    down: ["nwvn.", "kAaak", "kaSak", "kSgSk", "kkkkk"],
    up: ["nvvn.", "kaabk", "kaabk", "kabbk", ".kkk."],
    right: ["nwvn...", "kAaak.k", "kAaSakk", "kaaSgSk", "kkkkkk."],
    down_right: ["nwvn..", "kAaak.", "kAaSak", "kaSgSk", ".kkkkk"],
    up_right: ["nvvn..", "kaabk.", "kaabbk", "kabbbk", ".kkkk."],
    nu: { down: ["nwvn", "kAak", "kaSk", "kSgk", ".kk."] },
  },
  // hài phi vũ: đôi cánh trắng sau cổ chân
  11: {
    le: 2,
    down: ["kaak..W", "kAaakwW", "kAaakwv", "kaabkv.", "kkkkk.."],
    up: ["kaak..W", "kaabkwW", "kaabkwv", "kabbkv.", ".kkk..."],
    right: ["W.kaak...", "WwkAaak..", "vwkAaaakk", ".vkaaaabk", "..kkkkkkk"],
    down_right: ["W.kaak..", "WwkAaak.", "vwkAaaak", ".vkaaabk", "...kkkkk"],
    up_right: ["W.kaak..", "Wwkaabk.", "vwkaabbk", ".vkabbbk", "...kkkk."],
  },
  // guốc mộc: tất trắng, quai đỏ, đế gỗ hai răng
  12: {
    down: ["nwvn.", "nWwvn", "swwvs", "nswsn", "aAaab", "kk.kk"],
    up: ["nvvn.", "nwvvn", "nvvvn", "nvvvn", "aabbb", "kk.kk"],
    right: ["nwvn...", "nWwvn..", "swwwvnn", "nswswwn", "aAaaaab", ".kk.kk."],
    down_right: ["nwvn..", "nWwvn.", "swwwvn", "nswswn", "aAaaab", ".kk.kk"],
    up_right: ["nvvn..", "nvvvn.", "nvvvvn", "nvvvvn", "aabbbb", ".kk.kk"],
    nu: {
      down: ["nwvn", "nWvn", "swvs", "nssn", "aAab", "k..k"],
      up: ["nvvn", "nwvn", "nvvn", "nvvn", "aabb", "k..k"],
      right: ["nwvn..", "nWvn..", "swwvnn", "nswswn", "aAaaab", ".k..k."],
      down_right: ["nwvn.", "nWvn.", "swwvn", "nswsn", "aAaab", ".k..k"],
      up_right: ["nvvn.", "nvvn.", "nvvvn", "nvvvn", "aabbb", ".k..k"],
    },
  },
  // chiến ngoa: ống sắt từng đốt, mũi bọc đồng
  13: {
    down: ["kssk.", "kAAak", "kbbbk", "kszsk", "kkkkk"],
    up: ["kzzk.", "kAabk", "kbbbk", "kabbk", ".kkk."],
    right: ["kssk...", "kAAak..", "kbbbakk", "kAaasSx", "kkkkkxx"],
    down_right: ["kssk..", "kAAak.", "kbbbbk", "kAasSx", ".kkkxx"],
    up_right: ["kzzk..", "kAabk.", "kbbbbk", "kaabbk", ".kkkk."],
  },
  // hài tua cầu: bông tua trắng hồng ở mũi
  14: {
    down: ["nwvn.", "kAaak", "kaaak", "kWWSk", "ksSsk"],
    up: ["nvvn.", "kaabk", "kzszk", "kabbk", ".kkk."],
    right: ["nwvn...", "kAaak..", "kAaaaWS", "kaaaaSs", "kkkkkkz"],
    down_right: ["nwvn..", "kAaak.", "kAaaak", "kaaaWS", ".kkkSs"],
    up_right: ["nvvn..", "kaabk.", "kzszbk", "kabbbk", ".kkkk."],
    nu: { down: ["nwvn", "kAak", "kaak", "kWSk", ".Ss."] },
  },
  // liệt diễm: ủng sẫm, lưỡi lửa ở mu, than hồng ở đế
  15: {
    down: ["kaak.", "kaabk", "kasbk", "kszsk", "zgSgz"],
    up: ["kaak.", "kaabk", "kabbk", "kszbk", "zgzgz"],
    right: ["kaak...", "kaabk..", "kaabbkk", "kszsabk", "zgSgzgz"],
    down_right: ["kaak..", "kaabk.", "kasabk", "kszsbk", "zgSgsz"],
    up_right: ["kaak..", "kaabk.", "kaabbk", "kszbbk", "zgzgzz"],
    nu: { down: ["kaak", "kabk", "ksbk", "kzsk", "zgSz"] },
  },
  // liên đài: cánh sen trắng ôm quanh đế
  16: {
    down: ["nwvn.", "kAaak", "kaaak", "WaWaW", "nwnwn"],
    up: ["nvvn.", "kaabk", "kaabk", "wbwbw", "nvnvn"],
    right: ["nwvn...", "kAaak..", "kAaaakk", "WaWaWaW", "nwnwnwn"],
    down_right: ["nwvn..", "kAaak.", "kAaaak", "WaWaWk", "nwnwnn"],
    up_right: ["nvvn..", "kaabk.", "kaabbk", "wbwbwk", "nvnvnn"],
    nu: {
      down: ["nwvn", "kAak", "kaak", "WaaW", "nWwn"],
      up: ["nvvn", "kabk", "kabk", "wbbw", "nwvn"],
      right: ["nwvn..", "kAak..", "kAaakk", "WaWaWk", "nwnwnn"],
      down_right: ["nwvn.", "kAak.", "kAaak", "WaWaW", "nwnwn"],
      up_right: ["nvvn.", "kabk.", "kaabk", "wbwbw", "nvnvn"],
    },
  },
  // thú trảo: cổ lông, vuốt ngà ở mũi
  17: {
    down: ["vwwv.", "vWwwv", "kabak", "kaabk", "wkwkw"],
    up: ["vwvv.", "vwwvv", "kabbk", "kbabk", ".kkk."],
    right: ["vwwv...", "vWwwv..", "kabaakk", "kaababk", "kkkkwkw"],
    down_right: ["vwwv..", "vWwwv.", "kabaak", "kaabak", "kkkwkw"],
    up_right: ["vwvv..", "vwwvv.", "kabbbk", "kababk", ".kkkk."],
    nu: {
      right: ["vwwv..", "vWwv..", "kabakk", "kaabbk", "kkkwkw"],
      down_right: ["vwwv.", "vWwv.", "kabak", "kaabk", "kkwkw"],
    },
  },
  // phong hoả luân: vành lửa xoay dưới đế, đuôi lửa sau gót
  18: {
    le: 2,
    down: ["kaak...", "kAaak..", "kaabk..", "kkkkk..", "sgSgs..", ".zgz..."],
    up: ["kaak...", "kaabk..", "kabbk..", "kkkkk..", "sgsgs..", ".zgz..."],
    right: ["..kaak...", "..kAaak..", "..kAaaakk", "S.kkkkkkk", "zSsgSgSgs", ".z.zgzgz."],
    down_right: ["..kaak..", "..kAaak.", "..kAaaak", "S.kkkkkk", "zSsgSgSs", ".z.zgzz."],
    up_right: ["..kaak..", "..kaabk.", "..kaabbk", "S.kkkkkk", "zSsgsgss", ".z.zgzz."],
  },
  // thảo hài hành cước: chân quấn vải, dây cỏ buộc vòng, đế rơm
  19: {
    down: ["nwvn.", "nWwwn", "zszsz", "nwzwn", "babab"],
    up: ["nvvn.", "nwwvn", "zszsz", "nvvvn", "babab"],
    right: ["nwvn...", "nWwwn..", "zszsznn", "nwzwwvn", "bababab"],
    down_right: ["nwvn..", "nWwwn.", "zszszn", "nwzwvn", "bababa"],
    up_right: ["nvvn..", "nvwvn.", "zszszn", "nvvvvn", "bababa"],
  },
};
/** Hài đã có dạng cũ trong gói bản 1 (mã 1 = mẫu, 3 = xích mãng) thì chỉ bộ động tác mới dùng khuôn: xem `haiLayer`. */
export const MA_HAI_GON = Object.keys(KHUON).filter((m) => +m > 3);

const boCot = (h, c) => h.slice(0, c) + h.slice(c + 1);
const doiCot = (h, c) => h.slice(0, c + 1) + h[c] + h.slice(c + 1);
const doc = (dir) => dir === "down" || dir === "up";

/** Khuôn của mã `ma` theo giới, hướng và cỡ khung: `{ hang, le, rong }`, `rong` = bề rộng bàn chân không kể phần thừa. */
export function khuonHai(ma, gioi, dir, lon) {
  const K = KHUON[ma];
  const thua = K.le ?? 0;
  // nhìn thẳng / sau lưng: phần thừa ở mép ngoài nên bàn chân bắt đầu từ cột 0
  const le = doc(dir) ? 0 : thua;
  const rieng = gioi === "nu" && K.nu?.[dir];
  let hang = rieng || K[dir];
  if (gioi === "nu" && !rieng) hang = hang.map((h) => boCot(h, le + 2));
  if (lon) {
    hang = hang.map((h) => doiCot(h, le + 2));
    hang = [hang[0], hang[1], ...hang.slice(1)];
  }
  return { hang, le, rong: hang[0].length - thua };
}

/** Lớp hài mã `ma` của một khung. */
export const haiGonLayer = (S, J, ma) =>
  datKhuon(S, J, khuonHai(String(ma), J.G.bust > 0 ? "nu" : "nam", J.dir, S.W >= 48));
