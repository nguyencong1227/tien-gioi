/**
 * Đóng các mảnh đứng và sát đất của một khu dân cư vào MỘT tờ hình (mục 114): hình giống hệt nhau chỉ giữ một bản. Chưa ghi tệp nào: hai mẫu còn chờ duyệt.
 * Nhà và tường chặn đường nên mọi bậc máy đều phải vẽ, kể cả bậc Thấp (khác kỳ cảnh, bậc Thấp bỏ được): cỡ tờ phải nhỏ.
 */
import type { Surface } from "../avatar/surface.mjs";
import { xepTo } from "../ky-canh/xep-to";
import type { BoCuc } from "./bo-cuc";
import * as N from "./nha.mjs";
import { ve } from "./phoi-canh";

/** Trần bộ nhớ hình một khu, MB: bậc Thấp còn dư 5,9 / 48 MB (đo 26/12), chừa phần lớn cho việc khác. */
export const TRAN_MB = 1.2;
const DIEM_MB = (1024 * 1024) / 4;

export function dongTo(bc: BoCuc) {
  const K = (N.KIEU as Record<string, unknown>)[bc.kieu];
  const rieng = new Map<string, { ten: string; s: Surface }>();
  for (const c of bc.nha) {
    const { s } = ve[c.v]!(K, c.p ?? {});
    const khoa = `${s.w}x${s.h}:${Buffer.from(s.data).toString("base64")}`;
    if (!rieng.has(khoa)) rieng.set(khoa, { ten: c.ten, s });
  }
  const to = xepTo([...rieng.values()], 512, TRAN_MB * DIEM_MB);
  return { ...to, soVat: bc.nha.length, mb: (to.rong * to.cao) / DIEM_MB };
}
