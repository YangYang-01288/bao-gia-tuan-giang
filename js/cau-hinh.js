// Số phiên bản: chạy tools/phien-ban.js để tăng, không sửa tay
const PHIEN_BAN = 18;
// Dữ liệu khởi tạo, chỉ dùng ở lần mở đầu tiên. Sau đó sửa ngay trên web.
const CUA_HANG_MAC_DINH = {
  ten: "DOANH NGHIỆP TƯ NHÂN TUẤN GIANG",
  tenGoi: "Doanh nghiệp Tuấn Giang",
  diaChi: "Cụm công nghiệp làng nghề Tề Lỗ, huyện Yên Lạc, Vĩnh Phúc",
  dienThoai: "0984 742 255",
  taiKhoan: "0976687199 – Ngân hàng VietinBank",
  chuTaiKhoan: "Nguyễn Thị Hương Giang",
  noiLap: "Phú Thọ",
  baoGom: "công lắp đặt và vận chuyển",
  thue: "10",
};

// Tin nhắn soạn sẵn khi bấm "Gửi cho khách" trên điện thoại
const LOI_NHAN = "Cửa hàng Tuấn Giang xin gửi Quý khách bản báo giá. Trân trọng cảm ơn!";

const NHOM_SAN_PHAM = ["Nhôm kính", "Cửa cuốn", "Cửa tự động", "Cửa thủy lực", "Nhôm đúc", "Phụ kiện"];

// Hai sản phẩm đầu lấy từ báo giá mẫu 15/12/2026. Các sản phẩm còn lại chờ bảng giá (donGia: null).
// cachTinh: "m2" = rộng x cao x số lượng x đơn giá; "donvi" = số lượng x đơn giá.
const SAN_PHAM_MAC_DINH = [
  { id: "cua-lua-100", nhom: "Nhôm kính", ten: "Cửa lùa hệ 100 màu xám đá, ray inox, 3 cánh 3 ray, kính 8 ly cường lực (tôi)", cachTinh: "m2", donVi: "m²", donGia: 3050000, anh: "assets/san-pham/cua-lua.jpg" },
  { id: "phu-kien-daishin", nhom: "Phụ kiện", ten: "Bộ phụ kiện DAISHIN (1 bên khóa, 1 bên chốt âm)", cachTinh: "donvi", donVi: "bộ", donGia: 3600000, anh: "assets/san-pham/phu-kien.jpg" },
  { id: "vach-nhom-kinh", nhom: "Nhôm kính", ten: "Vách nhôm kính", cachTinh: "m2", donVi: "m²", donGia: null, anh: "assets/san-pham/vach-kinh.jpg" },
  { id: "cua-tu-dong", nhom: "Cửa tự động", ten: "Cửa kính tự động", cachTinh: "m2", donVi: "m²", donGia: null, anh: "assets/san-pham/cua-tu-dong.jpg" },
  { id: "cua-thuy-luc", nhom: "Cửa thủy lực", ten: "Cửa thủy lực", cachTinh: "m2", donVi: "m²", donGia: null, anh: "assets/san-pham/cua-thuy-luc.jpg" },
  { id: "cong-nhom-duc", nhom: "Nhôm đúc", ten: "Cổng nhôm đúc", cachTinh: "m2", donVi: "m²", donGia: null, anh: "assets/san-pham/cong-nhom-duc.jpg" },
];

// Cửa cuốn EUROBON: chọn cả bộ trong một bảng, không hiện từng món ở màn hình chọn.
// loai: nan, tam (cửa); mo-to, luu-dien (đi kèm); ray, truc (thay loại tiêu chuẩn, chỉ dùng cho cửa nan)
SAN_PHAM_MAC_DINH.push(
  ...[
    ["E68", "1,0", "ghi sáng", "", 1127000],
    ["E600B", "1,1", "cafe", "", 1253500],
    ["E600S", "1,4", "ghi sáng", "", 1449000],
    ["E600A", "1,5", "cafe", "", 1598500],
    ["E6", "1,8", "cafe", "siêu cứng", 1897500],
    ["E79S", "1,6", "cafe cài ghi vàng", "siêu thoáng", 1782500],
  ].map(([ma, day, mau, them, donGia]) => ({ id: "eurobon-" + ma.toLowerCase(), loai: "nan", ma, moTa: `${day} mm, màu ${mau}${them ? ", " + them : ""}`, ten: `Cửa cuốn nan nhôm khe thoáng EUROBON ${ma}, giảm âm 2 chiều${them ? ", " + them : ""}, dày tối đa ${day} mm (±8%), màu ${mau}`, cachTinh: "m2", donVi: "m²", donGia, m2Tu: 8, ghiChu: "Đã gồm ray U76, trục Ø114 dày 1,8 mm, bộ thiết bị tự dừng cửa khi gặp chướng ngại vật. Đơn giá áp dụng cho cửa từ 8 m², cửa nhỏ hơn tính tách ray, trục." })),
  ...[
    ["cao-cap", "Cao cấp", "0,55", ["trắng", "xanh", "vàng kem", "ghi", "cafe"], 470000],
    ["tieu-chuan", "Tiêu chuẩn", "0,52", ["xanh", "vàng kem", "ghi"], 410000],
    ["pho-thong", "Phổ thông", "0,5", ["xanh", "vàng kem"], 350000],
  ].map(([id, ma, day, mau, donGia]) => ({ id: "tam-lien-" + id, loai: "tam", ma, mau, moTa: `${day} mm, ${mau.join(", ")}`, ten: `Cửa cuốn tấm liền EUROBON dòng ${ma.toLowerCase()}, dày ${day} mm (±8%)`, cachTinh: "m2", donVi: "m²", donGia, ghiChu: "Đã gồm ray sắt U60, giá đỡ và khóa ngang." })),
  ...[
    ["YH Đài Loan", 300, "nhập khẩu", null, "Báo giá tại thời điểm mua hàng."], ["YH Đài Loan", 500, "nhập khẩu", null, "Báo giá tại thời điểm mua hàng."],
    ["YH Hongkong", 300, "lõi đồng, loại 1", 2850000, "Bảo hành 1 năm."], ["YH Hongkong", 500, "lõi đồng, loại 1", 2950000], ["YH Hongkong", 800, "lõi đồng", 4900000],
    ["EUROBON", 400, "siêu êm, lõi đồng", 3050000, "Bảo hành 2 năm."], ["EUROBON", 600, "siêu êm, lõi đồng", 3150000, "Bảo hành 2 năm."], ["EUROBON", 800, "siêu êm, lõi đồng", 5050000, "Bảo hành 2 năm."],
    ["TW", 400, "", 2050000, "Bảo hành 1 năm."], ["TW", 600, "", 2150000, "Bảo hành 1 năm."],
  ].map(([hang, kg, moTa, donGia, ghiChu = ""]) => ({ id: `mo-to-${hang === "YH Đài Loan" ? "yh-dai-loan" : hang.toLowerCase().replace(" ", "-")}-${kg}`, loai: "mo-to", ma: kg + " kg", hang, kg, ten: `Mô tơ cửa cuốn ${hang} sức nâng ${kg} kg${moTa ? ", " + moTa : ""}`, cachTinh: "donvi", donVi: "bộ", donGia, ghiChu })),
  ...[["E1500", 1800000], ["E2000", 2400000]].map(([ma, donGia]) => ({ id: "luu-dien-" + ma.toLowerCase(), loai: "luu-dien", ma, kgDen: 500, ghiChu: "Dùng cho mô tơ sức kéo từ 500 kg trở xuống.", ten: `Bộ tích điện cửa cuốn EUROBON ${ma}`, cachTinh: "donvi", donVi: "bộ", donGia })),
  { id: "ray-u96", loai: "ray", ma: "Ray hộp U96", ten: "Phụ phí ray hộp U96", cachTinh: "donvi", donVi: "m", donGia: 120000 },
  ...[["114-25", "Ø114 dày 2,5 mm mạ kẽm", 60000], ["141", "Ø141 dày 2,9 mm sơn chống rỉ", 250000], ["168", "Ø168 dày 3,96 mm sơn chống rỉ", 350000]]
    .map(([id, ma, donGia]) => ({ id: "truc-" + id, loai: "truc", ma, ten: "Phụ phí trục " + ma, cachTinh: "donvi", donVi: "m", donGia })),
);
// Khách không lấy ray hoặc không lấy trục: trừ vào đơn giá cửa nan, đ/m². Bỏ cả hai vẫn trừ một lần, chờ cửa hàng xác nhận
const TRU_RAY_TRUC = 40000;
for (const s of SAN_PHAM_MAC_DINH) if (s.loai) Object.assign(s, { nhom: "Cửa cuốn", anh: "" });
// Những món có từ các bản trước. Món mặc định thêm sau này được tự bổ sung vào dữ liệu đã lưu trên máy
const DA_NAP_BAN_DAU = ["cua-lua-100", "phu-kien-daishin", "vach-nhom-kinh", "cua-tu-dong", "cua-cuon", "cua-thuy-luc", "cong-nhom-duc"];
