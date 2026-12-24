/**
 * Chuẩn hóa biển số để so khớp: bỏ khoảng trắng, viết hoa.
 * Dùng chung một quy tắc khi tạo, sửa và tìm (Spec 3.1, BM1).
 */
const chuanHoaBienSo = (bienSo) =>
  String(bienSo || '')
    .replace(/\s+/g, '')
    .toUpperCase();

/** Khóa so khớp bỏ qua dấu phân cách '-' và '.' (51A-123.45 ≡ 51A12345). */
const layKhoaSoKhopBienSo = (bienSo) => chuanHoaBienSo(bienSo).replace(/[-.]/g, '');

module.exports = { chuanHoaBienSo, layKhoaSoKhopBienSo };
