/* global console, process */
// Kiểm BẢNG TỔ ĐỘI (`#party-panel`): TÊN đồng đội đọc được ở mọi khung (B, quét 568x320 07/12; A và I thấy ở ảnh #1946).
// Lỗi cũ: hàng thành viên là MỘT dòng `icon + tên + cảnh giới (+ nút trục xuất)`; cảnh giới (~80-110 px, không co được) chiếm gần hết hàng ~124 px của bảng 150 px nên TÊN bị ép về 0-40 px:
// 568x320 cả 5 / 5 tên cắt (đội trưởng mất cả tên, chỉ còn vương miện + cảnh giới), 390x844 và 360x640 cũng cắt khi mình là đội trưởng (nút trục xuất 36 px ăn thêm chỗ). Nay hàng cho phép
// cảnh giới / tên bản đồ XUỐNG DÒNG (`flex-wrap`), tên chiếm cả dòng (`max-width: 100%`), cảnh giới tự gập chữ thay vì bị cắt cứng.
// Chrome thật (Vite của cây này, không cần máy chủ, `?skills=mock&n=4&realm=4&debug=1`), `window.__ui.onParty` dựng đội giả; mỗi khung đo MỘT lượt trong trang:
//  - đội 2 người, mình KHÔNG là đội trưởng (không có nút trục xuất) và đội 4 người, mình LÀ đội trưởng (mỗi hàng khác có nút trục xuất): tên <= 9 ký tự hiện ĐỦ (không "...");
//  - mọi tên (12 và 21 ký tự cũng vậy) không bao giờ bị ép dưới 72 px, hoặc hiện đủ nếu ngắn hơn;
//  - cảnh giới không bị cắt (không tràn ra ngoài hàng, không cắt chữ), nút trục xuất không đè lên chữ và nằm trong hàng, hàng nằm trong bảng.
// Khung: 568x320 / 844x390 / 390x844 / 360x640 (điện thoại, chạm) và 1280x720 (máy tính).
//   node client/scripts/check-party-panel.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--frames '[[568,320,true]]']
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
// [rộng, cao, chạm (điện thoại)]
const FRAMES = JSON.parse(
  argOf(
    "--frames",
    "[[568,320,true],[844,390,true],[390,844,true],[360,640,true],[1280,720,false]]",
  ),
);
// Đội giả: [tên, realm, tier, mapId (tuỳ chọn: đồng đội ở BẢN ĐỒ KHÁC hiện thêm "(tên bản đồ)" trong hàng)]. Cảnh giới đủ dài (Trúc Cơ Trung kỳ ~ 101 px, Kim Đan Trung kỳ) để ép hàng phải xuống dòng.
const SHORT = [
  ["Thanh Vân", 2, 1],
  ["Đồng Đạo Hữu", 1, 2],
  ["Lạc Hà Khách", 3, 1, "am_suong"], // "(Âm Sương Trạch)": tên bản đồ dài nhất của game
];
const LONG_NAME = "Bạch Vân Kiếm Tôn Giả";
const CASES = [
  // [tên ca, mình là đội trưởng?, thành viên khác]
  ["đội 2 người, mình KHÔNG là đội trưởng", false, SHORT.slice(0, 1)],
  ["đội 4 người, mình LÀ đội trưởng (có nút trục xuất)", true, [...SHORT, [LONG_NAME, 1, 6]]],
];
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "party-panel", extraArgs: [] });
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let nextId = 1;
  const pending = new Map();
  let pageErrors = 0;
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === "Runtime.exceptionThrown") pageErrors++;
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = nextId++;
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evalJs = async (expression) => {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  const J = async (js) => JSON.parse(await evalJs(`JSON.stringify(${js})`));
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    // tg_party_open: bảng Tổ đội mặc định THU GỌN ở màn hẹp, mở sẵn để đo hàng thành viên
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.setItem('tg_party_open','1')}catch(e){}",
  });
  for (const [w, h, touch] of FRAMES) {
    console.log(`\n--- ${touch ? "điện thoại (chạm)" : "máy tính"} ${w}x${h} ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: touch ? 2 : 1,
      mobile: touch,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: touch, maxTouchPoints: 5 });
    await evalJs("window.__isOldPage = true; 0");
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&realm=4&debug=1` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me())",
        ),
      60000,
      300,
    );
    if (!ready) throw new Error("cảnh mock không sẵn sàng sau 60 s");
    await waitUntilTrue(
      () =>
        evalJs(
          `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
        ),
      30000,
      100,
    );
    // `currentName` của giao diện chỉ được đặt khi cảnh gọi `ui.hud()` lần đầu (mỗi khung): đội dựng TRƯỚC lúc đó thì "mình là đội trưởng" sai và không có nút trục xuất (lần chạy lạnh ở khung đầu từng ra 0 nút).
    const named = await waitUntilTrue(
      () =>
        evalJs(
          `(() => { const n = document.getElementById("hud-name"); return Boolean(n && n.textContent && n.textContent === window.__scene.me().name); })()`,
        ),
      30000,
      100,
    );
    if (!named) throw new Error("HUD chưa có tên nhân vật sau 30 s");
    for (const [name, asLeader, others] of CASES) {
      // Dựng đội và đo trong MỘT lệnh (máy tải cao không chen giữa hai lệnh CDP)
      const m = await J(`(() => {
        const sc = window.__scene, me = sc.me().name;
        const others = ${JSON.stringify(others)};
        const mem = [{ name: me, realm: 1, tier: 4, hp: 10, maxHp: 10, x: sc.predX, y: sc.predY }].concat(
          others.map(([n, realm, tier, mapId], i) => ({ name: n, realm, tier, mapId, hp: 6 + i, maxHp: 10, x: sc.predX + 40 * (i + 1), y: sc.predY })));
        window.__ui.onParty({ leader: ${asLeader} ? me : others[0][0], members: mem });
        const p = document.getElementById("party-panel");
        const pr = p.getBoundingClientRect();
        const rows = [...p.querySelectorAll(".pmem-row")].map((row) => {
          const rr = row.getBoundingClientRect();
          const wrap = row.querySelector(".pmem-name-wrap"), nm = row.querySelector(".pmem-name"), rl = row.querySelector(".pmem-realm");
          const kick = row.querySelector(".pmem-kick-btn"), mp = row.querySelector(".pmem-map");
          const wr = wrap.getBoundingClientRect(), rlr = rl.getBoundingClientRect();
          return {
            name: nm.textContent, nameW: Math.round(nm.clientWidth), nameFull: Math.round(nm.scrollWidth),
            nameCut: nm.scrollWidth > nm.clientWidth + 1,
            realm: rl.textContent,
            map: mp ? mp.textContent : null,
            mapOut: mp ? mp.getBoundingClientRect().right > wr.right + 0.5 || mp.getBoundingClientRect().left < wr.left - 0.5 || mp.scrollWidth > mp.clientWidth + 1 : false,
            realmOut: rlr.right > wr.right + 0.5 || rlr.left < wr.left - 0.5 || rl.scrollWidth > rl.clientWidth + 1,
            wrapClipped: wrap.scrollHeight > wrap.clientHeight + 1 || wrap.scrollWidth > wrap.clientWidth + 1,
            kick: Boolean(kick),
            kickOverlap: kick ? wr.right > kick.getBoundingClientRect().left + 0.5 || kick.getBoundingClientRect().right > rr.right + 0.5 : false,
            rowOut: rr.left < pr.left - 0.5 || rr.right > pr.right + 0.5,
            rowH: Math.round(rr.height),
          };
        });
        return { shown: !p.hidden && pr.width > 0, panelW: Math.round(pr.width), vw: innerWidth, panelOut: pr.left < -0.5 || pr.right > innerWidth + 0.5, rows };
      })()`);
      console.log(`  [${name}] bảng rộng ${m.panelW} px, ${m.rows.length} hàng`);
      check(
        m.shown && m.rows.length === others.length + 1,
        `bảng Tổ đội hiện đủ ${others.length + 1} hàng (${m.rows.length})`,
      );
      check(!m.panelOut, `bảng nằm trong chiều ngang màn hình (rộng ${m.panelW} / ${m.vw})`);
      // Tên <= 9 ký tự ("Thanh Vân", "Tô Vân Hạc" của mình) PHẢI hiện đủ; mọi tên (kể cả 12 và 21 ký tự cạnh nút trục xuất 36 px, chỗ còn ~84 px ở bảng 150 px) không bị ép dưới 72 px
      // (trước: 0 px ở 568x320, 20-40 px ở 390x844 / 360x640); tên dài hơn chỗ vẫn có "..." nhưng đọc được phần đầu.
      const strict = m.rows.filter((r) => r.name.length <= 9);
      const cut = strict.filter((r) => r.nameCut);
      check(
        strict.length >= 1 && cut.length === 0,
        `tên <= 9 ký tự hiện ĐỦ, không "...": ${strict.map((r) => `${r.name} ${r.nameW}/${r.nameFull} px`).join(" | ")}${cut.length ? `; CẮT: ${cut.map((r) => r.name).join(", ")}` : ""}`,
      );
      const squeezed = m.rows.filter((r) => r.nameW < Math.min(r.nameFull, 72));
      check(
        squeezed.length === 0,
        `mọi tên hiện >= min(đủ, 72 px): ${m.rows.map((r) => `${r.name} ${r.nameW}/${r.nameFull}`).join(" | ")}${squeezed.length ? `; BỊ ÉP: ${squeezed.map((r) => r.name).join(", ")}` : ""}`,
      );
      // Bảng rộng 240 px (máy tính, điện thoại ngang >= 844 px): mọi tên, kể cả 21 ký tự (cạnh nút trục xuất), hiện ĐỦ trên một dòng riêng; đội 2-3 người không đổi
      if (m.panelW >= 240) {
        const cutWide = m.rows.filter((r) => r.nameCut);
        check(
          cutWide.length === 0,
          `bảng rộng ${m.panelW} px: mọi tên kể cả ${LONG_NAME.length} ký tự hiện ĐỦ, không "..."${cutWide.length ? `; CẮT: ${cutWide.map((r) => `${r.name} ${r.nameW}/${r.nameFull}`).join(", ")}` : ""}`,
        );
      }
      // Đồng đội ở bản đồ khác: "(tên bản đồ)" có trong hàng và không bị cắt / tràn (tên bản đồ gập dòng như cảnh giới)
      const withMap = others.filter((o) => o[3]).length;
      if (withMap > 0) {
        const mapRows = m.rows.filter((r) => r.map !== null);
        const badMap = mapRows.filter((r) => r.mapOut);
        check(
          mapRows.length === withMap && badMap.length === 0,
          `${mapRows.length} / ${withMap} hàng có "(tên bản đồ)" và không bị cắt / tràn: ${mapRows.map((r) => r.map).join(", ")}${badMap.length ? `; LỖI: ${badMap.map((r) => r.name).join(", ")}` : ""}`,
        );
      }
      const outRealm = m.rows.filter((r) => r.realmOut || r.wrapClipped);
      check(
        outRealm.length === 0,
        `cảnh giới không bị cắt / tràn ra ngoài hàng${outRealm.length ? `: ${outRealm.map((r) => `${r.name} (${r.realm})`).join(", ")}` : ""}`,
      );
      if (asLeader) {
        const kicks = m.rows.filter((r) => r.kick);
        const bad = kicks.filter((r) => r.kickOverlap);
        check(
          kicks.length === others.length && bad.length === 0,
          `${kicks.length} nút trục xuất, không đè chữ và nằm trong hàng${bad.length ? `; LỖI: ${bad.map((r) => r.name).join(", ")}` : ""}`,
        );
      }
      check(
        m.rows.every((r) => !r.rowOut),
        "mọi hàng nằm trong bảng (không tràn ngang)",
      );
    }
  }
  check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
  ws.close();
} catch (err) {
  console.error(err);
  failures++;
} finally {
  if (launched) await launched.close();
}
console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
process.exit(failures === 0 ? 0 : 1);
