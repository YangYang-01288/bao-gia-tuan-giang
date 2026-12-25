// Dựng file PDF theo đúng mẫu báo giá của cửa hàng. Thư viện: pdfmake 0.2.23
const XuatPdf = (() => {
  const XANH = "#1F3644", DO = "#A01E1E", NEN_TONG = "#F6EFE2", VANG = "#B98F4A", VIEN = "#8b8b8b";
  const RONG = 523; // A4 trừ lề hai bên, đơn vị pt

  function luuY(cuaHang, thue) {
    return thue > 0
      ? `Lưu ý: Giá trên đã bao gồm thuế GTGT ${String(thue).replace(".", ",")}%, ${cuaHang.baoGom}.`
      : `Lưu ý: Giá trên chưa bao gồm thuế GTGT; đã bao gồm ${cuaHang.baoGom}.`;
  }

  // bg: { ngay, khach, thue (số), dong: [...] }, các số trong dong đã được đổi sang kiểu number
  function taiLieu(bg, cuaHang) {
    const T = TinhToan, tt = T.tinhThue(T.tinhTong(bg.dong), bg.thue);
    const o = (text, alignment, them) => ({ text, alignment, ...them });
    const dau = ["STT", "Chi tiết", "Rộng (m)", "Cao (m)", "Số lượng", "Diện tích (m²)", "Đơn giá (đ)", "Thành tiền (đ)"]
      .map((t) => ({ text: t, bold: true, color: "#ffffff", fillColor: XANH, alignment: "center", fontSize: 10 }));
    const than = bg.dong.map((d, i) => {
      const k = T.tinhDong(d), m2 = d.cachTinh === "m2";
      return [
        o(String(i + 1), "center"), d.ghiChu?.trim() ? { stack: [d.ten, { text: d.ghiChu.trim(), italics: true, fontSize: 9.5, color: "#444444", margin: [0, 2, 0, 0] }] } : o(d.ten, "left"),
        o(m2 ? T.dinhDangSo(d.rong) : "", "center"), o(m2 ? T.dinhDangSo(d.cao) : "", "center"),
        o(T.dinhDangLuong(d.soLuong) + (m2 ? "" : " " + d.donVi), "center"),
        o(m2 ? k.dienTich.toFixed(2) : "", "center"),
        o(T.dinhDangTien(d.donGia), "right"), o(T.dinhDangTien(k.thanhTien), "right"),
      ];
    });
    const dongTong = (nhan, so, them = {}, mauSo) =>
      [{ text: nhan, colSpan: 7, alignment: "center", ...them }, {}, {}, {}, {}, {}, {}, { text: T.dinhDangTien(so), alignment: "right", ...them, ...(mauSo && { color: mauSo }) }];
    const tong = bg.thue > 0
      ? [dongTong("Cộng tiền hàng", tt.tienHang), dongTong(`Thuế GTGT ${String(bg.thue).replace(".", ",")}%`, tt.tienThue)]
      : [];
    tong.push(dongTong("TỔNG CỘNG", tt.tongCong, { bold: true, fillColor: NEN_TONG }, DO));

    return {
      info: { title: "Bảng báo giá", author: cuaHang.tenGoi },
      pageSize: "A4", pageMargins: [36, 34, 36, 40],
      defaultStyle: { font: "Serif", fontSize: 11, lineHeight: 1.12 },
      footer: (trang, soTrang) => (soTrang > 1 ? { text: `Trang ${trang}/${soTrang}`, alignment: "center", fontSize: 9, color: "#666666" } : ""),
      content: [
        { columns: [
          { image: LOGO_BASE64, width: 178 },
          { width: "*", margin: [18, 2, 0, 0], stack: [
            { text: cuaHang.ten, bold: true, fontSize: 14, color: XANH, margin: [0, 0, 0, 5] },
            ...[["Địa chỉ: ", cuaHang.diaChi], ["Số điện thoại liên hệ: ", cuaHang.dienThoai], ["Số tài khoản: ", cuaHang.taiKhoan], ["Chủ tài khoản: ", cuaHang.chuTaiKhoan]]
              .filter(([, v]) => v).map(([n, v]) => ({ text: n + v, margin: [0, 0, 0, 5] })),
          ] },
        ] },
        { canvas: [{ type: "line", x1: 0, y1: 5, x2: RONG, y2: 5, lineWidth: 1.2, lineColor: VANG }] },
        { text: `${cuaHang.noiLap}, ${T.ngayBangChu(bg.ngay)}`, italics: true, alignment: "right", margin: [0, 5, 0, 12] },
        { text: "BẢNG BÁO GIÁ", bold: true, fontSize: 20, color: XANH, alignment: "center" },
        { text: `${cuaHang.tenGoi} xin trân trọng gửi tới Quý khách hàng${bg.khach ? " " + bg.khach : ""} bảng báo giá như sau:`, italics: true, alignment: "center", margin: [0, 5, 0, 12] },
        { table: { headerRows: 1, dontBreakRows: true, widths: [22, "*", 34, 32, 36, 40, 56, 62], body: [dau, ...than, ...tong] },
          layout: { hLineColor: () => VIEN, vLineColor: () => VIEN, hLineWidth: () => 0.6, vLineWidth: () => 0.6, paddingTop: () => 5, paddingBottom: () => 4, paddingLeft: () => 3, paddingRight: () => 3 } },
        { unbreakable: true, stack: [
          { text: "Số tiền bằng chữ: " + T.tienBangChu(tt.tongCong), bold: true, italics: true, margin: [0, 8, 0, 10] },
          { text: luuY(cuaHang, bg.thue), italics: true, color: DO, margin: [0, 0, 0, 16] },
          { columns: ["NGƯỜI LẬP", "KHÁCH HÀNG"].map((t) => ({ alignment: "center", stack: [{ text: t, bold: true, fontSize: 12 }, { text: "(Ký, ghi rõ họ tên)", italics: true, fontSize: 10, color: "#666666", margin: [0, 2, 0, 60] }] })) },
        ] },
      ],
    };
  }

  function tao(bg, cuaHang) {
    const kieu = { Serif: { normal: "Regular.ttf", bold: "Bold.ttf", italics: "Italic.ttf", bolditalics: "BoldItalic.ttf" } };
    return new Promise((ok, loi) => {
      try { pdfMake.createPdf(taiLieu(bg, cuaHang), null, kieu, FONT_PDF).getBlob(ok); } catch (e) { loi(e); }
    });
  }
  return { tao, luuY };
})();
