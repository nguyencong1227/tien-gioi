// Khung XEM TRƯỚC CHIÊU (#3875, QUYET_DINH_M3 mục 150.3): một canvas nhỏ, nhân vật của người chơi ra chiêu vào một con quái, lặp lại. Chạy được với chiêu CHƯA học.
//
// NẠP LƯỜI lúc người chơi mở xem chiêu; chunk có trần riêng ở `static.lazyOnDemand` nên đừng import tĩnh tệp này.
// Lời gọi `import("../xem-truoc-chieu")` phải nằm TRONG `scenes/WorldScene.ts` (rồi đưa hàm ấy cho giao diện): khi đó Rollup biết chunk cảnh đã nạp và để yên các hàm đặt hình dùng chung ở đó.
// Gọi từ bảng giao diện thì chúng bị tách thành chunk riêng, tổng JS tăng 2 KB; cùng lý do, đừng import `look-preview.ts` / `preview-source.ts` ở đây (đo ở #3875).
// Chỉ nạp MỘT tờ hình (của chiêu đang xem). `destroy()` dừng vòng vẽ, bỏ ảnh và gỡ canvas.
// Thuần ở `xem-truoc-chieu-canh.ts`; tệp này chỉ nạp ảnh và vẽ. Mọi chỗ chạm trình duyệt đi qua `MoiTruong` để test chạy bằng Node.
import {
  SKILL_BY_ID,
  castStateOf,
  type AvatarState,
  type Gender,
  type Look,
} from "@tien-gioi/shared";
import { avatar8On } from "./gfx/avatar/avatar-flag";
import { castPoseOf } from "./gfx/avatar/cast-pose";
import { composeFrame } from "./gfx/avatar/compose";
import type { LookAssets } from "./gfx/avatar/row-cache";
import { rowFrameCount } from "./gfx/avatar/row-compose";
import {
  AVATAR_ART_L0,
  robeBacOf,
  robeDefaults,
  type AvatarLookSpec,
} from "./gfx/avatar/look-assets";
import { sharedLayerStore, sharedV2 } from "./gfx/avatar/shared-store";
import { eligibleForV2 } from "./gfx/avatar/v2-pack";
import { huSheetUrl, parseHuManifest, type HuSheetInfo } from "./gfx/fx/hu-store";
import { HU_MANIFEST_URL } from "./gfx/fx/hu-textures";
import {
  dungCanh,
  lucDungYen,
  vungNhin,
  type Canh,
  type HinhVe,
  type Hop,
} from "./xem-truoc-chieu-canh";

/** Ngoại hình đang mặc, cùng bốn giá trị với `LookPreviewCore.setLook`. */
export interface SkillPreviewLook {
  gender: Gender;
  look: Look;
  robe?: unknown;
  weapon?: unknown;
}

export interface SkillPreviewOptions {
  skillId: string;
  look: SkillPreviewLook;
  /** Sát thương mỗi lần trúng, do nơi gọi tính; không dương thì không hiện số. */
  damage: number;
  /** Giảm chuyển động: vẽ đúng một khung rồi đứng yên. */
  reducedMotion: boolean;
}

export type TrangThai = "loading" | "ready" | "missing";

/** Con quái làm bia: hình có sẵn trong atlas chính (trình duyệt đã giữ trong bộ nhớ đệm). */
const QUAI = "mon-lang";
/** Đường chân dưới gốc toạ độ của nhân vật (`BODY_FOOT_Y` của game, test canh). */
export const CHAN_Y = 8;
/** Chờ hình nhân vật tối đa chừng này rồi vẽ không có nhân vật. */
const CHO_NGUOI_MS = 4000;
const SO_BAY_MS = 700;

/** Kho hình nhân vật của game (`AvatarLayerStore` khớp cấu trúc này). */
export interface KhoNguoi {
  register(spec: AvatarLookSpec): string;
  latest(key: string): string;
  assets(key: string, state?: AvatarState): LookAssets | null;
}

/** Cùng luật chọn gói như trong game: ngoại hình đủ tờ thì gói bản 2, còn lại bản 1. */
async function khoCuaGame(spec: AvatarLookSpec): Promise<KhoNguoi> {
  const v2 = avatar8On() ? await sharedV2() : null;
  return v2 && eligibleForV2(spec, AVATAR_ART_L0, v2.pack.manifest) ? v2.store : sharedLayerStore();
}

/** Ngoại hình đang mặc thành yêu cầu của kho, như `previewSpec` ở `look-preview.ts` (test canh). */
export function ngoaiHinh({ gender, look, robe, weapon }: SkillPreviewLook): AvatarLookSpec {
  return {
    gender,
    look,
    defaults: robeDefaults(robe),
    bac: robeBacOf(robe),
    robe: typeof robe === "string" ? robe : "",
    weapon: typeof weapon === "string" ? weapon : "",
  };
}

type Anh = CanvasImageSource & { width: number; height: number };

export interface MoiTruong {
  json: (url: string) => Promise<unknown>;
  anh: (url: string) => Promise<Anh>;
  canvas: () => HTMLCanvasElement;
  kho: (spec: AvatarLookSpec) => Promise<KhoNguoi>;
  now: () => number;
  raf: (f: () => void) => number;
  caf: (id: number) => void;
  /** Báo khi canvas hiện / khuất; trả hàm thôi theo dõi. */
  theoDoi: (el: Element, f: (hien: boolean) => void) => () => void;
}

const trinhDuyet: MoiTruong = {
  json: async (url) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return r.json();
  },
  anh: (url) =>
    new Promise((ok, loi) => {
      const im = new Image();
      im.onload = () => ok(im);
      im.onerror = () => loi(new Error(`không tải được ${url}`));
      im.src = url;
    }),
  canvas: () => document.createElement("canvas"),
  kho: khoCuaGame,
  now: () => performance.now(),
  raf: (f) => requestAnimationFrame(f),
  caf: (id) => cancelAnimationFrame(id),
  theoDoi: (el, f) => {
    if (typeof IntersectionObserver === "undefined") {
      f(true);
      return () => {};
    }
    const o = new IntersectionObserver((ds) => f(ds[ds.length - 1]!.isIntersecting));
    o.observe(el);
    return () => o.disconnect();
  },
};

/** Gắn khung xem trước vào `host`. `host.dataset.xemTruoc` là trạng thái: `loading`, `ready`, hoặc `missing` (không có hình: nơi gọi hiện chữ bằng CSS). */
export function mountSkillPreview(
  host: HTMLElement,
  o: SkillPreviewOptions,
  mt: MoiTruong = trinhDuyet,
): { destroy(): void } {
  const def = Object.hasOwn(SKILL_BY_ID, o.skillId) ? SKILL_BY_ID[o.skillId] : undefined;
  const cv = mt.canvas();
  cv.className = "xem-truoc-chieu";
  cv.setAttribute("role", "img");
  cv.setAttribute("aria-label", def ? `Xem trước chiêu ${def.name}` : "Xem trước chiêu");
  const bao = (t: TrangThai) => (host.dataset.xemTruoc = t);
  bao("loading");
  host.append(cv);

  let song = true;
  let hien = false;
  let raf = 0;
  let to: Anh | null = null;
  let quai: Anh | null = null;
  let info: HuSheetInfo | undefined;
  let canh: Canh | undefined;
  let nhin: Hop = { x: 0, y: 0, w: 1, h: 1 };
  let batDau = 0;
  /** Khung nhân vật đã ghép (`<hoạt ảnh>|<khung>`), theo một bộ ảnh của kho. */
  const nguoi = new Map<string, HTMLCanvasElement>();
  let boNguoi: LookAssets | null = null;

  let source: KhoNguoi | null = null;
  let khoa = "";
  const tuThe: AvatarState = def ? castStateOf(castPoseOf(def)) : "idle";

  /** Khung nhân vật lúc `t`, hoặc `null` khi hình chưa về. `du`: đã có cả động tác ra chiêu. */
  function hinhNguoi(
    t: number,
  ): { cv: HTMLCanvasElement; foot: readonly [number, number]; du: boolean } | null {
    if (!source || !khoa || !canh) return null;
    khoa = source.latest(khoa);
    const goc = source.assets(khoa);
    if (!goc) return null;
    // tờ động tác ra chiêu là nhóm riêng, nạp ngay từ đầu để vòng thứ hai đã có; chưa về thì đứng thở
    const chieu = source.assets(khoa, tuThe);
    let a = goc;
    let anim = "idle";
    let k: number;
    const n = chieu ? rowFrameCount(chieu.anchors, "right", tuThe) : 0;
    const ms = chieu?.anchors.ms.get(tuThe) ?? 90;
    const r = t - canh.dap;
    if (chieu && n > 0 && o.reducedMotion) {
      [a, anim, k] = [chieu, tuThe, n >> 1]; // một khung duy nhất: lấy giữa động tác
    } else if (chieu && n > 0 && t > canh.dap - (canh.dap > 400 ? 400 : 0) && r < n * ms) {
      a = chieu;
      anim = tuThe;
      k = Math.max(0, Math.floor(r / ms)); // đang vận thì giữ khung lấy đà
    } else {
      const m = rowFrameCount(goc.anchors, "right", "idle");
      if (m === 0) return null;
      k = Math.floor(t / (goc.anchors.ms.get("idle") ?? 250)) % m;
    }
    if (boNguoi !== goc) {
      nguoi.clear();
      boNguoi = goc;
    }
    const ten = `${anim}|${k}`;
    let c = nguoi.get(ten);
    if (!c) {
      const im = composeFrame(a.anchors, a.images, a.palettes, "right", anim, k);
      if (!im) return null;
      c = mt.canvas();
      c.width = im.w;
      c.height = im.h;
      c.getContext("2d")?.putImageData(
        new ImageData(new Uint8ClampedArray(im.data), im.w, im.h),
        0,
        0,
      );
      nguoi.set(ten, c);
    }
    return { cv: c, foot: a.anchors.foot, du: chieu !== null };
  }

  /** Vẽ cảnh lúc `t`; trả `false` khi hình nhân vật chưa về đủ. */
  function ve(t: number): boolean {
    const g = cv.getContext("2d");
    if (!g || !canh || !info || !to) return true;
    const { w, h } = nhin;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    g.imageSmoothingEnabled = false;
    const veHinh = (v: HinhVe) => {
      g.setTransform(1, 0, 0, 1, v.x - nhin.x, v.y - nhin.y);
      g.rotate(v.xoay);
      g.scale(v.sx, v.sy);
      g.globalAlpha = v.mo;
      const { w: fw, h: fh } = info!;
      g.drawImage(to!, v.k * fw, 0, fw, fh, -v.ox * fw, -v.oy * fh, fw, fh);
      g.globalAlpha = 1;
      g.setTransform(1, 0, 0, 1, -nhin.x, -nhin.y);
    };
    g.setTransform(1, 0, 0, 1, -nhin.x, -nhin.y);
    const hinh = canh.hinh(t);
    for (const v of hinh) if (v.duoi) veHinh(v);
    const nx = canh.nguoiX(t);
    const q = canh.quai;
    g.fillStyle = "rgba(0,0,0,0.28)";
    for (const x of [nx, q.x]) {
      g.beginPath();
      g.ellipse(x, CHAN_Y, 13, 4, 0, 0, Math.PI * 2);
      g.fill();
    }
    // vừa trúng thì quái giật lùi 2 px
    const giat = canh.trung.some((m) => t >= m && t < m + 120) ? 2 : 0;
    if (quai) g.drawImage(quai, Math.round(q.x - quai.width / 2) + giat, CHAN_Y + 5 - quai.height);
    const p = hinhNguoi(t);
    if (p) g.drawImage(p.cv, Math.round(nx - p.cv.width / 2), CHAN_Y - p.foot[1]);
    for (const v of hinh) if (!v.duoi) veHinh(v);
    if (o.damage > 0) {
      const co = nhin.w / 22; // cỡ chữ trên màn như nhau dù cảnh rộng hẹp
      g.font = `bold ${co.toFixed(1)}px sans-serif`;
      g.textAlign = "center";
      g.lineWidth = co / 4;
      g.lineJoin = "round"; // góc nhọn của nét viền đâm gai ra khỏi chữ số
      g.strokeStyle = "#1a120a";
      g.fillStyle = "#ffe08a";
      const chu = Math.round(o.damage).toLocaleString("vi-VN");
      for (const m of canh.trung) {
        const r = (t - m) / SO_BAY_MS;
        if (r < 0 || r >= 1) continue;
        g.globalAlpha = Math.min(1, (1 - r) * 2);
        g.strokeText(chu, q.x, -34 - r * co);
        g.fillText(chu, q.x, -34 - r * co);
      }
      g.globalAlpha = 1;
    }
    return p?.du === true;
  }

  function khungKe(): void {
    raf = 0;
    if (!song || !hien || !canh) return;
    const qua = mt.now() - batDau;
    if (o.reducedMotion) {
      // vẽ một khung; chỉ hỏi lại trong lúc hình nhân vật chưa về
      if (ve(lucDungYen(canh)) || qua > CHO_NGUOI_MS) return;
    } else ve(qua % canh.vong);
    raf = mt.raf(khungKe);
  }
  const chay = () => {
    if (song && hien && canh && raf === 0) raf = mt.raf(khungKe);
  };

  const thoiTheoDoi = mt.theoDoi(cv, (v) => {
    hien = v;
    if (!v && raf !== 0) {
      mt.caf(raf);
      raf = 0;
    }
    chay();
  });

  async function nap(): Promise<void> {
    const url = def && huSheetUrl(def.id);
    const ke = parseHuManifest(await mt.json(HU_MANIFEST_URL));
    const i = def && ke?.sheets[def.id];
    const c = i && dungCanh(def, i);
    if (!song) return;
    if (!url || !i || !c) return void bao("missing");
    const anh = await mt.anh(url);
    if (!song) return;
    if (anh.width !== i.w * i.frames || anh.height !== i.h) return void bao("missing");
    [to, info, canh, nhin] = [anh, i, c, vungNhin(c, i)];
    cv.width = nhin.w;
    cv.height = nhin.h;
    batDau = mt.now();
    const spec = ngoaiHinh(o.look);
    // kho hình nhân vật hỏng thì vẫn xem được chiêu, chỉ thiếu người
    mt.kho(spec)
      .then((k) => {
        if (!song) return;
        khoa = k.register(spec);
        source = k;
      })
      .catch(() => {});
    bao("ready");
    chay();
    // quái về sau cũng được: thiếu nó thì chiêu vẫn xem được
    const b = await hinhQuai(mt).catch(() => null);
    if (song) quai = b;
  }
  nap().catch(() => song && bao("missing"));

  return {
    destroy() {
      if (!song) return;
      song = false;
      thoiTheoDoi();
      if (raf !== 0) mt.caf(raf);
      raf = 0;
      nguoi.clear();
      boNguoi = source = to = quai = null;
      canh = info = undefined;
      cv.width = cv.height = 0; // trả bộ nhớ của canvas ngay
      cv.remove();
      delete host.dataset.xemTruoc;
    },
  };
}

/** Cắt đúng một khung quái khỏi atlas chính rồi thả cả tờ. */
async function hinhQuai(mt: MoiTruong): Promise<Anh | null> {
  const [j, a] = await Promise.all([mt.json("/assets/atlas.json"), mt.anh("/assets/atlas.png")]);
  const f = (j as { frames?: Record<string, { frame: Hop }> }).frames?.[QUAI]?.frame;
  if (!f) return null;
  const c = mt.canvas();
  c.width = f.w;
  c.height = f.h;
  const g = c.getContext("2d");
  // quái trong atlas nhìn sang phải: lật để nhìn về phía người dùng
  g?.setTransform(-1, 0, 0, 1, f.w, 0);
  g?.drawImage(a, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
  return c;
}
