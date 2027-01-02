// Chỗ của thông báo nhận đồ (`#gain-feed`) ở bố cục nút vòng cung (#3919). Chỗ cũ bên phải đè ô chiêu, nút Nói, ☰ và bản đồ nhỏ; ở đây đặt ngay dưới bảng cuối của
// cột trái. Máy tính, máy tính bảng và `?hud=cu` giữ chỗ trong `style.css`.

interface Hop {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
export interface ChoNhanDo {
  left: number;
  top: number;
  /** Bề rộng tối đa của một dòng. */
  rong: number;
  /** Số dòng hiện cùng lúc. */
  dong: number;
}

/** Một dòng 26 px + khe 4; cột hẹp thì tên dài xuống hai dòng chữ. */
const CAO_DONG = 30;
const CAO_DONG_HEP = 46;
const KHE = 6;
/** Đáy khung chat thu gọn ở `hud-cung.css`: màn dọc nằm dưới bản đồ nhỏ, màn ngang nằm ở hàng trên cùng. */
const DAY_CHAT_DOC = 194;
const DAY_CHAT_NGANG = 52;
/** Màn ngang: mép trái nút Cổng cách mép phải màn: lề 14, rồi 42 + 310 + bán kính 26 nhân hệ số cỡ nút. */
const MEP_CONG = 378;

/**
 * `hud`: bảng chỉ số; `bang`: bảng thấp nhất của cột trái; `dpad`: null khi dùng cần nổi. Người chơi đứng giữa màn, tên ở trên đầu (cùng khung 120 px / 65 px với
 * `check-hud-cung.mjs`). Màn dọc: dưới cột trái, dừng trên đầu người. Màn ngang: bên trái người; có D-pad thì góc đó đã kín nên sang phải bảng chỉ số.
 * `co`: hệ số khoảng cách giữa các nút (cỡ Lớn > 1). Lúc nào cũng hiện ít nhất một dòng, kể cả khi bảng mở dài (dòng đó nằm đè lên đuôi bảng).
 */
export function choNhanDo(
  vw: number,
  vh: number,
  hud: Hop,
  bang: Hop,
  dpad: Hop | null,
  co = 1,
): ChoNhanDo {
  const trenDau = vh / 2 - 65;
  let left = bang.left;
  let top = bang.bottom + KHE;
  let tran = trenDau;
  let rong = vw - left - 8;
  if (vw <= vh) {
    top = Math.max(top, DAY_CHAT_DOC + 4);
  } else if (dpad) {
    const cotHai = bang.left >= hud.right;
    left = cotHai ? bang.left : hud.right + KHE;
    top = cotHai ? top : DAY_CHAT_NGANG + KHE;
    rong = vw - left - 100;
  } else {
    tran = vh - 14;
    rong = Math.min(vw / 2 - 60, vw - 14 - MEP_CONG * co) - KHE - left;
  }
  rong = Math.min(260, rong);
  top = Math.max(0, Math.min(top, tran - (CAO_DONG - 4)));
  const dong = Math.floor((tran - top + 4) / (rong < 230 ? CAO_DONG_HEP : CAO_DONG));
  return { left, top, rong, dong: Math.max(1, Math.min(3, dong)) };
}

/** Hộp đang hiện; `vw` > 0 thì trả ảnh gương qua trục dọc của màn rộng `vw` ("Đổi bên nút"). */
const hopNeuThay = (e: HTMLElement | null, vw: number): Hop | null => {
  const r = e?.getBoundingClientRect();
  if (!r || !r.width || !r.height) return null;
  return vw ? { left: vw - r.right, right: vw - r.left, top: r.top, bottom: r.bottom } : r;
};

/**
 * Dòng bỏ đi khi hết chỗ: cũ nhất; ở bố cục vòng cung (ít dòng) thì bậc thấp nhất trước, để món hiếm không bị món thường đẩy mất. Dòng vừa thêm
 * luôn được giữ (dòng Linh thạch không có bậc, không thì vừa hiện đã mất).
 */
function dongBo(feed: HTMLElement, theoBac: boolean): HTMLElement {
  const bac = (e: HTMLElement) => Number(e.dataset.bac) || 0;
  const ds = [...feed.children] as HTMLElement[];
  return theoBac ? ds.slice(0, -1).reduce((a, b) => (bac(b) < bac(a) ? b : a)) : ds[0]!;
}

/** Đặt chỗ cho `feed` theo màn hiện tại, bỏ bớt dòng cũ. Gọi sau khi thêm một dòng. */
export function datChoNhanDo(doc: Document, feed: HTMLElement): void {
  const s = feed.style;
  const root = doc.documentElement;
  const lat = root.dataset?.tay === "trai" ? root.clientWidth : 0;
  const hud = hopNeuThay(doc.getElementById("hud"), lat);
  const bang =
    hud && root.classList.contains("hud-cung")
      ? ["hud", "party-panel", "quest-tracker", "dungeon-hud", "duel-hud"]
          .map((id) => hopNeuThay(doc.getElementById(id), lat))
          .filter((h) => h !== null)
      : [];
  let dong = 6;
  if (!hud || bang.length === 0) {
    s.left = s.top = s.right = s.bottom = s.maxWidth = s.alignItems = "";
  } else {
    // cột trái có thể gập thành hai cột (D-pad màn ngang): theo bảng nằm xa bên phải nhất, cùng cột thì bảng thấp nhất
    const cuoi = bang.reduce((a, b) =>
      b.left > a.left + 20 || (b.left > a.left - 20 && b.bottom > a.bottom) ? b : a,
    );
    const chem = hopNeuThay(doc.getElementById("sk-slash"), 0);
    const c = choNhanDo(
      root.clientWidth,
      root.clientHeight,
      hud,
      cuoi,
      hopNeuThay(doc.getElementById("dpad"), lat),
      // nút Chém cỡ Vừa rộng 84; cỡ Nhỏ giữ nguyên khoảng cách
      chem ? Math.max(1, (chem.right - chem.left) / 84) : 1,
    );
    s[lat ? "right" : "left"] = `${c.left}px`;
    s.top = `${c.top}px`;
    s[lat ? "left" : "right"] = s.bottom = "auto";
    s.maxWidth = `${c.rong}px`;
    s.alignItems = lat ? "flex-end" : "flex-start";
    dong = c.dong;
  }
  while (feed.children.length > dong) dongBo(feed, bang.length > 0).remove();
}

/**
 * Linh thạch đến dồn (hạ nhiều quái, bán nhiều món) thì cộng vào một dòng, không thì chúng đẩy mất dòng món đồ (#3969). Nhận và tiêu đi hai dòng riêng. Gỡ dòng cũ cùng
 * dấu, trả về số để ghi lên dòng mới.
 */
export function gopLinhThach(feed: HTMLElement, them: number): number {
  for (const e of [...feed.children] as HTMLElement[]) {
    const cu = Number(e.dataset.linhThach);
    if (cu * them > 0) {
      e.remove();
      return cu + them;
    }
  }
  return them;
}
