// Số phiên bản: chạy tools/phien-ban.js để tăng, không sửa tay
const PHIEN_BAN = 12;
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
const LOI_NHAN = "Cửa hàng Tuấn Giang xin gửi Quý khách bản báo giá sản phẩm. Quý khách cần tư vấn thêm hoặc điều chỉnh, vui lòng nhắn lại cho cửa hàng. Trân trọng cảm ơn!";

const NHOM_SAN_PHAM = ["Nhôm kính", "Cửa cuốn", "Cửa tự động", "Cửa thủy lực", "Nhôm đúc", "Phụ kiện"];

// Hai sản phẩm đầu lấy từ báo giá mẫu 15/12/2026. Các sản phẩm còn lại chờ bảng giá (donGia: null).
// cachTinh: "m2" = rộng x cao x số lượng x đơn giá; "donvi" = số lượng x đơn giá.
const SAN_PHAM_MAC_DINH = [
  { id: "cua-lua-100", nhom: "Nhôm kính", ten: "Cửa lùa hệ 100 màu xám đá, ray inox, 3 cánh 3 ray, kính 8 ly cường lực (tôi)", cachTinh: "m2", donVi: "m²", donGia: 3050000, anh: "assets/san-pham/cua-lua.jpg" },
  { id: "phu-kien-daishin", nhom: "Phụ kiện", ten: "Bộ phụ kiện DAISHIN (1 bên khóa, 1 bên chốt âm)", cachTinh: "donvi", donVi: "bộ", donGia: 3600000, anh: "assets/san-pham/phu-kien.jpg" },
  { id: "vach-nhom-kinh", nhom: "Nhôm kính", ten: "Vách nhôm kính", cachTinh: "m2", donVi: "m²", donGia: null, anh: "assets/san-pham/vach-kinh.jpg" },
  { id: "cua-tu-dong", nhom: "Cửa tự động", ten: "Cửa kính tự động", cachTinh: "m2", donVi: "m²", donGia: null, anh: "assets/san-pham/cua-tu-dong.jpg" },
  { id: "cua-cuon", nhom: "Cửa cuốn", ten: "Cửa cuốn", cachTinh: "m2", donVi: "m²", donGia: null, anh: "assets/san-pham/cua-cuon.jpg" },
  { id: "cua-thuy-luc", nhom: "Cửa thủy lực", ten: "Cửa thủy lực", cachTinh: "m2", donVi: "m²", donGia: null, anh: "assets/san-pham/cua-thuy-luc.jpg" },
  { id: "cong-nhom-duc", nhom: "Nhôm đúc", ten: "Cổng nhôm đúc", cachTinh: "m2", donVi: "m²", donGia: null, anh: "assets/san-pham/cong-nhom-duc.jpg" },
];
