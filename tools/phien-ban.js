// Đổi số phiên bản trước mỗi lần đưa web lên, để trình duyệt không dùng lại file cũ.
// Chạy: node tools/phien-ban.js   (tự tăng 1)
const fs = require("fs"), path = require("path");
const f = (x) => path.join(__dirname, "..", x);
const moi = JSON.parse(fs.readFileSync(f("phien-ban.json"), "utf8")).ban + 1;
const sua = (ten, mau, thay) => {
  const cu = fs.readFileSync(f(ten), "utf8");
  if (cu.search(mau) < 0) throw new Error("Không thấy số phiên bản trong " + ten);
  fs.writeFileSync(f(ten), cu.replace(mau, thay));
};
sua("index.html", /\?v=\d+/g, "?v=" + moi);
sua("js/cau-hinh.js", /const PHIEN_BAN = \d+/, "const PHIEN_BAN = " + moi);
fs.writeFileSync(f("phien-ban.json"), JSON.stringify({ ban: moi }) + "\n");
console.log("Phiên bản", moi);
