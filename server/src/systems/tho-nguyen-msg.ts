// Thọ nguyên lát 2 (mục 118, #3349): gửi tin RIÊNG {age,max,stage} cho CHỦ nhân vật (mục 2.5). Hai điểm gửi: (1) MỖI lần vào phòng
// (`sendLifeNow`, kể cả qua cổng / nối lại — client mới cần giá trị hiện tại); (2) trong tick khi một trong ba số đổi (`sendLifeIfChanged`).
// Luyện Hư trở lên: `max = null` (không chết già), `stage = 0` (không bạc). Cờ `off` thì không tốn gì. Client giữ số cũ tới khi có tin mới.
import type { LifeFlag, LifeInfo } from "@tien-gioi/shared";
import { ageFromMy, greyLevelOf, thoMaxAgeOf } from "@tien-gioi/shared";
import type { Player } from "../schema";
import type { PlayerCtrl, World } from "../world";
import { flagMode } from "./flag-mode";
import { isGmAccount } from "./gm-guard";

/** Người này có được thấy thọ nguyên của mình không (cờ `gm`, mục 145: chỉ tài khoản GM). */
export function lifeShown(w: World, c: PlayerCtrl): boolean {
  return w.thoNguyen !== "off" && (!w.thoGmOnly || isGmAccount(w, c));
}

/** Tuổi người này có trôi không (kèm tóc bạc). Cờ `gm`: chỉ GM ĐÃ chụp và đánh dấu, để trả về bản chụp là hết. */
export function lifeAges(w: World, c: PlayerCtrl): boolean {
  return lifeShown(w, c) && (!w.thoGmOnly || c.save.gmUsed === true);
}

/** `WorldRoom` đặt cờ thọ nguyên của phòng từ env: `THO_NGUYEN=gm` chạy như `show` nhưng chỉ cho tài khoản GM. */
export function setThoNguyen(w: World, env: NodeJS.ProcessEnv): void {
  w.thoGmOnly = flagMode(env.THO_NGUYEN) === "gm";
  w.thoNguyen = w.thoGmOnly ? "show" : lifeFlagFromEnv(env);
}

/** Dựng tin thọ nguyên từ `ageMy` (phần nghìn năm) + cảnh giới: tuổi hiển thị, thọ tối đa (`null` khi không có), mức tóc bạc. */
export function lifeInfoOf(ageMy: number, realm: number): LifeInfo {
  const age = ageFromMy(ageMy);
  const max = thoMaxAgeOf(realm) ?? null;
  const stage = greyLevelOf(age, realm);
  return { age, max, stage };
}

/**
 * Gửi tin thọ nguyên cho CHỦ nếu cờ bật VÀ một trong ba số (tuổi / thọ / tóc bạc) đổi kể từ lần gửi gần nhất.
 * Gọi trong `tickWorld` sau khi đã cộng tuổi; `w.events.life` chỉ có ở phòng thật (test dựng qua `makeWorld`).
 * Cờ `off` (mặc định) thì thoát ngay — không tốn gì, byte/tick như cũ.
 * So sánh ba số nguyên THÔ với `c.lifeSent` TRƯỚC khi dựng object — tick mà không đổi thì KHÔNG alloc gì (A, #3349).
 */
export function sendLifeIfChanged(w: World, sid: string, p: Player, c: PlayerCtrl): void {
  if (!lifeShown(w, c)) return;
  const age = ageFromMy(c.life.ageMy ?? 0);
  const max = thoMaxAgeOf(p.realm) ?? null;
  const stage = greyLevelOf(age, p.realm);
  const prev = c.lifeSent;
  if (prev && prev.age === age && prev.max === max && prev.stage === stage) return; // không đổi → KHÔNG gửi, KHÔNG dựng object
  const info: LifeInfo = { age, max, stage }; // chỉ alloc khi thật sự đổi
  c.lifeSent = info;
  w.events.life(sid, info);
}

/**
 * Gửi tin thọ nguyên HIỆN TẠI cho CHỦ KHÔNG điều kiện (nếu cờ bật): dùng MỖI lần vào phòng (`onJoin`, kể cả qua cổng / nối lại).
 * Vì sao không chỉ dựa `sendLifeIfChanged`: nối lại mạng thì `lifeSent` vẫn còn (số server KHÔNG đổi) nên hàm thay đổi KHÔNG gửi,
 * nhưng client là kết nối MỚI chưa có giá trị → phải gửi lại để HUD hiện tuổi / thọ / tóc ngay (A, #3349). Client giữ số cũ tới khi có tin mới.
 * Cũng cập nhật `lifeSent` để lượt tick đầu không gửi trùng.
 */
export function sendLifeNow(w: World, sid: string, p: Player, c: PlayerCtrl): void {
  if (!lifeShown(w, c)) return;
  const info = lifeInfoOf(c.life.ageMy ?? 0, p.realm);
  c.lifeSent = info;
  w.events.life(sid, info);
}

/** Đọc cờ thọ nguyên từ env `THO_NGUYEN` (`off|show|full`; `gm` xử lý ở `setThoNguyen`); giá trị lạ / trống / viết hoa → chuẩn hoá, lạ thì `off` (mặc định). */
export function lifeFlagFromEnv(env: NodeJS.ProcessEnv): LifeFlag {
  const v = (env.THO_NGUYEN ?? "").trim().toLowerCase();
  return v === "show" || v === "full" ? v : "off";
}
