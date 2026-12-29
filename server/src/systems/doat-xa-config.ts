// Cờ đoạt xá (mục 119, `docs/THIET_KE_THO_NGUYEN.md` mục 6.2): `DOAT_XA=on` để bật, mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
export function doatXaOn(env: NodeJS.ProcessEnv): boolean {
  return ["on", "1", "true", "yes"].includes((env.DOAT_XA ?? "").trim().toLowerCase());
}
