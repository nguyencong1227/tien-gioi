# Nạp tiền — số đo cân bằng (mục 142, issue #3713)

> Sinh từ `server/src/balance/nap-tien-mo-phong.ts`. Chỉ số / quái / thu nhập từ `shared/` + `simulate.ts` + `pk.ts`. File KHÔNG đổi mã game.

## A. Đóng góp trang bị vào chỉ số + chi rèn bộ tốt nhất + thời gian tự kiếm nổi chi (solo săn quái tốt nhất)

| Bậc | Máu gốc | Atk gốc | Máu từ đồ | Atk từ đồ | Atk nhân | Máu nhân | Phí rèn (LT) | LT nguyên liệu | Tổng chi bộ (LT) | LT/giờ săn | Giờ tự kiếm chi |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Luyện Khí Tầng 1 | 136 | 13 | 40 | 4 | 1.31× | 1.29× | 0 | 50 | 50 | 1531 | 2 phút |
| Luyện Khí Tầng 5 | 263 | 25 | 40 | 4 | 1.16× | 1.15× | 0 | 50 | 50 | 1985 | 2 phút |
| Luyện Khí Tầng 9 | 510 | 47 | 110 | 10 | 1.21× | 1.22× | 0 | 163 | 163 | 4657 | 2 phút |
| Trúc Cơ Sơ kỳ | 680 | 62 | 200 | 18 | 1.29× | 1.29× | 0 | 702 | 702 | 5370 | 8 phút |
| Trúc Cơ Trung kỳ | 803 | 73 | 200 | 18 | 1.25× | 1.25× | 0 | 702 | 702 | 5594 | 8 phút |
| Trúc Cơ Hậu kỳ | 947 | 86 | 200 | 18 | 1.21× | 1.21× | 0 | 702 | 702 | 5801 | 7 phút |
| Kim Đan Sơ kỳ | 1247 | 112 | 360 | 32 | 1.29× | 1.29× | 9500 | 1524 | 11024 | 16584 | 40 phút |
| Kim Đan Trung kỳ | 1471 | 131 | 425 | 38 | 1.29× | 1.29× | 22000 | 2340 | 24340 | 17157 | 1.4 giờ |
| Kim Đan Hậu kỳ | 1736 | 153 | 500 | 44 | 1.29× | 1.29× | 47000 | 7050 | 54050 | 17616 | 3.1 giờ |
| Nguyên Anh Sơ kỳ | 2261 | 197 | 650 | 56 | 1.28× | 1.29× | 28500 | 6104 | 34604 | 18198 | 1.9 giờ |
| Nguyên Anh Trung kỳ | 2668 | 231 | 650 | 56 | 1.24× | 1.24× | 28500 | 6104 | 34604 | 18428 | 1.9 giờ |
| Nguyên Anh Hậu kỳ | 3148 | 270 | 650 | 56 | 1.21× | 1.21× | 28500 | 6104 | 34604 | 18627 | 1.9 giờ |

## B. Duel thật ở Kim Đan: mặc đủ bộ tốt nhất so với KHÔNG có bộ Kim Đan

| Bậc | WinRate người mặc đủ bộ | Giây trận (đủ bộ đánh không bộ) | Giây trận (không bộ đánh đủ bộ) |
|---|---:|---:|---:|
| Kim Đan Sơ kỳ | 100% | 29.6 | 29.6 |
| Kim Đan Trung kỳ | 100% | 29.2 | 29.2 |
| Kim Đan Hậu kỳ | 100% | 28.8 | 29.2 |

Baseline (hai người CÙNG mặc đủ bộ Kim Đan sơ kỳ): winRate **65%**, trận **32.8 s** — mốc công bằng.

## C. Thời gian lên cảnh giới (nền, KHÔNG nạp — từ `simulate`)

- Hết Luyện Khí: **51 phút**
- Hết Trúc Cơ: **2.7 giờ**
- Hết Kim Đan: **7.7 giờ**
- Hết Nguyên Anh: **43.5 giờ**
