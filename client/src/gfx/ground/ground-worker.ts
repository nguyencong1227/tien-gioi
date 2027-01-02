/**
 * Luồng nền vẽ mảnh nền tự nhiên (mục 104): vẽ một mảnh tốn hàng chục ms trên điện thoại, để ngoài luồng chính thì khung hình không phải chờ. Toàn bộ logic ở `ground-chunk.ts`.
 *
 * Tệp này chạy ở HAI nơi: luồng chính import để lấy `GROUND_WORKER_URL`, luồng nền mở đúng địa chỉ đó. Nhờ vậy mã vẽ nền chỉ nằm trong MỘT chunk (`ground-core`, xem `manualChunks` ở
 * `vite.config.ts`); viết kiểu `new Worker(new URL("./tệp.ts", ...))` thì Vite đóng gói riêng cho luồng nền và mã vẽ bị chép hai lần vào gói.
 */
import { groundServer, type GroundAsk } from "./ground-chunk";

/** Địa chỉ của chính chunk này (đã dựng) hoặc của tệp này (dev). */
export const GROUND_WORKER_URL: string = import.meta.url;

interface Port {
  postMessage(msg: unknown, transfer: ArrayBufferLike[]): void;
  onmessage: ((e: MessageEvent<GroundAsk>) => void) | null;
}

/** Nối bộ vẽ vào cổng tin nếu `scope` là luồng nền; ở luồng chính thì KHÔNG đụng gì (trả `false`). */
export function listenInWorker(scope: object): boolean {
  if (!("WorkerGlobalScope" in scope)) return false;
  const port = scope as unknown as Port;
  const serve = groundServer((msg, transfer) => port.postMessage(msg, transfer));
  port.onmessage = (e) => serve(e.data);
  return true;
}
listenInWorker(globalThis);
