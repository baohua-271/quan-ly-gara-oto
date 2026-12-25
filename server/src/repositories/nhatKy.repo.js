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

  /** Lọc theo ngày tại gara: cột ThoiDiem lưu UTC nên đổi mốc ngày sang UTC+7 trước khi so. */
  async layDanhSach({ ngay, ketQua, tenDangNhap, boQua, soDong }) {
    const dieuKien = `
      (@Ngay IS NULL OR (nk.ThoiDiem >= DATEADD(HOUR, -7, CAST(@Ngay AS DATETIME2))
                         AND nk.ThoiDiem < DATEADD(HOUR, 17, CAST(@Ngay AS DATETIME2))))
      AND (@KetQua IS NULL OR nk.KetQua = @KetQua)
      AND (@TenDangNhap IS NULL OR tk.TenDangNhap = @TenDangNhap)
    `;
    const bang = 'NHAT_KY_KIEM_TOAN nk JOIN TAI_KHOAN tk ON tk.MaTK = nk.MaTK';
    const result = await (
      await poolPromise
    )
      .request()
      .input('Ngay', sql.Date, ngay)
      .input('KetQua', sql.VarChar(20), ketQua)
      .input('TenDangNhap', sql.VarChar(50), tenDangNhap)
      .input('BoQua', sql.Int, boQua)
      .input('SoDong', sql.Int, soDong).query(`
        SELECT COUNT(*) AS TongSo FROM ${bang} WHERE ${dieuKien};
        SELECT nk.*, tk.TenDangNhap FROM ${bang} WHERE ${dieuKien}
        ORDER BY nk.MaNhatKy DESC OFFSET @BoQua ROWS FETCH NEXT @SoDong ROWS ONLY;
      `);
    return { tongSo: result.recordsets[0][0].TongSo, danhSach: result.recordsets[1] };
  },
};

module.exports = nhatKyRepo;
