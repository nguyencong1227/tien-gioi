/* global document, window, fetch, localStorage, setTimeout, clearTimeout, console, Image, CSS */
// Giao diện trang duyệt đồ hoạ (QUYET_DINH_M3 mục 74 / 77). Mọi chữ lấy từ dữ liệu (tên, ghi chú, chú thích) đều đặt bằng `textContent` / thuộc tính, KHÔNG dùng innerHTML.
// Tick là duyệt: bấm một phương án (hoặc "Giữ hình hiện tại") là máy chủ ghi ngay vào tệp quyết định và gửi thư cho Dev B và Dev A; bấm "Bỏ duyệt" để rút lại.

const PAGE = 12;
const $ = (id) => document.getElementById(id);

const state = {
  catalog: null,
  duyet: {},
  hong: false,
  loc: { nhom: "-1", trangThai: "chua", tim: "", co: 3, moi: false },
  trang: 0,
  ghi: new Set(), // mã đang chờ máy chủ trả lời (khoá nút, tránh bấm đúp)
};

/** Tạo phần tử: `props.class`, `props.text`, `props.on` = { sự kiện: hàm }, còn lại là thuộc tính. */
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k === "on") for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of children) if (c) el.append(c);
  return el;
}

const daDuyet = (ma) => Object.hasOwn(state.duyet, ma);
const imgUrl = (anh) => "/anh/" + anh.split("/").map(encodeURIComponent).join("/");

let hideTimer = null;
function thongBao(text, loi = false) {
  const el = $("thong-bao");
  el.textContent = text;
  el.className = "thong-bao" + (loi ? " loi" : "");
  el.hidden = false;
  if (hideTimer) clearTimeout(hideTimer);
  hideTimer = setTimeout(() => (el.hidden = true), loi ? 7000 : 3500);
}

// ---------------- danh sách lọc ----------------

function maHienThi() {
  const { nhom, trangThai, tim, moi } = state.loc;
  const q = tim.trim().toLowerCase();
  const out = [];
  for (const g of state.catalog.nhom) {
    if (nhom !== "-1" && String(g.idx) !== nhom) continue;
    for (const ma of g.ma) {
      const the = state.catalog.the[ma];
      if (trangThai === "chua" && daDuyet(ma)) continue;
      if (trangThai === "da" && !daDuyet(ma)) continue;
      if (moi && !the.moi) continue;
      if (q && !ma.toLowerCase().includes(q) && !the.doi_tuong.toLowerCase().includes(q)) continue;
      out.push(ma);
    }
  }
  return out;
}

function capNhatTienDo() {
  const tong = state.catalog.nhom.reduce((n, g) => n + g.ma.length, 0);
  const da = state.catalog.nhom.reduce((n, g) => n + g.ma.filter(daDuyet).length, 0);
  $("tien-do").textContent =
    `${da} / ${tong} mã đã duyệt` +
    (state.hong ? " — tệp quyết định bị hỏng lúc đọc, đang hiện rỗng" : "");
  // số đã duyệt từng nhóm trong ô chọn nhóm
  const sel = $("loc-nhom");
  for (const opt of sel.options) {
    if (opt.value === "-1") continue;
    const g = state.catalog.nhom[Number(opt.value)];
    opt.textContent = `${g.idx + 1}. ${g.tieu_de} (${g.ma.filter(daDuyet).length}/${g.ma.length})`;
  }
}

// ---------------- thẻ một mã ----------------

function figureHinh({ nhan, muc, chonDuoc, dangChon, onChon, chonText }) {
  const zoom = state.loc.co;
  const khung = h("div", { class: "khung-anh" });
  if (muc && muc.co_hinh && muc.anh) {
    const img = new Image();
    img.alt = `${nhan}: ${muc.chu_thich}`;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("load", () => {
      img.style.width = `${img.naturalWidth * zoom}px`;
    });
    img.src = imgUrl(muc.anh);
    khung.append(img);
  } else {
    khung.append(h("div", { class: "khong-hinh", text: "Không có hình" }));
  }
  const nhanRieng = muc && muc.rieng ? h("span", { class: "nhan rieng", text: "gói riêng" }) : null;
  const meta = [];
  if (muc) {
    if (muc.ten_nguon) meta.push(muc.ten_nguon);
    if (muc.giay_phep) meta.push(muc.giay_phep);
    if (muc.goc_nhin) meta.push(muc.goc_nhin);
    if (muc.chu_thich) meta.push(muc.chu_thich);
    if (muc.co_goc && muc.co_goc.length === 2) meta.push(`${muc.co_goc[0]}x${muc.co_goc[1]} px`);
    if (muc.so_khung > 1) meta.push(`${muc.so_khung} khung`);
  }
  const fig = h(
    "div",
    { class: "hinh" + (dangChon ? " chon" : "") },
    h(
      "div",
      { class: "hinh-ten", text: nhan },
      nhanRieng ? document.createTextNode(" ") : null,
      nhanRieng,
    ),
    khung,
    h("div", { class: "chu-thich", text: meta.join(" · ") }),
  );
  if (onChon) {
    fig.append(
      h("button", {
        type: "button",
        class: "chon-nut",
        "aria-pressed": dangChon ? "true" : "false",
        disabled: !chonDuoc || state.ghi.has(muc ? muc.__ma : ""),
        text: dangChon ? `Đã chọn ${chonText}` : `Chọn ${chonText}`,
        on: { click: onChon },
      }),
    );
  }
  return fig;
}

function theMa(ma) {
  const the = state.catalog.the[ma];
  const qd = daDuyet(ma) ? state.duyet[ma] : null;
  const dangGhi = state.ghi.has(ma);
  const note = h("textarea", {
    class: "ghi-chu",
    maxlength: "500",
    placeholder: "Ghi chú (tuỳ chọn)",
    "aria-label": `Ghi chú cho ${ma}`,
    text: qd && typeof qd.ghi_chu === "string" ? qd.ghi_chu : "",
  });
  const chon = (phuongAn) => () => tick(ma, phuongAn, note.value);

  const hang = h("div", { class: "hinh-hang" });
  const hien = the.hien_tai ? { ...the.hien_tai, __ma: ma } : null;
  hang.append(
    figureHinh({
      nhan: "Hiện tại",
      muc: hien,
      chonDuoc: true,
      dangChon: !!qd && qd.phuong_an === "GIU",
      onChon: chon("GIU"),
      chonText: "giữ hình hiện tại",
    }),
  );
  for (const p of the.phuong_an) {
    hang.append(
      figureHinh({
        nhan: `Phương án ${p.chu}`,
        muc: { ...p, __ma: ma },
        chonDuoc: p.co_hinh && !dangGhi,
        dangChon: !!qd && qd.phuong_an === p.chu,
        onChon: chon(p.chu),
        chonText: p.chu,
      }),
    );
  }
  // nút "Giữ hình hiện tại" nằm ngay ở hình hiện tại; nút khoá khi đang ghi
  for (const b of hang.querySelectorAll("button")) if (dangGhi) b.disabled = true;

  const trangThai = qd
    ? h("span", {
        class: "nhan duyet",
        text: `Đã duyệt: ${qd.phuong_an === "GIU" ? "giữ hình hiện tại" : qd.phuong_an}`,
      })
    : h("span", { class: "nhan", text: "Chưa duyệt" });
  const dau = h(
    "div",
    { class: "the-dau" },
    h("span", { class: "ma", text: ma }),
    h("span", { class: "doi-tuong", text: the.doi_tuong }),
    the.moi ? h("span", { class: "nhan moi", text: "MỚI" }) : null,
    trangThai,
  );
  const hanhDong = h(
    "div",
    { class: "hanh-dong" },
    h("button", {
      type: "button",
      text: "Lưu ghi chú",
      disabled: !qd || dangGhi,
      on: { click: () => tick(ma, qd.phuong_an, note.value) },
    }),
    h("button", {
      type: "button",
      class: "bo",
      text: "Bỏ duyệt",
      disabled: !qd || dangGhi,
      on: { click: () => tick(ma, null, "") },
    }),
  );
  return h(
    "article",
    { class: "the" + (qd ? " da-duyet" : ""), "data-ma": ma },
    dau,
    the.khuyen_nghi
      ? h("p", { class: "khuyen-nghi", text: `Khuyến nghị: ${the.khuyen_nghi}` })
      : null,
    hang,
    note,
    hanhDong,
    qd && qd.luc ? h("p", { class: "luc", text: `Duyệt lúc ${qd.luc}` }) : null,
  );
}

function veLaiThe(ma) {
  const cu = document.querySelector(`article.the[data-ma="${CSS.escape(ma)}"]`);
  if (cu) cu.replaceWith(theMa(ma));
}

// ---------------- ghi quyết định ----------------

async function tick(ma, phuongAn, ghiChu) {
  if (state.ghi.has(ma)) return;
  state.ghi.add(ma);
  veLaiThe(ma);
  try {
    const r = await fetch("/api/tick", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ma, phuong_an: phuongAn, ghi_chu: ghiChu }),
    });
    let j = null;
    try {
      j = await r.json();
    } catch {
      /* thân không phải JSON */
    }
    if (!r.ok || !j || !j.ok) throw new Error((j && j.loi) || `lỗi ${r.status}`);
    if (j.moi) state.duyet[ma] = j.moi;
    else delete state.duyet[ma];
    const thu =
      j.thu && j.thu.loi > 0
        ? ` (báo thư lỗi ${j.thu.loi}/${j.thu.gui + j.thu.loi}, quyết định vẫn đã ghi)`
        : " — đã báo Dev B và Dev A";
    thongBao(
      j.moi
        ? `Đã lưu ${ma}: ${j.moi.phuong_an === "GIU" ? "giữ hình hiện tại" : j.moi.phuong_an}${thu}`
        : `Đã bỏ duyệt ${ma}${thu}`,
      !!(j.thu && j.thu.loi > 0),
    );
  } catch (e) {
    thongBao(`Không lưu được ${ma}: ${e instanceof Error ? e.message : String(e)}`, true);
  } finally {
    state.ghi.delete(ma);
    capNhatTienDo();
    veLaiThe(ma);
  }
}

// ---------------- vẽ trang ----------------

function ve() {
  const ds = maHienThi();
  const soTrang = Math.max(1, Math.ceil(ds.length / PAGE));
  state.trang = Math.min(state.trang, soTrang - 1);
  const box = $("danh-sach");
  box.replaceChildren();
  for (const ma of ds.slice(state.trang * PAGE, (state.trang + 1) * PAGE)) box.append(theMa(ma));
  if (ds.length === 0)
    box.append(h("p", { class: "khuyen-nghi", text: "Không có mã nào khớp bộ lọc." }));

  const nav = $("phan-trang");
  nav.replaceChildren(
    h("button", {
      type: "button",
      text: "‹ Trước",
      disabled: state.trang === 0,
      on: { click: () => doiTrang(state.trang - 1) },
    }),
    h("span", { text: `Trang ${state.trang + 1} / ${soTrang} (${ds.length} mã)` }),
    h("button", {
      type: "button",
      text: "Sau ›",
      disabled: state.trang >= soTrang - 1,
      on: { click: () => doiTrang(state.trang + 1) },
    }),
  );
  // tờ tổng hợp của nhóm đang chọn (ảnh công khai trong repo)
  const to = $("to-nhom");
  to.replaceChildren();
  if (state.loc.nhom !== "-1") {
    const g = state.catalog.nhom[Number(state.loc.nhom)];
    if (g && g.to_cong_khai) {
      const ten = g.to_cong_khai.replace(/^docs\/art\/huong-moi\//, "");
      to.append(
        "Tờ tổng hợp nhóm: ",
        h("a", {
          href: `/repo/${encodeURIComponent(ten)}`,
          target: "_blank",
          rel: "noopener",
          text: ten,
        }),
      );
    }
  }
  capNhatTienDo();
}

function doiTrang(n) {
  state.trang = Math.max(0, n);
  ve();
  window.scrollTo({ top: 0 });
}

function docBoLoc() {
  state.loc.nhom = $("loc-nhom").value;
  state.loc.trangThai = $("loc-trang-thai").value;
  state.loc.tim = $("loc-tim").value;
  state.loc.co = Number($("loc-co").value) || 3;
  state.loc.moi = $("loc-moi").checked;
  try {
    localStorage.setItem("duyet-co", String(state.loc.co));
  } catch {
    /* bộ nhớ trình duyệt bị chặn: bỏ qua */
  }
  state.trang = 0;
  ve();
}

async function tai() {
  const [c, d] = await Promise.all([fetch("/api/catalog"), fetch("/api/duyet")]);
  if (!c.ok || !d.ok) throw new Error(`lỗi ${c.status}/${d.status}`);
  state.catalog = await c.json();
  const dj = await d.json();
  state.duyet = dj.duyet ?? {};
  state.hong = dj.hong === true;
}

async function lamTuoiDuyet() {
  try {
    const d = await fetch("/api/duyet");
    if (!d.ok) return;
    const dj = await d.json();
    state.duyet = dj.duyet ?? {};
    state.hong = dj.hong === true;
    capNhatTienDo();
    for (const el of document.querySelectorAll("article.the")) veLaiThe(el.getAttribute("data-ma"));
  } catch {
    /* mất mạng thoáng qua: giữ nguyên */
  }
}

async function khoiDong() {
  try {
    await tai();
  } catch (e) {
    $("tien-do").textContent =
      `Không tải được dữ liệu: ${e instanceof Error ? e.message : String(e)}`;
    return;
  }
  const sel = $("loc-nhom");
  sel.append(h("option", { value: "-1", text: "Tất cả nhóm" }));
  for (const g of state.catalog.nhom)
    sel.append(h("option", { value: String(g.idx), text: g.tieu_de }));
  try {
    const co = Number(localStorage.getItem("duyet-co"));
    if ([1, 2, 3, 4, 6].includes(co)) $("loc-co").value = String(co);
  } catch {
    /* bỏ qua */
  }
  $("bo-loc").addEventListener("input", docBoLoc);
  $("bo-loc").addEventListener("submit", (e) => e.preventDefault());
  window.addEventListener("focus", lamTuoiDuyet); // người dùng có thể sửa tay tệp quyết định
  docBoLoc();
}

khoiDong().catch((e) => console.error(e));
