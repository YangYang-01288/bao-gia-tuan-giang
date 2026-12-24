// Các hàm tính toán thuần, không đụng tới giao diện. Kiểm thử: node --test
const TinhToan = (() => {
  // Đọc số người Việt hay gõ: "3,2" hoặc "3.2" đều là 3.2. Sai định dạng trả về NaN.
  function docSo(chuoi) {
    const s = String(chuoi ?? "").trim().replace(",", ".");
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  }

  // Đọc tiền: "3.050.000", "3,050,000 đ" đều là 3050000.
  function docTien(chuoi) {
    const s = String(chuoi ?? "").replace(/\D/g, "");
    return s ? Number(s) : NaN;
  }

  const hopLe = (x) => Number.isFinite(x) && x > 0;

  // Đổi sang mm nguyên trước khi nhân để tránh sai số số thực.
  const mm = (m) => Math.round(m * 1000);

  function tinhDong(d) {
    const loi = [];
    if (!hopLe(d.soLuong)) loi.push("số lượng");
    if (!Number.isFinite(d.donGia) || d.donGia < 0) loi.push("đơn giá");
    if (d.cachTinh === "m2") {
      if (!hopLe(d.rong)) loi.unshift("rộng");
      if (!hopLe(d.cao)) loi.splice(loi[0] === "rộng" ? 1 : 0, 0, "cao");
    }
    if (loi.length) return { dienTich: null, thanhTien: 0, loi };
    if (d.cachTinh === "m2") {
      const mm2 = mm(d.rong) * mm(d.cao) * d.soLuong;
      return { dienTich: mm2 / 1e6, thanhTien: Math.round((mm2 * d.donGia) / 1e6), loi };
    }
    return { dienTich: null, thanhTien: Math.round(d.soLuong * d.donGia), loi };
  }

  const tinhTong = (dong) => dong.reduce((t, d) => t + tinhDong(d).thanhTien, 0);

  function tinhThue(tienHang, phanTram) {
    const tienThue = Math.round((tienHang * Math.round(phanTram * 100)) / 10000);
    return { tienHang, tienThue, tongCong: tienHang + tienThue };
  }

  const CHU_SO = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];

  // Đọc một nhóm 3 chữ số. day = true khi phía trước còn nhóm lớn hơn.
  function docNhom(n, day) {
    const tram = Math.floor(n / 100), chuc = Math.floor(n / 10) % 10, dv = n % 10;
    const tu = [];
    if (tram || day) tu.push(CHU_SO[tram], "trăm");
    if (chuc > 1) tu.push(CHU_SO[chuc], "mươi");
    else if (chuc === 1) tu.push("mười");
    else if (dv && tu.length) tu.push("linh");
    if (dv === 1 && chuc > 1) tu.push("mốt");
    else if (dv === 5 && chuc > 0) tu.push("lăm");
    else if (dv) tu.push(CHU_SO[dv]);
    return tu.join(" ");
  }

  function docSoNguyen(n, day = false) {
    // Từ 1 tỷ trở lên: đọc phần tỷ rồi đọc tiếp phần còn lại.
    if (n >= 1e9) {
      const du = n % 1e9;
      return docSoNguyen(Math.floor(n / 1e9), day) + " tỷ" + (du ? " " + docSoNguyen(du, true) : "");
    }
    const tu = [];
    for (const [giaTri, ten] of [[1e6, "triệu"], [1e3, "nghìn"], [1, ""]]) {
      const nhom = Math.floor(n / giaTri) % 1000;
      if (nhom) tu.push(docNhom(nhom, day || tu.length > 0) + (ten ? " " + ten : ""));
    }
    return tu.join(" ");
  }

  function tienBangChu(n) {
    if (!Number.isSafeInteger(n) || n < 0) return "";
    const chu = n === 0 ? "không" : docSoNguyen(n);
    return chu[0].toUpperCase() + chu.slice(1) + " đồng" + (n && n % 1000 === 0 ? " chẵn" : "") + ".";
  }

  // Cùng kiểu hiển thị với file mẫu: 3,050,000 và 3.20
  const dinhDangTien = (n) => (Number.isFinite(n) ? Math.round(n).toLocaleString("en-US") : "");
  const dinhDangSo = (n) => (Number.isFinite(n) ? n.toFixed(Number.isInteger(Math.round(n * 1000) / 10) ? 2 : 3) : "");

  const dinhDangLuong = (n) => String(n).replace(".", ",");

  function ngayBangChu(iso) {
    const [nam, thang, ngay] = iso.split("-");
    return `ngày ${ngay} tháng ${thang} năm ${nam}`;
  }

  return { docSo, docTien, tinhDong, tinhTong, tinhThue, dinhDangLuong, tienBangChu, dinhDangTien, dinhDangSo, ngayBangChu };
})();
if (typeof module !== "undefined") module.exports = TinhToan;
