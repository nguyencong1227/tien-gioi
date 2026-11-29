// Địa chỉ được phép NGHE của trang duyệt đồ hoạ (QUYET_DINH_M3 mục 74 / 77): CHỈ địa chỉ Tailscale (100.64.0.0/10, mặc định 100.109.206.6), KHÔNG qua Internet / Cloudflare.
// Từ chối 0.0.0.0, ::, tên miền, IPv6 và mọi địa chỉ công cộng / mạng LAN: trang này phục vụ ảnh gói RIÊNG cấm phân phối lại nên không được lọt ra ngoài Tailscale.
// Máy cục bộ (127.0.0.0/8) CHỈ được phép khi gọi rõ `allowLoopback` (test, chạy thử), không bao giờ là mặc định.

/** Địa chỉ Tailscale mặc định của máy chủ (mục 74). */
export const DEFAULT_HOST = "100.109.206.6";
export const DEFAULT_PORT = 8091;

/** "a.b.c.d" -> [a, b, c, d] (mỗi phần 0-255, đúng bốn phần thập phân không số 0 đứng đầu); không phải IPv4 chuẩn thì null. */
export function parseIpv4(s) {
  if (typeof s !== "string") return null;
  const parts = s.split(".");
  if (parts.length !== 4) return null;
  const out = [];
  for (const p of parts) {
    if (!/^(0|[1-9][0-9]{0,2})$/.test(p)) return null;
    const n = Number(p);
    if (n > 255) return null;
    out.push(n);
  }
  return out;
}

/** Địa chỉ Tailscale: 100.64.0.0/10 (CGNAT) = 100.64.x.x đến 100.127.x.x. */
export function isTailscaleIp(s) {
  const ip = parseIpv4(s);
  return ip !== null && ip[0] === 100 && ip[1] >= 64 && ip[1] <= 127;
}

export function isLoopbackIp(s) {
  const ip = parseIpv4(s);
  return ip !== null && ip[0] === 127;
}

/** Có được nghe ở `host` không: Tailscale luôn được; loopback chỉ khi `allowLoopback`; còn lại (0.0.0.0, ::, tên miền, địa chỉ khác) KHÔNG. */
export function isAllowedListenHost(host, { allowLoopback = false } = {}) {
  if (isTailscaleIp(host)) return true;
  return allowLoopback === true && isLoopbackIp(host);
}

/** Ném lỗi có thông điệp tiếng Việt nếu `host` không được phép nghe. */
export function assertListenHost(host, opts) {
  if (!isAllowedListenHost(host, opts)) {
    throw new Error(
      `Không được nghe ở "${String(host)}": trang duyệt đồ hoạ chỉ nghe ở địa chỉ Tailscale (100.64.0.0/10, mặc định ${DEFAULT_HOST}), không bao giờ ở 0.0.0.0 / :: / địa chỉ công cộng.`,
    );
  }
}
