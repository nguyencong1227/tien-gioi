// md mẫu CỦA TEST cho danh mục cảnh quan (docs/canh-quan/README.md): dùng chung giữa `dung-canh-quan.test.ts` (bộ dựng) và
// `src/gfx/scenery/scenery-pack.test.ts` (bộ chuyển đổi mỏng ở client). KHÔNG phải dữ liệu game.
const NOTE = "Ghi chú đủ dài cho dòng";

/** md mẫu của một bản đồ: đủ khung README (cây 1x1 nhiều chữ ký ưu tiên 1, cổ thụ 2x2 / 3x3, thảm, cảnh đá, lớp xa, hiệu ứng, cụm). */
export function fixtureMd(id: string, edit?: (s: string) => string): string {
  const md = `# Cảnh quan: Mẫu (\`${id}\`)

> Không khí: mẫu cho test.

## Bảng màu
| Vai | Màu | Dùng cho |
|---|---|---|
| nền | #88aa66 | cỏ |

## Cây
| id | Tên | Dáng | Chân | Cao | Chặn | Biến thể | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|---|
| ${id}.cay.tung | Tùng | tung_bach | 1x1 | 2 | co | 2: xanh, sẫm | day | moi_noi | 1 | ${NOTE} |
| ${id}.cay.dao | Đào | hoa_no | 1x1 | 2 | co | 2: hồng, trắng | vua | moi_noi | 1 | ${NOTE} |
| ${id}.cay.kho | Cây khô | kho | 1x1 | 2 | co | 1 | hiem | moi_noi | 2 | ${NOTE} |
| ${id}.cay.co_thu | Cổ thụ | co_thu | 2x2 | 3 | co | 2 | hiem | moi_noi | 1 | ${NOTE} |
| ${id}.cay.dai_thu | Đại thụ | co_thu | 3x3 | 4 | co | 1 | hiem | moi_noi | 1 | ${NOTE} |

## Thảm thực vật
| id | Tên | Loại | Biến thể | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|
| ${id}.tham.co | Cỏ dại | co | 2 | day | co, co_cao | 1 | ${NOTE} |
| ${id}.tham.hoa | Hoa dại | hoa | 3: đỏ, vàng, tím | vua | co | 2 | ${NOTE} |

## Cảnh
| id | Tên | Loại | Chân | Cao | Chặn | Mật độ | Mọc ở | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| ${id}.canh.da_a | Đá a | da_tang | 1x1 | 1 | co | day | moi_noi | 1 | ${NOTE} |
| ${id}.canh.da_b | Đá b | da_tang | 1x1 | 1 | co | vua | moi_noi | 1 | ${NOTE} |
| ${id}.canh.da_c | Đá c | da_tang | 1x1 | 1 | co | vua | moi_noi | 1 | ${NOTE} |
| ${id}.canh.bia | Bia đá | bia | 1x1 | 2 | khong | hiem | trong_tran | 2 | ${NOTE} |

## Lớp xa và hiệu ứng
| id | Tên | Loại | Hạt | Ưu tiên | Ghi chú |
|---|---|---|---|---|---|
| ${id}.xa.nui | Núi xa | xa | - | 1 | ${NOTE} |
| ${id}.fx.canh | Cánh hoa | hieu_ung | petals | 2 | ${NOTE} |

## Cụm
| id | Tên | Gồm | Ở đâu | Cỡ cụm | Ghi chú |
|---|---|---|---|---|---|
| ${id}.cum.rung | Rừng tùng | ${id}.cay.tung; ${id}.cay.dao | rai_rac | 3-6 | ${NOTE} |

## Cảm hứng
Mô-típ chung.
`;
  return edit ? edit(md) : md;
}

/** Một khung trong bảng khung tờ (định dạng của Dev I, `docs/art/tu-lam/canh-quan/to-<id>.json`). */
export interface FixtureSheetFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  ax: number;
  ay: number;
}
export interface FixtureSheet {
  mapId: string;
  w: number;
  h: number;
  offsetY: number;
  frames: Record<string, FixtureSheetFrame>;
  kinds: Record<string, string[]>;
}

/** Số biến thể đọc từ ô "Biến thể" (`2: xanh, sẫm` -> 2, `1` -> 1). */
const variantsIn = (cell: string): number => Number(/^(\d)/.exec(cell)![1]);

/**
 * Bảng khung tờ MẪU cho md `md` (cùng cách đặt tên khung `<id loại>#<biến thể>` như tờ thật): mỗi loại cây / thảm / cảnh có đủ số khung md cần (cảnh luôn 1),
 * xếp thành hàng trong tờ rộng 396, `offsetY` = 504 (cao ảnh tileset gốc). `only` giới hạn ở các loại cho trước (mô phỏng "I mới vẽ một phần").
 */
export function fixtureSheet(id: string, md: string, only?: readonly string[]): FixtureSheet {
  const rows = (name: string): string[][] => {
    const sec = md.split(/^## /m).find((s) => s.startsWith(`${name}\n`));
    return (sec ?? "")
      .split("\n")
      .filter((l) => l.startsWith("|"))
      .slice(2)
      .map((l) =>
        l
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim()),
      );
  };
  // [id loại, số khung, rộng, cao]: cây cao hơn ô một chút để có tán; thảm nhỏ; cảnh theo chân
  const want: [string, number, number, number][] = [];
  for (const r of rows("Cây")) {
    const [fw] = r[3]!.split("x").map(Number);
    want.push([r[0]!, variantsIn(r[6]!), 32 * fw!, 32 * Number(r[4]!)]);
  }
  for (const r of rows("Thảm thực vật")) want.push([r[0]!, variantsIn(r[3]!), 32, 32]);
  for (const r of rows("Cảnh")) {
    const [fw, fd] = r[3]!.split("x").map(Number);
    want.push([r[0]!, 1, 32 * fw!, 32 * fd!]);
  }
  const W = 396;
  const frames: Record<string, FixtureSheetFrame> = {};
  const kinds: Record<string, string[]> = {};
  let x = 2;
  let y = 2;
  let rowH = 0;
  for (const [kid, n, w, h] of want) {
    if (only && !only.includes(kid)) continue;
    kinds[kid] = [];
    for (let i = 0; i < n; i++) {
      if (x + w + 2 > W) {
        x = 2;
        y += rowH + 2;
        rowH = 0;
      }
      const name = `${kid}#${i}`;
      frames[name] = { x, y, w, h, ax: w / 2, ay: h };
      kinds[kid]!.push(name);
      x += w + 2;
      rowH = Math.max(rowH, h);
    }
  }
  return { mapId: id, w: W, h: y + rowH + 2, offsetY: 504, frames, kinds };
}
