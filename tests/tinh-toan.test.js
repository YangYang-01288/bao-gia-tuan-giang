// Chạy: node --test   (Node.js 18 trở lên, không cần cài thêm gì)
const test = require("node:test");
const assert = require("node:assert/strict");
const T = require("../js/tinh-toan.js");

const cua = { cachTinh: "m2", rong: 3.2, cao: 2.5, soLuong: 1, donGia: 3050000 };
const phuKien = { cachTinh: "donvi", soLuong: 1, donGia: 3600000 };

test("khớp báo giá mẫu: 8 m², 24.400.000 và tổng 28.000.000", () => {
  assert.equal(T.tinhDong(cua).dienTich, 8);
  assert.equal(T.tinhDong(cua).thanhTien, 24400000);
  assert.equal(T.tinhTong([cua, phuKien]), 28000000);
  assert.equal(T.tienBangChu(28000000), "Hai mươi tám triệu đồng chẵn.");
});

test("thuế GTGT", () => {
  assert.deepEqual(T.tinhThue(28000000, 10), { tienHang: 28000000, tienThue: 2800000, tongCong: 30800000 });
  assert.equal(T.tinhThue(28000000, 0).tongCong, 28000000);
  assert.equal(T.tienBangChu(30800000), "Ba mươi triệu tám trăm nghìn đồng chẵn.");
});

test("diện tích nhân theo số lượng", () => {
  const r = T.tinhDong({ ...cua, rong: 1.235, cao: 2.15, soLuong: 3 });
  assert.equal(r.dienTich, 7.96575);
  assert.equal(r.thanhTien, 24295538);
});

test("thiếu kích thước thì báo lỗi, không tính tiền", () => {
  const r = T.tinhDong({ ...cua, rong: NaN, cao: NaN });
  assert.deepEqual(r.loi, ["rộng", "cao"]);
  assert.equal(r.thanhTien, 0);
  assert.deepEqual(T.tinhDong({ ...cua, cao: 0 }).loi, ["cao"]);
});

test("đọc số và tiền", () => {
  assert.equal(T.docSo("3,2"), 3.2);
  assert.equal(T.docSo("3.25"), 3.25);
  assert.ok(Number.isNaN(T.docSo("3m2")));
  assert.ok(Number.isNaN(T.docSo("")));
  assert.equal(T.docTien("3.050.000 đ"), 3050000);
});

test("tiền bằng chữ", () => {
  const mau = {
    0: "Không đồng.",
    27200000: "Hai mươi bảy triệu hai trăm nghìn đồng chẵn.",
    15000: "Mười lăm nghìn đồng chẵn.",
    21000: "Hai mươi mốt nghìn đồng chẵn.",
    11000: "Mười một nghìn đồng chẵn.",
    105000: "Một trăm linh năm nghìn đồng chẵn.",
    1005000: "Một triệu không trăm linh năm nghìn đồng chẵn.",
    24295538: "Hai mươi bốn triệu hai trăm chín mươi lăm nghìn năm trăm ba mươi tám đồng.",
    1000000000: "Một tỷ đồng chẵn.",
    1050000000: "Một tỷ không trăm năm mươi triệu đồng chẵn.",
  };
  for (const [so, chu] of Object.entries(mau)) assert.equal(T.tienBangChu(Number(so)), chu);
});

test("định dạng hiển thị", () => {
  assert.equal(T.dinhDangSo(3.2), "3.20");
  assert.equal(T.dinhDangSo(1.235), "1.235");
  assert.equal(T.dinhDangTien(3050000), "3,050,000");
  assert.equal(T.ngayBangChu("2026-12-05"), "ngày 05 tháng 12 năm 2026");
});
