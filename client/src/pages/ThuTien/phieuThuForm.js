import { dinhDangNgay, dinhDangTien, layNgayHomNay } from '../../utils/formatters';

const DINH_DANG_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Khóa UUID cho mỗi yêu cầu ghi sổ (Spec 8.2) – giữ nguyên khi bấm lưu lại sau lỗi mạng. */
export const taoKhoaYeuCau = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
        (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
      );

export const taoFormTrong = (xe) => ({
  ngayThuTien: layNgayHomNay(),
  soTienThu: '',
  emailApDung: xe?.email || '',
  ghiChu: '',
});

/** Kiểm tra lớp 1 (giao diện) theo QĐ4. Backend vẫn kiểm tra lại trên số nợ mới nhất. */
export const kiemTraForm = (form, xe) => {
  const soTien = Number(form.soTienThu);
  if (!form.soTienThu || soTien <= 0) return 'Số tiền thu phải lớn hơn 0.';
  if (soTien > xe.tienNo) return `Số tiền thu không được vượt số nợ ${dinhDangTien(xe.tienNo)} đ.`;
  if (!form.ngayThuTien) return 'Vui lòng chọn ngày thu tiền.';
  if (form.ngayThuTien > layNgayHomNay()) return 'Ngày thu tiền không được ở tương lai.';
  if (form.ngayThuTien < xe.ngayChotNo) {
    return `Ngày thu không được trước ngày chốt nợ ${dinhDangNgay(xe.ngayChotNo)}.`;
  }
  if (form.emailApDung.trim() && !DINH_DANG_EMAIL.test(form.emailApDung.trim())) {
    return 'Email không đúng định dạng.';
  }
  return '';
};
