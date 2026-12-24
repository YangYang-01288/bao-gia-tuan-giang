# Web báo giá Tuấn Giang

Web nội bộ để chọn sản phẩm, nhập kích thước và xuất báo giá PDF theo mẫu của cửa hàng.

## Mở web

Mở https://yangyang-01288.github.io/bao-gia-tuan-giang/ (trang công khai, tự cập nhật khi nhánh `main` thay đổi).

Muốn dùng không cần mạng: tải mã nguồn về (nút **Code > Download ZIP**), giải nén rồi bấm đúp `index.html`. Không cần cài gì. Nên dùng Chrome hoặc Edge.

## Dữ liệu nằm ở đâu

Sản phẩm, giá và báo giá đã lưu nằm trong trình duyệt của từng máy, chưa tự đồng bộ giữa các máy. Vào **Thông tin cửa hàng > Tải file sao lưu** để giữ an toàn hoặc chép sang máy khác.

## Cấu trúc

| Đường dẫn | Việc |
|---|---|
| `js/cau-hinh.js` | Thông tin cửa hàng và sản phẩm ban đầu |
| `js/tinh-toan.js` | Tính m², tiền, thuế, đọc số tiền bằng chữ |
| `js/xuat-pdf.js` | Bố cục file PDF |
| `js/kho.js` | Lưu dữ liệu bằng IndexedDB |
| `js/app.js` | Giao diện |
| `assets/san-pham/` | Ảnh sản phẩm |

## Lệnh cho người sửa code

Cần Node.js 18 trở lên, không phải cài thêm gói nào.

```
node --test               # kiểm thử phần tính tiền
node tools/phien-ban.js   # tăng số phiên bản, chạy trước mỗi lần đẩy lên main
node tools/dong-goi.js    # gộp thành 1 file HTML trong dist/
```

## Thư viện

pdfmake 0.2.23 (MIT), Liberation Serif, Be Vietnam Pro và Saira Semi Condensed (SIL OFL 1.1).

## Chưa có

- Tự đọc kích thước từ ảnh bản vẽ. Hiện người dùng nhìn bản vẽ và gõ số.
- Dùng chung dữ liệu giữa nhiều máy.
