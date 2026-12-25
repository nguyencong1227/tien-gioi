// HÀI GỌN 4-19 (QUYET_DINH_M3 mục 106 điểm 6, #2986): vẽ bằng KHUÔN ĐIỂM ẢNH đặt vào cổ chân (`datBanChan`), thay cho khối bàn chân bo tròn cũ.
// Mỗi món = khuôn nhìn ngang (`ngang`), nhìn thẳng (`thang`), sau lưng (`sau`), hàng cuối là đế; `truc` = cột nào của khuôn nằm giữa cổ chân.
// Nhìn ngang mũi về bên PHẢI; nhìn thẳng / sau lưng cột tăng dần vào phía TRONG hai chân. Hài thấp thì trên cổ chân là tất trắng chìm trong bóng gấu áo.
import { Layer, PART, RAMP, datBanChan, drawLeg } from "./layers.mjs";

const { MAIN, SUB, WHITE, GOLD } = RAMP;
/** Ký hiệu khuôn -> [dải màu, sắc độ 0 sáng .. 3 mực]. */
const MAU_KHUON = {
  A: [MAIN, 0], a: [MAIN, 1], b: [MAIN, 2], k: [MAIN, 3],
  S: [SUB, 0], s: [SUB, 1], z: [SUB, 2], x: [SUB, 3],
  W: [WHITE, 0], w: [WHITE, 1], v: [WHITE, 2], n: [WHITE, 3],
  g: [GOLD, 1],
}; // prettier-ignore

/** `co`: miệng ống trên chân (1 = gối, 2 = cổ chân); `ong(i)`: màu trong lòng ống ở hàng thứ `i` trên khuôn (không khai = tất trắng). */
const KHUON = {
  // hài da nhẹ: cổ gập màu sáng, mũi tù
  4: { co: 1.6, ngang: ["zsz..", "kAabk", "kkkkk"], thang: ["zsz.", "kAak", "kkkk"], sau: ["zsz", "kbk", "kkk"] },
  // hài phi vân: vân mây ở mu, mũi vểnh một điểm
  5: { co: 1.5, ong: () => "b", ngang: ["ksk.k", "kasak", "kkkk."], thang: ["ksk.", "kask", "kkkk"], sau: ["ksk", "ksk", "kkk"] },
  // hài tuyết lí: cổ lông
  6: { co: 1.5, ong: () => "w", ngang: ["vWv..", "kAabk", "kkkkk"], thang: ["vWv.", "kAak", "kkkk"], sau: ["vWv", "kbk", "kkk"] },
  // hài vải: đế vải trắng ngà
  7: { co: 1.6, ngang: ["kak..", "kaabk", "vwvvn"], thang: ["kak.", "kaak", "vwvn"], sau: ["kak", "kbk", "nvn"] },
  // giày cỏ: tất lộ giữa quai, đế bện xen sợi
  8: { co: 1.6, ngang: ["nvn..", "zvsvz", "babab"], thang: ["nvn.", "zsvz", "baba"], sau: ["nvn", "zsz", "bab"] },
  // ủng da: ống cao, hai đai
  9: { co: 1.36, ong: (i) => (i === 1 ? "s" : "a"), ngang: ["zsz..", "kAabk", "kkkkk"], thang: ["zsz.", "kAak", "kkkk"], sau: ["zsz", "kbk", "kkk"] },
  // hài thêu hoa: một bông ở mu, mũi cong
  10: { co: 1.6, ngang: ["nvn.k", "kaSvk", "kkkk."], thang: ["nvn.", "kvSk", "kkkk"], sau: ["nvn", "kak", "kkk"] },
  // hài phi vũ: cánh nhỏ sau cổ chân
  11: { co: 1.45, ong: () => "a", truc: 3, ngang: ["v......", "wwksk..", ".vkaabk", "..kkkkk"], thang: ["v.....", "wwksk.", ".vkaak", "..kkkk"], sau: ["v....", "wwksk", ".vkbk", "..kkk"] },
  // guốc mộc: tất, quai chéo, đế gỗ có răng
  12: { co: 1.6, ngang: ["nvn..", "vsvsv", "abkab"], thang: ["nvn.", "vssv", "akka"], sau: ["nvn", "nsn", "aka"] },
  // chiến ngoa: ống sắt từng đốt, mũi bọc đồng
  13: { co: 1.36, ong: (i) => (i % 2 ? "b" : "A"), ngang: ["zsz..", "kAbsz", "kkkkx"], thang: ["zsz.", "kszk", "kkkk"], sau: ["zsz", "kAk", "kkk"] },
  // hài tua cầu: bông tua ở mũi
  14: { co: 1.6, ngang: ["nvn.w", "kaawv", "kkkkn"], thang: ["nvn.", "kwvk", "kkkk"], sau: ["nvn", "kbk", "kkk"] },
  // liệt diễm: ủng sẫm, than hồng ở đế
  15: { co: 1.36, ong: () => "a", ngang: ["kbk..", "kszsk", "zgsgz"], thang: ["kbk.", "kszk", "zgsz"], sau: ["kbk", "ksk", "zgz"] },
  // liên đài: cánh sen ôm đế
  16: { co: 1.6, ngang: ["nvn..", "wavaw", "vwvwv"], thang: ["nvn.", "vaav", "wvwv"], sau: ["nvn", "vav", "vwv"] },
  // thú trảo: cổ lông, vuốt ngà
  17: { co: 1.4, ong: (i) => (i ? "w" : "b"), ngang: ["kbk..", "kabak", "kkvkv"], thang: ["kbk.", "kabk", "vkvk"], sau: ["kbk", "kbk", "kkk"] },
  // phong hoả luân: vành đồng dưới đế, đuôi lửa sau gót
  18: { co: 1.5, ong: () => "b", truc: 3, ngang: ["S.....", ".sksk..", "z.kaabk", "..gkgkg"], thang: ["..ksk.", "..kask", "..gkkg"], sau: ["..ksk", "..ksk", "..gkg"] },
  // thảo hài hành cước: chân quấn vải lên quá cổ chân, dây cỏ buộc từng vòng, đế rơm
  19: { co: 1.34, ong: (i) => (i % 3 === 1 ? "z" : "w"), ngang: ["nsn..", "swzwn", "babab"], thang: ["nsn.", "swzn", "baba"], sau: ["nsn", "wzw", "bab"] },
}; // prettier-ignore
export const MA_HAI_GON = Object.keys(KHUON);

/** Cỡ 48x64: cổ chân rộng hơn một điểm mỗi bên nên nhân đôi cột giữa và cột sát mũi của khuôn. */
const rong = (h, t) => h.slice(0, t + 1) + h[t] + h.slice(t + 1);

/** Lớp hài gọn mã `ma` của một khung: chân xa vẽ trước, chân gần đè lên, mỗi chân viền riêng nên không dính vào nhau. */
export function haiGonLayer(S, J, ma) {
  const K = KHUON[ma];
  const L = new Layer(S.W, S.H);
  const t = K.truc ?? 1;
  const kieu = J.dir === "right" ? "ngang" : J.dir === "up" ? "sau" : "thang";
  const lon = S.W >= 48;
  const khuon = lon ? K[kieu].map((h) => rong(h, t)) : K[kieu];
  const xa = (side) => (side > 0 ? J.legR : J.legL).ankle.d;
  for (const side of [1, -1].sort((a, b) => xa(a) - xa(b))) {
    const G = side > 0 ? J.legR : J.legL;
    const part = side > 0 ? PART.LEG_R : PART.LEG_L;
    const toi = J.dir === "right" && side < 0 ? 1 : 0;
    const dat = datBanChan(S, J, side);
    const M = new Layer(S.W, S.H);
    drawLeg(M, S, J, side, K.ong ? MAIN : WHITE, 0.05, K.co, 2, 0.05);
    M.finish();
    // lòng ống: tính hàng từ cổ chân lên nên không trôi khi chân đi
    const dinh = dat(0, khuon.length - 1)[1];
    for (let i = 0; i < M.ramp.length; i++) {
      if (M.ramp[i] < 0 || M.tone[i] === 3) continue;
      const c = MAU_KHUON[K.ong ? K.ong(Math.max(0, dinh - 1 - Math.floor(i / S.W))) : "v"];
      [M.ramp[i], M.tone[i]] = [c[0], c[1]];
    }
    khuon.forEach((h, j) =>
      [...h].forEach((c, i) => {
        if (c === ".") return;
        const [x, y] = dat(i - t, khuon.length - 1 - j);
        const [r, s] = MAU_KHUON[c];
        if (x < 1 || x > S.W - 2) return;
        M.put(x, y, r, s, part, G.ankle.d + 9);
      }),
    );
    for (let i = 0; i < M.ramp.length; i++)
      if (M.ramp[i] >= 0) {
        L.ramp[i] = M.ramp[i];
        L.tone[i] = Math.min(3, M.tone[i] + toi);
        L.part[i] = part;
        L.depth[i] = G.ankle.d;
      }
  }
  return L;
}
