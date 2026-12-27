/** Luồng nền vẽ mảnh nền tự nhiên (mục 104): vẽ một mảnh tốn hàng chục ms trên điện thoại, để ngoài luồng chính thì khung hình không phải chờ. Toàn bộ logic ở `ground-chunk.ts`. */
import { groundServer, type GroundAsk } from "./ground-chunk";

const port = self as unknown as {
  postMessage(msg: unknown, transfer: ArrayBufferLike[]): void;
  onmessage: ((e: MessageEvent<GroundAsk>) => void) | null;
};
const serve = groundServer((msg, transfer) => port.postMessage(msg, transfer));
port.onmessage = (e) => serve(e.data);
