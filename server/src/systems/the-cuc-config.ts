// Cờ thế cục (mục 121 B2): `THE_CUC=on` để bật, mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
export function theCucOn(env: NodeJS.ProcessEnv): boolean {
  return ["on", "1", "true", "yes"].includes((env.THE_CUC ?? "").trim().toLowerCase());
}
