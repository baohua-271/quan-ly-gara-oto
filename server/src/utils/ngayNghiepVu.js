// Ngày nghiệp vụ tính theo giờ tại gara (Spec 7.4), không theo UTC của máy chủ.
const MUI_GIO_GARA = 'Asia/Ho_Chi_Minh';
const DINH_DANG_NGAY = /^\d{4}-\d{2}-\d{2}$/;

/** Trả về ngày nghiệp vụ hôm nay dạng 'YYYY-MM-DD'. */
const layNgayHomNay = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: MUI_GIO_GARA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

/** Kiểm tra chuỗi 'YYYY-MM-DD' là một ngày có thật trên lịch. */
const laNgayHopLe = (chuoiNgay) => {
  if (typeof chuoiNgay !== 'string' || !DINH_DANG_NGAY.test(chuoiNgay)) return false;
  const ngay = new Date(`${chuoiNgay}T00:00:00Z`);
  return !Number.isNaN(ngay.getTime()) && ngay.toISOString().slice(0, 10) === chuoiNgay;
};

/** Chuyển giá trị cột DATE do mssql trả về (Date UTC 00:00) thành 'YYYY-MM-DD'. */
const dinhDangNgaySql = (giaTri) => {
  if (!giaTri) return null;
  if (typeof giaTri === 'string') return giaTri.slice(0, 10);
  return giaTri.toISOString().slice(0, 10);
};

module.exports = { layNgayHomNay, laNgayHopLe, dinhDangNgaySql };
