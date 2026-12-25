const { sql, poolPromise } = require('../config/db');

const nhatKyRepo = {
  /**
   * Ghi một dòng NHAT_KY_KIEM_TOAN (Spec 8.3).
   * Truyền `transaction` để nhật ký cùng COMMIT/ROLLBACK với nghiệp vụ;
   * bỏ trống để ghi độc lập (dùng cho sự kiện bị từ chối hoặc lỗi).
   */
  async ghiNhatKy(
    { maTK, thaoTac, doiTuong, maDoiTuong, ketQua, giaTriTruoc, giaTriSau },
    transaction
  ) {
    const request = transaction ? new sql.Request(transaction) : (await poolPromise).request();
    await request
      .input('MaTK', sql.Int, maTK)
      .input('ThaoTac', sql.VarChar(50), thaoTac)
      .input('DoiTuong', sql.VarChar(50), doiTuong)
      .input('MaDoiTuong', sql.VarChar(50), maDoiTuong == null ? null : String(maDoiTuong))
      .input('KetQua', sql.VarChar(20), ketQua)
      .input('GiaTriTruoc', sql.NVarChar(sql.MAX), giaTriTruoc ? JSON.stringify(giaTriTruoc) : null)
      .input('GiaTriSau', sql.NVarChar(sql.MAX), giaTriSau ? JSON.stringify(giaTriSau) : null)
      .query(`
        INSERT INTO NHAT_KY_KIEM_TOAN (MaTK, ThaoTac, DoiTuong, MaDoiTuong, KetQua, GiaTriTruoc, GiaTriSau)
        VALUES (@MaTK, @ThaoTac, @DoiTuong, @MaDoiTuong, @KetQua, @GiaTriTruoc, @GiaTriSau)
      `);
  },
};

module.exports = nhatKyRepo;
