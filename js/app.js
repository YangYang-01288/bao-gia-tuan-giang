// Giao diện chính. Không dùng framework: mỗi màn hình là một hàm trả về HTML, sự kiện bắt chung ở cuối file.
(() => {
  const T = TinhToan;
  const $ = (s, goc = document) => goc.querySelector(s);
  const main = $("#noi-dung"), gio = $("#gio"), hopSp = $("#hop-san-pham"), hopPdf = $("#hop-pdf"), hopBo = $("#hop-bo");
  // Mọi chữ do người dùng nhập phải qua esc() trước khi ghép vào HTML
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const tien = (n) => Math.round(n).toLocaleString("vi-VN") + "\u00a0đ"; // dấu cách không ngắt dòng
  const so = (n, le = 2) => n.toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: le });
  const maMoi = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const homNay = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, "0")).join("-"); };
  const ngayVn = (n) => new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(n + "T00:00"));
  const DAU_X = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 4 16 16M16 4 4 16" stroke="currentColor" stroke-width="2"/></svg>';

  const DAU_CHEP = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 7h10v10H7zM13 4V3H3v10h1"/></svg>';

  const DAU_LUI = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M12.5 3.5 6 10l6.5 6.5"/></svg>';
  // Điện thoại: báo giá là một màn hình riêng (#bao-gia), máy tính: là cột bên phải
  const laDt = () => matchMedia("(max-width:900px)").matches;
  const chuDaiNgan = (dai, ngan) => `<span class="dai">${dai}</span><span class="ngan">${ngan}</span>`;
  const DAU_CONG = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 3v14M3 10h14" stroke="currentColor" stroke-width="2"/></svg>';

  const DAU_TRU = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 10h14" stroke="currentColor" stroke-width="2"/></svg>';

  let sanPham, cuaHang, daLuu, nhap; // nhap = báo giá đang lập, các ô số giữ nguyên chuỗi người dùng gõ
  let nhom = "Tất cả", hienLoi = false;
  let ve = { url: "", pdf: false, ten: "", sp: "", rong: "", cao: "", sl: "1", donVi: "mm", to: false };

  const baoGiaMoi = () => ({ id: maMoi(), ngay: homNay(), khach: "", thue: cuaHang.thue, dong: [] });
  const luuNhap = () => ghi("nhap", nhap);
  async function ghi(khoa, giaTri) {
    try { await Kho.ghi(khoa, giaTri); return true; }
    catch { baoTin("Không lưu được vào trình duyệt. Hãy kiểm tra dung lượng ổ đĩa hoặc tắt chế độ ẩn danh."); return false; }
  }

  const giaChu = (sp) => (sp.donGia == null ? "Chưa nhập giá" : `${tien(sp.donGia)}/${sp.donVi}`);
  const anhSp = (sp, i = 9) => (sp.anh ? `<img src="${esc(sp.anh)}${sp.anh.startsWith("assets/") ? "?v=" + PHIEN_BAN : ""}" alt="" width="480" height="360"${i < 4 ? "" : ' loading="lazy"'}>` : `<span class="khong-anh">${esc(sp.ma || "Chưa có ảnh")}</span>`);

  // Đổi chuỗi trong ô nhập thành số để tính
  // Kích thước từ 1000 đến 30000 là gõ theo mm
  const docCo = (x) => { const n = T.docSo(x); return n >= 1000 && n <= 30000 ? Math.round(n) / 1000 : n; };
  const doiSo = (d) => ({ ...d, rong: docCo(d.rong), cao: docCo(d.cao), soLuong: T.docSo(d.soLuong), donGia: T.docTien(d.donGia) });
  function thueSo() { const t = nhap.thue === "" ? 0 : T.docSo(nhap.thue); return t <= 100 ? t : NaN; }

  // ---------- Thông báo ----------
  let hen;
  function baoTin(chu, nut, lam) {
    const o = $("#thong-bao");
    // Đưa thông báo lên trên cả hộp thoại đang mở
    if (o.showPopover) { if (o.matches(":popover-open")) o.hidePopover(); o.showPopover(); }
    const tat = () => { o.firstChild?.classList.add("di"); hen = setTimeout(() => (o.innerHTML = ""), 200); };
    const dem = () => { clearTimeout(hen); hen = setTimeout(tat, nut ? 9000 : 5000); };
    o.innerHTML = `<div><span>${esc(chu)}</span>${nut ? `<button type="button">${esc(nut)}</button>` : ""}</div>`;
    if (nut) $("button", o).onclick = () => { clearTimeout(hen); o.innerHTML = ""; lam(); };
    // Đang rê chuột vào thì chưa tắt, để kịp bấm nút
    o.firstChild.onpointerenter = () => clearTimeout(hen);
    o.firstChild.onpointerleave = dem;
    dem();
  }

  // ---------- Màn hình: chọn sản phẩm ----------
  const nutLoc = () => {
    const ds = ["Tất cả", ...new Set([...NHOM_SAN_PHAM.filter((n) => sanPham.some((s) => s.nhom === n)), ...sanPham.map((s) => s.nhom)])];
    if (!ds.includes(nhom)) nhom = "Tất cả";
    return `<div class="loc" role="group" aria-label="Lọc theo nhóm">${ds.map((n) => `<button type="button" data-lam="loc" data-nhom="${esc(n)}" aria-pressed="${n === nhom}">${esc(n)}</button>`).join("")}</div>`;
  };
  const dangLoc = () => sanPham.filter((s) => nhom === "Tất cả" || s.nhom === nhom);

  // Số trên ảnh là tổng số lượng của mọi dòng cùng sản phẩm
  const tongSl = (id) => T.dinhDangLuong(Math.round(nhap.dong.filter((d) => d.spId === id).reduce((t, d) => t + (T.docSo(d.soLuong) || 0), 0) * 1000) / 1000);
  // Mỗi sản phẩm là một ô kính trong vách, ô cuối cùng tự giãn cho kín hàng
  function manChon() {
    return `<h1 class="an">Chọn sản phẩm cần báo giá</h1>${nutLoc()}
      <div class="vach">${oCuaCuon()}${dangLoc().filter((s) => !s.loai).map((s, i) => {
        const co = nhap.dong.some((d) => d.spId === s.id), m2 = s.cachTinh === "m2", nut = (dau, buoc, viec) => `<button type="button" data-lam="doi-sl" data-sp="${esc(s.id)}" data-buoc="${buoc}" aria-label="${viec} ${esc(s.ten)}" title="${viec}">${dau}</button>`;
        return `<div class="the${co ? " da-chon" : ""}"><button type="button" class="nut-the" data-lam="them" data-id="${esc(s.id)}"><span class="anh">${anhSp(s, i)}</span><span class="chan-the"><span class="ten">${esc(s.ten)}</span><span class="${s.donGia == null ? "chua-gia" : "gia"}">${giaChu(s)}</span>${co ? (m2 ? '<span class="co-khac">Thêm cỡ khác</span>' : "") : `<span class="dau-them">${DAU_CONG}</span>`}</span></button>${co ? `<div class="bot-them" role="group" aria-label="Số lượng ${esc(s.ten)}">${nut(DAU_TRU, -1, "Bớt 1")}<output data-tong-sl="${esc(s.id)}">${tongSl(s.id)}</output>${nut(DAU_CONG, 1, "Thêm 1")}</div>` : ""}</div>`;
      }).join("")}
      <div class="tha" data-tha><strong>Có bản vẽ?</strong><span>${chuDaiNgan("Thả ảnh hoặc file PDF vào đây để nhập kích thước theo bản vẽ.", "Chụp hoặc chọn bản vẽ rồi nhập kích thước theo đó.")}</span><button type="button" class="nut" data-lam="mo-ban-ve">${chuDaiNgan("Chọn bản vẽ", "Mở bản vẽ")}</button></div></div>`;
  }

  // ---------- Chọn cả bộ cửa cuốn ----------
  const cuaCuon = (loai) => sanPham.filter((s) => s.loai === loai);
  const laCua = (s) => s?.loai === "nan" || s?.loai === "tam";
  function oCuaCuon() {
    const cua = sanPham.filter(laCua);
    if (!cua.length || !["Tất cả", "Cửa cuốn"].includes(nhom)) return "";
    const gia = cua.map((s) => s.donGia).filter((x) => x != null), n = nhap.dong.filter((d) => laCua(sanPham.find((s) => s.id === d.spId))).reduce((t, d) => t + (T.docSo(d.soLuong) || 0), 0);
    return `<div class="the${n ? " da-chon" : ""}"><button type="button" class="nut-the" data-lam="mo-bo"><span class="anh">${anhSp({ anh: "assets/san-pham/cua-cuon.jpg" }, 0)}</span><span class="chan-the"><span class="ten">Cửa cuốn EUROBON, chọn mẫu cửa, mô tơ, lưu điện</span>${gia.length ? `<span class="gia"><small>từ</small>&nbsp;${tien(Math.min(...gia))}/m²</span>` : '<span class="chua-gia">Chưa nhập giá</span>'}${n ? '<span class="co-khac">Thêm bộ khác</span>' : `<span class="dau-them">${DAU_CONG}</span>`}</span></button>${n ? `<div class="bot-them chi-so"><output>${T.dinhDangLuong(n)} bộ</output></div>` : ""}</div>`;
  }
  let bo = {}; // lựa chọn lần trước, để bộ sau cùng loại chỉ cần đổi kích thước. Không nhớ ray, trục: bộ nào cũng bắt đầu từ loại đã gồm
  const giaGon = (s) => (s.donGia == null ? "chưa có giá" : s.donGia.toLocaleString("vi-VN"));
  function moBo() {
    const chon = (ten, gt) => ((bo[ten] ?? "") === gt ? " checked" : "");
    const dong = (ten, s) => `<label class="dong-chon"><input type="radio" name="${ten}" value="${esc(s.id)}"${chon(ten, s.id)}><strong>${esc(s.ma)}</strong><span>${esc(s.moTa || "")}</span><b>${giaGon(s)}</b>${s.ghiChu ? `<em>${esc(s.ghiChu)}</em>` : ""}</label>`;
    const vien = (ten, gt, chu, gia = "") => `<label class="vien"><input type="radio" name="${ten}" value="${esc(gt)}"${chon(ten, gt)}><span>${esc(chu)}${gia ? `<small>${gia}</small>` : ""}</span></label>`;
    const tru = TRU_RAY_TRUC.toLocaleString("vi-VN"), hang = [...new Set(cuaCuon("mo-to").map((s) => s.hang))];
    hopBo.innerHTML = `<form data-form="bo" novalidate><div class="dau-hop"><h2 id="tieu-de-bo">Chọn bộ cửa cuốn</h2><button type="button" class="nut-x" data-lam="dong-hop" aria-label="Đóng">${DAU_X}</button></div>
      <div class="than-bo"><div>
        <div class="co-bo">${[["rong", "Rộng (m)", ""], ["cao", "Cao (m)", ""], ["sl", "Số bộ", "1"]].map(([k, n, v]) => `<label class="o"><span>${n}</span><input name="${k}" value="${v}" inputmode="decimal" enterkeyhint="next" autocomplete="off"></label>`).join("")}</div><p class="phu" data-dt-bo aria-live="polite"></p>
        ${[["nan", "Nan nhôm khe thoáng"], ["tam", "Tấm liền"]].map(([l, n]) => (cuaCuon(l).length ? `<fieldset><legend>${n} <small>đ/m²</small></legend>${cuaCuon(l).map((s) => dong("cua", s)).join("")}</fieldset>` : "")).join("")}
        <fieldset data-mau hidden><legend>Màu tấm liền</legend><div class="cac-vien"></div></fieldset>
      </div><div>
        <fieldset><legend>Mô tơ <small>đ/bộ</small></legend><div class="cac-vien">${vien("moTo", "", "Không lấy mô tơ")}</div>
          ${hang.map((h) => { const ds = cuaCuon("mo-to").filter((s) => s.hang === h); return `<div class="hang-mo-to"><strong>${esc(h || "Loại khác")}</strong><div class="cac-vien">${ds.map((s) => vien("moTo", s.id, s.ma, giaGon(s))).join("")}</div></div>`; }).join("")}
          <p class="phu" data-gc-mt></p><div class="hang-mo-to" data-loai-mt hidden><strong>Ghi chú loại</strong><div class="cac-vien">${vien("loaiMt", "", "Không ghi")}${vien("loaiMt", "nhập khẩu", "Nhập khẩu")}${vien("loaiMt", "liên doanh", "Liên doanh")}</div></div></fieldset>
        <fieldset><legend>Lưu điện <small>đ/bộ</small></legend><div class="cac-vien">${vien("luuDien", "", "Không lấy")}${cuaCuon("luu-dien").map((s) => vien("luuDien", s.id, s.ma, giaGon(s))).join("")}</div><p class="phu" data-loi-ld></p></fieldset>
        <div class="ray-truc" data-ray-truc hidden><h3>Ray và trục</h3><p class="da-gom" data-da-gom></p><button type="button" class="nut" data-lam="doi-ray-truc" aria-expanded="false" aria-controls="chon-ray-truc"></button><div id="chon-ray-truc" hidden>
          <fieldset><legend>Ray <small>tính 2 lần chiều cao</small></legend><div class="cac-vien">${vien("ray", "", "U76, đã gồm")}${cuaCuon("ray").map((s) => vien("ray", s.id, s.ma, `+${giaGon(s)}/m`)).join("")}${vien("ray", "khong", "Không lấy ray", `−${tru}/m² cửa`)}</div></fieldset>
          <fieldset><legend>Trục <small>tính theo chiều rộng</small></legend><div class="cac-vien">${vien("truc", "", "Ø114 dày 1,8 mm, đã gồm")}${cuaCuon("truc").map((s) => vien("truc", s.id, s.ma, `+${giaGon(s)}/m`)).join("")}${vien("truc", "khong", "Không lấy trục", `−${tru}/m² cửa`)}</div></fieldset><p class="phu" data-tru></p></div></div>
      </div></div>
      <div class="chan-bo"><span><span data-chua></span><strong data-tong-bo></strong></span><button class="nut chinh">Thêm vào báo giá</button></div></form>`;
    capNhatBo();
    hopBo.showModal();
    if (!laDt()) $('[name="rong"]', hopBo).focus();
  }
  // Đổi lựa chọn trong bảng thành các dòng báo giá
  function dongBo() {
    const f = Object.fromEntries(new FormData($("form", hopBo))), tim = (id) => sanPham.find((s) => s.id === id);
    const rong = docCo(f.rong), cao = docCo(f.cao), sl = T.docSo(f.sl), cua = tim(f.cua), moTo = tim(f.moTo), luuDien = tim(f.luuDien), nan = cua?.loai === "nan";
    const chu = (n) => T.dinhDangLuong(Math.round(n * 1000) / 1000), coDu = rong > 0 && rong <= 30 && cao > 0 && cao <= 30 && sl > 0, ds = [];
    if (cua) {
      // Đổi loại ray, trục thì bỏ phần "đã gồm" tương ứng trong ghi chú
      let ghiChu = cua.ghiChu || "";
      const thay = nan ? [tim(f.ray) && tim(f.ray).ma.replace("Ray", "ray"), tim(f.truc) && "trục " + tim(f.truc).ma].filter(Boolean) : [];
      if (nan && f.ray) ghiChu = ghiChu.replace("ray U76, ", "");
      if (nan && f.truc) ghiChu = ghiChu.replace("trục Ø114 dày 1,8 mm, ", "");
      const bot = nan ? [f.ray === "khong" && "ray", f.truc === "khong" && "trục"].filter(Boolean) : [], giam = bot.length ? { donGia: Math.max(0, cua.donGia - TRU_RAY_TRUC).toLocaleString("vi-VN") } : {};
      if (thay.length) ghiChu = `Dùng ${thay.join(", ")}. ${ghiChu}`.trim();
      if (bot.length) ghiChu = `Không gồm ${bot.join(" và ")}. ${ghiChu}`.trim();
      ds.push([cua, { ...(cua.donGia != null && giam), ten: cua.ten + (!nan && f.mau ? ", màu " + f.mau : ""), ghiChu, rong: chu(rong), cao: chu(cao), soLuong: chu(sl) }]);
      if (nan && tim(f.ray)) ds.push([tim(f.ray), { soLuong: chu(2 * cao * sl) }]);
      if (nan && tim(f.truc)) ds.push([tim(f.truc), { soLuong: chu(rong * sl) }]);
    }
    if (moTo) ds.push([moTo, { soLuong: chu(sl), ghiChu: [f.loaiMt && !moTo.ten.includes("nhập khẩu") ? `Loại ${f.loaiMt}.` : "", moTo.ghiChu].filter(Boolean).join(" ") }]);
    if (luuDien) ds.push([luuDien, { soLuong: chu(sl) }]);
    return { f, rong, cao, sl, cua, moTo, luuDien, nan, coDu, ds };
  }
  function capNhatBo() {
    const b = dongBo(), { rong, cao, sl, cua, moTo, luuDien } = b;
    bo = { cua: b.f.cua, moTo: b.f.moTo, loaiMt: b.f.loaiMt, luuDien: b.f.luuDien, mau: b.f.mau ?? bo.mau };
    const dt = $("[data-dt-bo]", hopBo), qua = rong > 30 || cao > 30;
    dt.className = qua ? "loi" : "phu";
    dt.textContent = qua ? "Tính bằng mét, ví dụ 800 mm thì nhập 0,8." : rong > 0 && cao > 0 ? `${so(rong * cao, 3)} m² mỗi bộ${b.nan && rong * cao < cua.m2Tu ? `, dưới ${cua.m2Tu} m²: đơn giá cần tính lại ray, trục` : ""}` : "Gõ mét hoặc mm đều được, ví dụ 3,2 hoặc 3200.";
    const oMau = $("[data-mau]", hopBo), mau = cua?.mau || [];
    if (oMau.dataset.cua !== (cua?.id || "")) {
      oMau.dataset.cua = cua?.id || ""; oMau.hidden = !mau.length;
      $(".cac-vien", oMau).innerHTML = mau.map((m) => `<label class="vien"><input type="radio" name="mau" value="${esc(m)}"${m === bo.mau ? " checked" : ""}><span>${esc(m)}</span></label>`).join("");
      if (mau.length) return capNhatBo();
    }
    $("[data-loai-mt]", hopBo).hidden = !moTo || moTo.ten.includes("nhập khẩu");
    $("[data-ray-truc]", hopBo).hidden = !cua;
    const moRt = !$("#chon-ray-truc", hopBo).hidden, nutRt = $('[data-lam="doi-ray-truc"]', hopBo), gom = $("[data-da-gom]", hopBo);
    nutRt.hidden = !b.nan; nutRt.textContent = moRt ? "Về loại đã gồm trong giá" : "Khách đổi hoặc không lấy ray, trục";
    nutRt.setAttribute("aria-expanded", moRt);
    gom.hidden = moRt; gom.textContent = b.nan ? "Đã gồm ray U76, trục Ø114 dày 1,8 mm" : "Đã gồm ray sắt U60, giá đỡ, khóa ngang";
    // Ghi chú trong ô mẫu cửa đổi theo ray, trục đang chọn
    hopBo.querySelectorAll(".dong-chon").forEach((x) => { const id = $("input", x).value, em = $("em", x); if (em) em.textContent = id === cua?.id ? b.ds[0][1].ghiChu : sanPham.find((s) => s.id === id).ghiChu; });
    $("[data-tru]", hopBo).textContent = b.nan && cua.donGia != null && b.ds[0][1].donGia ? `Đơn giá cửa còn ${b.ds[0][1].donGia} đ/m²${b.f.ray === "khong" && b.f.truc === "khong" ? ", bỏ cả hai trừ một lần" : ""}.` : "";
    const loiLd = $("[data-loi-ld]", hopBo), hong = luuDien?.kgDen && moTo?.kg > luuDien.kgDen;
    loiLd.className = hong ? "loi" : "phu"; loiLd.textContent = hong ? `Bộ này chỉ dùng cho mô tơ từ ${luuDien.kgDen} kg trở xuống.` : luuDien?.ghiChu || "";
    $("[data-gc-mt]", hopBo).textContent = moTo?.ghiChu ? `${moTo.hang ? moTo.hang + " " : ""}${moTo.ma}: ${moTo.ghiChu}` : "";
    const tong = b.coDu ? b.ds.reduce((t, [s, d]) => t + T.tinhDong(doiSo({ cachTinh: s.cachTinh, donGia: String(s.donGia ?? ""), ...d })).thanhTien, 0) : 0;
    const thieu = b.ds.filter(([s]) => s.donGia == null).map(([s]) => (s.loai === "mo-to" ? "mô tơ" : s.ma));
    $("[data-chua]", hopBo).textContent = !b.coDu ? "Nhập kích thước để tính tiền" : !cua ? "Chọn mẫu cửa" : thieu.length ? `Chưa gồm giá ${thieu.join(", ")}` : "Tiền hàng, chưa thuế";
    $("[data-tong-bo]", hopBo).textContent = b.coDu && cua ? tien(tong) : "";
  }
  // Đóng phần đổi ray, trục thì mọi phụ phí và khoản trừ cũng về không
  function veRayTrucDaGom() {
    for (const k of ["ray", "truc"]) $(`[name="${k}"][value=""]`, hopBo).checked = true;
    $("#chon-ray-truc", hopBo).hidden = true;
  }
  function themBo() {
    const b = dongBo();
    for (const [k, v] of [["rong", b.rong], ["cao", b.cao], ["sl", b.sl]]) {
      const x = $(`[name="${k}"]`, hopBo), sai = !(v > 0) || (k !== "sl" && v > 30);
      if (sai) x.setAttribute("aria-invalid", "true"); else x.removeAttribute("aria-invalid");
    }
    const oSai = $("[aria-invalid]", hopBo);
    if (oSai) { oSai.focus(); return baoTin("Nhập đủ rộng, cao và số bộ."); }
    if (!b.cua) { $('[name="cua"]', hopBo)?.focus(); return baoTin("Chọn một mẫu cửa."); }
    const truoc = nhap.dong.length;
    for (const [s, d] of b.ds) themDong(s, d);
    const moi = nhap.dong.slice(truoc).map((d) => d.id);
    hopBo.close();
    if (laDt()) moGio(); else ve_();
    $(".ds-dong", gio).scrollTop = $(`[data-dong="${truoc}"]`, gio).offsetTop;
    baoTin(`Đã thêm cửa cuốn ${b.cua.ma}${b.ds.length > 1 ? ` và ${b.ds.length - 1} món đi kèm` : ""}.`, "Hoàn tác", () => { nhap.dong = nhap.dong.filter((d) => !moi.includes(d.id)); luuNhap(); ve_(); });
  }

  // ---------- Cột báo giá đang lập ----------
  function o(nhan, khoa, giaTri, i) {
    return `<label class="o"><span>${nhan}</span><input name="${khoa}-${i}" data-o="${khoa}" data-i="${i}" value="${esc(giaTri)}" inputmode="${khoa === "donGia" ? "numeric" : "decimal"}" enterkeyhint="next" autocomplete="off" aria-describedby="phu-${i}"></label>`;
  }
  // Ô chờ: khoảng trống trên tường để lắp cửa, vẽ kèm hai đường kích thước cần đo
  const O_CHO = '<svg class="o-cho" viewBox="0 0 240 150" aria-hidden="true"><path class="cho" d="M2 2h190v112H2z"/><path class="kich" d="M2 132h66M126 132h66M2 126v12M192 126v12M214 2v38M214 76v38M208 2h12M208 114h12"/><text x="97" y="137">Rộng</text><text x="214" y="63">Cao</text></svg>';
  // Khi chưa chọn gì: nhắc cách làm và cho mở nhanh 3 báo giá lưu gần nhất
  function gioTrong() {
    const gan = [...daLuu].sort((a, b) => b.ngay.localeCompare(a.ngay)).slice(0, 3);
    return `<div class="gio-trong">${O_CHO}<h3>Chưa có sản phẩm nào</h3><ol><li>Bấm vào ảnh sản phẩm để thêm vào đây.</li><li>Nhập rộng, cao và số lượng.</li><li>Xem lại rồi tải file PDF gửi khách.</li></ol>
      ${gan.length ? `<h3>Mở lại báo giá đã lưu</h3>${gan.map((q) => `<button type="button" class="mo-lai" data-lam="mo-bg" data-id="${esc(q.id)}"><span>${esc(q.khach || q.dong[0].ten)}</span><span class="phu">${ngayVn(q.ngay)}</span><strong>${tien(tongCua(q))}</strong></button>`).join("")}` : ""}<button type="button" class="nut chinh ngan" data-lam="dong-gio">Chọn sản phẩm</button></div>`;
  }
  // Hình ô cửa vẽ đúng tỉ lệ rộng/cao đang nhập, để nhìn ra ngay khi gõ nhầm hai số
  function hinhO(rong, cao) {
    if (!(rong > 0 && cao > 0)) return '<svg viewBox="0 0 76 76"><path class="cho" d="M6 4h48v50H6z"/></svg>';
    const ty = 50 / Math.max(rong, cao), w = Math.max(5, rong * ty), h = Math.max(5, cao * ty), x = 30 - w / 2, y = 54 - h, p = x + w + 9;
    return `<svg viewBox="0 0 76 76"><rect class="kinh" x="${x}" y="${y}" width="${w}" height="${h}"/><path class="kich" d="M${x} 65h${w}M${x} 61v8M${x + w} 61v8M${p} ${y}v${h}M${p - 4} ${y}h8M${p - 4} 54h8"/></svg>`;
  }
  const tongCua = (q) => T.tinhThue(T.tinhTong(q.dong.map(doiSo)), T.docSo(q.thue) || 0).tongCong;
  function veGio() {
    const rong = !nhap.dong.length, cuon = $(".ds-dong", gio)?.scrollTop || 0;
    gio.innerHTML = `<div class="dau-gio"><button type="button" class="nut-x ngan" data-lam="dong-gio" aria-label="Quay lại chọn sản phẩm">${DAU_LUI}</button><h2>Báo giá đang lập</h2>${rong ? "" : '<button type="button" class="nut-chu" data-lam="lam-moi">Báo giá mới</button>'}</div>
      ${rong ? gioTrong() : ""}<div class="ds-dong"${rong ? " hidden" : ""}>
      <div class="gui"><label class="o khach"><span>Tên khách (nếu có)</span><input name="khach" data-bg="khach" value="${esc(nhap.khach)}" autocomplete="off"></label><label class="o"><span>Ngày báo giá</span><input type="date" name="ngay" data-bg="ngay" value="${esc(nhap.ngay)}" required></label></div>
      ${nhap.dong.map((d, i) => {
        const m2 = d.cachTinh === "m2", sp = sanPham.find((s) => s.id === d.spId);
        return `<section class="dong" data-dong="${i}"><div class="hinh" aria-hidden="true"${m2 ? " data-hinh" : ""}>${m2 ? "" : sp?.anh || sp?.ma ? anhSp(sp) : ""}</div>
        <div class="ten-dong"><strong>${esc(d.ten)}</strong><button type="button" class="nut-x" data-lam="nhan-dong" data-i="${i}" aria-label="Nhân đôi ${esc(d.ten)}" title="Nhân đôi dòng">${DAU_CHEP}</button><button type="button" class="nut-x" data-lam="xoa-dong" data-i="${i}" aria-label="Xóa ${esc(d.ten)}" title="Xóa dòng">${DAU_X}</button></div>
        <div class="ghi-chu"><textarea name="ghiChu-${i}" data-o="ghiChu" data-i="${i}" rows="1" maxlength="400" placeholder="Thêm ghi chú" aria-label="Ghi chú in dưới ${esc(d.ten)}">${esc(d.ghiChu)}</textarea><button type="button" class="nut-chu" data-lam="xoa-ghi-chu" data-i="${i}" aria-label="Xóa ghi chú của ${esc(d.ten)}"${d.ghiChu ? "" : " hidden"}>Xóa</button></div>
        <div class="so-do${m2 ? "" : " theo-bo"}">${m2 ? o("Rộng (m)", "rong", d.rong, i) + o("Cao (m)", "cao", d.cao, i) : ""}${o(m2 ? "Số lượng" : `Số lượng (${esc(d.donVi)})`, "soLuong", d.soLuong, i)}${o(`Đơn giá (đ/${esc(d.donVi)})`, "donGia", d.donGia, i)}</div>
        <div class="ket-qua"><span class="phu" id="phu-${i}" data-phu></span><strong data-tien></strong></div></section>`;
      }).join("")}<button type="button" class="nut ngan them-khac" data-lam="dong-gio">Chọn thêm sản phẩm</button></div>
      <div class="tong"${rong ? " hidden" : ""}>
        <div><span>Cộng tiền hàng</span><span data-hang></span></div>
        <div><label>Thuế GTGT (%)<input class="o-thue" name="thue" data-bg="thue" value="${esc(nhap.thue)}" inputmode="decimal" autocomplete="off"></label><span data-thue></span></div>
        <div class="tong-cong"><strong>Tổng cộng</strong><strong data-tong></strong></div>
        <div class="nhom-nut hai-nut"><button type="button" class="nut chinh" data-lam="xem-pdf">${chuDaiNgan("Xem và tải PDF", "Tạo PDF")}</button><button type="button" class="nut" data-lam="luu">Lưu</button></div>
      </div>`;
    capNhatTien();
    gio.querySelectorAll("textarea").forEach(gianO);
    $(".ds-dong", gio).scrollTop = cuon;
  }

  // Ô ghi chú cao theo số dòng chữ, cho trình duyệt chưa có field-sizing
  function gianO(x) {
    if (CSS.supports("field-sizing", "content")) return;
    x.style.height = "auto"; x.style.height = x.scrollHeight + 2 + "px";
  }

  // m2Tu: đơn giá của sản phẩm chỉ áp dụng cho cửa từ bấy nhiêu m² trở lên
  function nhacNho(d, m2) {
    const tu = sanPham.find((s) => s.id === d.spId)?.m2Tu;
    if (tu && m2 < tu) return `, dưới ${T.dinhDangLuong(tu)} m²: tính lại ray, trục`;
    return m2 < 1 ? ", ô dưới 1 m²: xem lại đơn giá" : "";
  }

  // Chỉ cập nhật các con số, không vẽ lại ô nhập để con trỏ không bị nhảy
  function capNhatTien() {
    const loiO = (el, sai) => el && (sai ? el.setAttribute("aria-invalid", "true") : el.removeAttribute("aria-invalid"));
    nhap.dong.forEach((d, i) => {
      const goc = $(`[data-dong="${i}"]`, gio), s = doiSo(d), k = T.tinhDong(s);
      const lonQua = d.cachTinh === "m2" && (s.rong > 30 || s.cao > 30);
      const phu = $("[data-phu]", goc);
      phu.className = lonQua ? "loi" : "phu";
      phu.textContent = lonQua ? "Tính bằng mét, ví dụ 800 mm thì nhập 0,8."
        : k.loi.length ? `Cần nhập ${k.loi.join(", ")}`
        : k.dienTich != null ? `${so(k.dienTich, 3)} m²${nhacNho(d, s.rong * s.cao)}` : `${T.dinhDangLuong(s.soLuong)} ${d.donVi}`;
      if (d.cachTinh === "m2") $("[data-hinh]", goc).innerHTML = lonQua ? hinhO() : hinhO(s.rong, s.cao);
      $("[data-tien]", goc).textContent = k.loi.length ? "" : tien(k.thanhTien);
      const sai = { rong: "rộng", cao: "cao", soLuong: "số lượng", donGia: "đơn giá" };
      for (const kh in sai) loiO($(`[data-o="${kh}"]`, goc), (hienLoi && k.loi.includes(sai[kh])) || (lonQua && s[kh] > 30 && (kh === "rong" || kh === "cao")));
    });
    main.querySelectorAll("[data-tong-sl]").forEach((x) => (x.textContent = tongSl(x.dataset.tongSl)));
    const t = thueSo(), hang = T.tinhTong(nhap.dong.map(doiSo)), kq = T.tinhThue(hang, t || 0);
    loiO($('[data-bg="thue"]', gio), Number.isNaN(t));
    $("[data-hang]", gio).textContent = tien(kq.tienHang);
    $("[data-thue]", gio).textContent = tien(kq.tienThue);
    $("[data-tong]", gio).textContent = tien(kq.tongCong);
    // Thanh tổng tiền ở đáy màn hình điện thoại
    const thanh = $("#thanh-duoi");
    thanh.hidden = !nhap.dong.length;
    $("strong", thanh).textContent = tien(kq.tongCong);
  }

  // Trả về báo giá đã đổi sang số, hoặc null sau khi đưa con trỏ tới ô sai đầu tiên
  function kiemTra() {
    hienLoi = true;
    capNhatTien();
    const oSai = $('[aria-invalid="true"]', gio) || (!nhap.ngay && $('[data-bg="ngay"]', gio));
    if (oSai) {
      oSai.focus();
      baoTin("Còn ô chưa đúng. Sửa các ô viền đỏ rồi bấm lại.");
      return null;
    }
    return { ...nhap, khach: nhap.khach.trim(), thue: thueSo(), dong: nhap.dong.map(doiSo) };
  }

  function themDong(sp, kichThuoc = {}) {
    nhap.dong.push({ id: maMoi(), spId: sp.id, ten: sp.ten, cachTinh: sp.cachTinh, donVi: sp.donVi, rong: "", cao: "", soLuong: "1", donGia: sp.donGia == null ? "" : sp.donGia.toLocaleString("vi-VN"), ghiChu: sp.ghiChu || "", ...kichThuoc });
    hienLoi = false;
    luuNhap();
  }

  function xoaDong(i) {
    const [d] = nhap.dong.splice(i, 1);
    luuNhap(); ve_();
    const co = d.cachTinh === "m2" && d.rong && d.cao ? ` cỡ ${d.rong} × ${d.cao} m` : "";
    baoTin(`Đã bỏ ${d.ten.length > 40 ? d.ten.slice(0, 38).trim() + "…" : d.ten}${co}.`, "Hoàn tác", () => { nhap.dong.splice(i, 0, d); luuNhap(); ve_(); });
  }
  // Nút cộng, trừ trên ảnh: đổi số lượng của dòng thêm sau cùng, trừ hết thì bỏ dòng đó
  function doiSl(spId, buoc) {
    const i = nhap.dong.findLastIndex((d) => d.spId === spId);
    if (i < 0) return;
    const moi = Math.round(((T.docSo(nhap.dong[i].soLuong) || 0) + buoc) * 1000) / 1000;
    if (moi <= 0) {
      xoaDong(i);
      const the = $(`[data-lam="them"][data-id="${CSS.escape(spId)}"]`, main);
      return (the?.parentNode.querySelector(`[data-buoc="${buoc}"]`) || the)?.focus({ preventScroll: true });
    }
    nhap.dong[i].soLuong = T.dinhDangLuong(moi);
    const dong = $(`[data-dong="${i}"]`, gio), ds = $(".ds-dong", gio);
    $('[data-o="soLuong"]', dong).value = nhap.dong[i].soLuong;
    capNhatTien(); luuNhap();
    // Cho thấy dòng nào vừa đổi
    if (dong.offsetTop < ds.scrollTop || dong.offsetTop + dong.offsetHeight > ds.scrollTop + ds.clientHeight) ds.scrollTop = dong.offsetTop;
    dong.classList.remove("vua-doi"); void dong.offsetWidth; dong.classList.add("vua-doi");
  }

  // ---------- PDF ----------
  let thuVien;
  const napThuVien = () => (thuVien ??= ["lib/pdfmake.min.js", "lib/font-pdf.js"].reduce((p, src) => p.then(() => new Promise((ok, loi) => {
    if (src.includes("pdfmake") && window.pdfMake) return ok();
    if (src.includes("font") && typeof FONT_PDF !== "undefined") return ok();
    const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { thuVien = null; loi(new Error(src)); }; document.head.append(s);
  })), Promise.resolve()));

  const khongDau = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
  async function xemPdf(nut) {
    const bg = kiemTra();
    if (!bg) return;
    nut.setAttribute("aria-busy", "true"); nut.textContent = "Đang tạo PDF…";
    try {
      await napThuVien();
      const blob = await XuatPdf.tao(bg, cuaHang), url = URL.createObjectURL(blob);
      const ten = ["Bao-gia", khongDau(bg.khach), bg.ngay].filter(Boolean).join("-") + ".pdf";
      // Điện thoại: Android không xem được PDF trong trang, iPhone chỉ hiện trang đầu, nên cho gửi, tải hoặc mở riêng
      const tep = new File([blob], ten, { type: "application/pdf" }), guiDuoc = !!navigator.canShare?.({ files: [tep] });
      if (laDt()) {
        hopPdf.className = "";
        hopPdf.innerHTML = `<div class="dau-hop"><h2>Báo giá đã sẵn sàng</h2><button type="button" class="nut-x" data-lam="dong-hop" aria-label="Đóng">${DAU_X}</button></div><div class="than-hop"><p>${bg.khach ? `${esc(bg.khach)}<br>` : ""}<strong class="dien-tich">${tien(tongCua(nhap))}</strong></p>${guiDuoc ? '<button type="button" class="nut chinh" data-gui>Gửi cho khách</button>' : ""}<a class="nut${guiDuoc ? "" : " chinh"}" href="${url}" download="${esc(ten)}">Tải file PDF</a><a class="nut" href="${url}" target="_blank" rel="noopener">Mở xem thử</a></div>`;
        if (guiDuoc) $("[data-gui]", hopPdf).onclick = () => navigator.share({ files: [tep], text: LOI_NHAN }).catch((e) => { if (e.name !== "AbortError") baoTin("Không mở được mục gửi. Hãy tải file rồi gửi."); });
      } else hopPdf.className = "rong", hopPdf.innerHTML = `<div class="dau-hop"><h2>Xem trước báo giá</h2><div class="nhom-nut"><a class="nut chinh" href="${url}" download="${esc(ten)}">Tải file PDF</a><button type="button" class="nut-x" data-lam="dong-hop" aria-label="Đóng">${DAU_X}</button></div></div><iframe src="${url}" title="Báo giá dạng PDF"></iframe>`;
      hopPdf.onclose = () => { hopPdf.innerHTML = ""; setTimeout(() => URL.revokeObjectURL(url), 60000); };
      hopPdf.showModal();
    } catch (e) {
      console.error(e);
      baoTin("Không tạo được file PDF. Tải lại trang rồi thử lại.");
    }
    nut.removeAttribute("aria-busy"); nut.innerHTML = chuDaiNgan("Xem và tải PDF", "Tạo PDF");
  }

  // ---------- Màn hình: quản lý sản phẩm ----------
  const chuaGia = () => { const n = sanPham.filter((s) => s.donGia == null).length; return n ? `${n} sản phẩm chưa có giá.` : "Tất cả sản phẩm đã có giá."; };
  // Xếp theo nhóm, giữ thứ tự nhóm của các nút lọc
  function nhomHang() {
    const ds = dangLoc(), ten = [...new Set([...NHOM_SAN_PHAM, ...ds.map((s) => s.nhom)])];
    return ten.map((n) => [n, ds.filter((s) => s.nhom === n)]).filter(([, x]) => x.length);
  }
  const dongGia = (s, i) => `<li><span class="anh">${anhSp(s, i)}</span><span class="ten">${esc(s.ten)}</span><label class="o-gia"><input name="gia-${esc(s.id)}" data-gia="${esc(s.id)}" value="${s.donGia == null ? "" : s.donGia.toLocaleString("vi-VN")}" inputmode="numeric" enterkeyhint="next" autocomplete="off" placeholder="Chưa có giá" aria-label="Đơn giá ${esc(s.ten)}"><span>đ/${esc(s.donVi)}</span></label><button type="button" class="nut nhe" data-lam="sua-sp" data-id="${esc(s.id)}" aria-label="Sửa tên, ảnh ${esc(s.ten)}">${chuDaiNgan("Sửa tên, ảnh", "Sửa")}</button></li>`;
  function manSanPham() {
    return `<div class="dau-muc"><div><h1>Sản phẩm và đơn giá</h1><p class="phu"><span data-chua-gia>${chuaGia()}</span> ${chuDaiNgan("Gõ giá vào ô rồi nhấn Enter để sang sản phẩm tiếp theo.", "Gõ giá vào ô, web tự lưu.")}</p></div><button type="button" class="nut chinh" data-lam="sua-sp" data-id="">Thêm sản phẩm</button></div>${nutLoc()}
      ${nhomHang().map(([ten, ds]) => `<section class="nhom-gia">${nhom === "Tất cả" ? `<h2>${esc(ten)}</h2>` : ""}<ul class="bang-gia">${ds.map(dongGia).join("")}</ul></section>`).join("")}${sanPham.length ? "" : "<p>Chưa có sản phẩm nào. Bấm “Thêm sản phẩm” để bắt đầu.</p>"}`;
  }
  async function luuGia(sp, gia) {
    sp.donGia = Number.isNaN(gia) ? null : gia;
    const o1 = $("[data-chua-gia]", main);
    if (o1) o1.textContent = chuaGia();
    return ghi("sanPham", sanPham);
  }

  let anhMoi; // undefined = giữ ảnh cũ
  function moHopSp(id) {
    const s = sanPham.find((x) => x.id === id) || { nhom: nhom === "Tất cả" ? NHOM_SAN_PHAM[0] : nhom, ten: "", cachTinh: "m2", donVi: "m²", donGia: null, anh: "" };
    anhMoi = undefined;
    hopSp.innerHTML = `<form method="dialog" data-id="${esc(id)}"><div class="dau-hop"><h2 id="tieu-de-hop">${id ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h2><button type="button" class="nut-x" data-lam="dong-hop" aria-label="Đóng">${DAU_X}</button></div>
      <div class="than-hop">
        <label class="o"><span>Tên in trên báo giá</span><textarea name="ten" required maxlength="300">${esc(s.ten)}</textarea></label>
        <label class="o"><span>Ghi chú tự hiện trong báo giá (nếu có)</span><textarea name="ghiChu" maxlength="400">${esc(s.ghiChu)}</textarea></label>
        <div class="hang-o"><label class="o" style="flex:1 1 180px"><span>Nhóm</span><datalist id="ds-dv"><option value="bộ"><option value="cái"><option value="mét dài"></datalist><input name="nhom" list="ds-nhom" value="${esc(s.nhom)}" required autocomplete="off"><datalist id="ds-nhom">${NHOM_SAN_PHAM.map((n) => `<option value="${n}">`).join("")}</datalist></label>
          <label class="o" style="flex:1 1 180px"><span>Cách tính tiền</span><select name="cachTinh"><option value="m2"${s.cachTinh === "m2" ? " selected" : ""}>Theo m² (rộng × cao)</option><option value="donvi"${s.cachTinh === "m2" ? "" : " selected"}>Theo bộ, cái, mét dài…</option></select></label></div>
        <div class="hang-o"><label class="o" style="flex:1 1 180px"><span>Đơn giá (đ)</span><input name="donGia" inputmode="numeric" value="${s.donGia == null ? "" : s.donGia.toLocaleString("vi-VN")}" autocomplete="off"></label>
          <label class="o" style="flex:1 1 180px" data-dv${s.cachTinh === "m2" ? " hidden" : ""}><span>Đơn vị</span><input name="donVi" list="ds-dv" value="${esc(s.cachTinh === "m2" ? "bộ" : s.donVi)}" autocomplete="off"></label></div>
        <div class="hang-o" style="align-items:center"><img class="xem-anh" src="${esc(s.anh)}" alt="Ảnh đang dùng" width="120" height="90"${s.anh ? "" : " hidden"}><label class="nut nut-tep">${s.anh ? "Đổi ảnh" : "Chọn ảnh"}<input type="file" name="tep" accept="image/jpeg,image/png,image/webp"></label><span class="phu">Ảnh JPG, PNG hoặc WebP</span></div>
      </div><div class="chan-hop">${id ? '<button type="button" class="nut xoa" data-lam="xoa-sp">Xóa sản phẩm</button>' : "<span></span>"}<button class="nut chinh">Lưu sản phẩm</button></div></form>`;
    hopSp.showModal();
  }

  // Thu nhỏ ảnh trước khi lưu để dữ liệu và file sao lưu không quá nặng
  async function thuNho(tep) {
    const anh = await createImageBitmap(tep), ty = Math.min(1, 960 / Math.max(anh.width, anh.height));
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(anh.width * ty), height: Math.round(anh.height * ty) });
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(anh, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.84);
  }

  function luuSp(form) {
    const f = new FormData(form), ten = f.get("ten").trim(), nh = f.get("nhom").trim(), m2 = f.get("cachTinh") === "m2";
    if (!ten || !nh) return baoTin("Cần nhập tên và nhóm sản phẩm.");
    const gia = T.docTien(f.get("donGia")), cu = sanPham.find((s) => s.id === form.dataset.id);
    const moi = { id: cu?.id || maMoi(), ten, nhom: nh, cachTinh: m2 ? "m2" : "donvi", donVi: m2 ? "m²" : f.get("donVi").trim() || "bộ", donGia: Number.isNaN(gia) ? null : gia, anh: anhMoi ?? cu?.anh ?? "", ghiChu: f.get("ghiChu").trim() };
    if (cu) Object.assign(cu, moi); else sanPham.push(moi);
    ghi("sanPham", sanPham).then((ok) => ok && baoTin("Đã lưu sản phẩm. Báo giá đang lập giữ nguyên giá cũ."));
    hopSp.close(); ve_();
  }

  // ---------- Màn hình: bản vẽ ----------
  function manBanVe() {
    const ds = sanPham.filter((s) => s.cachTinh === "m2");
    if (!ds.some((s) => s.id === ve.sp)) ve.sp = ds[0]?.id || "";
    const chon = `<label class="nut nut-tep">${ve.url ? "Đổi bản vẽ" : "Chọn ảnh hoặc PDF"}<input type="file" data-ve-tep accept="image/*,application/pdf"></label>`;
    const chup = '<label class="nut nut-tep chinh ngan">Chụp bản vẽ<input type="file" data-ve-tep accept="image/*" capture="environment"></label>';
    return `<div class="dau-muc"><div><h1>Nhập kích thước từ bản vẽ</h1><p class="phu">Web chưa tự đọc số trên bản vẽ. Bạn nhìn bản vẽ và gõ kích thước, web tính m².</p></div>${ve.url ? chon : ""}</div>
      ${ve.url ? `<div class="ban-ve"><div class="man-ve${ve.to ? " to" : ""}">${ve.pdf && laDt() ? `<a class="nut" href="${ve.url}" target="_blank" rel="noopener">Mở file PDF bản vẽ</a>` : ve.pdf ? `<iframe src="${ve.url}" title="Bản vẽ ${esc(ve.ten)}"></iframe>` : `<button type="button" class="phong" data-lam="phong" aria-label="Phóng to hoặc thu nhỏ bản vẽ"><img src="${ve.url}" alt="Bản vẽ ${esc(ve.ten)}"></button>`}</div>
        <form class="nhap-ve" data-form="ban-ve"><label class="o"><span>Sản phẩm</span><select name="sp" data-ve="sp">${ds.map((s) => `<option value="${esc(s.id)}"${s.id === ve.sp ? " selected" : ""}>${esc(s.ten)}</option>`).join("")}</select></label>
          <label class="o"><span>Đơn vị ghi trên bản vẽ</span><select name="donVi" data-ve="donVi">${["mm", "cm", "m"].map((d) => `<option${d === ve.donVi ? " selected" : ""}>${d}</option>`).join("")}</select></label>
          <div class="hang-o">${[["Rộng", "rong"], ["Cao", "cao"], ["Số lượng", "sl"]].map(([n, k]) => `<label class="o"><span>${n}</span><input name="${k}" data-ve="${k}" value="${esc(ve[k])}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div>
          <div class="kq-ve"><div class="hinh" data-hinh-ve aria-hidden="true"></div><div><span class="phu">Diện tích</span><div class="dien-tich" data-dt></div><span class="phu" data-dt-phu></span></div></div>
          <button class="nut chinh">Thêm vào báo giá</button><a class="lien-ket" href="${laDt() ? "#bao-gia" : "#chon"}">Xem báo giá đang lập (<span data-dem>${nhap.dong.length}</span>)</a></form></div>`
        : `<div class="tha to" data-tha><span><strong>${chuDaiNgan("Thả ảnh hoặc file PDF bản vẽ vào đây", "Chụp hoặc chọn bản vẽ")}</strong><br><span class="phu">Bản vẽ chỉ mở trên máy này, không gửi đi đâu.</span></span>${chup}${chon}</div>`}`;
  }
  const HE_SO = { mm: 1000, cm: 100, m: 1 };
  function kichThuocVe() {
    const doi = (x) => Math.round((T.docSo(x) / HE_SO[ve.donVi]) * 1000) / 1000;
    return { rong: doi(ve.rong), cao: doi(ve.cao), soLuong: T.docSo(ve.sl) };
  }
  function capNhatVe() {
    const o1 = $("[data-dt]", main);
    if (!o1) return;
    const k = kichThuocVe(), r = T.tinhDong({ cachTinh: "m2", donGia: 0, ...k });
    $("[data-hinh-ve]", main).innerHTML = hinhO(k.rong, k.cao);
    o1.textContent = r.loi.length ? "–" : so(r.dienTich, 3) + " m²";
    $("[data-dt-phu]", main).textContent = r.loi.length ? "" : k.rong > 30 || k.cao > 30 ? "Kích thước lớn bất thường, kiểm tra lại đơn vị." : `${so(k.rong, 3)} m × ${so(k.cao, 3)} m × ${T.dinhDangLuong(k.soLuong)}`;
  }
  function nhanBanVe(tep) {
    if (!tep) return;
    const pdf = tep.type === "application/pdf";
    if (!pdf && !tep.type.startsWith("image/")) return baoTin("Chỉ mở được file ảnh hoặc PDF. File CAD cần xuất ra PDF trước.");
    if (ve.url) URL.revokeObjectURL(ve.url);
    Object.assign(ve, { url: URL.createObjectURL(tep), pdf, ten: tep.name, to: false, rong: "", cao: "", sl: "1" });
    if (location.hash === "#ban-ve") ve_(); else location.hash = "#ban-ve";
  }

  // ---------- Màn hình: đã lưu ----------
  function manDaLuu() {
    return `<div class="dau-muc"><h1>Báo giá đã lưu</h1></div>${daLuu.length ? `<table class="bang"><thead><tr><th scope="col">Ngày</th><th scope="col">Nội dung</th><th scope="col" class="so">Tổng cộng</th><th scope="col"><span hidden>Thao tác</span></th></tr></thead><tbody>${[...daLuu].sort((a, b) => b.ngay.localeCompare(a.ngay)).map((q) => {
      return `<tr><td>${ngayVn(q.ngay)}</td><td>${q.khach ? `<strong>${esc(q.khach)}</strong><br>` : ""}${esc(q.dong[0].ten)}${q.dong.length > 1 ? ` <span class="phu">và ${q.dong.length - 1} mục khác</span>` : ""}</td><td class="so"><strong>${tien(tongCua(q))}</strong></td><td><div class="nhom-nut" style="justify-content:flex-end;flex-wrap:nowrap"><button type="button" class="nut" data-lam="mo-bg" data-id="${esc(q.id)}">Mở</button><button type="button" class="nut" data-lam="chep-bg" data-id="${esc(q.id)}">Tạo bản sao</button><button type="button" class="nut-x" data-lam="xoa-bg" data-id="${esc(q.id)}" aria-label="Xóa báo giá">${DAU_X}</button></div></td></tr>`;
    }).join("")}</tbody></table>` : '<div class="trong"><p>Chưa có báo giá nào. Lập báo giá rồi bấm “Lưu” để xem lại ở đây.</p><a class="nut chinh" href="#chon">Lập báo giá</a></div>'}`;
  }

  // ---------- Màn hình: cửa hàng ----------
  function manCuaHang() {
    const NHOM = [
      ["Đầu báo giá", [["ten", "Tên doanh nghiệp ở đầu báo giá"], ["tenGoi", "Tên trong câu gửi khách"], ["diaChi", "Địa chỉ", "ca"], ["dienThoai", "Số điện thoại"], ["noiLap", "Nơi lập báo giá"]]],
      ["Nhận chuyển khoản", [["taiKhoan", "Số tài khoản và ngân hàng"], ["chuTaiKhoan", "Chủ tài khoản"]]],
      ["Giá và thuế", [["baoGom", "Giá đã bao gồm"], ["thue", "Thuế GTGT mặc định (%)"]]],
    ];
    const kieu = { dienThoai: ' type="tel"', thue: ' inputmode="decimal"', taiKhoan: ' spellcheck="false"' };
    return `<div class="dau-muc"><h1>Thông tin cửa hàng</h1></div><div class="hai-cot"><form class="phieu" data-form="cua-hang">${NHOM.map(([ten, ds]) => `<fieldset><legend>${ten}</legend>${ds.map(([k, n, ca]) => `<label class="o${ca ? " ca" : ""}"><span>${n}</span><input name="${k}" value="${esc(cuaHang[k])}" autocomplete="off"${kieu[k] || ""}></label>`).join("")}</fieldset>`).join("")}<div><button class="nut chinh">Lưu thông tin</button></div></form><div>
      <section class="khoi"><h2>Sao lưu dữ liệu</h2><p>Sản phẩm, giá và báo giá chỉ nằm trong trình duyệt của máy này. Tải file sao lưu để giữ an toàn hoặc chép sang máy khác.</p><div class="nhom-nut"><button type="button" class="nut" data-lam="sao-luu">Tải file sao lưu</button><label class="nut nut-tep">Mở file sao lưu<input type="file" data-khoi-phuc accept="application/json,.json"></label></div></section></div></div>`;
  }

  function saoLuu() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ phienBan: 1, sanPham, cuaHang, daLuu, daNap: DA_NAP })], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: `Sao-luu-bao-gia-${homNay()}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  const dongDung = (x) => x && typeof x.ten === "string" && ["m2", "donvi"].includes(x.cachTinh);
  const spDung = (s) => dongDung(s) && (s.donGia === null || Number.isFinite(s.donGia)) && (!s.anh || /^(data:image\/|assets\/)/.test(s.anh));
  // Dữ liệu cũ chưa có các món mặc định mới thì thêm vào; món người dùng đã xóa thì không thêm lại
  const DA_NAP = [...new Set([...DA_NAP_BAN_DAU, ...SAN_PHAM_MAC_DINH.map((s) => s.id)])];
  function boSung(ds, daNap) {
    const co = new Set([...(Array.isArray(daNap) ? daNap : DA_NAP_BAN_DAU), ...ds.map((s) => s.id)]), them = SAN_PHAM_MAC_DINH.filter((s) => !co.has(s.id));
    // Món "Cửa cuốn" chung chung, chưa có giá, đã được thay bằng bảng chọn cả bộ
    return [...ds.filter((s) => !(s.id === "cua-cuon" && s.donGia == null)), ...structuredClone(them)];
  }
  async function khoiPhuc(tep) {
    let d;
    try { d = JSON.parse(await tep.text()); } catch { /* báo lỗi bên dưới */ }
    const dung = d?.phienBan === 1 && Array.isArray(d.sanPham) && d.sanPham.every(spDung)
      && Array.isArray(d.daLuu) && d.daLuu.every((q) => /^\d{4}-\d\d-\d\d$/.test(q?.ngay) && q.dong?.length && q.dong.every(dongDung)) && d.cuaHang && typeof d.cuaHang === "object";
    if (!dung) return baoTin("File này không phải file sao lưu của web báo giá.");
    if (!confirm(`Thay toàn bộ dữ liệu trên máy này bằng file sao lưu (${d.sanPham.length} sản phẩm, ${d.daLuu.length} báo giá)?`)) return;
    sanPham = boSung(d.sanPham, d.daNap); daLuu = d.daLuu; cuaHang = { ...CUA_HANG_MAC_DINH, ...d.cuaHang };
    const kq = await Promise.all([ghi("sanPham", sanPham), ghi("daLuu", daLuu), ghi("cuaHang", cuaHang)]);
    if (kq.every(Boolean)) baoTin("Đã khôi phục dữ liệu từ file sao lưu.");
    ve_();
  }

  // ---------- Vẽ màn hình theo địa chỉ ----------
  const MAN = { chon: manChon, "bao-gia": manChon, "san-pham": manSanPham, "ban-ve": manBanVe, "da-luu": manDaLuu, "cua-hang": manCuaHang };
  function ve_() {
    // Địa chỉ dạng #chon/Cửa cuốn: phần sau dấu / là nhóm đang lọc
    const [trang, loc = ""] = location.hash.slice(1).split("/"), dich = MAN[trang] ? trang : "chon", ma = dich === "bao-gia" ? "chon" : dich;
    document.body.classList.toggle("mo-gio", dich === "bao-gia");
    if (dich !== "bao-gia") try { nhom = decodeURIComponent(loc) || "Tất cả"; } catch { nhom = "Tất cả"; }
    document.querySelectorAll("nav a").forEach((a) => (a.hash === "#" + ma ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    main.innerHTML = MAN[ma]();
    gio.hidden = ma !== "chon";
    $(".khung").classList.toggle("mot-cot", ma !== "chon");
    document.body.classList.toggle("man-chon", ma === "chon");
    if (ma === "chon") veGio(); else $("#thanh-duoi").hidden = true;
    if (ma === "ban-ve") capNhatVe();
  }
  const canGiu = () => nhap.dong.length && JSON.stringify(daLuu.find((q) => q.id === nhap.id)) !== JSON.stringify(nhap);
  function moBaoGia(bg) {
    if (canGiu() && !confirm("Báo giá đang lập chưa lưu. Bỏ báo giá đó?")) return false;
    nhap = bg; hienLoi = false; luuNhap(); return true;
  }

  // ---------- Sự kiện ----------
  const LAM = {
    loc: (b) => {
      const n = b.dataset.nhom, trang = location.hash.slice(1).split("/")[0] || "chon";
      history.replaceState(null, "", "#" + trang + (n === "Tất cả" ? "" : "/" + encodeURIComponent(n))); ve_(); document.querySelector('.loc [aria-pressed="true"]')?.focus(); },
    them: (b) => {
      const sp = sanPham.find((s) => s.id === b.dataset.id);
      let i = nhap.dong.findLastIndex((d) => d.spId === sp.id);
      const cu = nhap.dong[i];
      // Bộ, cái: bấm lại là tăng số lượng. Cửa: thêm dòng cho cỡ khác, trừ khi dòng trước còn chưa nhập cỡ
      if (cu && cu.cachTinh !== "m2") return doiSl(sp.id, 1);
      const choNhap = cu && !cu.rong && !cu.cao;
      if (!choNhap) { themDong(sp); ve_(); i = nhap.dong.length - 1; }
      const dong = $(`[data-dong="${i}"]`, gio);
      if (laDt()) return sp.cachTinh === "m2" ? moGio(i) : undefined; // cửa: sang nhập cỡ luôn, phụ kiện: ở lại chọn tiếp
      $(".ds-dong", gio).scrollTop = dong.offsetTop;
      $("input", dong).focus({ preventScroll: true });
    },
    "xoa-dong": (b) => xoaDong(+b.dataset.i),
    "doi-sl": (b) => doiSl(b.dataset.sp, +b.dataset.buoc),
    "xoa-ghi-chu": (b) => {
      const d = nhap.dong[b.dataset.i], cu = d.ghiChu, dat = (x) => { d.ghiChu = x; luuNhap(); veGio(); };
      dat(""); $(`textarea[data-i="${b.dataset.i}"]`, gio).focus({ preventScroll: true });
      baoTin("Đã xóa ghi chú.", "Hoàn tác", () => dat(cu));
    },
    "nhan-dong": (b) => {
      const i = +b.dataset.i;
      nhap.dong.splice(i + 1, 0, { ...nhap.dong[i], id: maMoi() });
      luuNhap(); ve_(); $(`[data-dong="${i + 1}"] input`, gio).select();
    },
    "toi-gio": () => moGio(),
    "dong-gio": () => { if (history.state?.gio) history.back(); else location.hash = "#chon"; },
    "lam-moi": () => { if (moBaoGia(baoGiaMoi())) ve_(); },
    luu: async () => {
      if (!kiemTra()) return;
      const i = daLuu.findIndex((q) => q.id === nhap.id), ban = structuredClone(nhap);
      if (i < 0) daLuu.push(ban); else daLuu[i] = ban;
      if (await ghi("daLuu", daLuu)) baoTin("Đã lưu báo giá.");
    },
    "xem-pdf": (b) => xemPdf(b),
    "mo-bo": () => moBo(),
    "doi-ray-truc": () => {
      const o1 = $("#chon-ray-truc", hopBo);
      if (o1.hidden) o1.hidden = false; else veRayTrucDaGom();
      capNhatBo(); $("[data-ray-truc]", hopBo).scrollIntoView({ block: "nearest" });
    },
    "dong-hop": (b) => b.closest("dialog").close(),
    "sua-sp": (b) => moHopSp(b.dataset.id),
    "xoa-sp": () => {
      const i = sanPham.findIndex((s) => s.id === $("form", hopSp).dataset.id), [s] = sanPham.splice(i, 1);
      ghi("sanPham", sanPham); hopSp.close(); ve_();
      baoTin("Đã xóa sản phẩm.", "Hoàn tác", () => { sanPham.splice(i, 0, s); ghi("sanPham", sanPham); ve_(); });
    },
    "mo-ban-ve": () => (location.hash = "#ban-ve"),
    phong: () => { ve.to = !ve.to; $(".man-ve").classList.toggle("to", ve.to); },
    "mo-bg": (b) => { if (moBaoGia(structuredClone(daLuu.find((q) => q.id === b.dataset.id)))) { if (laDt()) location.hash = "#bao-gia"; else if (gio.hidden) location.hash = "#chon"; else ve_(); } },
    "chep-bg": (b) => { if (moBaoGia({ ...structuredClone(daLuu.find((q) => q.id === b.dataset.id)), id: maMoi(), ngay: homNay() })) location.hash = laDt() ? "#bao-gia" : "#chon"; },
    "xoa-bg": (b) => {
      const i = daLuu.findIndex((q) => q.id === b.dataset.id), [q] = daLuu.splice(i, 1);
      ghi("daLuu", daLuu); ve_();
      baoTin("Đã xóa báo giá.", "Hoàn tác", () => { daLuu.splice(i, 0, q); ghi("daLuu", daLuu); ve_(); });
    },
    "sao-luu": saoLuu,
  };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-lam]"); if (b) LAM[b.dataset.lam]?.(b); });

  // Chia nhóm 3 số ngay khi gõ tiền: 3050000 thành 3.050.000. Con trỏ giữ chỗ theo số chữ số nằm sau nó
  function chiaNhom(o1, xoaLui) {
    const sau = o1.value.slice(o1.selectionStart).replace(/\D/g, "").length, n = T.docTien(o1.value.replace(/\D/g, "").slice(0, 13));
    const chu = Number.isNaN(n) ? "" : n.toLocaleString("vi-VN");
    if (chu === o1.value) return;
    let vt = chu.length;
    for (let d = 0; vt > 0 && d < sau; ) if (chu[--vt] !== ".") d++;
    if (xoaLui && chu[vt - 1] === ".") vt--; // để lần xóa sau ăn vào chữ số, không kẹt ở dấu chấm
    o1.value = chu;
    o1.setSelectionRange(vt, vt);
  }
  document.addEventListener("input", (e) => {
    if (e.target.matches('[data-o="donGia"],[data-gia],[name="donGia"]')) {
      chiaNhom(e.target, e.inputType === "deleteContentBackward");
      e.target.dataset.choBao = "1";
      // Bảng giá: lưu ngay từng lần gõ, đóng trang đột ngột cũng không mất
      const sp = sanPham.find((s) => s.id === e.target.dataset.gia);
      if (sp) luuGia(sp, T.docTien(e.target.value));
    }
    if (hopBo.contains(e.target)) { if (e.target.name === "cua") veRayTrucDaGom(); e.target.removeAttribute("aria-invalid"); return capNhatBo(); }
    const { o: khoa, i, bg, ve: v } = e.target.dataset;
    if (khoa === "ghiChu") { nhap.dong[i].ghiChu = e.target.value; e.target.nextElementSibling.hidden = !e.target.value; gianO(e.target); luuNhap(); }
    else if (khoa) { nhap.dong[i][khoa] = e.target.value; capNhatTien(); luuNhap(); }
    else if (bg) { nhap[bg] = e.target.value; capNhatTien(); luuNhap(); }
    else if (v) { ve[v] = e.target.value; capNhatVe(); }
  });
  // Enter: sang ô kế tiếp, hết ô thì tới nút xem PDF
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (e.key === "Enter" && t.matches?.("#hop-bo .co-bo input")) {
      e.preventDefault();
      const ds = [...hopBo.querySelectorAll(".co-bo input")], sau = ds[ds.indexOf(t) + 1];
      if (sau) { sau.focus(); sau.select(); } else ($('[name="cua"]:checked', hopBo) || $('[name="cua"]', hopBo))?.focus();
      return;
    }
    if (e.key !== "Enter" || e.isComposing || t.matches?.("textarea") || !(t.dataset?.o || t.dataset?.gia)) return;
    e.preventDefault();
    const ds = [...document.querySelectorAll(t.dataset.o ? "#gio input[data-o]" : "[data-gia]")], sau = ds[ds.indexOf(t) + 1];
    if (sau) { sau.focus(); sau.select(); } else if (t.dataset.o) $('[data-lam="xem-pdf"]', gio).focus(); else t.blur();
  });
  // Web tự sửa số trong ô nên có trình duyệt không báo "change" khi rời ô: tự báo thay
  document.addEventListener("focusout", (e) => { if (e.target.dataset?.choBao) e.target.dispatchEvent(new Event("change", { bubbles: true })); });
  document.addEventListener("change", async (e) => {
    const t = e.target;
    delete t.dataset.choBao;
    if ("veTep" in t.dataset) nhanBanVe(t.files[0]);
    else if ("khoiPhuc" in t.dataset) { if (t.files[0]) await khoiPhuc(t.files[0]); t.value = ""; }
    else if (t.name === "cachTinh") $("[data-dv]", hopSp).hidden = t.value === "m2";
    else if (t.name === "tep" && t.files[0]) {
      try { anhMoi = await thuNho(t.files[0]); const a = $(".xem-anh", hopSp); a.src = anhMoi; a.hidden = false; }
      catch { t.value = ""; baoTin("Không mở được ảnh này. Hãy dùng ảnh JPG, PNG hoặc WebP."); }
    } else if (t.dataset.o === "donGia") {
      const n = T.docTien(t.value), d = nhap.dong[t.dataset.i], sp = sanPham.find((s) => s.id === d.spId);
      if (Number.isNaN(n)) return;
      d.donGia = t.value = n.toLocaleString("vi-VN"); luuNhap();
      if (sp && sp.donGia == null && n > 0) baoTin(`Lưu giá ${tien(n)}/${sp.donVi} cho lần sau?`, "Lưu giá", async () => { if (await luuGia(sp, n)) { ve_(); baoTin("Đã lưu vào bảng giá."); } });
    } else if (t.dataset.o === "rong" || t.dataset.o === "cao") {
      // Gõ theo mm (từ 1000 trở lên) thì tự đổi sang mét
      const n = T.docSo(t.value);
      if (!(n >= 1000 && n <= 30000)) return;
      const cu = t.value.trim();
      nhap.dong[t.dataset.i][t.dataset.o] = t.value = String(Math.round(n) / 1000).replace(".", ",");
      capNhatTien(); luuNhap(); baoTin(`Đã đổi ${cu} mm thành ${t.value} m.`);
    } else if (t.dataset.gia) {
      const n = T.docTien(t.value), sp = sanPham.find((s) => s.id === t.dataset.gia);
      t.value = Number.isNaN(n) ? "" : n.toLocaleString("vi-VN");
      if (await luuGia(sp, n)) baoTin(Number.isNaN(n) ? "Đã bỏ giá." : `Đã lưu giá ${tien(n)}/${sp.donVi}.`);
    }
  });
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.closest("#hop-san-pham")) return luuSp(f);
    if (f.dataset.form === "bo") return themBo();
    if (f.dataset.form === "cua-hang") {
      const moi = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
      if (moi.thue && !(T.docSo(moi.thue) <= 100)) return baoTin("Thuế phải là số từ 0 đến 100.");
      cuaHang = { ...cuaHang, ...moi };
      if (!nhap.dong.length) { nhap.thue = cuaHang.thue; luuNhap(); }
      ghi("cuaHang", cuaHang).then((ok) => ok && baoTin("Đã lưu thông tin cửa hàng."));
    }
    if (f.dataset.form === "ban-ve") {
      const k = kichThuocVe(), r = T.tinhDong({ cachTinh: "m2", donGia: 0, ...k }), sp = sanPham.find((s) => s.id === ve.sp);
      if (r.loi.length || !sp) { baoTin(sp ? `Cần nhập ${r.loi.join(", ")}.` : "Chưa có sản phẩm nào tính theo m²."); return; }
      const chu = (n) => String(n).replace(".", ",");
      themDong(sp, { rong: chu(k.rong), cao: chu(k.cao), soLuong: chu(k.soLuong) });
      Object.assign(ve, { rong: "", cao: "", sl: "1" }); ve_();
      $('[data-ve="rong"]', main).focus();
      baoTin(`Đã thêm ${so(r.dienTich, 3)} m² vào báo giá. Nhập ô cửa tiếp theo nếu có.`);
    }
  });
  // Ảnh thiếu hoặc hỏng thì hiện chữ thay thế
  document.addEventListener("error", (e) => {
    if (e.target.matches?.(".anh img")) e.target.replaceWith(Object.assign(document.createElement("span"), { className: "khong-anh", textContent: "Chưa có ảnh" }));
  }, true);
  // Kéo thả bản vẽ
  document.addEventListener("dragover", (e) => { e.preventDefault(); $("[data-tha]")?.classList.toggle("dang-keo", !!e.target.closest?.("[data-tha]")); });
  document.addEventListener("drop", (e) => { e.preventDefault(); $("[data-tha]")?.classList.remove("dang-keo"); if (e.target.closest?.("[data-tha],.man-ve")) nhanBanVe(e.dataTransfer.files[0]); });
  // Mở màn hình báo giá trên điện thoại. Phải chạy ngay trong lúc bấm thì iPhone mới bật bàn phím
  let cuonChon = 0;
  function moGio(i) {
    cuonChon = scrollY;
    if (location.hash !== "#bao-gia") history.pushState({ gio: 1 }, "", "#bao-gia");
    ve_(); scrollTo(0, 0);
    if (i == null) return;
    const dong = $(`[data-dong="${i}"]`, gio);
    $(".ds-dong", gio).scrollTop = dong.offsetTop;
    $("input", dong).focus({ preventScroll: true });
  }
  // Bàn phím điện thoại hiện lên: thu màn hình báo giá theo phần còn nhìn thấy, giữ ô đang gõ trong tầm mắt
  window.visualViewport?.addEventListener("resize", () => {
    document.documentElement.style.setProperty("--cao", visualViewport.height + "px");
    if (document.body.classList.contains("mo-gio") && laDt() && document.activeElement?.matches("#gio input,#gio textarea")) document.activeElement.closest(".dong,.gui,.tong")?.scrollIntoView({ block: "nearest" });
  });
  addEventListener("hashchange", (e) => { ve_(); if (e.oldURL.endsWith("#bao-gia") && !document.body.classList.contains("mo-gio") && !gio.hidden) return scrollTo(0, cuonChon); scrollTo(0, 0); main.focus({ preventScroll: true }); });

  // ---------- Tự lấy bản mới ----------
  // GitHub Pages cho trình duyệt giữ file cũ 10 phút, nên hỏi thẳng máy chủ số phiên bản mới nhất
  async function xemBanMoi() {
    if (!location.protocol.startsWith("http")) return; // mở từ file tải về thì không có gì để so
    try {
      const { ban } = await (await fetch("phien-ban.json", { cache: "no-store" })).json();
      if (!(ban > PHIEN_BAN)) return;
      const taiLai = async () => { await fetch(location.href, { cache: "reload" }); location.reload(); };
      // Mỗi phiên bản chỉ tự tải lại một lần, tránh lặp khi máy chủ chưa kịp cập nhật
      const daThu = sessionStorage.getItem("banDaThu") === String(ban);
      const dangLam = document.activeElement?.matches("input,select,textarea") || $("dialog[open]") || ve.url;
      if (daThu || dangLam) return baoTin("Web vừa có bản mới.", "Tải bản mới", taiLai);
      sessionStorage.setItem("banDaThu", ban);
      await taiLai();
    } catch { /* mất mạng: dùng tiếp bản đang có */ }
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) xemBanMoi(); });

  // ---------- Khởi động ----------
  (async () => {
    let cu = [];
    try { cu = await Promise.all(["sanPham", "cuaHang", "daLuu", "nhap", "daNap"].map(Kho.doc)); }
    catch { baoTin("Trình duyệt đang chặn lưu dữ liệu. Báo giá sẽ mất khi đóng trang."); }
    sanPham = cu[0] ? boSung(cu[0], cu[4]) : structuredClone(SAN_PHAM_MAC_DINH);
    if (cu[4]?.length !== DA_NAP.length) { if (cu[0]) ghi("sanPham", sanPham); ghi("daNap", DA_NAP); }
    cuaHang = { ...CUA_HANG_MAC_DINH, ...cu[1] };
    daLuu = cu[2] ?? [];
    nhap = cu[3] ?? baoGiaMoi();
    if (!nhap.dong.length) nhap.ngay = homNay();
    ve_();
    xemBanMoi();
  })();
})();
