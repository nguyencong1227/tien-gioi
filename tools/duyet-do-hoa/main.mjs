/* global console */
// Điểm vào của trang duyệt đồ hoạ: `npm run duyet-do-hoa` (hoặc node tools/duyet-do-hoa/main.mjs). Cấu hình bằng biến môi trường (xem README.md):
//   DUYET_HOST (mặc định 100.109.206.6), DUYET_PORT (8091), DUYET_JSON, DUYET_PREVIEW, DUYET_OUT, DUYET_SEND, DUYET_MAIL_TO, DUYET_ALLOW_LOOPBACK=1 (CHỈ chạy thử).
// Dịch vụ systemd do Claude điều phối dựng, dev không tự dựng.
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { buildCatalog } from "./catalog.mjs";
import { createDecisionStore } from "./decisions.mjs";
import { createImageResolver } from "./images.mjs";
import { createMailer } from "./mail.mjs";
import { createDuyetServer } from "./server.mjs";
import { DEFAULT_HOST, DEFAULT_PORT } from "./host-guard.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const env = process.env;
const ORCH = path.join(os.homedir(), "TT", "orchestra");

const host = env.DUYET_HOST || DEFAULT_HOST;
const port = Number(env.DUYET_PORT || DEFAULT_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(`DUYET_PORT không hợp lệ: ${env.DUYET_PORT}`);
  process.exit(2);
}
const jsonPath = env.DUYET_JSON || path.join(REPO, "docs/art/huong-moi/duyet.json");
const preview = env.DUYET_PREVIEW || "/mnt/data/assets-private/preview";
const out = env.DUYET_OUT || path.join(ORCH, "DUYET_DO_HOA.json");
const sendScript = env.DUYET_SEND || path.join(ORCH, "send.sh");
const mailTo = (env.DUYET_MAIL_TO || "b,a")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

try {
  const catalog = buildCatalog(JSON.parse(await fs.readFile(jsonPath, "utf8")));
  const store = createDecisionStore({ file: out });
  const images = createImageResolver([
    { prefix: "anh", dir: preview },
    { prefix: "repo", dir: path.join(REPO, "docs/art/huong-moi") },
  ]);
  const mailer = createMailer({ sendScript, to: mailTo });
  const app = createDuyetServer({
    catalog,
    store,
    images,
    mailer,
    host,
    port,
    allowLoopback: env.DUYET_ALLOW_LOOPBACK === "1",
  });
  await app.listen();
  console.log(
    `Trang duyệt đồ hoạ: http://${host}:${port}/  (${catalog.codes.size} mã; ghi vào ${out}; ảnh riêng từ ${preview})`,
  );
  for (const sig of ["SIGINT", "SIGTERM"])
    process.on(sig, () => app.close().then(() => process.exit(0)));
} catch (e) {
  console.error(`Không khởi động được: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}
