// Đường lao của quái (mục 139): mã client xếp mảnh y hệt bản vẽ, chỉ hiện khi quái LAO thật, không rò ảnh.
import { describe, expect, it } from "vitest";
import { MONSTERS, PLAYER_RADIUS } from "@tien-gioi/shared";
import { CHARGE_LEN, CHARGE_WIDTH } from "../../server/src/systems/charge";
import {
  BITE_ART,
  BITE_ART_LOW,
  BITE_WAIT_MS,
  CHARGE_MAX,
  CHARGE_MS,
  CHARGE_PIECE_MAX,
  CHARGE_PIECES,
  CHARGE_REACH,
  CHARGE_STYLES,
  chargeBody,
  chargeGhosts,
  chargePath,
  chargePieces,
  chargeStyle,
  GHOST_TINT,
  HIGH_ONLY,
} from "../src/gfx/mon-fx/charge-art";
import { CHARGE_LIVE_MAX, ChargeLayer, type GhostOf } from "../src/gfx/mon-fx/charge-layer";
import {
  chargeHitShift,
  chargeMain,
  chargePart,
  MELEE_SHEETS,
  partBytes,
} from "../src/gfx/mon-fx/mon-fx-art";
import { catTap, HE_LAO, toLao } from "./vat-the/dong-goi-don-quai.mjs";
import { LAO_HO, thanLao, xepLaoHo } from "./vat-the/lao-ho-loai.mjs";
import { LAO_MANH, LAO_THAP, MAU_DON, xepLao } from "./vat-the/don-quai-2.mjs";

const HO = ["ho", "cao", "man", "gau", "hat", "giao", "quy", "binh", "vuon"] as const;
describe("đường lao: khớp bản vẽ và máy chủ", () => {
  it("bảng mảnh, bậc Thấp, quãng lao và chỗ đặt từng mảnh giống hệt `xepLao`", () => {
    expect(CHARGE_MAX).toBe(CHARGE_LEN);
    const thap = Object.keys(LAO_MANH).filter((id) => !HIGH_ONLY.includes(id as never));
    expect(thap.sort()).toEqual([...LAO_THAP].sort());
    const manh = { ...LAO_MANH, ...Object.assign({}, ...HO.map((h) => LAO_HO[h].manh)) };
    expect(Object.keys(CHARGE_PIECES).sort()).toEqual(Object.keys(manh).sort());
    for (const [id, m] of Object.entries(manh as Record<string, any>))
      expect(CHARGE_PIECES[id as keyof typeof CHARGE_PIECES], id).toEqual({
        w: m.w,
        h: m.h,
        ax: m.neo[0],
        ay: m.neo[1],
        count: m.khung,
        file: expect.stringMatching(/^(vq-09|lao-[a-z]+)$/),
      });
    for (const len of [70, 151, 280])
      for (let ms = 0; ms <= 700; ms += 17) {
        const ve = xepLao(ms, len).map((o: any) => [o.manh, o.k, o.x, o.y, o.mo, o.cat ?? 0]);
        const ma = chargePieces(ms, len).map((p) => [p.id, p.frame, p.x, p.y, p.alpha, p.crop]);
        expect(ma, `${len} ${ms}`).toEqual(ve);
        expect(ma.length).toBeLessThanOrEqual(CHARGE_PIECE_MAX);
        if (ms >= CHARGE_MS) expect(ma).toEqual([]);
      }
    expect(chargeGhosts(CHARGE_MS)).toEqual([]);
  });

  it("từng họ (#3779): chỗ đặt mảnh và đường đi của bóng mờ giống hệt bản vẽ, không thò khỏi vùng báo", () => {
    for (const h of HO)
      for (const len of [60, 97, 151, 280]) {
        for (let ms = 0; ms <= 700; ms += 17) {
          const ve = ms < CHARGE_MS ? xepLaoHo(h, ms, len) : [];
          const ma = chargePieces(ms, len, h);
          const so = (x: number) => Math.round(x * 1e6) / 1e6;
          expect(
            ma.map((p) => [p.id, p.frame, so(p.x), so(p.y), p.alpha, so(p.rot), p.up, so(p.sx), p.flip]), // prettier-ignore
            `${h} ${len} ${ms}`,
          ).toEqual(ve.map((o: any) => [o.manh, o.k, so(o.x), so(o.y), o.mo, so(o.goc), o.dung, so(o.co), o.lat])); // prettier-ignore
          expect(ma.length).toBeLessThanOrEqual(CHARGE_PIECE_MAX);
          for (const p of ma) {
            expect(p.frame, p.id).toBeLessThan(CHARGE_PIECES[p.id].count);
            expect(p.alpha, p.id).toBeGreaterThan(0);
            expect(Math.abs(p.y), p.id).toBeLessThanOrEqual(CHARGE_WIDTH / 2);
            expect(p.x, p.id).toBeLessThanOrEqual(len + PLAYER_RADIUS);
          }
        }
        for (let q = 0; q <= 1; q += 0.05) {
          const t = thanLao(h, q, len);
          const b = chargeBody(h, q, len);
          expect([b.lift, b.side]).toEqual([expect.closeTo(t.cao, 6), expect.closeTo(t.ngang, 6)]);
          expect(b.show ?? 1).toBeCloseTo((t as { hien?: number }).hien ?? 1, 6);
        }
        // bóng mờ xuất phát và dừng đúng chỗ máy chủ báo
        for (const q of [0, 1]) {
          expect(chargeBody(h, q, len).lift).toBeCloseTo(0, 6);
          expect(chargeBody(h, q, len).side).toBeCloseTo(0, 6);
        }
        expect(chargePieces(220, len, h).length).toBeGreaterThan(2);
      }
  });

  it("chỉ nhận là lao khi quái nhảy xa ĐÚNG hướng đánh", () => {
    expect(chargePath(0, 0, 280, 0, 0)).toEqual({ x: 0, y: 0, angle: 0, len: 280 });
    const cheo = chargePath(100, 100, 100, 250, Math.PI / 2)!;
    expect([Math.round(cheo.x), Math.round(cheo.y), cheo.len]).toEqual([100, 100, 150]);
    expect(chargePath(0, 0, 20, 0, 0)).toBeNull(); // đánh gần, hình còn trôi theo
    expect(chargePath(0, 0, -200, 0, 0)).toBeNull(); // bị đẩy lùi
    expect(chargePath(0, 0, 900, 0, 0)).toBeNull(); // dịch chuyển
    expect(chargePath(0, 0, NaN, 0, 0)).toBeNull();
    expect(chargePath(0, 0, 200, 0, NaN)).toBeNull();
    // mạng trễ làm hình tụt lại: vẫn vẽ nhưng không dài hơn quãng lao thật
    expect(chargePath(-30, 0, 280, 0, 0)).toMatchObject({ x: 0, len: 280 });
  });
});

it("loài có hình lao: đúng quái THƯỜNG mà máy chủ cho lao, mỗi loài một kiểu, hệ nào cũng có hàng màu và màu bóng; khuôn táp khớp bản vẽ", () => {
  const lao = MONSTERS.filter((m) => !m.boss && m.behavior === "charger");
  const co = Object.values(CHARGE_STYLES).flatMap((d) => d.kinds);
  expect(new Set(co).size).toBe(co.length);
  for (const [style, d] of Object.entries(CHARGE_STYLES)) {
    const he = d.kinds.map((k) => {
      const m = lao.find((x) => x.id === k);
      expect(m, k).toBeDefined();
      expect(chargeStyle(k)).toBe(style);
      return m!.element ?? "none";
    });
    expect([...d.elements].sort(), style).toEqual([...new Set(he)].sort());
    for (const e of he) expect(GHOST_TINT, e).toHaveProperty(e);
  }
  // không sót loài nào: quái thường biết lao thì phải có hình lao
  expect([...co].sort()).toEqual(lao.map((m) => m.id).sort());
  expect(CHARGE_STYLES.soi.elements).toEqual(HE_LAO);
  for (const h of HO) {
    expect(CHARGE_STYLES[h].elements).toEqual(LAO_HO[h].cac_he);
    const mau = Object.entries(LAO_HO[h].manh as Record<string, any>).filter(([, m]) => m.mau);
    expect([...CHARGE_STYLES[h].tinted].sort()).toEqual([...mau.map(([id]) => id), ...((LAO_HO[h] as { muon?: string[] }).muon ?? [])].sort()); // prettier-ignore
  }
  // rắn sừng chui cát như hạt nhưng không có ngòi bọ cạp, hạt thì vẫn có
  expect([chargePart("sa_giac_xa", "duoi"), chargePart("sa_giac_xa", "mo")?.sheet, chargePart("sa_hat", "duoi")?.sheet]).toEqual([null, "lao-hat-mo", "lao-hat-duoi"]); // prettier-ignore
  // vượn mượn nguyên tờ một màu của gấu và bụi của sói
  expect(CHARGE_STYLES.vuon.sheets.nen).toBe(CHARGE_STYLES.gau.sheets.nen);
  expect(CHARGE_STYLES.gau.tinted).not.toContain("nen");
  // mảnh mượn: cùng tờ với họ chủ và cùng thứ tự hệ, không thì lấy nhầm hàng màu
  expect(CHARGE_STYLES.quy.sheets.nuoc).toBe(CHARGE_STYLES.man.sheets.nuoc);
  expect(CHARGE_STYLES.quy.elements).toEqual(CHARGE_STYLES.man.elements);
  expect([chargeStyle("constructor"), chargeStyle(undefined), chargeMain("tho")]).toEqual([undefined, undefined, null]); // prettier-ignore
  expect(CHARGE_REACH).toBe(CHARGE_WIDTH / 2 + PLAYER_RADIUS);
  const tap = (MAU_DON as Record<string, any>)["VQ-09"].phan[1];
  const o = catTap();
  expect(BITE_ART).toMatchObject({ w: o.w, h: o.h, ax: o.neo[0], ay: o.neo[1], count: tap.khung, ms: tap.ms }); // prettier-ignore
  expect(BITE_ART_LOW.pick).toEqual(tap.thap);
});

it("mảnh của từng họ: khung nào cũng có hình, không bị xén ở mép ô", () => {
  const to = toLao() as Record<string, { w: number; h: number; data: Uint8Array }>;
  for (const h of HO)
    for (const [id, m] of Object.entries(LAO_HO[h].manh as Record<string, any>)) {
      const s = to[`lao-${h}-${id}`]!;
      for (let k = 0; k * m.w < s.w; k++) {
        let day = 0;
        for (let y = 0; y < m.h; y++)
          for (let x = 0; x < m.w; x++) {
            if (!s.data[(y * s.w + k * m.w + x) * 4 + 3]) continue;
            day++;
            const mep = y === 0 || y === m.h - 1 || x === 0 || x === m.w - 1;
            expect(mep, `${h} ${id} khung ${k} (${x}, ${y})`).toBe(false);
          }
        expect(day, `${h} ${id} ${k}`).toBeGreaterThan(20);
      }
    }
});

it("bậc Thấp: vẫn có mảnh chính, bỏ mảnh nặng nên nhẹ hơn ít nhất một phần ba", () => {
  for (const d of Object.values(CHARGE_STYLES))
    for (const k of d.kinds) {
      const nang = (low: boolean) =>
        (Object.keys(CHARGE_PIECES) as (keyof typeof CHARGE_PIECES)[])
          .map((id) => chargePart(k, id, low))
          .reduce((t, p) => t + (p ? partBytes(p) : 0), 0);
      expect(chargeMain(k), k).not.toBeNull();
      expect(nang(true), k).toBeGreaterThan(0);
      // kiểu vốn đã nhẹ (hồ lướt, vượn nhảy) thì giữ nguyên
      if (nang(false) > 32 * 1024) expect(nang(true), k).toBeLessThan(nang(false) * 0.67);
    }
});

it("trúng cú lao của họ khác sói: tờ đòn gần dời về đúng người, mép hình vượt qua thân, không quá một bán kính nữa", () => {
  for (const h of HO)
    for (const k of CHARGE_STYLES[h].kinds) {
      const s = Object.values(MELEE_SHEETS).find((x) => x.kinds.includes(k))!;
      if (s.art?.ground !== undefined) {
        expect(chargeHitShift(k) + s.art.ground, k).toBe(0); // hình trên mặt đất: ngay dưới người trúng
        continue;
      }
      const mep = s.reach + chargeHitShift(k);
      expect(mep, k).toBeGreaterThanOrEqual(PLAYER_RADIUS);
      expect(mep, k).toBeLessThanOrEqual(PLAYER_RADIUS * 2);
    }
});

describe("ChargeLayer", () => {
  it("táp: chỉ người sát đường lao và ngay sau cú lao; đòn khác, chỗ khác thì không", () => {
    const { l } = gia();
    l.play("han_lang", NGANG, null, 1000);
    expect(l.hit(140, 20, 1050)).toEqual({ kind: "han_lang", angle: 0 });
    expect(l.hit(280 + CHARGE_REACH, 0, 1000)).not.toBeNull();
    expect(l.hit(140, CHARGE_REACH + 10, 1050)).toBeNull();
    expect(l.hit(-CHARGE_REACH - 10, 0, 1050)).toBeNull();
    expect(l.hit(280 + CHARGE_REACH + 10, 0, 1050)).toBeNull();
    expect(l.hit(140, 0, 1000 + BITE_WAIT_MS + 1)).toBeNull();
    l.clear();
    expect(l.hit(140, 20, 1050)).toBeNull();
  });

  const GHOST: GhostOf = { key: "soi", frame: 3, scaleX: 1, scaleY: 1, originX: 0.5, originY: 0.5, flipX: true, tint: 0xffb090, dy: -12 }; // prettier-ignore
  function gia() {
    const made: Record<string, any>[] = [];
    const st = { low: false, reduced: false, thieu: [] as string[] };
    const image = () => {
      const o: Record<string, any> = {};
      for (const f of [
        "Texture",
        "Origin",
        "Position",
        "Rotation",
        "FlipX",
        "Scale",
        "Alpha",
        "Tint",
        "Depth",
        "Crop",
        "Visible",
      ])
        // prettier-ignore
        o[`set${f}`] = (...a: unknown[]) => ((o[f] = a), o);
      made.push(o);
      return o;
    };
    const l = new ChargeLayer({ add: { image } } as never, {
      piece: (_kind, id) => (st.thieu.includes(id) ? null : `lao:${id}`),
      low: () => st.low,
      reduced: () => st.reduced,
    });
    const hien = () => made.filter((o) => o.Visible[0]).map((o) => o.Texture[0] as string);
    return { l, made, st, hien };
  }
  const NGANG = chargePath(0, 0, 280, 0, 0)!;

  it("vẽ mảnh và bóng mờ, hết giờ thì ẩn hết; lần sau dùng lại ảnh cũ", () => {
    const { l, made, hien } = gia();
    l.play("lang", NGANG, GHOST, 1000);
    l.update(1150);
    expect(new Set(hien())).toEqual(new Set(["lao:bui_to", "lao:bui_nho", "lao:gio", "lao:cao", "soi"])); // prettier-ignore
    for (let t = 1160; t < 1600; t += 10) l.update(t);
    l.update(1600);
    expect([l.count, hien()]).toEqual([0, []]);
    const n = made.length;
    l.play("lang", NGANG, GHOST, 2000);
    for (let t = 2000; t <= 2600; t += 10) l.update(t);
    expect([made.length, hien()]).toEqual([n, []]);
  });

  it("bậc Thấp bỏ bụi to, thiếu tờ thì bỏ đúng mảnh đó, giảm chuyển động thì không vẽ", () => {
    const { l, st, hien } = gia();
    st.low = true;
    st.thieu = ["cao"];
    l.play("lang", NGANG, null, 0);
    l.update(150);
    expect(new Set(hien())).toEqual(new Set(["lao:bui_nho", "lao:gio"]));
    l.clear();
    st.reduced = true;
    l.play("lang", NGANG, null, 0);
    expect(l.count).toBe(0);
  });

  it("lao dọc: gió quay theo đường, bụi giữ thẳng đứng, không mảnh nào vượt chỗ dừng", () => {
    const { l, made } = gia();
    l.play("lang", chargePath(50, 0, 50, 200, Math.PI / 2)!, null, 0);
    l.update(150);
    for (const o of made) {
      const bui = (o.Texture[0] as string).includes("bui");
      expect(o.Rotation[0]).toBeCloseTo(bui ? 0 : Math.PI / 2);
      expect(o.Position[1]).toBeLessThanOrEqual(200 + (bui ? 20 : 0));
      expect(Math.abs(o.Position[0] - 50)).toBeLessThanOrEqual(20);
    }
  });

  it("nhiều con cùng lao: có trần, đường bị bỏ trả ảnh về pool", () => {
    const { l, made, hien } = gia();
    for (let i = 0; i < CHARGE_LIVE_MAX + 4; i++) {
      l.play("lang", NGANG, GHOST, i);
      l.update(i + 150);
    }
    expect(l.count).toBe(CHARGE_LIVE_MAX);
    expect(made.length).toBeLessThanOrEqual(CHARGE_LIVE_MAX * (CHARGE_PIECE_MAX + 4));
    l.clear();
    expect([l.count, hien()]).toEqual([0, []]);
  });

  it("hổ vồ: bóng mờ bật lên khỏi mặt đất; lao sang trái thì vệt vuốt soi gương, vẫn từ trên bổ xuống", () => {
    for (const phai of [true, false]) {
      const { l, made } = gia();
      l.play("ho", chargePath(0, 0, phai ? 280 : -280, 0, phai ? 0 : Math.PI)!, { ...GHOST, dy: 0 }, 0); // prettier-ignore
      l.update(140);
      const hien = made.filter((o) => o.Visible[0]);
      const bong = hien.filter((o) => o.Texture[0] === "soi");
      expect(Math.min(...bong.map((o) => o.Position[1]))).toBeLessThan(-25);
      const vet = hien.find((o) => o.Texture[0] === "lao:vet")!;
      expect(vet.Position[1]).toBeLessThan(0);
      expect(vet.Scale[1]).toBe(phai ? 1 : -1);
    }
  });

  it("gấu dậm: bóng mờ nảy theo bước, mỗi bước một hố, hố cuối ở chỗ dừng", () => {
    const { l, made } = gia();
    l.play("hung_au", NGANG, { ...GHOST, dy: 0 }, 0);
    let cao = 0;
    for (let t = 0; t <= 400; t += 10) {
      l.update(t);
      for (const o of made)
        if (o.Visible[0] && o.Texture[0] === "soi") cao = Math.min(cao, o.Position[1]);
    }
    expect(cao).toBeLessThan(-8);
    const ho = made.filter((o) => o.Visible[0] && o.Texture[0] === "lao:nen");
    expect(ho.map((o) => Math.round(o.Position[0] + 4))).toEqual([70, 140, 210, 280]);
  });

  it("hạt chui cát: giữa đường thân gần như khuất, ngòi đuôi soi gương khi lao sang trái, bậc Thấp còn mô cát", () => {
    for (const phai of [true, false]) {
      const { l, made, st, hien } = gia();
      l.play("sa_hat", chargePath(0, 0, phai ? 280 : -280, 0, phai ? 0 : Math.PI)!, GHOST, 0);
      l.update(90);
      const o = made.filter((x) => x.Visible[0]);
      const duoi = o.find((x) => x.Texture[0] === "lao:duoi")!;
      expect([duoi.FlipX[0], duoi.Rotation[0], duoi.Scale[1]]).toEqual([!phai, 0, 1]);
      const mo = o.filter((x) => x.Texture[0] === "soi").map((x) => x.Alpha[0]);
      expect(mo[0]).toBeLessThan(0.2);
      expect(mo.at(-1)).toBeGreaterThan(0.2);
      st.low = true;
      l.update(200);
      expect(hien()).toContain("lao:mo");
      expect(hien()).not.toContain("lao:troi");
    }
  });

  it("giao cưỡi sóng: ngọn sóng đi trước thân và soi gương khi lao sang trái; bậc Thấp còn sóng và băng, bỏ gai", () => {
    for (const phai of [true, false]) {
      const { l, made, st, hien } = gia();
      l.play("han_giao_au", chargePath(0, 0, phai ? 280 : -280, 0, phai ? 0 : Math.PI)!, GHOST, 0);
      l.update(90);
      const o = made.filter((x) => x.Visible[0]);
      const song = o.find((x) => x.Texture[0] === "lao:song")!;
      expect([song.FlipX[0], song.Rotation[0], song.Scale[1]]).toEqual([!phai, 0, 1]);
      const than = o.filter((x) => x.Texture[0] === "soi").map((x) => Math.abs(x.Position[0]));
      expect(Math.abs(song.Position[0])).toBeGreaterThan(Math.max(...than));
      l.update(200);
      expect(hien()).toContain("lao:gai");
      st.low = true;
      l.update(210);
      expect(new Set(hien().filter((t) => t !== "soi"))).toEqual(new Set(["lao:song", "lao:bang"]));
    }
  });

  it("quy xoay mai: vòng nước chạy từ đầu tới cuối đường, dừng ở cuối đường; nước chỉ bắn sau lưng; bậc Thấp còn vòng nước", () => {
    const { l, made, st, hien } = gia();
    l.play("boi_son_quy", NGANG, null, 0);
    const cho: number[] = [];
    for (const ms of [0, 40, 80, 130, 300]) {
      l.update(ms);
      const x = (id: string) => made.filter((o) => o.Visible[0] && o.Texture[0] === id).map((o) => o.Position[0]); // prettier-ignore
      expect(x("lao:xoay").length).toBe(1);
      cho.push(x("lao:xoay")[0]);
      for (const n of x("lao:nuoc")) expect(n).toBeLessThan(cho.at(-1)!);
    }
    expect(cho).toEqual([...cho].sort((a, b) => a - b));
    expect([cho[0]! < 40, cho.at(-1)]).toEqual([true, 280]);
    st.low = true;
    l.update(310);
    expect(hien()).toEqual(["lao:xoay"]);
  });

  it("vòng nước và ngọn sóng bám chỗ con quái ĐANG HIỆN, không chạy trước nó; quái bị gỡ thì theo đầu sóng; mảnh in trên đất không đổi", () => {
    for (const [kind, id, truoc] of [
      ["boi_son_quy", "xoay", 0],
      ["han_giao_au", "song", 14],
      ["am_binh", "giao", 18],
    ] as const)
      for (const goc of [0, Math.PI, Math.PI / 2]) {
        const [c, s] = [Math.cos(goc), Math.sin(goc)];
        const body = { x: 0, y: 0, active: true };
        const { l, made } = gia();
        l.play(kind, { x: 0, y: 0, angle: goc, len: 280 }, null, 0, body);
        const cho = (t: string) => made.filter((o) => o.Visible[0] && o.Texture[0] === t).map((o) => o.Position[0] * c + o.Position[1] * s); // prettier-ignore
        const bu = Math.abs(s) * (id === "song" ? 6 : id === "xoay" ? 3 : 0); // độ lệch dọc màn hình của mảnh
        for (const d of [-30, 0, 60, 140, 275]) {
          [body.x, body.y] = [d * c, d * s];
          l.update(100);
          expect(Math.abs(cho(`lao:${id}`)[0]! - Math.max(0, Math.min(280, d + truoc))), `${id} ${goc} ${d}`).toBeLessThanOrEqual(bu + 1e-6); // prettier-ignore
        }
        const dat = { xoay: "lao:nuoc", song: "lao:bang", giao: "lao:tia" }[id];
        const truocKhi = cho(dat);
        expect(truocKhi.length).toBeGreaterThan(0);
        [body.x, body.y] = [0, 0];
        l.update(100);
        expect(cho(dat)).toEqual(truocKhi);
        body.active = false;
        l.update(100);
        expect(cho(`lao:${id}`)[0]).toBeGreaterThan(150);
      }
  });

  it("lao ngang: băng nằm DƯỚI thân quái, sóng và vòng nước nằm TRÊN, không mảnh nào trùng độ sâu với thân", () => {
    for (const [kind, id, tren] of [
      ["han_giao_au", "bang", false],
      ["han_giao_au", "song", true],
      ["boi_son_quy", "xoay", true],
    ] as const) {
      const { l, made } = gia();
      l.play(kind, NGANG, null, 0);
      l.update(150);
      const d = made.filter((o) => o.Visible[0] && o.Texture[0] === `lao:${id}`).map((o) => o.Depth[0]); // prettier-ignore
      expect(d.length, id).toBeGreaterThan(0);
      for (const x of d) expect(tren ? x > NGANG.y : x < NGANG.y, `${id} ${x}`).toBe(true);
    }
  });

  it("lao dọc: hố chân vẫn nằm bẹt trên đất, ngọn sóng canh giữa thân; lao ngang thì sóng giữ neo cũ", () => {
    for (const [kind, id] of [
      ["hung_au", "nen"],
      ["da_vien", "nen"],
      ["han_giao_au", "song"],
    ] as const)
      for (const goc of [0, Math.PI / 2, -Math.PI / 2]) {
        const { l, made } = gia();
        l.play(kind, { x: 0, y: 0, angle: goc, len: 280 }, null, 0);
        l.update(150);
        const o = made.filter((x) => x.Visible[0] && x.Texture[0] === `lao:${id}`);
        expect(o.length, kind).toBeGreaterThan(0);
        const { ax, w } = CHARGE_PIECES[id];
        for (const x of o) expect([x.Rotation[0], x.Origin[0]], `${kind} ${goc}`).toEqual([0, goc ? 0.5 : ax / w]); // prettier-ignore
      }
  });

  it("vượn nhảy chặng: thân đang trên không ở giữa chặng, chạm đất rồi hố mới nứt; hố cuối ở chỗ dừng; bậc Thấp vẫn đủ hình", () => {
    const { l, made, st, hien } = gia();
    st.low = true;
    l.play("da_vien", NGANG, { ...GHOST, dy: 0 }, 0);
    const ho = () => made.filter((o) => o.Visible[0] && o.Texture[0] === "lao:nen").map((o) => Math.round(o.Position[0])); // prettier-ignore
    let cao = 0;
    for (let t = 0; t <= 260; t += 10) {
      l.update(t);
      const than = (280 * Math.min(190, t)) / 190; // thân trôi tới cuối đường trong 190 ms
      for (const x of ho()) expect(x, `${t}`).toBeLessThanOrEqual(than + 16);
      for (const o of made) if (o.Visible[0] && o.Texture[0] === "soi") cao = Math.min(cao, o.Position[1]); // prettier-ignore
    }
    expect(cao).toBeLessThan(-22);
    expect(ho()).toEqual([93, 187, 280]);
    expect(new Set(hien())).toEqual(new Set(["soi", "lao:nen", "lao:vong", "lao:bui_nho"]));
  });

  it("binh tướng kéo đao: mũi khí đi trước thân và dừng ở cuối đường, rãnh nối liền từ đầu tới cuối, tia lửa soi gương khi lao sang trái; bậc Thấp bỏ tia", () => {
    for (const phai of [true, false]) {
      const { l, made, st, hien } = gia();
      l.play("am_binh", chargePath(0, 0, phai ? 280 : -280, 0, phai ? 0 : Math.PI)!, GHOST, 0);
      const x = (id: string) => made.filter((o) => o.Visible[0] && o.Texture[0] === id).map((o) => Math.abs(o.Position[0])); // prettier-ignore
      l.update(90);
      expect(x("lao:giao").length).toBe(1);
      expect(x("lao:giao")[0]).toBeGreaterThan(Math.max(...x("soi")));
      const tia = made.find((o) => o.Visible[0] && o.Texture[0] === "lao:tia")!;
      expect([tia.FlipX[0], tia.Rotation[0]]).toEqual([!phai, 0]);
      l.update(240);
      expect(x("lao:giao")).toEqual([280]);
      const ranh = made.filter((o) => o.Visible[0] && o.Texture[0] === "lao:cay");
      const dai = ranh[0]!.Scale[0] * 45;
      expect(ranh.length * dai).toBeCloseTo(280);
      ranh.forEach((o, i) => expect(Math.abs(o.Position[0])).toBeCloseTo(i * dai));
      for (const o of ranh) expect(o.Depth[0]).toBeLessThan(0); // rãnh luôn dưới thân
      st.low = true;
      l.update(245);
      expect(new Set(hien().filter((t) => t !== "soi"))).toEqual(new Set(["lao:giao", "lao:cay"]));
    }
  });

  it("hồ, mãng: bóng mờ uốn theo đường; lửa và nước đứng thẳng dù lao chéo", () => {
    for (const [kind, dung] of [
      ["ngan_ho", "lao:lua"],
      ["thanh_lan_mang", "lao:nuoc"],
    ] as [string, string][]) {
      // prettier-ignore
      const { l, made } = gia();
      l.play(kind, chargePath(0, 0, 280, 0, 0)!, { ...GHOST, dy: 0 }, 0);
      const ys = new Set<number>();
      for (let t = 0; t < 250; t += 10) {
        l.update(t);
        for (const o of made) if (o.Visible[0] && o.Texture[0] === "soi") ys.add(Math.sign(Math.round(o.Position[1]))); // prettier-ignore
      }
      expect([...ys].sort(), kind).toEqual([-1, 0, 1]);
      l.clear();
      l.play(kind, chargePath(0, 0, 140, 140, Math.PI / 4)!, null, 1000);
      l.update(1150);
      const h = made.filter((o) => o.Visible[0]);
      const d = h.filter((o) => o.Texture[0] === dung);
      expect(d.length, kind).toBeGreaterThan(1);
      for (const o of d) expect(o.Rotation[0]).toBe(0);
      expect(h.some((o) => o.Rotation[0] !== 0), kind).toBe(true); // prettier-ignore
    }
  });
});
