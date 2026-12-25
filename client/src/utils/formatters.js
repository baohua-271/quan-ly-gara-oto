const dinhDangSoVi = new Intl.NumberFormat('vi-VN');
const dinhDangTyLeVi = new Intl.NumberFormat('vi-VN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 150000 → '150.000' */
export const dinhDangTien = (soTien) =>
  soTien === null || soTien === undefined || soTien === '' ? '' : dinhDangSoVi.format(soTien);

/** 40 → '40,00%' */
export const dinhDangTyLe = (tyLe) => `${dinhDangTyLeVi.format(tyLe || 0)}%`;

/** 3 → '+3', -3 → '−3', 0 → '0' */
export const dinhDangPhatSinh = (so) => {
  if (so > 0) return `+${dinhDangSoVi.format(so)}`;
  if (so < 0) return `−${dinhDangSoVi.format(Math.abs(so))}`;
  return '0';
};

/** '2026-11-10' → '10/11/2026' */
export const dinhDangNgay = (chuoiNgay) => {
  if (!chuoiNgay) return '';
  const [nam, thang, ngay] = chuoiNgay.slice(0, 10).split('-');
  return `${ngay}/${thang}/${nam}`;
};

/** Ngày hôm nay theo giờ máy trạm dạng 'YYYY-MM-DD' (không dùng toISOString để tránh lệch UTC). */
export const layNgayHomNay = () => {
  const homNay = new Date();
  const thang = String(homNay.getMonth() + 1).padStart(2, '0');
  const ngay = String(homNay.getDate()).padStart(2, '0');
  return `${homNay.getFullYear()}-${thang}-${ngay}`;
};

/** Tên hiển thị của bốn vai trò. */
export const VAI_TRO = {
  TiepNhan: 'Nhân viên Tiếp nhận',
  KyThuat: 'Nhân viên Kỹ thuật',
  ThuNgan: 'Thu ngân',
  QuanLy: 'Quản lý',
};

/** Thời điểm UTC từ máy chủ → 'HH:mm:ss dd/MM/yyyy' theo giờ tại gara. */
export const dinhDangThoiDiem = (thoiDiem) =>
  new Date(thoiDiem).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
