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

const DINH_DANG_BIEN_SO_DAN_SU = /^(\d{2}[A-Z]{1,2})(\d{4,5})$/;

/**
 * Dạng lưu duy nhất của biển số khi tạo hồ sơ: 51a12345 → 51A-123.45, 51A1234 → 51A-1234.
 * Nhờ một dạng lưu chung, ràng buộc UNIQUE(BienSo) chặn được cả trường hợp gõ khác dấu phân cách.
 * Biển số không theo mẫu dân sự (ví dụ biển quân đội) lưu ở dạng đã bỏ dấu.
 */
const dinhDangBienSoLuu = (bienSo) => {
  const khoa = layKhoaSoKhopBienSo(bienSo);
  const khop = DINH_DANG_BIEN_SO_DAN_SU.exec(khoa);
  if (!khop) return khoa;
  const [, dauSo, so] = khop;
  return so.length === 5 ? `${dauSo}-${so.slice(0, 3)}.${so.slice(3)}` : `${dauSo}-${so}`;
};

module.exports = { chuanHoaBienSo, layKhoaSoKhopBienSo, dinhDangBienSoLuu };
