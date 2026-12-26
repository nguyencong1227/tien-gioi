// Bảng màu + nét riêng theo vùng của bộ mảnh trấn (QUYET_DINH_M3 mục 114): nhà, tường thành, cổng, rào, cầu, sạp cùng đọc một bảng để cả trấn cùng tông.
// Mảng màu xếp tối -> sáng. Thêm vùng = thêm một mục ở đây, không sửa mã vẽ.
const GO = [0x35201a, 0x573526, 0x7d4e33, 0xa57046, 0xcf9d68];
const DA = [0x4a4e55, 0x676d74, 0x8a9096, 0xaeb2ae, 0xd2d2c6];
const VANG = [0x5a3c16, 0x8a6222, 0xc2943a, 0xeaca6a, 0xfff2b8];

export const KIEU = {
  /** Trấn ven sông: ngói xanh chàm, vách vữa ngà, khung gỗ nâu. */
  lac_ha: {
    ten: "Lạc Hà",
    NGOI: [0x1f3044, 0x2e4a62, 0x41677f, 0x5f8a9c, 0x92b6ba],
    BO: [0x263140, 0x44566a, 0x74889a, 0xa9b8bf],
    VACH: [0xa8987c, 0xcdbf9f, 0xe6dcc0, 0xf5efdb],
    COT: GO,
    CUA: [0x3c2219, 0x663b28, 0x8e573a, 0xb87d50],
    GIAY: [0xc98a3c, 0xf0c060, 0xffe9a4],
    DIEM: [0x7c2a24, 0xb84436, 0xe07858],
    DA,
    VANG,
    venh: 5,
    dinh: "may",
    // tường vữa thấp như tường vườn, cổng bài phường ba mái
    tuong: 20,
    cong: "phuong",
  },
  /** Hoàng thành: ngói lưu ly vàng, tường son, cột đỏ, bệ đá trắng. */
  uy_van: {
    ten: "Uy Vân",
    NGOI: [0x6e3c12, 0xa0641a, 0xcb9128, 0xe9ba48, 0xffe28a],
    BO: [0x3a5a4c, 0x4f8068, 0x7cae8a, 0xb8dcb0],
    VACH: [0x5e1a1c, 0x86292a, 0xa93a34, 0xc6584a],
    COT: [0x4c1216, 0x7c1e20, 0xac302c, 0xd2523e, 0xee8a68],
    CUA: [0x4a1418, 0x741e20, 0x9c302a, 0xc04e3a],
    GIAY: [0xc98a3c, 0xf0c060, 0xffe9a4],
    DIEM: [0x1f4a5c, 0x2f7884, 0x66b4ac],
    DA: [0x7a7a7c, 0x9a9a98, 0xbcbab2, 0xd8d6ca, 0xf2efe2],
    VANG,
    venh: 7,
    dinh: "rong",
    // tường thành cao hơn đầu người, cổng vòm có lầu
    tuong: 30,
    cong: "thanh",
  },
};
