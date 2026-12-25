const KHOA_LUU = 'user';

/** Tên và vai trò để hiển thị menu. Mã phiên không lưu ở đây; quyền do máy chủ kiểm tra. */
export const layNguoiDung = () => JSON.parse(localStorage.getItem(KHOA_LUU) || '{}');

export const luuNguoiDung = ({ hoTen, vaiTro, maTK }) =>
  localStorage.setItem(KHOA_LUU, JSON.stringify({ hoTen, vaiTro, maTK }));

export const xoaNguoiDung = () => {
  localStorage.removeItem(KHOA_LUU);
  localStorage.removeItem('token'); // Dọn mã phiên do phiên bản cũ để lại.
};
