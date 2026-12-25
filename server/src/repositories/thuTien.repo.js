const { sql, poolPromise } = require('../config/db');

const COT_PHIEU_THU = `
  pt.MaPhieuThu, pt.MaXe, pt.NgayThuTien, pt.SoTienThu, pt.NoTruocThu, pt.NoSauThu,
  pt.BienSoApDung, pt.ChuXeApDung, pt.DienThoaiApDung, pt.EmailApDung, pt.GhiChu,
  nt.HoTen AS NguoiThu
`;

// Từ điển PHIEU_THU_TIEN không có cột người thu (Spec 10.1) → lấy từ nhật ký ghi sổ thành công.
const NGUON_PHIEU_THU = `
  PHIEU_THU_TIEN pt
  OUTER APPLY (
    SELECT TOP 1 tk.HoTen
    FROM NHAT_KY_KIEM_TOAN nk
    JOIN TAI_KHOAN tk ON tk.MaTK = nk.MaTK
    WHERE nk.DoiTuong = 'PHIEU_THU_TIEN' AND nk.ThaoTac = 'LAP_PHIEU_THU'
      AND nk.KetQua = 'ThanhCong' AND nk.MaDoiTuong = CAST(pt.MaPhieuThu AS VARCHAR(50))
  ) nt
`;

const COT_HO_SO_XE = `
  x.MaXe, x.BienSo, x.MaHieuXe, hx.TenHieuXe, x.TenChuXe, x.DienThoai, x.DiaChi,
  x.Email, x.NgayChotNo, x.TienNo
`;

const thuTienRepo = {
  // ---------------------------------------------------------------------------
  // ĐỌC DỮ LIỆU (không mở giao dịch)
  // ---------------------------------------------------------------------------

  /** Tìm hồ sơ xe theo khóa biển số đã bỏ dấu phân cách. */
  async timXeTheoBienSo(khoaSoKhop) {
    const pool = await poolPromise;
    const result = await pool.request().input('KhoaSoKhop', sql.VarChar(20), khoaSoKhop).query(`
        SELECT TOP 10 ${COT_HO_SO_XE}
        FROM HO_SO_XE x
        JOIN HIEU_XE hx ON hx.MaHieuXe = x.MaHieuXe
        WHERE REPLACE(REPLACE(x.BienSo, '-', ''), '.', '') = @KhoaSoKhop
        ORDER BY x.BienSo
      `);
    return result.recordset;
  },

  async layXeTheoMa(maXe) {
    const pool = await poolPromise;
    const result = await pool.request().input('MaXe', sql.BigInt, maXe).query(`
        SELECT ${COT_HO_SO_XE}
        FROM HO_SO_XE x
        JOIN HIEU_XE hx ON hx.MaHieuXe = x.MaHieuXe
        WHERE x.MaXe = @MaXe
      `);
    return result.recordset[0] || null;
  },

  async layDanhSachPhieuThuTheoXe(maXe) {
    const pool = await poolPromise;
    const result = await pool.request().input('MaXe', sql.BigInt, maXe).query(`
        SELECT ${COT_PHIEU_THU}
        FROM ${NGUON_PHIEU_THU}
        WHERE pt.MaXe = @MaXe
        ORDER BY pt.NgayThuTien DESC, pt.MaPhieuThu DESC
      `);
    return result.recordset;
  },

  /** Đọc lại phiếu đã ghi sổ (in/tải lại). Chỉ đọc giá trị chụp trên phiếu. */
  async layPhieuThuTheoMa(maPhieuThu, transaction) {
    const request = transaction ? new sql.Request(transaction) : (await poolPromise).request();
    const result = await request.input('MaPhieuThu', sql.BigInt, maPhieuThu).query(`
        SELECT ${COT_PHIEU_THU}
        FROM ${NGUON_PHIEU_THU}
        WHERE pt.MaPhieuThu = @MaPhieuThu
      `);
    return result.recordset[0] || null;
  },

  // ---------------------------------------------------------------------------
  // GHI SỔ (mọi hàm dưới đây chạy trong cùng một sql.Transaction)
  // Thứ tự lấy khóa theo Spec 8.2: yêu cầu → hồ sơ xe.
  // ---------------------------------------------------------------------------

  async moGiaoDich() {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);
    await transaction.begin(sql.ISOLATION_LEVEL.READ_COMMITTED);
    return transaction;
  },

  /** Khóa (UPDLOCK, HOLDLOCK) và đọc yêu cầu đã xử lý với cùng khóa UUID. */
  async khoaYeuCauDaXuLy(transaction, { maTK, thaoTac, khoaYeuCau }) {
    const result = await new sql.Request(transaction)
      .input('MaTK', sql.Int, maTK)
      .input('ThaoTac', sql.VarChar(50), thaoTac)
      .input('KhoaYeuCau', sql.UniqueIdentifier, khoaYeuCau).query(`
        SELECT MaBamNoiDung, MaKetQua
        FROM YEU_CAU_GHI_SO WITH (UPDLOCK, HOLDLOCK)
        WHERE MaTK = @MaTK AND ThaoTac = @ThaoTac AND KhoaYeuCau = @KhoaYeuCau
      `);
    return result.recordset[0] || null;
  },

  /** Khóa hồ sơ xe và đọc số nợ mới nhất đến hết giao dịch. */
  async khoaHoSoXe(transaction, maXe) {
    const result = await new sql.Request(transaction).input('MaXe', sql.BigInt, maXe).query(`
        SELECT MaXe, BienSo, TenChuXe, DienThoai, Email, NgayChotNo, TienNo
        FROM HO_SO_XE WITH (UPDLOCK, HOLDLOCK)
        WHERE MaXe = @MaXe
      `);
    return result.recordset[0] || null;
  },

  async themPhieuThu(transaction, phieuThu) {
    const result = await new sql.Request(transaction)
      .input('MaXe', sql.BigInt, phieuThu.maXe)
      .input('NgayThuTien', sql.Date, phieuThu.ngayThuTien)
      .input('SoTienThu', sql.BigInt, phieuThu.soTienThu)
      .input('NoTruocThu', sql.BigInt, phieuThu.noTruocThu)
      .input('BienSoApDung', sql.VarChar(20), phieuThu.bienSoApDung)
      .input('ChuXeApDung', sql.NVarChar(100), phieuThu.chuXeApDung)
      .input('DienThoaiApDung', sql.VarChar(20), phieuThu.dienThoaiApDung)
      .input('EmailApDung', sql.VarChar(254), phieuThu.emailApDung)
      .input('GhiChu', sql.NVarChar(500), phieuThu.ghiChu).query(`
        INSERT INTO PHIEU_THU_TIEN
          (MaXe, NgayThuTien, SoTienThu, NoTruocThu, BienSoApDung, ChuXeApDung,
           DienThoaiApDung, EmailApDung, GhiChu)
        OUTPUT INSERTED.MaPhieuThu, INSERTED.NoSauThu
        VALUES
          (@MaXe, @NgayThuTien, @SoTienThu, @NoTruocThu, @BienSoApDung, @ChuXeApDung,
           @DienThoaiApDung, @EmailApDung, @GhiChu)
      `);
    return result.recordset[0];
  },

  /**
   * Trừ công nợ hồ sơ. Điều kiện TienNo = @NoTruocThu bảo đảm chỉ trừ trên đúng
   * số dư vừa đọc khi khóa. Trả về số dòng bị ảnh hưởng (1 = thành công).
   */
  async capNhatCongNo(transaction, { maXe, soTienThu, noTruocThu }) {
    const result = await new sql.Request(transaction)
      .input('MaXe', sql.BigInt, maXe)
      .input('SoTienThu', sql.BigInt, soTienThu)
      .input('NoTruocThu', sql.BigInt, noTruocThu).query(`
        UPDATE HO_SO_XE
        SET TienNo = TienNo - @SoTienThu
        WHERE MaXe = @MaXe AND TienNo = @NoTruocThu AND TienNo >= @SoTienThu
      `);
    return result.rowsAffected[0];
  },

  async ghiYeuCauDaXuLy(transaction, { maTK, thaoTac, khoaYeuCau, maBamNoiDung, maKetQua }) {
    await new sql.Request(transaction)
      .input('MaTK', sql.Int, maTK)
      .input('ThaoTac', sql.VarChar(50), thaoTac)
      .input('KhoaYeuCau', sql.UniqueIdentifier, khoaYeuCau)
      .input('MaBamNoiDung', sql.Char(64), maBamNoiDung)
      .input('MaKetQua', sql.BigInt, maKetQua).query(`
        INSERT INTO YEU_CAU_GHI_SO (MaTK, ThaoTac, KhoaYeuCau, MaBamNoiDung, MaKetQua)
        VALUES (@MaTK, @ThaoTac, @KhoaYeuCau, @MaBamNoiDung, @MaKetQua)
      `);
  },
};

module.exports = thuTienRepo;
