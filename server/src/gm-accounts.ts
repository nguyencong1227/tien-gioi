// Ai là GM (QUYET_DINH_M3 mục 141 điểm 2): theo ID TÀI KHOẢN trong biến môi trường `GM_ACCOUNTS` (cách nhau dấu phẩy), mặc định rỗng = TẮT.
// Không khoá theo đạo hiệu, không tin cờ nào từ client. Chỉ `AUTH_MODE=account` mới có ID tài khoản nên `legacy` không ai là GM.
// Cảnh báo khởi động chỉ in SỐ LƯỢNG, không in ID (repo và log không chứa tài khoản nào).

export interface GmAccounts {
  ids: ReadonlySet<string>;
  warnings: string[];
}

export function gmAccountsOf(env: NodeJS.ProcessEnv): GmAccounts {
  const ids = new Set(
    (env.GM_ACCOUNTS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== ""),
  );
  const warnings: string[] = [];
  if (ids.size > 0) {
    warnings.push(
      env.AUTH_MODE === "account"
        ? `GM_ACCOUNTS đang BẬT: ${ids.size} tài khoản GM (chỉ để thử game).`
        : "GM_ACCOUNTS có giá trị nhưng AUTH_MODE không phải 'account': không ai là GM.",
    );
  }
  return { ids, warnings };
}
