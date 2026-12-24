// Lưu dữ liệu ngay trong trình duyệt bằng IndexedDB (chứa được ảnh). Dữ liệu không rời khỏi máy.
const Kho = (() => {
  let hua;
  function mo() {
    hua ??= new Promise((ok, loi) => {
      const y = indexedDB.open("bao-gia-tuan-giang", 1);
      y.onupgradeneeded = () => y.result.createObjectStore("kho");
      y.onsuccess = () => ok(y.result);
      y.onerror = () => loi(y.error);
    });
    return hua;
  }
  async function doc(khoa) {
    const db = await mo();
    return new Promise((ok, loi) => {
      const y = db.transaction("kho").objectStore("kho").get(khoa);
      y.onsuccess = () => ok(y.result);
      y.onerror = () => loi(y.error);
    });
  }
  async function ghi(khoa, giaTri) {
    const db = await mo();
    return new Promise((ok, loi) => {
      const g = db.transaction("kho", "readwrite");
      g.objectStore("kho").put(giaTri, khoa);
      g.oncomplete = () => ok();
      g.onerror = g.onabort = () => loi(g.error);
    });
  }
  return { doc, ghi };
})();
