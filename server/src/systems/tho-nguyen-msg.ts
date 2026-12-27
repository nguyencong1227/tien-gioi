// Thọ nguyên lát 2 (mục 118, #3349): gửi tin RIÊNG {age,max,stage} cho CHỦ nhân vật (mục 2.5). Hai điểm gửi: (1) MỖI lần vào phòng
// (`sendLifeNow`, kể cả qua cổng / nối lại — client mới cần giá trị hiện tại); (2) trong tick khi một trong ba số đổi (`sendLifeIfChanged`).
// Luyện Hư trở lên: `max = null` (không chết già), `stage = 0` (không bạc). Cờ `off` thì không tốn gì. Client giữ số cũ tới khi có tin mới.
import type { LifeFlag, LifeInfo } from "@tien-gioi/shared";
import { ageFromMy, greyLevelOf, thoMaxAgeOf } from "@tien-gioi/shared";
import type { Player } from "../schema";
import type { PlayerCtrl, World } from "../world";

/** Dựng tin thọ nguyên từ `ageMy` (phần nghìn năm) + cảnh giới: tuổi hiển thị, thọ tối đa (`null` khi không có), mức tóc bạc. */
export function lifeInfoOf(ageMy: number, realm: number): LifeInfo {
  const age = ageFromMy(ageMy);
  const max = thoMaxAgeOf(realm) ?? null;
  const stage = greyLevelOf(age, realm);
  return { age, max, stage };
}

/** Hai tin thọ nguyên bằng nhau (để tránh gửi trùng): tuổi / thọ / mức tóc bạc giống thì KHÔNG gửi lại. */
function lifeSame(a: LifeInfo, b: LifeInfo): boolean {
  return a.age === b.age && a.max === b.max && a.stage === b.stage;
}

/**
 * Gửi tin thọ nguyên cho CHỦ nếu cờ bật VÀ một trong ba số (tuổi / thọ / tóc bạc) đổi kể từ lần gửi gần nhất.
 * Gọi trong `tickWorld` sau khi đã cộng tuổi; `w.events.life` chỉ có ở phòng thật (test dựng qua `makeWorld`).
 * Cờ `off` (mặc định) thì thoát ngay — không tốn gì, byte/tick như cũ.
 */
export function sendLifeIfChanged(w: World, sid: string, p: Player, c: PlayerCtrl): void {
  if (w.thoNguyen === "off") return;
  const info = lifeInfoOf(c.life.ageMy ?? 0, p.realm);
  const prev = c.lifeSent;
  if (prev && lifeSame(prev, info)) return; // không đổi → KHÔNG gửi (tiết kiệm băng thông)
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
  if (w.thoNguyen === "off") return;
  const info = lifeInfoOf(c.life.ageMy ?? 0, p.realm);
  c.lifeSent = info;
  w.events.life(sid, info);
}

/** Đọc cờ thọ nguyên từ env `THO_NGUYEN` (`off|show|full`); giá trị lạ / trống / viết hoa → chuẩn hoá, lạ thì `off` (mặc định). */
export function lifeFlagFromEnv(env: NodeJS.ProcessEnv): LifeFlag {
  const v = (env.THO_NGUYEN ?? "").trim().toLowerCase();
  return v === "show" || v === "full" ? v : "off";
}
