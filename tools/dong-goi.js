// Gộp cả web thành 1 file HTML, bấm đúp là chạy, không cần mạng.
// Chạy: node tools/dong-goi.js   (Node.js 18 trở lên). Kết quả: dist/bao-gia-tuan-giang.html
const fs = require("fs"), path = require("path");
const goc = path.join(__dirname, "..");
const doc = (f) => fs.readFileSync(path.join(goc, f), "utf8");
const KIEU = { ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" };
const uri = (f) => `data:${KIEU[path.extname(f)]};base64,${fs.readFileSync(path.join(goc, f)).toString("base64")}`;

const css = doc("css/style.css").replace(/url\(\.\.\/([^)]+)\)/g, (_, f) => `url(${uri(f)})`);
const js = (f) => doc(f).replace(/assets\/san-pham\/[\w-]+\.jpg/g, (a) => (fs.existsSync(path.join(goc, a)) ? uri(a) : "")).replace(/<\/script/gi, "<\\/script");
const html = doc("index.html").replace(/\?v=\d+/g, "")
  .replace('<link rel="stylesheet" href="css/style.css">', () => `<style>${css}</style>`)
  .replace('src="assets/logo.png"', () => `src="${uri("assets/logo.png")}"`)
  .replace('<script src="js/cau-hinh.js"></script>', (s) => ["lib/pdfmake.min.js", "lib/font-pdf.js"].map((f) => `<script>${js(f)}</script>`).join("\n") + "\n" + s)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${js(f)}</script>`);
fs.mkdirSync(path.join(goc, "dist"), { recursive: true });
fs.writeFileSync(path.join(goc, "dist/bao-gia-tuan-giang.html"), html);
console.log("Đã tạo dist/bao-gia-tuan-giang.html,", (html.length / 1e6).toFixed(1), "MB");
