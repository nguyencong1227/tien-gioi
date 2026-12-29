// Cờ kỳ ngộ dọc đường (mục 121 B1): `KY_NGO=on` để bật, mặc định TẮT; giá trị lạ coi là tắt. Bật ở bản thật cần người dùng đồng ý riêng.
export function kyNgoOn(env: NodeJS.ProcessEnv): boolean {
  return ["on", "1", "true", "yes"].includes((env.KY_NGO ?? "").trim().toLowerCase());
}
