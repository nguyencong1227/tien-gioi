// PHỤ KIỆN 11-14 (ô `accessory`, QUYET_DINH_M3 mục 100.3, #2830): lô ba, Đã duyệt 25/12, nằm trong gói game. Bút vẽ (`uon`, `kep`, `khoetThan`...) do `phuKienLayer2` đưa vào.
// `ve(c)` trả về độ sâu cộng thêm cho lỗ khoét đầu (món nằm sau đầu thì phải lớn hơn độ sâu của món).
import { lerp, RAMP } from "./layers.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;

export const PHU_KIEN_3 = {
  // bốn phi kiếm nhỏ xoè sau lưng, mũi chĩa lên, nhấp nhô theo nhịp
  11: {
    ten: "Hộ thân phi kiếm",
    id: "acc_phi_kiem",
    ve({ L, k, vai, G, ngang, truoc, phat, kep, khoetThan, khoetTay }) {
      const goc = ngang ? [-34, -66, -98] : [-66, -34, 34, 66];
      goc.forEach((g, i) => {
        const a = (g * Math.PI) / 180;
        const nhun = (i & 1 ? phat : -phat) * 0.5;
        const p = (r, them = 0) => {
          const c = kep(
            {
              x: vai.x - (ngang ? G.chestD * 0.4 : 0) + Math.sin(a) * r + Math.cos(a) * them,
              y: vai.y + 3 * k - Math.cos(a) * r + Math.sin(a) * them + nhun,
            },
            1.2 * k,
          );
          return { ...c, d: 40 + i };
        };
        // lưỡi, sống màu phụ, tay chắn vàng, chuôi
        L.capsule(p(9 * k), p(18 * k), 2.2 * k, 2.2 * k, MAIN, 71 + i);
        L.capsule(p(18 * k), p(20.5 * k), 2 * k, 0.9 * k, MAIN, 71 + i);
        const s = (r) => ({ ...p(r), d: 41 + i });
        L.capsule(s(9 * k), s(17 * k), 0.45, 0.45, SUB, 71 + i);
        L.capsule({ ...p(8.4 * k, -2.4 * k), d: 42 + i }, { ...p(8.4 * k, 2.4 * k), d: 42 + i }, 1.2 * k, 1.2 * k, GOLD, 76); // prettier-ignore
        L.capsule(p(5 * k), p(8 * k), 1.1 * k, 1.1 * k, GRIP, 77);
      });
      if (truoc) khoetThan(0.4 * k);
      else khoetTay(1 * k);
      return 260;
    },
  },
  // vầng sáng tròn sau đầu: hai vòng, tám hạt ngọc
  12: {
    ten: "Pháp luân hào quang",
    id: "acc_phap_luan",
    ve({ L, S, J, k, ngang, cheo, cham }) {
      const { x: ax, y: ay } = J.headAnchor;
      const R = S.headR;
      // rướn cao thì vòng thu lại chứ không cắt phẳng ở mép khung
      const r = Math.min(R + 5.4 * k, ay - 2, S.W - 3 - ax, ax - 2);
      const cx = ax - (ngang ? R * 0.95 : cheo ? R * 0.4 : 0);
      const det = ngang ? 0.5 : cheo ? 0.82 : 1;
      for (let y = Math.floor(ay - r); y <= ay + r; y++)
        for (let x = Math.floor(cx - r); x <= cx + r; x++) {
          const [p, q] = [(x + 0.5 - cx) / det, y + 0.5 - ay];
          const e = Math.hypot(p, q);
          if (e > r || e < r - 3.4 || q > R * 0.75) continue;
          L.put(x, y, e < r - 2.3 ? SUB : MAIN, p + q < -r * 0.4 ? 0 : p > r * 0.4 ? 2 : 1, 71, 40);
        }
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const [x, y] = [cx + Math.cos(a) * (r - 1.4) * det - 0.5, ay + Math.sin(a) * (r - 1.4) - 0.5]; // prettier-ignore
        if (y < ay + R * 0.6) cham(x, y, WHITE, 0, 41);
      }
      return 260;
    },
  },
  // sừng rồng hai nhánh, đuôi rồng thon có hàng gai và chùm lông chót
  13: {
    ten: "Long giác long vĩ",
    id: "acc_long_giac",
    ve({
      L,
      S,
      J,
      k,
      G,
      hong,
      ngang,
      sau,
      truoc,
      cheo,
      phat,
      buoc,
      khep,
      uon,
      khoetThan,
      khoetTay,
      cham,
    }) {
      const s = truoc && !cheo ? 1 : -1;
      const [x, y] = [hong.x + s * (ngang ? 2 : truoc ? 3 : 1) * k, hong.y];
      const b = ngang ? buoc : 0;
      // sát mép ô thì đuôi cuộn gần người hơn, không bị ép thành vệt thẳng ở mép
      const e = khep(x, s, 15 * k + b + Math.abs(phat) * 1.4, 2.4 * k);
      uon(
        [
          [x, y, 2.8 * k, MAIN],
          [x + s * e * (6 * k + b), y + 9 * k, 2.8 * k, MAIN],
          [x + s * e * (11 * k + b + phat * 0.6), y + 11 * k, 2.2 * k, MAIN],
          [x + s * e * (14.5 * k + b + phat), y + 7 * k, 1.7 * k, MAIN],
          [x + s * e * (15 * k + b + phat * 1.4), y + 2 * k, 2.4 * k, SUB],
          [x + s * e * (14 * k + b + phat * 1.8), y - 2 * k, 0.8 * k, SUB],
        ],
        sau ? 80 : 40,
        71,
      );
      // vảy so le trên đuôi
      for (let j = 0; j < S.H; j++)
        for (let i = 0; i < S.W; i++) {
          const n = j * S.W + i;
          if (L.ramp[n] === MAIN && L.tone[n] === 1 && (i + j) % 3 === 0) L.tone[n] = 2;
        }
      if (!sau) khoetThan(G.rArm * 0.3);
      else khoetTay(1.4 * k);
      const { x: ax, y: ay } = J.headAnchor;
      const R = S.headR;
      const y0 = Math.max(ay - Math.round(R * 1.02), 7);
      // [cột ra ngoài, hàng lên]: thân sừng cong và một nhánh
      const SUNG = [[0, 0], [1, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3], [2, 4], [3, 4], [3, 5], [3, 2], [4, 2], [5, 3]]; // prettier-ignore
      for (const t of ngang ? [-1] : [-1, 1]) {
        const cx = Math.round(ax + t * R * (ngang ? 0.15 : cheo ? 0.4 : 0.55)) - (t < 0 ? 1 : 0);
        for (const [i, j] of SUNG) cham(cx + t * i, y0 - j, GOLD, j > 3 ? 0 : i > 3 ? 2 : 1, 160);
      }
      return 160;
    },
  },
  // cây đàn dài đeo chéo sau lưng, dây buộc vắt ngực
  14: {
    ten: "Cổ cầm đeo lưng",
    id: "acc_co_cam",
    ve({ L, S, J, k, vai, hong, G, ngang, sau, truoc, nguc, kep, khoetThan, khoetTay, cham }) {
      // đầu đàn chìa trên vai không cầm kiếm
      const s = truoc ? 1 : -1;
      const x0 = vai.x - (ngang ? G.chestD + 1.6 * k : 0);
      const [a, b] = ngang
        ? [{ x: x0 - 3 * k, y: vai.y - 8 * k }, { x: x0 + 0.5 * k, y: hong.y + 7 * k }] // prettier-ignore
        : [{ x: vai.x + s * 11.5 * k, y: vai.y - 9 * k }, { x: vai.x - s * 11 * k, y: hong.y + 9 * k }]; // prettier-ignore
      const r = (ngang ? 2 : 3.8) * k;
      const [p, q] = [kep(a, r), kep(b, r)];
      const d = sau ? 80 : 40;
      const at = (t, m = 0) => {
        const n = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        return { x: lerp(p.x, q.x, t) - ((q.y - p.y) / n) * m, y: lerp(p.y, q.y, t) + ((q.x - p.x) / n) * m }; // prettier-ignore
      };
      L.capsule({ ...p, d }, { ...q, d }, r, r * 0.8, MAIN, 71);
      // nhạc sơn vàng hai đầu + dây đàn trắng
      if (!ngang) {
        for (const m of [-1, 1]) L.capsule({ ...at(0.1, m), d: d + 1 }, { ...at(0.92, m), d: d + 1 }, 0.4, 0.4, WHITE, 71); // prettier-ignore
        for (const t of [0.05, 0.94]) L.capsule({ ...at(t, -1.8 * k), d: d + 2 }, { ...at(t, 1.8 * k), d: d + 2 }, 0.7, 0.7, SUB, 71); // prettier-ignore
      }
      if (truoc) {
        khoetThan(0.4 * k);
        // dây đeo vắt chéo ngực; ngã gục thì đầu gối lên ngực nên bỏ đoạn đè lên đầu
        const n = Math.round(hong.y - vai.y);
        const { x: ax, y: ay } = J.headAnchor;
        for (let i = 1; i < n; i++) {
          const x = Math.round(lerp(nguc.x + G.shHW * 0.55, nguc.x - G.shHW * 0.6, i / n) - 0.5);
          if (Math.hypot(x + 0.5 - ax, vai.y + i - ay) > S.headR + 0.5)
            cham(x, vai.y + i, SUB, i % 3 ? 1 : 2, 300);
        }
      } else khoetTay(1 * k);
      return sau ? 60 : 260;
    },
  },
};
/** Màu thật (chính, phụ) của từng món. */
export const PHU_KIEN_3_MAU = {
  11: [0xcfe4f6, 0x4f8fd8],
  12: [0xffd873, 0xf08a3c],
  13: [0x3fa58c, 0xf2c45a],
  14: [0x8a4a2c, 0xe0b050],
};
export const MA_PHU_KIEN_3 = Object.keys(PHU_KIEN_3);
