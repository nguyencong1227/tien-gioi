/* global console, setTimeout */
/**
 * Quay các bộ đòn quái (`vat-the/don-quai-2.mjs`, `don-quai-3.mjs`, mục 139) TRONG CẢNH GAME THẬT, cạnh đòn đang có: Chrome thật, `client/dist`, con quái, người chơi, nền đất và vùng báo đều là của game.
 * Mẫu chưa nối vào client nên kịch bản nạp tờ hình vào cảnh rồi tự đặt đúng chỗ, đúng lúc theo tin `fx` mà máy chủ gửi (`mslash`, `warn`, `bolt`). Đồng hồ game do kịch bản đẩy từng
 * bước cố định nên máy chậm vẫn ra cùng một đoạn phim.
 *
 * Chạy: npm run build -w client && node client/scripts/quay-don-quai.mjs --out <thư mục> [--ma VQ-08] [--loai <loài khác>] [--he <hệ của đạn>]
      const doc = laoDoc(ma);
 * Mẫu đòn của TRÙM (`don-trum.mjs`, #3809) chỉ quay khi gọi đúng mã: --ma VQ-23 [--loai thanh_xa] [--huong <độ, 0 = phải, 90 = xuống>].
 * Họ đạn (`dan-ho.mjs`, #3807, đã nối vào game) cũng chỉ quay khi gọi đúng mã: --ma DQ-16 [--loai huyet_mi] --ban cu,cu-thap; hệ màu lấy theo loài.
 * Ra `<mã>-cu-NN.png`, `<mã>-moi-NN.png`, `<mã>-thap-NN.png` (mỗi khung `BUOC` ms); ghép thành ảnh động bằng `ghep-don-quai.py`.
 */
import { Buffer } from "node:buffer";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { Surface } from "./avatar/surface.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { freePort } from "./free-port.mjs";
import { DAN_HO, veDanHo } from "./vat-the/dan-ho.mjs";
import { khungThap, veMau } from "./vat-the/don-quai-2.mjs";
import { DON_TRUM, veDonTrum } from "./vat-the/don-trum.mjs";
import { BO_DON } from "./vat-the/dong-goi-don-quai.mjs";

const argOf = (n, d) => {
  const i = process.argv.indexOf(n);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = path.resolve(argOf("--dist", path.join(REPO, "client/dist")));
const OUT = argOf("--out", "");
if (!OUT) throw new Error("Thiếu --out <thư mục>");
if (!fs.existsSync(path.join(DIST, "index.html"))) throw new Error("Chưa có client/dist");
fs.mkdirSync(OUT, { recursive: true });
/** Mỗi khung phim (ms). */
const BUOC = 50;
/** Số khung phim của mỗi bộ, mốc ra đòn (ms) và khoảng cách quái - người (px). */
const CANH = {
  "VQ-08": { n: 16, don: 200, cach: 40, w: 190, h: 130 },
  "VQ-09": { n: 36, don: 800, cach: 200, w: 400, h: 130 },
  "DQ-09": { n: 34, don: 200, cach: 190, w: 310, h: 130 },
  "VQ-10": { n: 16, don: 200, cach: 40, w: 190, h: 130 },
  "VQ-11": { n: 18, don: 200, cach: 40, w: 190, h: 130 },
  "VQ-23": { n: 18, don: 200, cach: 42, w: 200, h: 170 },
  "VQ-24": { n: 18, don: 200, cach: 48, w: 200, h: 170 },
  "VQ-25": { n: 18, don: 200, cach: 42, w: 200, h: 170 },
  "VQ-26": { n: 18, don: 200, cach: 48, w: 200, h: 170 },
  "DQ-10": { n: 32, don: 200, cach: 190, w: 310, h: 130 },
};

const MIME = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" }; // prettier-ignore
const server = http.createServer((req, res) => {
  const p = decodeURIComponent((req.url || "/").split("?")[0]);
  let f = path.join(DIST, p === "/" ? "index.html" : p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory())
    f = path.join(DIST, "index.html");
  res.setHeader("Content-Type", MIME[path.extname(f)] || "application/octet-stream");
  fs.createReadStream(f).pipe(res);
});
const port = await freePort();
await new Promise((r) => server.listen(port, "127.0.0.1", r));
const launched = await launchChrome({ name: "quay-don-quai", extraArgs: [] });
const dong = async () => {
  await launched?.close().catch(() => {});
  server.close();
};
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => dong().then(() => process.exit(130)));

/** Hướng đánh (rad); chỉ mẫu đòn trùm dùng. */
const HUONG = (Number(argOf("--huong", "0")) * Math.PI) / 180;
/** Cú lao (VQ-09) lao dọc: khung hình dựng đứng. */
const laoDoc = (ma) => ma === "VQ-09" && Math.abs(Math.sin(HUONG)) > 0.5;
/** Loài đang quay của bộ `bo`. */
const loaiCua = (bo) =>
  argOf("--loai", typeof bo.loai === "string" ? bo.loai : Object.keys(bo.loai ?? bo.trum)[0]);
/** Hệ của viên đạn mà bộ `bo` bắn. */
const heDan = (bo) =>
  argOf("--he", typeof bo.loai === "object" ? bo.loai[loaiCua(bo)] : bo.he === "hoa" ? "hoa" : "thuy"); // prettier-ignore
/** Một khung của mẫu, đúng màu của loài đang quay. */
const veKhung = (ma, p, k, thap) =>
  DAN_HO[ma]
    ? veDanHo(p, k, heDan(DAN_HO[ma]), DAN_HO[ma].mau)
    : DON_TRUM[ma]
      ? veDonTrum(p, k, DON_TRUM[ma].trum[loaiCua(DON_TRUM[ma])])
      : veMau(ma, p, k, thap, BO_DON[ma].he);
/** Dải khung của một đoạn, dạng data URL. */
const dai = (ma, p, thap) => {
  const o = new Surface(p.w * p.khung, p.h);
  for (let k = 0; k < p.khung; k++) {
    const s = new Surface(p.w, p.h);
    s.data.set(veKhung(ma, p, thap && p.thap ? khungThap(p, k) : k, thap).data);
    for (let y = 0; y < p.h; y++)
      o.data.set(s.data.subarray(y * p.w * 4, (y + 1) * p.w * 4), (y * o.w + k * p.w) * 4);
  }
  return `data:image/png;base64,${o.toPNG().toString("base64")}`;
};

try {
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => ((ws.onopen = res), (ws.onerror = rej)));
  let id = 0;
  let loiTrang = 0;
  const cho = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.method === "Runtime.exceptionThrown") {
      loiTrang++;
      console.error("[lỗi trang]", m.params.exceptionDetails.exception?.description);
    }
    cho.get(m.id)?.(m);
    cho.delete(m.id);
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      cho.set(++id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const js = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); // prettier-ignore
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality',new URLSearchParams(location.search).get('bac')||'high');localStorage.removeItem('tg_reduced_motion')}catch(e){}`,
  });
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); // prettier-ignore

  const chon = argOf("--ma", "");
  for (const [ma, bo] of Object.entries(chon ? { ...BO_DON, ...DON_TRUM, ...DAN_HO } : BO_DON)) {
    if (chon && chon !== ma) continue;
    // `cu`, `cu-thap`: hình do chính game vẽ ở bậc Cao, bậc Thấp (bộ đã nối thì là hình mới); `moi`, `thap`: dán bộ mẫu lên cảnh
    for (const ban of argOf("--ban", "cu,moi,thap").split(",")) {
      const bac = ban.endsWith("thap") ? "low" : "high";
      await send("Page.navigate", { url: `http://127.0.0.1:${port}/?skills=mock&n=4&debug=1&khudancu=0&visual=1&scenery=1&diahinh=1&bac=${bac}` }); // prettier-ignore
      const t0 = Date.now();
      for (;;) {
        await new Promise((r) => setTimeout(r, 200));
        if (await js("Boolean(window.__scene?.me?.() && window.__scene.telegraphs)").catch(() => 0))
          break;
        if (Date.now() - t0 > 60000) throw new Error("cảnh không dựng kịp");
      }
      const phan = bo.phan.map((p) => ({ ...p, ve: undefined, url: dai(ma, p, ban === "thap") }));
      const doc = laoDoc(ma);
      const canh = CANH[ma] ?? CANH[DAN_HO[ma] ? "DQ-10" : "VQ-08"];
      const c = doc ? { ...canh, w: 200, h: 400 } : canh;
      const [cx, cy] = [Math.cos(HUONG), Math.sin(HUONG)];
      await js(`(async () => {
        const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
        const D = ${c.cach}, M = ${ma === "VQ-09" ? 280 : 0};
        for (let i = 0; i < 300 && !(sc.ground && sc.scenery?.state !== "running" && !(sc.scenery?.thamPending > 0)); i++) await new Promise((r) => setTimeout(r, 100));
        // bãi cỏ trống ngoài trấn: không ô chặn, không cây trong khung hình
        const vat = sc.children.list.filter((o) => o.type === "Image" && o.depth > 0 && o.height > 24);
        let gx = 0, gy = 0;
        tim: for (let r = 700; r < 2200; r += 40) for (let a = 0; a < 6.28; a += 0.15) {
          const x = t.x + Math.cos(a) * r, y = t.y + Math.sin(a) * r;
          if (x < 500 || y < 400 || x > sc.map.worldW - 500 || y > sc.map.worldH - 400) continue;
          let ok = !vat.some((o) => Math.abs(o.x - x) < ${doc ? 75 : 190} && Math.abs(o.y - y) < ${doc ? 190 : 75});
          for (let i = -210; ok && i <= 210; i += 21) for (let j = -75; j <= 75; j += 15) if (sc.map.isBlockedPx(${doc ? "x + j, y + i" : "x + i, y + j"})) { ok = false; break; }
          if (ok) { gx = x; gy = y; break tim; }
        }
        if (!gx) throw new Error("không thấy bãi trống");
        const nua = M ? M / 2 : D / 2, mx = gx - nua * ${cx}, my = gy - nua * ${cy}, px = mx + D * ${cx}, py = my + D * ${cy};
        me.x = px; me.y = py; sc.predX = px; sc.predY = py; sc.hasMe = true; sc.pending.length = 0;
        sc.state.monsters.clear?.();
        sc.state.monsters.set("mau", { kind: "${loaiCua(bo)}", x: mx, y: my, angle: ${HUONG}, hp: 100, maxHp: 100, fx: 0, elite: 0 });
        const cam = sc.cameras.main; cam.stopFollow(); cam.centerOn(gx, gy - 6);
        window.__q = { mx, my, gx, gy, px, py };
        // chờ tờ hình quái và tờ đòn đang có nạp xong
        await new Promise((r) => setTimeout(r, 2500));
        for (let i = 0; i < 100 && sc.ground.missing > 0; i++) await new Promise((r) => setTimeout(r, 100));
        for (const [i, p] of ${JSON.stringify(phan)}.entries()) {
          const im = new Image(); im.src = p.url; await im.decode();
          if (!sc.textures.exists("mau" + i)) sc.textures.addSpriteSheet("mau" + i, im, { frameWidth: p.w, frameHeight: p.h });
        }
        return 1;
      })()`);
      // dừng vòng lặp của game: từ đây kịch bản đẩy từng bước
      await js(`(() => {
        const sc = window.__scene, g = sc.game, q = window.__q, P = ${JSON.stringify(phan.map((p) => ({ ...p, url: 0 })))};
        g.loop.sleep();
        let T = sc.time.now + 50;
        const moi = ${!ban.startsWith("cu")}, ma = "${ma}", DON = ${c.don};
        if (moi) { sc.monFx.strike = () => true; sc.monFx.hitAt = () => {}; if (ma.startsWith("DQ")) sc.telegraphs.bolt = () => true; }
        const hinh = P.map((p, i) => sc.add.image(0, 0, "mau" + i).setOrigin(p.neo[0] / p.w, p.neo[1] / p.h).setVisible(false));
        const dat = (i, t, x, y, sau) => { // đoạn i sau t ms
          const p = P[i], k = Math.floor(t / p.ms), an = t < 0 || (!p.lap && k >= p.khung);
          hinh[i].setVisible(!an); if (!an) hinh[i].setFrame(k % p.khung).setPosition(x, y).setDepth(sau);
        };
        const ma0 = sc.monsters.get("mau"), bongMa = [];
        const V = 260, XA = q.px - q.mx; // đạn: tốc độ px/giây
        const viec = [];
        if (ma === "VQ-09") {
          viec.push([DON - 700, () => sc.room.emit("fx", { kind: "warn", shape: "line", x: q.mx, y: q.my, r: 280, w: 56, angle: ${HUONG}, ms: 700 })]);
          viec.push([DON, () => { const m = sc.state.monsters.get("mau"); m.x = q.mx + 280 * ${cx}; m.y = q.my + 280 * ${cy}; sc.room.emit("fx", { kind: "mslash", by: "mau", x: m.x, y: m.y, angle: ${HUONG} }); if (!moi) sc.room.emit("dmg", { target: sc.sid, toPlayer: true, x: q.px, y: q.py - 20, amount: 21, crit: false }); }]);
        } else if (ma.startsWith("DQ")) {
          viec.push([DON, () => { if (ma0?.motion) ma0.motion.markAttack(sc.time.now); sc.room.emit("fx", { kind: "bolt", by: "mau", x: q.mx, y: q.gy, angle: 0, speed: V, range: 320, element: "${heDan(bo)}" }); }]);
          viec.push([DON + XA / V * 1000, () => sc.telegraphs.boltHit(q.px, q.gy, sc.time.now)]);
        } else viec.push([DON, () => sc.room.emit("fx", { kind: "mslash", by: "mau", x: q.mx, y: q.my, angle: ${HUONG} })]);
        window.__buoc = (f) => new Promise((xong) => {
          const t = f * ${BUOC};
          while (viec.length && viec[0][0] <= t) viec.shift()[1]();
          sc.predX = q.px; sc.predY = q.py; if (sc.targetRing) sc.targetRing.setAlpha(0).setScale(0);
          g.step(T += ${BUOC / 2}, ${BUOC / 2});
          if (moi) {
            const s = t - DON;
            const e = sc.monsters.get("mau");
            if (ma === "VQ-09") {
              dat(0, s, q.mx, q.gy, q.gy - 2); dat(1, s - 110, q.px, q.gy - 8, q.gy + 2);
              // bóng mờ: chính hình con sói ở ba chỗ vừa chạy qua
              if (s >= 0 && !bongMa.length && e) {
                const goc = e.motion?.sprite ?? e.sprite ?? e.body;
                if (goc?.texture) for (let i = 0; i < 4; i++) bongMa.push(sc.add.image(0, 0, goc.texture.key, goc.frame.name).setScale(Math.abs(e.root.scaleX * goc.scaleX), Math.abs(e.root.scaleY * goc.scaleY)).setOrigin(goc.originX, goc.originY).setFlipX(goc.flipX).setTint(0xffb090).setDepth(q.gy - 1));
              }
              bongMa.forEach((b, i) => { const u = Math.min(1, s / 190); b.setPosition(q.mx + 280 * Math.max(0, u - (i + 1) * 0.17), q.gy).setAlpha(Math.max(0, (0.62 - i * 0.12) * (1 - Math.max(0, s - 120) / 260))); });
            } else if (ma.startsWith("DQ")) {
              const d = s / 1000 * V;
              if (d >= 14 && d < XA) dat(0, s, q.mx + d, q.gy - 4, q.gy + 2); else hinh[0].setVisible(false);
              dat(1, s - XA / V * 1000, q.px, q.gy, q.gy + 2);
            } else if (${Boolean(DON_TRUM[ma])}) {
              // đúng chỗ MeleeLayer sẽ đặt: đòn trên đất không quay, chỉ soi gương; đòn kia quay và lật khi đánh sang trái
              const G = ${HUONG}, c = P[0].cach ?? 0, trai = Math.cos(G) < -0.001;
              dat(0, s, q.mx + Math.cos(G) * c, q.my + Math.sin(G) * c + (c ? 8 : -8), q.my + 1);
              if (c) hinh[0].setFlipX(trai).setOrigin(trai ? 1 - P[0].neo[0] / P[0].w : P[0].neo[0] / P[0].w, P[0].neo[1] / P[0].h);
              else hinh[0].setRotation(G).setFlipY(trai);
            } else if (P[0].cach) dat(0, s, q.mx + P[0].cach + 6, q.gy + 8, q.gy + 1);
            else dat(0, s, q.mx, q.gy - 8, q.gy + 1);
          }
          const z = sc.cameras.main.zoom, w = Math.round(${c.w} * z), h = Math.round(${c.h} * z);
          const [cw, ch] = [g.canvas.width, g.canvas.height];
          g.renderer.snapshotArea(Math.round((cw - w) / 2), Math.round((ch - h) / 2), w, h, (im) => xong(im.src));
          g.step(T += ${BUOC / 2}, ${BUOC / 2});
        });
        return 1;
      })()`);
      for (let f = 0; f < c.n; f++) {
        const src = await js(`window.__buoc(${f})`);
        fs.writeFileSync(
          path.join(OUT, `${ma}-${ban}-${String(f).padStart(2, "0")}.png`),
          Buffer.from(src.split(",")[1], "base64"),
        );
      }
      console.log(ma, ban, c.n, "khung", JSON.stringify(await js("window.__q")));
    }
  }
  if (loiTrang) throw new Error(`${loiTrang} lỗi trang`);
} finally {
  await dong();
}
