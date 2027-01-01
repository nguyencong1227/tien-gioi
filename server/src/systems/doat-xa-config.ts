// Cờ đoạt xá (mục 119, `docs/THIET_KE_THO_NGUYEN.md` mục 6.2): `DOAT_XA=on` để bật (`gm` = chỉ GM), mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
import { flagMode } from "./flag-mode";

export function doatXaOn(env: NodeJS.ProcessEnv): boolean {
  return flagMode(env.DOAT_XA) === "on";
}
