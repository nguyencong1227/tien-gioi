// Khung xương + tư thế của nhân vật theo LỚP (QUYET_DINH_M3 mục 81, #1996 L0; thiết kế `docs/THIET_KE_NGOAI_HINH.md` mục 4).
// Một bộ xương 3D nhỏ (x = bên PHẢI của nhân vật, y = xuống, z = phía TRƯỚC mặt) chiếu ra ba hướng nhìn (`down` / `up` / `right`; `left` là gương của `right`).
// Mọi lớp (thân, y phục, hài, tóc, mặt, vũ khí) vẽ từ CÙNG bộ khớp này nên hai giới và hai cỡ khung dùng chung lưới khung + điểm neo.

/** Cỡ khung: `L` = 48x64 (đề xuất của A), `S` = 40x52. Số đo tính bằng điểm ảnh; `g` = phần khác nhau giữa hai giới. */
export const SIZES = {
  L: {
    id: "48x64",
    W: 48,
    H: 64,
    cx: 24,
    ground: 62,
    footH: 2,
    footLen: 3.2,
    shin: 10,
    thigh: 10,
    torso: 14,
    neck: 2,
    headR: 7,
    armU: 7,
    armF: 7,
    hipJX: 3,
    shJX: 6.1,
    blade: 13,
    g: {
      nam: {
        shHW: 6.6,
        waistHW: 5,
        hipHW: 5.4,
        chestD: 3.6,
        waistD: 3.1,
        hipD: 3.4,
        bust: 0,
        rArm: 2.1,
        rLeg: 2.6,
      },
      nu: {
        shHW: 5.6,
        waistHW: 4,
        hipHW: 5.4,
        chestD: 3.2,
        waistD: 2.6,
        hipD: 3.4,
        bust: 0.9,
        rArm: 1.8,
        rLeg: 2.4,
      },
    },
  },
  S: {
    id: "40x52",
    W: 40,
    H: 52,
    cx: 20,
    ground: 51,
    footH: 2,
    footLen: 2.6,
    shin: 8,
    thigh: 8,
    torso: 11,
    neck: 1.5,
    headR: 6,
    armU: 5.6,
    armF: 5.6,
    hipJX: 2.5,
    shJX: 5.1,
    blade: 10.5,
    g: {
      nam: {
        shHW: 5.6,
        waistHW: 4.2,
        hipHW: 4.6,
        chestD: 3,
        waistD: 2.6,
        hipD: 2.9,
        bust: 0,
        rArm: 1.7,
        rLeg: 2.1,
      },
      nu: {
        shHW: 4.7,
        waistHW: 3.4,
        hipHW: 4.6,
        chestD: 2.7,
        waistD: 2.2,
        hipD: 2.9,
        bust: 0.8,
        rArm: 1.5,
        rLeg: 2,
      },
    },
  },
};

/** Bảng hoạt ảnh của MẪU L0 (tên + số khung theo `docs/THIET_KE_NGOAI_HINH.md` mục 4.1). */
export const ANIMS = { idle: 4, walk: 6, slash: 5 };
export const DIRS = ["down", "left", "right", "up"];
/**
 * Tư thế niệm chiêu dùng cho lớp HIỆU ỨNG (#1829; tên + số khung theo `ANIM_STATES` của `shared/src/avatar-anim.ts`): CHƯA là hàng thân của L0
 * (hàng thân `cast_*` thuộc L4, #2002), nên KHÔNG nằm trong `ANIMS` và không vào `l0/`; bộ sinh chỉ dùng để tính neo (mũi kiếm / bàn tay) + ảnh xem thử.
 */
export const FX_ANIMS = {
  cast_thrust: 4,
  cast_slam: 4,
  cast_sweep: 4,
  cast_raise: 4,
  cast_channel: 4,
};
/** Hàng thân ĐỢT L4 (#2002) nối sau năm tư thế niệm chiêu: chạy (chỉ phát khi đang tăng tốc), bị đánh, gục, đả tọa. Không có lớp hiệu ứng riêng.
 * `die` / `meditate` không hướng ở `shared/` (client đọc hàng `down`); ba hướng vẫn vẽ đủ vì bảng neo đòi mỗi hướng đủ mọi trạng thái. */
export const BODY_ANIMS = { run: 6, hurt: 2, die: 5, meditate: 4 };

const rad = (d) => (d * Math.PI) / 180;
/** Hướng một đoạn chi: `a` = góc trước-sau (0 = buông thẳng xuống, 90 = chỉ ra trước, 180 = giơ thẳng lên), `s` = dang ra ngoài. */
function vec(a, s) {
  const ra = rad(a);
  const rs = rad(s);
  return { x: Math.sin(rs), y: Math.cos(ra) * Math.cos(rs), z: Math.sin(ra) * Math.cos(rs) };
}
const add = (p, v, k, side = 1) => ({
  x: p.x + v.x * k * side,
  y: p.y + v.y * k,
  z: p.z + v.z * k,
});

/** Tư thế (góc tính bằng độ) của khung `f` trong hoạt ảnh `anim`. */
export function pose(anim, f) {
  const p = {
    lean: 0,
    twist: 0,
    back: 0,
    breath: 0,
    lift: 0, // nhấc cả người khỏi đất (px, nhịp bay khi chạy)
    ngoi: 0, // 1 = khoá đất theo gối / tay (quỳ, ngồi) thay vì chỉ theo bàn chân
    dau: 0.5, // đầu ngả theo bao nhiêu phần độ ngả của lưng
    hair: 0,
    mat: 0, // cột tờ mặt: 0 = mở mắt, 1 = nhắm mắt
    legL: { a: 0, k: 0 },
    legR: { a: 0, k: 0 },
    armL: { a: 3, s: 7, e: 8 },
    armR: { a: 3, s: 9, e: 10 },
    wp: { a: -14, s: 12 },
  };
  if (anim === "idle") {
    p.breath = [0, 0, 1, 1][f];
    p.hair = [0, 0, 1, 1][f];
    p.wp.a = [-14, -14, -12, -12][f];
  } else if (anim === "walk") {
    const t = (2 * Math.PI * f) / ANIMS.walk;
    const A = 26;
    p.legL = { a: A * Math.sin(t), k: 42 * Math.max(0, Math.cos(t)) };
    p.legR = { a: -A * Math.sin(t), k: 42 * Math.max(0, -Math.cos(t)) };
    p.armL = { a: -20 * Math.sin(t), s: 6, e: 12 };
    p.armR = { a: 20 * Math.sin(t), s: 8, e: 12 };
    p.twist = 7 * Math.sin(t);
    p.wp = { a: -18 + 14 * Math.sin(t), s: 10 };
    p.hair = f % 2;
  } else if (anim === "slash") {
    const K = [
      // lấy đà: kéo kiếm ra sau hông
      {
        armR: { a: -35, s: 12, e: 45 },
        wp: { a: -75, s: 6 },
        armL: { a: 12, s: 10, e: 25 },
        lean: -3,
        twist: -16,
        legR: [-8, 0],
        legL: [8, 4],
      },
      // vung lên: tay phải giơ cao chếch ra ngoài, kiếm ngả sau đầu
      {
        armR: { a: 138, s: 6, e: 24 },
        wp: { a: 225, s: 28 },
        armL: { a: 20, s: 12, e: 30 },
        lean: -2,
        twist: -8,
        legR: [-4, 0],
        legL: [10, 6],
      },
      // bổ xuống: kiếm quét chéo qua trước người
      {
        armR: { a: 64, s: -6, e: -12 },
        wp: { a: 46, s: -22 },
        armL: { a: -24, s: 16, e: 20 },
        lean: 9,
        twist: 18,
        back: 6,
        legR: [22, 14],
        legL: [-18, 0],
      },
      // quá đà: kiếm xuống thấp sang bên kia
      {
        armR: { a: 30, s: -30, e: 14 },
        wp: { a: 22, s: -52 },
        armL: { a: -30, s: 18, e: 22 },
        lean: 11,
        twist: 24,
        back: 6,
        legR: [24, 16],
        legL: [-20, 0],
      },
      // thu về
      {
        armR: { a: 12, s: 2, e: 14 },
        wp: { a: -4, s: 6 },
        armL: { a: -8, s: 9, e: 12 },
        lean: 4,
        twist: 8,
        legR: [10, 6],
        legL: [-8, 0],
      },
    ][f];
    Object.assign(p, {
      armR: K.armR,
      armL: K.armL,
      wp: K.wp,
      lean: K.lean,
      twist: K.twist,
      back: K.back ?? 0,
    });
    p.legR = { a: K.legR[0], k: K.legR[1] };
    p.legL = { a: K.legL[0], k: K.legL[1] };
    p.hair = f === 2 || f === 3 ? 1 : 0;
  } else if (anim === "cast_thrust") {
    const K = [
      // lấy đà: rút kiếm về sát hông, mũi đã chĩa ra trước, người ngả sau
      {
        armR: { a: -32, s: 8, e: 96 },
        wp: { a: 90, s: 0 },
        armL: { a: 38, s: 10, e: 30 },
        lean: -5,
        twist: -14,
        legR: [-10, 0],
        legL: [12, 6],
      },
      // đâm: tay phải duỗi thẳng ra trước ngang vai, bước chân phải lên, người đổ trước
      {
        armR: { a: 84, s: 0, e: 4 },
        wp: { a: 90, s: 0 },
        armL: { a: -30, s: 14, e: 24 },
        lean: 12,
        twist: 16,
        back: 13,
        legR: [26, 18],
        legL: [-22, 0],
      },
      // giữ: với thêm một chút (khí kiếm lao tiếp)
      {
        armR: { a: 88, s: 0, e: 0 },
        wp: { a: 90, s: 0 },
        armL: { a: -34, s: 15, e: 24 },
        lean: 14,
        twist: 18,
        back: 13,
        legR: [28, 20],
        legL: [-24, 0],
      },
      // thu về
      {
        armR: { a: 40, s: 4, e: 40 },
        wp: { a: 70, s: 2 },
        armL: { a: -10, s: 9, e: 14 },
        lean: 5,
        twist: 8,
        back: 8,
        legR: [12, 8],
        legL: [-10, 0],
      },
    ][f];
    Object.assign(p, {
      armR: K.armR,
      armL: K.armL,
      wp: K.wp,
      lean: K.lean,
      twist: K.twist,
      back: K.back ?? 0,
    });
    p.legR = { a: K.legR[0], k: K.legR[1] };
    p.legL = { a: K.legL[0], k: K.legL[1] };
    p.hair = f === 1 || f === 2 ? 1 : 0;
  } else if (anim === "cast_slam") {
    const K = [
      // giơ kiếm quá đầu bằng hai tay, người ngả sau
      {
        armR: { a: 90, s: 8, e: 66 },
        wp: { a: 205, s: 0 },
        armL: { a: 84, s: 8, e: 70 },
        lean: -5,
        twist: 0,
        legR: [-6, 0],
        legL: [8, 4],
      },
      // bổ xuống: kiếm cắm thẳng xuống đất trước mặt, người gập, khuỵu gối
      {
        armR: { a: 42, s: 0, e: -30 },
        wp: { a: 6, s: 0 },
        armL: { a: 50, s: 2, e: -24 },
        lean: 20,
        twist: 0,
        back: 6,
        legR: [34, 46],
        legL: [-14, 12],
      },
      // giữ: ghì kiếm (sóng chấn lan ra)
      {
        armR: { a: 39, s: 0, e: -28 },
        wp: { a: 6, s: 0 },
        armL: { a: 46, s: 2, e: -22 },
        lean: 22,
        twist: 0,
        back: 6,
        legR: [36, 50],
        legL: [-14, 14],
      },
      // thu về
      {
        armR: { a: 30, s: 4, e: 18 },
        wp: { a: 34, s: 4 },
        armL: { a: 6, s: 8, e: 14 },
        lean: 8,
        twist: 4,
        back: 3,
        legR: [14, 12],
        legL: [-8, 0],
      },
    ][f];
    Object.assign(p, {
      armR: K.armR,
      armL: K.armL,
      wp: K.wp,
      lean: K.lean,
      twist: K.twist,
      back: K.back ?? 0,
    });
    p.legR = { a: K.legR[0], k: K.legR[1] };
    p.legL = { a: K.legL[0], k: K.legL[1] };
    p.hair = f === 1 || f === 2 ? 1 : 0;
  } else if (anim === "cast_sweep") {
    const K = [
      // lấy đà: kiếm chếch xuống phía ngoài bên phải người (đưa ngang hẳn thì lưỡi kiếm lọt ra ngoài khung), thân vặn theo
      {
        armR: { a: 6, s: 20, e: 50 },
        wp: { a: 24, s: 52 },
        armL: { a: 30, s: 12, e: 40 },
        lean: 2,
        twist: -26,
        legR: [-8, 0],
        legL: [10, 6],
      },
      // quét ngang qua trước mặt
      {
        armR: { a: 60, s: 6, e: 30 },
        wp: { a: 88, s: -8 },
        armL: { a: -16, s: 16, e: 26 },
        lean: 8,
        twist: 12,
        back: 10,
        legR: [18, 14],
        legL: [-16, 0],
      },
      // quá đà: kiếm sang hẳn bên trái người
      {
        armR: { a: 70, s: -44, e: 8 },
        wp: { a: 62, s: -74 },
        armL: { a: -26, s: 18, e: 24 },
        lean: 9,
        twist: 30,
        back: 5,
        legR: [20, 16],
        legL: [-18, 0],
      },
      // thu về
      {
        armR: { a: 22, s: 2, e: 18 },
        wp: { a: 14, s: 4 },
        armL: { a: -6, s: 9, e: 14 },
        lean: 4,
        twist: 8,
        back: 2,
        legR: [10, 6],
        legL: [-8, 0],
      },
    ][f];
    Object.assign(p, {
      armR: K.armR,
      armL: K.armL,
      wp: K.wp,
      lean: K.lean,
      twist: K.twist,
      back: K.back ?? 0,
    });
    p.legR = { a: K.legR[0], k: K.legR[1] };
    p.legL = { a: K.legL[0], k: K.legL[1] };
    p.hair = f === 1 || f === 2 ? 1 : 0;
  } else if (anim === "cast_raise") {
    // giơ tay phóng: tay TRÁI (tay không cầm kiếm) gom khí trước ngực, giơ cao rồi đẩy ra trước; kiếm buông thấp phía sau
    const K = [
      // gom khí: bàn tay trái co trước ngực
      {
        armL: { a: 38, s: 6, e: 78 },
        armR: { a: -10, s: 10, e: 16 },
        wp: { a: -30, s: 12 },
        lean: -2,
        twist: 6,
        legR: [4, 0],
        legL: [-4, 0],
      },
      // giơ cao: tay trái vươn chếch lên trước
      {
        armL: { a: 142, s: 10, e: 12 },
        armR: { a: -16, s: 12, e: 18 },
        wp: { a: -38, s: 14 },
        lean: -4,
        twist: -6,
        legR: [-6, 0],
        legL: [8, 4],
      },
      // phóng: tay trái đẩy thẳng ra trước, người đổ theo
      {
        armL: { a: 90, s: 4, e: 0 },
        armR: { a: -28, s: 14, e: 22 },
        wp: { a: -50, s: 16 },
        lean: 8,
        twist: -18,
        back: 4,
        legR: [-14, 0],
        legL: [18, 12],
      },
      // thu về
      {
        armL: { a: 34, s: 8, e: 22 },
        armR: { a: -8, s: 10, e: 14 },
        wp: { a: -22, s: 12 },
        lean: 3,
        twist: -6,
        back: 2,
        legR: [-6, 0],
        legL: [8, 4],
      },
    ][f];
    Object.assign(p, {
      armR: K.armR,
      armL: K.armL,
      wp: K.wp,
      lean: K.lean,
      twist: K.twist,
      back: K.back ?? 0,
    });
    p.legR = { a: K.legR[0], k: K.legR[1] };
    p.legL = { a: K.legL[0], k: K.legL[1] };
    p.hair = f === 1 || f === 2 ? 1 : 0;
  } else if (anim === "cast_channel") {
    // kết ấn / thủ thế: hai tay chụm trước ngực, kiếm dựng đứng trước người; chân đứng yên
    const K = [
      // đưa tay lên
      { armR: { a: 14, s: 0, e: 66 }, armL: { a: 14, s: 0, e: 66 }, wp: { a: 132, s: -4 } },
      // kết ấn: hai bàn tay chụm giữa ngực, kiếm dựng đứng
      { armR: { a: 40, s: -16, e: 86 }, armL: { a: 40, s: -16, e: 86 }, wp: { a: 178, s: -6 } },
      // vận khí: giữ ấn, ngực nở
      {
        armR: { a: 44, s: -16, e: 88 },
        armL: { a: 44, s: -16, e: 88 },
        wp: { a: 180, s: -6 },
        breath: 1,
      },
      // xả ấn
      { armR: { a: 20, s: 2, e: 34 }, armL: { a: 20, s: 2, e: 34 }, wp: { a: 55, s: 4 } },
    ][f];
    Object.assign(p, { armR: K.armR, armL: K.armL, wp: K.wp, breath: K.breath ?? 0 });
    p.lean = f === 1 || f === 2 ? -1 : 0;
    p.hair = f === 2 ? 1 : 0;
  } else if (anim === "run") {
    // chạy: ba nhịp mỗi chân (chạm đất -> đạp -> bay), người đổ trước, khuỷu tay gập, kiếm kéo thấp phía sau
    const nua = f % 3;
    const K = [
      // chạm đất: chân trước với ra, chân sau co gót
      { truoc: [36, 14], sau: [-28, 36], tay: 34 },
      // đạp: chân trụ dưới thân hơi khuỵu, chân kia co gối đưa lên
      { truoc: [4, 20], sau: [26, 84], tay: 4 },
      // bay: chân trụ đạp duỗi ra sau, gối kia nâng cao, hai bàn chân rời đất
      { truoc: [-36, 18], sau: [54, 62], tay: -34 },
    ][nua];
    const phai = f < 3; // nửa đầu: chân PHẢI là chân trụ
    const tr = { a: K.truoc[0], k: K.truoc[1] };
    const sa = { a: K.sau[0], k: K.sau[1] };
    p.legR = phai ? tr : sa;
    p.legL = phai ? sa : tr;
    // tay đánh NGƯỢC chân cùng bên
    const sw = phai ? K.tay : -K.tay;
    p.armR = { a: -12 - sw * 0.6, s: 10, e: 38 };
    p.armL = { a: sw, s: 6, e: 74 };
    p.wp = { a: -52, s: 12 }; // một góc suốt nhịp chạy: kiếm không giật qua lại giữa hai ô vẽ
    p.lean = 19;
    p.back = 5;
    p.twist = -sw * 0.3;
    p.lift = nua === 2 ? 2 : 0;
    p.hair = f % 2;
  } else if (anim === "hurt") {
    const K = [
      // trúng đòn: ngực bật ra sau, hai tay văng, một chân trượt lùi
      {
        armR: { a: 34, s: 21, e: 34 },
        armL: { a: 40, s: 36, e: 40 },
        wp: { a: 50, s: 14 },
        lean: -19,
        twist: 12,
        back: 1,
        legR: [20, 10],
        legL: [-16, 12],
      },
      // gượng lại: khuỵu gối, người gập nhẹ, tay trái che ngực
      {
        armR: { a: 12, s: 18, e: 26 },
        armL: { a: 30, s: -4, e: 84 },
        wp: { a: 24, s: 20 },
        lean: 11,
        twist: 5,
        back: 4,
        legR: [42, 66],
        legL: [-10, 52],
      },
    ][f];
    Object.assign(p, {
      armR: K.armR,
      armL: K.armL,
      wp: K.wp,
      lean: K.lean,
      twist: K.twist,
      back: K.back,
    });
    p.legR = { a: K.legR[0], k: K.legR[1] };
    p.legL = { a: K.legL[0], k: K.legL[1] };
    p.hair = f === 0 ? 1 : 0;
  } else if (anim === "die") {
    // gục: lảo đảo -> khuỵu -> quỳ sụp -> đổ người tới trước -> gập hẳn, trán sát đất (khung 40 px không đủ chỗ cho người nằm dài)
    const K = [
      { lean: -16, leg: [14, 12], leg2: [-14, 14], arm: [36, 20, 30], wp: [40, 10] },
      { lean: 8, leg: [44, 84], leg2: [4, 62], arm: [10, 16, 20], wp: [40, 34] },
      { lean: 16, leg: [26, 112], leg2: [18, 106], arm: [4, 14, 8], wp: [40, 34], ngoi: 1 },
      {
        lean: 50,
        leg: [54, 146],
        leg2: [50, 142],
        arm: [6, 30, 4],
        wp: [-90, -75],
        ngoi: 1,
        xoe: 26,
      },
      {
        lean: 62,
        leg: [52, 142],
        leg2: [50, 140],
        arm: [-4, 42, 2],
        wp: [-90, -75],
        ngoi: 1,
        xoe: 40,
      },
    ][f];
    // `xoe`: hai gối xoè ra, vạt áo trải rộng trên đất nên nhìn thẳng vẫn thấy người phía sau đầu
    p.legR = { a: K.leg[0], k: K.leg[1], s: K.xoe ?? 0, s2: K.xoe ?? 0 };
    p.legL = { a: K.leg2[0], k: K.leg2[1], s: K.xoe ?? 0, s2: K.xoe ?? 0 };
    p.armR = { a: K.arm[0], s: K.arm[1], e: K.arm[2] };
    p.armL = { a: K.arm[0] + 6, s: K.arm[1], e: K.arm[2] };
    p.wp = { a: K.wp[0], s: K.wp[1] };
    p.lean = K.lean;
    p.ngoi = K.ngoi ?? 0;
    p.dau = [0.5, 0.7, 1, 1.2, 1.4][f];
    p.back = [0, 2, 2, 5, 7][f];
    p.hair = f === 0 ? 1 : 0;
    p.mat = f >= 2 ? 1 : 0; // sụp gối thì mắt khép
  } else if (anim === "meditate") {
    // đả tọa: ngồi xếp bằng, hai tay đặt trong lòng, kiếm gác ngang đùi; chỉ hơi thở nhấp nhô (hai hình, như `idle`)
    const chan = { a: 66, k: 10, s: 60, s2: -74 };
    p.legR = { ...chan };
    p.legL = { ...chan };
    p.ngoi = 1;
    p.mat = 1; // nhắm mắt suốt
    p.breath = [0, 0, 1, 1][f];
    p.hair = [0, 1, 1, 0][f];
    p.armR = { a: 10, s: 12, e: 58, s2: -40 };
    p.armL = { a: 10, s: 12, e: 58, s2: -40 };
    p.wp = { a: 90, s: -86 };
  }
  return p;
}

/** Tư thế nội suy tuyến tính giữa hai tư thế (`t` = 0 -> `a`, 1 -> `b`): mọi số, kể cả số nằm trong khớp con. */
export function lerpPose(a, b, t) {
  const out = {};
  for (const k of Object.keys(a))
    out[k] = typeof a[k] === "number" ? a[k] + (b[k] - a[k]) * t : lerpPose(a[k], b[k], t);
  return out;
}

const C45 = Math.SQRT1_2;
/** Chiếu một điểm 3D ra màn hình theo hướng nhìn: trả `{x, y, d}` (`d` lớn = gần người xem). */
function project(S, dir, p) {
  if (dir === "down") return { x: S.cx - p.x, y: p.y + p.z * 0.34, d: p.z };
  if (dir === "up") return { x: S.cx + p.x, y: p.y - p.z * 0.34, d: -p.z };
  // góc chéo 45 độ (mục 106 điểm 2): bên phải nhân vật luôn là bên GẦN người xem
  if (dir === "down_right")
    return {
      x: S.cx + (p.z - p.x) * C45,
      y: p.y + (p.z * 0.34 + p.x * 0.14) * C45,
      d: (p.z + p.x) * C45,
    };
  if (dir === "up_right")
    return {
      x: S.cx + (p.z + p.x) * C45,
      y: p.y + (p.x * 0.14 - p.z * 0.34) * C45,
      d: (p.x - p.z) * C45,
    };
  return { x: S.cx + p.z + p.x * 0.1, y: p.y, d: p.x };
}

/**
 * Bộ khớp đã chiếu của một khung. `dir` là `down` / `up` / `right` (khung `left` = gương của `right`, làm ở bước ghép).
 * Bàn chân thấp nhất luôn chạm `S.ground` (khoá đất; trừ nhịp bay của `run`, `P.lift`; quỳ / ngồi thì theo gối, tay, `P.ngoi`) nên nhún người khi đi sinh ra tự nhiên từ góc chân.
 * `P` (tuỳ chọn): tư thế thay cho `pose(anim, f)`, vd tư thế NỘI SUY giữa hai khung (`lerpPose`) để lấy quỹ đạo mũi kiếm.
 */
export function skeleton(S, gender, dir, anim, f, P = pose(anim, f)) {
  const G = S.g[gender];
  const G0 = S.g.nam; // khoá đất theo một giới để hai giới chung bảng neo
  const hipY = 0;
  // `back`: lùi gốc người ra sau (đòn với xa vẫn nằm trong khung)
  const lac = P.lac ?? 0; // người đổ sang chân trụ (px, dương = bên phải nhân vật)
  const hipC = { x: lac, y: hipY, z: -P.back * (S.W / 48) };
  const ng = P.nghieng ?? 0; // cả thân trên nghiêng sang bên (độ, dương = bên phải nhân vật)
  const up = vec(180 - P.lean, ng); // trục sống lưng (ngả trước khi `lean` > 0)
  const shC = add(hipC, up, S.torso - P.breath);
  const neckTop = add(shC, up, S.neck);
  const head = add(neckTop, vec(180 - P.lean * P.dau, ng * 0.5), S.headR);
  const tw = rad(P.twist);
  // khớp vai dùng CHUNG hai giới (`shJX`) để điểm neo tay / vũ khí trùng nhau; bề rộng thân mới khác theo giới
  const sh = (side) => ({
    x: shC.x + side * S.shJX * Math.cos(tw),
    y: shC.y + 1 + side * S.shJX * Math.sin(rad(ng)),
    z: shC.z + side * S.shJX * Math.sin(tw),
  });
  const arm = (side, A) => {
    const s0 = sh(side);
    const elbow = add(s0, vec(A.a, A.s), S.armU, side);
    const hand = add(elbow, vec(A.a + A.e, A.s2 ?? A.s * 0.6), S.armF, side);
    return { sh: s0, elbow, hand };
  };
  const leg = (side, A) => {
    const hip = { x: side * S.hipJX + lac, y: hipY, z: hipC.z };
    const knee = add(hip, vec(A.a, A.s ?? 0), S.thigh, side);
    const ankle = add(knee, vec(A.a - A.k, A.s2 ?? 0), S.shin, side);
    const toe = add(ankle, { x: 0, y: 0.25, z: 1 }, S.footLen);
    return { hip, knee, ankle, toe };
  };
  const j3 = {
    hipC,
    waistC: add(hipC, up, S.torso * 0.36),
    shC,
    neckTop,
    head,
    armR: arm(1, P.armR),
    armL: arm(-1, P.armL),
    legR: leg(1, P.legR),
    legL: leg(-1, P.legL),
  };
  // vũ khí: cầm ở tay phải, mũi theo `wp`
  const wdir = vec(P.wp.a, P.wp.s);
  j3.wpTip = add(j3.armR.hand, wdir, S.blade + 3);
  const pr = (p) => project(S, dir, p);
  const map = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, pr(v)]));
  const J = {
    hipC: pr(j3.hipC),
    waistC: pr(j3.waistC),
    shC: pr(j3.shC),
    neckTop: pr(j3.neckTop),
    head: pr(j3.head),
    armR: map(j3.armR),
    armL: map(j3.armL),
    legR: map(j3.legR),
    legL: map(j3.legL),
    wpTip: pr(j3.wpTip),
  };
  // khoá đất: bàn chân thấp nhất chạm đất
  let low = Math.max(J.legR.ankle.y, J.legL.ankle.y);
  // quỳ / ngồi: gối và bàn tay cũng là điểm tựa (trừ bề dày của chúng so với bàn chân)
  const vai = P.ngoi * 2 * (S.W / 48); // vạt áo phủ gối dày thêm chừng này
  if (P.ngoi)
    low = Math.max(
      low + vai,
      J.legR.knee.y + G0.rLeg + vai - S.footH,
      J.legL.knee.y + G0.rLeg + vai - S.footH,
      J.armR.hand.y + G0.rArm - S.footH,
      J.armL.hand.y + G0.rArm - S.footH,
    );
  // `goi`: gối gập sâu (quỳ một chân, co gối giữa không trung) cũng không chìm dưới đường chân
  if (P.goi)
    low = Math.max(low, ...[J.legR, J.legL].map((G) => G.knee.y + G0.rLeg + 1.4 - S.footH));
  // `tru`: hông cao cố định trên đường chân thay cho khoá đất (bàn chân đưa ra trước không làm cả người nhún theo khi nhìn thẳng)
  if (P.tru !== undefined) {
    // đơn vị = chiều dài đùi; nhìn thẳng / sau lưng thì chừa chỗ cho nửa bước chân phía gần người xem
    low = P.tru * S.thigh + (dir === "right" ? 0 : (P.sai ?? 0) * S.thigh * 0.2);
    for (const G of [J.legR, J.legL]) {
      G.toe.y -= Math.max(0, G.ankle.y - low);
      G.ankle.y = Math.min(G.ankle.y, low);
    }
  }
  const dy = S.ground - S.footH - low - P.lift * (S.W / 48);
  const can = P.can ?? 0; // dời cả hình trong khung (px): tay dang, kiếm vươn khỏi bị cắt; nơi phát bù lại bằng `doi`
  const shift = (p) => {
    p.x += can;
    p.y += dy;
  };
  for (const k of ["hipC", "waistC", "shC", "neckTop", "head", "wpTip"]) shift(J[k]);
  for (const limb of ["armR", "armL", "legR", "legL"]) for (const k in J[limb]) shift(J[limb][k]);
  // điểm neo ĐẦU là số nguyên (ô tóc / mặt / mũ đặt đúng điểm ảnh)
  J.headAnchor = { x: Math.round(J.head.x), y: Math.round(J.head.y) };
  J.pose = P;
  J.anim = anim;
  J.dir = dir;
  J.G = G;
  // góc vũ khí trên màn hình, lượng tử 8 hướng (0 = chỉ sang phải, tăng theo chiều kim đồng hồ, bước 45 độ)
  const wa = Math.atan2(J.wpTip.y - J.armR.hand.y, J.wpTip.x - J.armR.hand.x);
  J.weapon = {
    x: Math.round(J.armR.hand.x),
    y: Math.round(J.armR.hand.y),
    ang: P.kiem?.ang ?? ((Math.round(wa / (Math.PI / 4)) % 8) + 8) % 8,
    // gần người xem hơn thân thì vẽ TRÊN mọi lớp, ngược lại vẽ DƯỚI mọi lớp
    // (`P.kiem` = giữ một ô kiếm + một phía suốt vòng lặp, khỏi chớp trước / sau thân)
    z: P.kiem?.z ?? ((J.wpTip.d + J.armR.hand.d) / 2 >= J.shC.d - 0.5 ? "front" : "back"),
  };
  return J;
}
