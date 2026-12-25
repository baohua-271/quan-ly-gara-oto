let soThuTuDong = 0;

/** Dòng chi tiết trống; `khoaDong` chỉ dùng làm key khi hiển thị. */
export const taoDongTrong = () => ({
  khoaDong: ++soThuTuDong,
  noiDung: '',
  maVatTu: '',
  soLuong: '1',
  maTienCong: '',
});

export const timVatTu = (danhMuc, ma) => danhMuc.vatTu.find((v) => v.maVatTu === Number(ma));
export const timTienCong = (danhMuc, ma) =>
  danhMuc.tienCong.find((t) => t.maTienCong === Number(ma));

/** Tiền dòng = số lượng × đơn giá vật tư + tiền công (công cộng một lần). */
export const tinhThanhTienDong = (dong, danhMuc) => {
  const vatTu = timVatTu(danhMuc, dong.maVatTu);
  const tienCong = timTienCong(danhMuc, dong.maTienCong);
  return (vatTu ? Number(dong.soLuong || 0) * vatTu.donGia : 0) + (tienCong?.donGia || 0);
};

export const tinhTongTien = (chiTiet, danhMuc) =>
  chiTiet.reduce((tong, dong) => tong + tinhThanhTienDong(dong, danhMuc), 0);

/** Kiểm tra lớp 1 ở giao diện, kể cả tổng số lượng của các dòng dùng cùng vật tư. */
export const kiemTraChiTiet = (chiTiet, danhMuc) => {
  const tongSoLuong = {};
  for (const [i, dong] of chiTiet.entries()) {
    if (!dong.noiDung.trim()) return `Dòng ${i + 1}: chưa nhập nội dung công việc.`;
    if (!dong.maTienCong) return `Dòng ${i + 1}: chưa chọn loại tiền công.`;
    if (dong.maVatTu) {
      const soLuong = Number(dong.soLuong);
      if (!Number.isInteger(soLuong) || soLuong <= 0) {
        return `Dòng ${i + 1}: số lượng phải là số nguyên dương.`;
      }
      tongSoLuong[dong.maVatTu] = (tongSoLuong[dong.maVatTu] || 0) + soLuong;
    }
  }
  for (const [ma, canDung] of Object.entries(tongSoLuong)) {
    const vatTu = timVatTu(danhMuc, ma);
    if (canDung > vatTu.soLuongTon) {
      return `"${vatTu.tenVatTu}" cần ${canDung} nhưng kho chỉ còn ${vatTu.soLuongTon}.`;
    }
  }
  return '';
};

/** Gửi kèm giá đang hiển thị để máy chủ phát hiện giá đã đổi trong lúc nhập. */
export const taoChiTietGui = (chiTiet, danhMuc) =>
  chiTiet.map((dong) => {
    const vatTu = timVatTu(danhMuc, dong.maVatTu);
    return {
      noiDung: dong.noiDung.trim(),
      maVatTu: vatTu ? vatTu.maVatTu : null,
      soLuong: vatTu ? Number(dong.soLuong) : 0,
      donGiaApDung: vatTu ? vatTu.donGia : 0,
      maTienCong: Number(dong.maTienCong),
      tienCongApDung: timTienCong(danhMuc, dong.maTienCong).donGia,
    };
  });
