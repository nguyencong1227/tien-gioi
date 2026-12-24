// Tên màu tiếng Việt của cột `Biến thể` trong `docs/canh-quan/<id>.md` -> màu gốc (hex). Tên là tổ hợp: từ MÀU đầu tiên cho màu nền, từ màu thứ hai pha vào,
// từ SẮC THÁI (nhạt, sẫm, tươi...) chỉnh sáng / đậm. Từ lạ bị trả về ở `la` để test bắt (md thêm tên mới thì phải thêm từ vào đây, không đoán im lặng).
const MAU = {
  xanh: 0x5f8a44,
  lục: 0x4f8a4a,
  lam: 0x4f7fb8,
  tím: 0x7a5aa8,
  hồng: 0xe89ab4,
  đỏ: 0xb8403a,
  cam: 0xd98a3a,
  vàng: 0xd8b84a,
  nâu: 0x7a5638,
  xám: 0x8a8c90,
  trắng: 0xf2f2ee,
  đen: 0x26262c,
  bạc: 0xc4ccd4,
  ngà: 0xf0e4c8,
  ngọc: 0x58b8a0,
  rêu: 0x5a6e3a,
  tro: 0x8c8a86,
  muối: 0xe6e8e4,
  đất: 0x8a6444,
  gạch: 0xa8503c,
  thép: 0x6c7886,
  gỉ: 0x8a4a2c,
  đồng: 0xb07840,
  kim: 0xe0c060,
  hổ_phách: 0xd89a30,
  bạc_hà: 0x9ad8c0,
  huyết: 0x8a1e24,
  băng: 0xcfe8f4,
  tuyết: 0xf4f8fc,
  than: 0x34302e,
  mực: 0x1e2230,
  ô_liu: 0x7a7a3a,
  olive: 0x7a7a3a,
  san_hô: 0xe88a7a,
  cát: 0xd8c08a,
  sữa: 0xf4efe2,
  khói: 0x9a9aa2,
  chì: 0x5e646e,
  mận: 0x6a3a5a,
  rượu: 0x6e2a3a,
  đào: 0xf0a8a0,
  sen: 0xf0a8c0,
  mật: 0xd8a040,
  chàm: 0x34407a,
  ngọc_bích: 0x3a9a78,
  lưu_ly: 0x6ab0d8,
  sắt: 0x6a6e76,
  rơm: 0xd8c078,
  be: 0xe0d4b8,
  chanh: 0xdcdc5a,
  bùn: 0x6e6250,
  đá: 0x9a968c,
  sương: 0xeef2f4,
  trời: 0x8ac0ea,
  sò: 0xf0c0c0,
  cáo: 0xd87a3a,
  thu: 0xd89a3a,
  trà: 0x4a6a34,
};
/** Sắc thái: [pha với màu, tỉ lệ, bù bão hoà?] hoặc hàm chỉnh. */
const SAC = {
  // nhạt: pha trắng làm màu ngả BẠC (tán "xanh nhạt" thành xám lục): pha ít hơn rồi bù bão hoà để ra màu phấn còn sắc
  nhạt: [0xffffff, 0.3, 1.3],
  non: [0xe8f4b0, 0.34],
  phấn: [0xffffff, 0.3],
  sáng: [0xffffff, 0.22],
  nhẹ: [0xffffff, 0.2],
  mờ: [0xd8d8d8, 0.3],
  sẫm: [0x101018, 0.34],
  thẫm: [0x101018, 0.4],
  đậm: [0x101018, 0.24],
  tối: [0x101018, 0.36],
  tươi: "bao_hoa",
  rực: "bao_hoa",
  úa: [0xb89a4a, 0.4],
  xỉn: [0x8a8672, 0.4],
  cháy: [0x3a2418, 0.45],
  khô: [0xa89878, 0.35],
  ấm: [0xe8a860, 0.2],
  lạnh: [0x7aa8d8, 0.2],
  trong: [0xe8f8ff, 0.35],
  đục: [0xb8b8b0, 0.3],
  nung: [0xb85a30, 0.35],
  cũ: [0x8a8672, 0.25],
  ẩm: [0x3a5a40, 0.2],
  ố: [0xa89a6a, 0.3],
  phai: [0xe8e4d8, 0.35],
  độc: "bao_hoa",
  úng: [0x4a4030, 0.3],
  nắng: [0xe8b860, 0.15],
  ánh: [0xffffff, 0.2],
  // giá: phủ một lớp sương giá, ngả trắng lam nhưng còn sắc gốc
  giá: [0xdfeaf2, 0.32],
};
/** Từ tả HÌNH DÁNG lẫn trong tên biến thể ("đen gãy mũi", "in sâu", "phủ tuyết", "hoa cam", "nâu gai", "cam vằn"): không phải màu, bỏ qua. */
const BO_QUA = new Set(["phủ", "in", "nông", "sâu", "gãy", "mũi", "hoa", "gai", "vằn"]);
const GHEP = [
  ["hổ", "phách"],
  ["bạc", "hà"],
  ["ô", "liu"],
  ["san", "hô"],
  ["ngọc", "bích"],
  ["lưu", "ly"],
];
const ch = (h, i) => (h >> (16 - 8 * i)) & 255;
const mix = (a, b, k) =>
  [0, 1, 2].reduce((acc, i) => (acc << 8) | Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * k), 0);
function baoHoa(h, k = 1.35) {
  const m = (ch(h, 0) + ch(h, 1) + ch(h, 2)) / 3;
  return [0, 1, 2].reduce(
    (acc, i) => (acc << 8) | Math.max(0, Math.min(255, Math.round(m + (ch(h, i) - m) * k))),
    0,
  );
}

/** `"nâu xám"` -> `{ hex, la: [] }`; `la` = các từ không hiểu (màu vẫn được tính từ phần hiểu được; không hiểu từ nào thì xám trung tính). */
export function mauTuTen(ten) {
  let words = ten
    .toLowerCase()
    .normalize("NFC")
    .split(/[\s-]+/)
    .filter(Boolean);
  for (const [a, b] of GHEP)
    for (let i = 0; i < words.length - 1; i++)
      if (words[i] === a && words[i + 1] === b) words.splice(i, 2, `${a}_${b}`);
  let hex = null;
  const la = [];
  let n = 0;
  for (const w of words) {
    if (MAU[w] !== undefined) {
      // màu đầu là nền; màu sau pha vào (đen / trắng pha mạnh hơn vì là sắc độ)
      hex = hex === null ? MAU[w] : mix(hex, MAU[w], n === 1 ? 0.42 : 0.3);
      n++;
    } else if (SAC[w] !== undefined) {
      if (hex === null) hex = 0x8a8c90;
      if (SAC[w] === "bao_hoa") hex = baoHoa(hex);
      else {
        hex = mix(hex, SAC[w][0], SAC[w][1]);
        if (SAC[w][2]) hex = baoHoa(hex, SAC[w][2]);
      }
    } else if (!BO_QUA.has(w)) la.push(w);
  }
  return { hex: hex ?? 0x8a8c90, la };
}
