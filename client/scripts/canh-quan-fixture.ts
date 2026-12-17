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
