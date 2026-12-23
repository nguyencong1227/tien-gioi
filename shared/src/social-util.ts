// Hàm / hằng nhỏ dùng chung của các tệp `social-*.ts` (NỘI BỘ: `index.ts` không xuất tệp này).
export const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);
/** Chữ Hán / CJK (quy tắc "không chữ Hán" của dự án). */
export const CJK_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
export const ID_RE = /^[a-z0-9][a-z0-9_]{0,31}$/;
export const lenOf = (s: string): number => [...s].length;
