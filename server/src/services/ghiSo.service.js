const crypto = require('crypto');
// Ba thao tác giao dịch và khóa yêu cầu không phụ thuộc nghiệp vụ, dùng chung với FN-04.
const { moGiaoDich, khoaYeuCauDaXuLy, ghiYeuCauDaXuLy } = require('../repositories/thuTien.repo');
const nhatKyRepo = require('../repositories/nhatKy.repo');
const { taoLoiNghiepVu } = require('../utils/taoLoi');

const SQL_DEADLOCK = 1205;
const SQL_TRUNG_KHOA = [2601, 2627];

const chuyenLoiSql = (err) => {
  if (err.statusCode) return err;
  if (
    err.number === SQL_DEADLOCK ||
    err.code === 'ETIMEOUT' ||
    SQL_TRUNG_KHOA.includes(err.number)
  ) {
    return taoLoiNghiepVu(
      409,
      'GIAO_DICH_XUNG_DOT',
      'Hệ thống đang xử lý giao dịch khác trên cùng dữ liệu. Vui lòng bấm lưu lại!'
    );
  }
  return err;
};

const hoanTacAnToan = async (transaction) => {
  try {
    await transaction.rollback();
  } catch {
    // SQL Server có thể đã tự hủy giao dịch (deadlock) → không còn gì để hoàn tác.
  }
};

const tinhMaBam = (noiDung) =>
  crypto.createHash('sha256').update(JSON.stringify(noiDung)).digest('hex');

/** Ghi sự kiện bị từ chối hoặc lỗi, ngoài giao dịch nghiệp vụ (Spec 8.3). */
const ghiNhatKyThatBai = async ({ maTK, thaoTac, doiTuong, tomTat }, loi) => {
  try {
    await nhatKyRepo.ghiNhatKy({
      maTK,
      thaoTac,
      doiTuong,
      maDoiTuong: null,
      ketQua: loi.statusCode && loi.statusCode < 500 ? 'TuChoi' : 'Loi',
      giaTriTruoc: null,
      giaTriSau: { ...tomTat, errorCode: loi.errorCode || 'INTERNAL_ERROR' },
    });
  } catch {
    // Nhật ký thất bại không được che lỗi nghiệp vụ gốc.
  }
};

/**
 * Khung ghi sổ dùng chung cho FN-01, FN-02 và nhập kho (Spec 8.1–8.3).
 * Khóa yêu cầu → chạy nghiệp vụ → ghi nhật ký và khóa yêu cầu → COMMIT; có lỗi thì ROLLBACK tất cả.
 * @param {{maTK:number, thaoTac:string, doiTuong:string, khoaYeuCau:string, noiDung:object, tomTat:object}} yeuCau
 * @param {(transaction) => Promise<{ma:number, giaTriTruoc:object|null, giaTriSau:object}>} ghiNghiepVu
 * @returns {Promise<{ma:number, isGuiLap:boolean}>} mã chứng từ mới, hoặc mã cũ nếu là yêu cầu gửi lặp
 */
const thucHienGhiSo = async (yeuCau, ghiNghiepVu) => {
  const { maTK, thaoTac, doiTuong, khoaYeuCau } = yeuCau;
  const maBamNoiDung = tinhMaBam(yeuCau.noiDung);
  const transaction = await moGiaoDich();
  try {
    const daXuLy = await khoaYeuCauDaXuLy(transaction, { maTK, thaoTac, khoaYeuCau });
    if (daXuLy) {
      if (daXuLy.MaBamNoiDung !== maBamNoiDung) {
        throw taoLoiNghiepVu(
          409,
          'KHOA_YEU_CAU_DA_DUNG',
          'Khóa yêu cầu đã được dùng cho nội dung khác. Vui lòng tải lại màn hình!'
        );
      }
      await transaction.commit();
      return { ma: Number(daXuLy.MaKetQua), isGuiLap: true };
    }
    const { ma, giaTriTruoc, giaTriSau } = await ghiNghiepVu(transaction);
    await nhatKyRepo.ghiNhatKy(
      { maTK, thaoTac, doiTuong, maDoiTuong: ma, ketQua: 'ThanhCong', giaTriTruoc, giaTriSau },
      transaction
    );
    await ghiYeuCauDaXuLy(transaction, { maTK, thaoTac, khoaYeuCau, maBamNoiDung, maKetQua: ma });
    await transaction.commit();
    return { ma, isGuiLap: false };
  } catch (err) {
    await hoanTacAnToan(transaction);
    const loi = chuyenLoiSql(err);
    await ghiNhatKyThatBai(yeuCau, loi);
    throw loi;
  }
};

/**
 * Khung cập nhật danh mục, tham số, tài khoản: thay đổi và nhật ký cùng COMMIT (Spec 4.4, 8.3).
 * @param {{maTK:number, thaoTac:string, doiTuong:string, tomTat:object}} yeuCau
 * @param {(transaction) => Promise<{ma:number|string, giaTriTruoc:object|null, giaTriSau:object}>} capNhat
 */
const thucHienCapNhat = async (yeuCau, capNhat) => {
  const { maTK, thaoTac, doiTuong } = yeuCau;
  const transaction = await moGiaoDich();
  try {
    const { ma, giaTriTruoc, giaTriSau } = await capNhat(transaction);
    await nhatKyRepo.ghiNhatKy(
      { maTK, thaoTac, doiTuong, maDoiTuong: ma, ketQua: 'ThanhCong', giaTriTruoc, giaTriSau },
      transaction
    );
    await transaction.commit();
    return ma;
  } catch (err) {
    await hoanTacAnToan(transaction);
    const loi = chuyenLoiSql(err);
    await ghiNhatKyThatBai(yeuCau, loi);
    throw loi;
  }
};

const DO_DAI_TOM_TAT = 50;

/**
 * Đọc dữ liệu đầu vào của một yêu cầu ghi; sai định dạng thì ghi nhật ký từ chối rồi ném lại lỗi.
 * @param {{maTK:number, thaoTac:string, doiTuong:string, tomTat:object}} yeuCau
 * @param {() => object} docDuLieu
 */
const docHoacTuChoi = async (yeuCau, docDuLieu) => {
  try {
    return docDuLieu();
  } catch (loi) {
    // Cắt ngắn vì đây là dữ liệu chưa qua kiểm tra.
    const tomTat = Object.fromEntries(
      Object.entries(yeuCau.tomTat).map(([k, v]) => [k, String(v ?? '').slice(0, DO_DAI_TOM_TAT)])
    );
    await ghiNhatKyThatBai({ ...yeuCau, tomTat }, loi);
    throw loi;
  }
};

module.exports = { thucHienGhiSo, thucHienCapNhat, docHoacTuChoi };
