// Chọn giới tính nhân vật lúc tạo + chọn bộ ảnh theo giới tính (NV-02, docs/THIET_KE_GIOI_TINH_NHAN_VAT.md mục 5).
//
// Luồng: người chơi chọn Nam / Nữ ở màn tạo nhân vật (chế độ tài khoản: "Khởi Tạo Đạo Hiệu"; chế độ cũ: màn vào game). Lựa chọn
// KHÔNG đi qua `/api/character` mà theo LẦN VÀO PHÒNG ĐẦU TIÊN: giữ ở `localStorage` (`tg.pendingGender`) tới khi vào phòng
// thành công rồi xoá, và gửi ở `JoinOptions.gender` mỗi lần vào cho tới lúc đó. Máy chủ chỉ dùng giá trị này khi TẠO hồ sơ mới
// (hồ sơ có sẵn thì bỏ qua), nên gửi thừa vô hại.
//
// Mọi thứ ở đây là hàm thuần (bộ nhớ và "tồn tại ảnh" truyền vào) để test không cần trình duyệt / Phaser.
import {
  GENDERS,
  GENDER_NAMES,
  genderOfCode,
  isGender,
  sanitizeGender,
  type Gender,
} from "@tien-gioi/shared";

/** Khoá `localStorage` giữ lựa chọn giới tính cho tới lần vào phòng đầu thành công. */
export const PENDING_GENDER_KEY = "tg.pendingGender";

/** Bộ nhớ tối thiểu (khớp `Storage` / `JoinStorage` của connection.ts). */
export interface GenderStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Giới tính đang chờ gửi, hoặc `undefined` nếu chưa chọn / giá trị trong bộ nhớ lạ (bộ nhớ có thể bị sửa tay: KHÔNG tin,
 * không đoán). `undefined` nghĩa là KHÔNG gửi `gender` (máy chủ mặc định nam), khác với "đã chọn nam" thì gửi `"nam"`.
 */
export function readPendingGender(storage: GenderStorage): Gender | undefined {
  try {
    const raw = storage.getItem(PENDING_GENDER_KEY);
    return isGender(raw) ? raw : undefined;
  } catch {
    return undefined; // trình duyệt chặn bộ nhớ (chế độ riêng tư): coi như chưa chọn
  }
}

/** Ghi lựa chọn mới (ghi đè lần chọn trước). Giá trị không hợp lệ bị bỏ qua. Bộ nhớ bị chặn thì nuốt lỗi: vẫn vào game được. */
export function writePendingGender(storage: GenderStorage, g: unknown): void {
  if (!isGender(g)) return;
  try {
    storage.setItem(PENDING_GENDER_KEY, g);
  } catch {
    /* không lưu được thì lần vào này vẫn gửi bằng tham số, chỉ mất khả năng gửi lại khi tải lại trang */
  }
}

/** Xoá lựa chọn sau lần vào phòng đầu thành công (từ đó giới tính do hồ sơ trên máy chủ quyết định). */
export function clearPendingGender(storage: GenderStorage): void {
  try {
    storage.removeItem(PENDING_GENDER_KEY);
  } catch {
    /* như trên */
  }
}

/** Hậu tố khoá ảnh / hoạt ảnh của dáng nữ: `me` -> `me-nu`, `robe-x` -> `robe-x-nu` (nam giữ khoá cũ, không hậu tố). */
export const GENDER_ANIM_SUFFIX: Record<Gender, string> = { nam: "", nu: "-nu" };
/** Hậu tố của thân nam Xianxia (lát 2, NV-01): CHỈ dùng khi cờ thân nam bật (`gfx/body-pack.ts` `xianxiaMaleEnabled`); `me` -> `me-nam`. */
export const MALE_XIANXIA_SUFFIX = "-nam";

/** Các hậu tố thử theo thứ tự ưu tiên cho một giới tính; luôn kết bằng "" (dáng chibi cũ, luôn dùng được). */
function suffixesOf(gender: Gender, maleXianxia: boolean): string[] {
  if (gender === "nu") return [GENDER_ANIM_SUFFIX.nu, ""];
  return maleXianxia ? [MALE_XIANXIA_SUFFIX, ""] : [""];
}

/** Bộ hoạt ảnh chọn cho một người chơi: `prefix` (khoá hoạt ảnh `<prefix>-idle-down`, ...) và `bespokeRobe` (true: pháp bào có khung vẽ sẵn, không nhuộm). */
export interface PlayerLook {
  prefix: string;
  bespokeRobe: boolean;
}

/**
 * Chọn tiền tố hoạt ảnh theo giới tính + pháp bào (thay phép chọn cũ chỉ theo pháp bào). Dáng nữ chỉ dùng khi hoạt ảnh nữ ĐÃ có
 * (ảnh nữ vào sau, theo NV-02): thiếu thì LÙI VỀ dáng nam, client vẫn chạy đủ khi thiếu ảnh (như quy tắc gói riêng). Thứ tự ưu tiên:
 *   1. pháp bào vẽ sẵn đúng giới tính (`robe-<id>-nu`), 2. thân đúng giới tính (`me-nu`: thân Xianxia, KHÔNG nhuộm màu pháp bào),
 *   3. pháp bào vẽ sẵn dáng nam (`robe-<id>`), 4. thân dáng nam nhuộm màu (`me`, chibi, nhánh cũ: luôn dùng được).
 * Cả MƯỜI HAI pháp bào đều có bản nữ (`robePackFor`); gói áo tải lười nên nữ mặc áo mà gói chưa về thì ra thân nữ gốc (áo đỏ, không
 * nhuộm; `WorldScene` xoá tint khi `bodyOffsets` có) chứ không ra pháp bào nam. `animExists` do chỗ gọi truyền
 * (`scene.anims.exists`), nhờ vậy hàm thuần; `who` là `"me"` / `"other"`. `maleXianxia` (mặc định tắt): nam cũng thử thân Xianxia (`me-nam`, `robe-x-nam`) trước dáng chibi, thiếu thì chibi như cũ.
 */
export function playerLook(
  who: string,
  robe: string,
  gender: Gender,
  animExists: (key: string) => boolean,
  maleXianxia = false,
): PlayerLook {
  const suffixes = suffixesOf(gender, maleXianxia);
  for (const suffix of suffixes) {
    if (robe) {
      const robePrefix = `robe-${robe}${suffix}`;
      if (animExists(`${robePrefix}-idle-down`)) return { prefix: robePrefix, bespokeRobe: true };
    }
    const base = `${who}${suffix}`;
    // thân đúng giới tính phải thật sự có; thân dáng nam (suffix rỗng) là nhánh cuối, luôn dùng
    if (!suffix || animExists(`${base}-idle-down`)) return { prefix: base, bespokeRobe: false };
  }
  return { prefix: who, bespokeRobe: false }; // không tới được (suffixes luôn kết bằng ""), để TS yên
}

/** Giới tính của một người chơi từ state công khai (`Player.gender`, uint8): thiếu / lạ = nam (máy chủ cũ không gửi trường này). */
export function genderOfPlayer(p: { gender?: unknown } | null | undefined): Gender {
  return genderOfCode(p?.gender);
}

/**
 * Các ô chọn Nam / Nữ (radio) cho màn tạo nhân vật; `groupName` khác nhau giữa hai biểu mẫu để hai nhóm radio không dính nhau.
 * Dựng từ `GENDERS` / `GENDER_NAMES` của `shared/` nên thêm giới tính mới ở đó là ô chọn tự có thêm. `selected` lạ = nam.
 * Mọi giá trị chèn vào HTML đều là hằng của `shared/` hoặc `groupName` do mã gọi (không phải dữ liệu người dùng).
 */
export function genderPickHtml(groupName: string, selected: unknown): string {
  const sel = sanitizeGender(selected);
  return GENDERS.map(
    (g) =>
      `<label class="gender-opt"><input type="radio" name="${groupName}" value="${g}"${
        g === sel ? " checked" : ""
      } /><span class="gender-preview" data-gender="${g}" aria-hidden="true" hidden></span><span>${GENDER_NAMES[g]}</span></label>`,
  ).join("");
}
