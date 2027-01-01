// Giá trị của một cờ tính năng (mục 145): `on` = mọi người, `gm` = chỉ tài khoản GM (người thường chơi y như khi tắt), còn lại = tắt.
export type FlagMode = "off" | "on" | "gm";

export function flagMode(raw: string | undefined): FlagMode {
  const v = (raw ?? "").trim().toLowerCase();
  if (v === "gm") return "gm";
  return ["on", "1", "true", "yes"].includes(v) ? "on" : "off";
}
