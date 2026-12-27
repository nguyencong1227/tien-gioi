// Nhường vòng sự kiện sau mỗi test (#3104). Vitest chạy các test đồng bộ liền nhau chỉ qua microtask, nên luồng worker có thể bị chặn quá 60 s liên tục
// và ném `[vitest-worker]: Timeout calling "onTaskUpdate"` (mọi test đều qua mà lượt chạy vẫn đỏ). Một test ĐƠN LẺ chặn quá 60 s thì móc này không cứu
// được: gọi tiến trình con phải dùng `execFile` bất đồng bộ, đừng `execFileSync`.
import { afterEach } from "vitest";

// giữ bản thật: `vi.useFakeTimers` thay `setImmediate` toàn cục
const nhuong = setImmediate;

// hai nhịp: nhịp đầu có thể còn trong cùng vòng, nhịp sau chắc chắn đã đi qua pha nhận tin của luồng chính
afterEach(() => new Promise<void>((xong) => nhuong(() => nhuong(xong))));
