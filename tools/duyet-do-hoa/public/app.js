/* global document, window, fetch, localStorage, setTimeout, clearTimeout, console, Image, CSS */
// Giao diện trang duyệt đồ hoạ (QUYET_DINH_M3 mục 74 / 77). Mọi chữ lấy từ dữ liệu (tên, ghi chú, chú thích) đều đặt bằng `textContent` / thuộc tính, KHÔNG dùng innerHTML.
// Tick là duyệt: bấm một phương án (hoặc "Giữ hình hiện tại") là máy chủ ghi ngay vào tệp quyết định và gửi thư cho Dev I và Dev A; bấm "Bỏ duyệt" để rút lại.
// Bản "tự làm" của Dev I (phương án T-Z, #1831) hiện NGAY CẠNH hình hiện tại; nhiều khung thì có bản xem chạy; nền ô caro / tối / sáng để thấy viền và nền trong suốt.
import {
  banDangHien,
  banMoi,
  conHieuLuc,
  daDuyetThe,
  khoaBan,
  laTuLam,
  trangDen,
} from "./trang-thai.js";

const PAGE = 12;
const $ = (id) => document.getElementById(id);

const state = {
  catalog: null,
  duyet: {},
  hong: false,
  loc: { nhom: "-1", trangThai: "chua", tim: "", co: 3, moi: false, tuLam: false, nen: "caro" },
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

const coQuyetDinh = (ma) => Object.hasOwn(state.duyet, ma);
/** Đã duyệt = có quyết định CÒN hiệu lực và không có bản tự làm nào mới hơn lần duyệt (`trang-thai.js`). */
const daDuyet = (ma) =>
  coQuyetDinh(ma) && daDuyetThe(state.duyet[ma], state.catalog.the[ma].phuong_an);
/** Ảnh của bản tự làm nằm ở /tulam/ (docs/art/tu-lam trong repo), hình hiện tại ở /anh/ (docs/art/huong-moi). */
const imgUrl = (muc) =>
  (muc.kho === "tulam" ? "/tulam/" : "/anh/") +
  muc.anh.split("/").map(encodeURIComponent).join("/");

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
  const { nhom, trangThai, tim, moi, tuLam } = state.loc;
  const q = tim.trim().toLowerCase();
  const out = [];
  for (const g of state.catalog.nhom) {
    if (nhom !== "-1" && String(g.idx) !== nhom) continue;
    for (const ma of g.ma) {
      const the = state.catalog.the[ma];
      if (trangThai === "chua" && daDuyet(ma)) continue;
      if (trangThai === "da" && !daDuyet(ma)) continue;
      if (moi && !the.moi) continue;
      if (tuLam && !the.phuong_an.some(laTuLam)) continue;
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

/**
 * Xem chạy của bản tự làm nhiều khung: ảnh là MỘT DẢI NGANG `so_khung` khung, mỗi khung `co_goc` = [rộng, cao]; chạy bằng CSS `steps()` (không script chạy mỗi khung), phóng cùng cỡ với ảnh tĩnh.
 * Chỉ áp cho ảnh ở /tulam/ (đó là nơi quy ước dải ngang được đặt). `prefers-reduced-motion` tắt chạy (style.css).
 */
function hoatAnh(muc, zoom) {
  if (muc.kho !== "tulam" || !(muc.so_khung > 1) || !muc.co_goc || muc.co_goc.length !== 2)
    return null;
  const n = muc.so_khung;
  if (!muc.dong_tac || muc.dong_tac.length === 0)
    return motDoan(muc, zoom, 0, n, n * 140, `Xem chạy ${n} khung`);
  // dải có nhiều động tác: chạy RIÊNG từng động tác, mỗi ô ghi tên + số khung
  let tu = 0;
  return h(
    "div",
    { class: "dong-tac" },
    ...muc.dong_tac.map((d) => {
      const nhan = `${d.ten} (${d.khung})`;
      const el = motDoan(muc, zoom, tu, d.khung, d.khung * d.ms, `Xem chạy ${nhan} khung`);
      tu += d.khung;
      return h("div", { class: "mot-dong-tac" }, el, h("span", { text: nhan }));
    }),
  );
}

/** Một đoạn `n` khung bắt đầu từ khung `tu` của dải, chạy lặp trong `ms`. */
function motDoan(muc, zoom, tu, n, ms, nhan) {
  const [rong, cao] = muc.co_goc;
  const el = h("div", { class: "hoat-anh", role: "img", "aria-label": nhan });
  el.style.width = `${rong * zoom}px`;
  el.style.height = `${cao * zoom}px`;
  el.style.backgroundImage = `url("${imgUrl(muc)}")`;
  el.style.backgroundSize = `${rong * muc.so_khung * zoom}px ${cao * zoom}px`;
  el.style.setProperty("--dau", `${-rong * tu * zoom}px`);
  el.style.setProperty("--cuoi", `${-rong * (tu + n) * zoom}px`);
  el.style.animationTimingFunction = `steps(${n})`;
  el.style.animationDuration = `${(ms / 1000).toFixed(2)}s`;
  return el;
}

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
    img.src = imgUrl(muc);
    const chay = hoatAnh(muc, zoom);
    // dải nhiều động tác quá dài để hiện cả dải: chỉ hiện các ô chạy
    if (!(muc.dong_tac && muc.dong_tac.length > 0)) khung.append(img);
    if (chay) khung.append(chay);
  } else {
    khung.append(h("div", { class: "khong-hinh", text: "Không có hình" }));
  }
  const nhanTuLam = laTuLam(muc) ? h("span", { class: "nhan tu-lam", text: "tự làm" }) : null;
  const nhanBanMoi = muc && muc.__moi ? h("span", { class: "nhan moi", text: "bản mới" }) : null;
  const meta = [];
  if (muc) {
    if (muc.ten_nguon) meta.push(muc.ten_nguon);
    if (muc.ten) meta.push(muc.ten);
    if (muc.ngay) meta.push(muc.ngay);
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
      nhanTuLam ? document.createTextNode(" ") : null,
      nhanTuLam,
      nhanBanMoi ? document.createTextNode(" ") : null,
      nhanBanMoi,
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
        text: !dangChon
          ? `Chọn ${chonText}`
          : muc.__coBanMoi
            ? `Vẫn chọn ${chonText}`
            : `Đã chọn ${chonText}`,
        on: { click: onChon },
      }),
    );
  }
  return fig;
}

function theMa(ma) {
  const the = state.catalog.the[ma];
  // `qd` = quyết định đang lưu còn hiệu lực (vẫn hiện dù đã có bản mới); `daXong` = đã duyệt thật (không có bản mới hơn)
  const qd = coQuyetDinh(ma) && conHieuLuc(state.duyet[ma], the.phuong_an) ? state.duyet[ma] : null;
  const moiHon = new Set(banMoi(qd, the.phuong_an).map(khoaBan));
  const coBanMoi = moiHon.size > 0;
  const daXong = !!qd && !coBanMoi;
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
  const hien = the.hien_tai ? { ...the.hien_tai, __ma: ma, __coBanMoi: coBanMoi } : null;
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
  // bản tự làm đứng ngay cạnh hình hiện tại để so; mã chưa có thì để ô chờ
  if (the.phuong_an.length === 0)
    hang.append(
      h(
        "div",
        { class: "hinh" },
        h("div", { class: "hinh-ten", text: "Tự làm" }),
        h("div", { class: "khung-anh" }, h("div", { class: "khong-hinh", text: "Chờ I vẽ" })),
      ),
    );
  for (const p of the.phuong_an) {
    hang.append(
      figureHinh({
        nhan: `Tự làm ${p.chu}`,
        muc: { ...p, __ma: ma, __coBanMoi: coBanMoi, __moi: moiHon.has(khoaBan(p)) },
        chonDuoc: p.co_hinh && !dangGhi,
        dangChon: !!qd && qd.phuong_an === p.chu,
        onChon: chon(p.chu),
        chonText: p.chu,
      }),
    );
  }
  // nút "Giữ hình hiện tại" nằm ngay ở hình hiện tại; nút khoá khi đang ghi
  for (const b of hang.querySelectorAll("button")) if (dangGhi) b.disabled = true;

  const tenChon = qd && (qd.phuong_an === "GIU" ? "giữ hình hiện tại" : qd.phuong_an);
  const trangThai = daXong
    ? h("span", { class: "nhan duyet", text: `Đã duyệt: ${tenChon}` })
    : h("span", {
        class: coBanMoi ? "nhan moi" : "nhan",
        text: coBanMoi
          ? `Có bản mới sau lần duyệt (trước đó: ${tenChon})`
          : coQuyetDinh(ma)
            ? `Chưa duyệt (phương án ${state.duyet[ma].phuong_an} đã chọn trước đây không còn)`
            : "Chưa duyệt",
      });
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
      // có bản mới thì phải bấm chọn lại (ghi chú đi kèm): lưu ghi chú không được lặng lẽ coi là đã xem
      disabled: !daXong || dangGhi,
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
    { class: "the" + (daXong ? " da-duyet" : ""), "data-ma": ma },
    dau,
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
      body: JSON.stringify({
        ma,
        phuong_an: phuongAn,
        ghi_chu: ghiChu,
        da_xem: banDangHien(state.catalog.the[ma].phuong_an),
      }),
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
        : j.thu && Array.isArray(j.thu.den) && j.thu.den.length
          ? ` — đã báo Dev ${j.thu.den.map((d) => String(d).toUpperCase()).join(" và Dev ")}`
          : "";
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

/** Lỗi manifest bản tự làm (docs/art/tu-lam/manifest.json): Dev I thấy mã nào hỏng ngay ở đầu trang. */
function veLoiTuLam() {
  const box = $("tu-lam-loi");
  const loi = (state.catalog && state.catalog.tu_lam_loi) || [];
  box.replaceChildren();
  box.hidden = loi.length === 0;
  if (loi.length === 0) return;
  box.append(
    h("strong", { text: `Bản tự làm có ${loi.length} lỗi (docs/art/tu-lam/manifest.json):` }),
  );
  const ul = h("ul");
  for (const l of loi) ul.append(h("li", { text: l }));
  box.append(ul);
}

function ve() {
  veLoiTuLam();
  const ds = maHienThi();
  const soTrang = Math.max(1, Math.ceil(ds.length / PAGE));
  state.trang = Math.min(state.trang, soTrang - 1);
  const box = $("danh-sach");
  box.className = `danh-sach nen-${state.loc.nen}`;
  box.replaceChildren();
  for (const ma of ds.slice(state.trang * PAGE, (state.trang + 1) * PAGE)) box.append(theMa(ma));
  if (ds.length === 0)
    box.append(h("p", { class: "khuyen-nghi", text: "Không có mã nào khớp bộ lọc." }));

  const nav = $("phan-trang");
  // Ô nhập số trang (#2841, mục 101): gõ số rồi bấm "Đến" hoặc Enter; ngoài khoảng thì kẹp, trống / không phải số thì giữ trang (`trangDen`). Chỉ `textContent` / thuộc tính, giữ CSP.
  const oSo = h("input", {
    type: "text",
    id: "phan-trang-so",
    class: "phan-trang-so",
    inputmode: "numeric",
    pattern: "[0-9]*",
    autocomplete: "off",
    spellcheck: "false",
    size: String(String(soTrang).length + 1),
    value: String(state.trang + 1),
    "aria-label": `Số trang, từ 1 đến ${soTrang}`,
    on: {
      keydown: (e) => {
        if (e.key !== "Enter" || e.isComposing) return; // Enter chốt chữ của bộ gõ không được tính là "Đến"
        e.preventDefault();
        den();
      },
    },
  });
  const den = () => {
    const dich = trangDen(oSo.value, state.trang, soTrang);
    if (dich === state.trang) {
      oSo.value = String(state.trang + 1); // giữ trang: trả ô về số đang xem
      return;
    }
    doiTrang(dich);
    const moi = $("phan-trang-so");
    moi.focus({ preventScroll: true }); // gõ tiếp số khác ngay được
    moi.select();
  };
  nav.replaceChildren(
    h("button", {
      type: "button",
      text: "‹ Trước",
      disabled: state.trang === 0,
      on: { click: () => doiTrang(state.trang - 1) },
    }),
    h("span", { text: "Trang" }),
    oSo,
    h("span", { text: `/ ${soTrang} (${ds.length} mã)` }),
    h("button", { type: "button", text: "Đến", on: { click: den } }),
    h("button", {
      type: "button",
      text: "Sau ›",
      disabled: state.trang >= soTrang - 1,
      on: { click: () => doiTrang(state.trang + 1) },
    }),
  );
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
  state.loc.tuLam = $("loc-tu-lam").checked;
  state.loc.nen = ["caro", "toi", "sang"].includes($("loc-nen").value)
    ? $("loc-nen").value
    : "caro";
  try {
    localStorage.setItem("duyet-co", String(state.loc.co));
    localStorage.setItem("duyet-nen", state.loc.nen);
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

/** (Dựng lại) ô chọn nhóm từ danh mục hiện có, giữ nhóm đang chọn nếu còn. */
function dungOChonNhom() {
  const sel = $("loc-nhom");
  const cu = sel.value || "-1";
  sel.replaceChildren(h("option", { value: "-1", text: "Tất cả nhóm" }));
  for (const g of state.catalog.nhom)
    sel.append(h("option", { value: String(g.idx), text: g.tieu_de }));
  sel.value = [...sel.options].some((o) => o.value === cu) ? cu : "-1";
  state.loc.nhom = sel.value;
}

async function lamTuoiDuyet() {
  try {
    // Dev I có thể vừa thả bản tự làm mới vào repo: danh mục đổi (`ma_so`) thì nạp lại, không cần tải lại trang
    const [c, d] = await Promise.all([fetch("/api/catalog"), fetch("/api/duyet")]);
    if (!d.ok) return;
    if (c.ok) {
      const cat = await c.json();
      if (cat.ma_so !== state.catalog.ma_so) {
        state.catalog = cat;
        dungOChonNhom();
        ve();
      }
    }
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
  dungOChonNhom();
  try {
    const co = Number(localStorage.getItem("duyet-co"));
    if ([1, 2, 3, 4, 6].includes(co)) $("loc-co").value = String(co);
    const nen = localStorage.getItem("duyet-nen");
    if (["caro", "toi", "sang"].includes(nen)) $("loc-nen").value = nen;
  } catch {
    /* bỏ qua */
  }
  $("bo-loc").addEventListener("input", docBoLoc);
  $("bo-loc").addEventListener("submit", (e) => e.preventDefault());
  window.addEventListener("focus", lamTuoiDuyet); // người dùng có thể sửa tay tệp quyết định
  docBoLoc();
}

khoiDong().catch((e) => console.error(e));
