const { sql, poolPromise } = require('../config/db');

// Không bao giờ trả MatKhauHash ra ngoài, trừ hàm dùng để đăng nhập.
const COT_CONG_KHAI = 'MaTK, TenDangNhap, HoTen, VaiTro, TrangThai';

const taiKhoanRepo = {
  async timDeDangNhap(tenDangNhap) {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input('TenDangNhap', sql.VarChar(50), tenDangNhap)
      .query('SELECT * FROM TAI_KHOAN WHERE TenDangNhap = @TenDangNhap AND TrangThai = 1');
    return result.recordset[0] || null;
  },

  async layTheoMa(maTK) {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input('MaTK', sql.Int, maTK)
      .query(`SELECT ${COT_CONG_KHAI} FROM TAI_KHOAN WHERE MaTK = @MaTK`);
    return result.recordset[0] || null;
  },

  async layDanhSach() {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .query(`SELECT ${COT_CONG_KHAI} FROM TAI_KHOAN ORDER BY TenDangNhap`);
    return result.recordset;
  },

  // --- Các hàm dưới đây chạy trong giao dịch ---

  async khoaTaiKhoan(transaction, maTK) {
    const result = await new sql.Request(transaction)
      .input('MaTK', sql.Int, maTK)
      .query(`SELECT ${COT_CONG_KHAI} FROM TAI_KHOAN WITH (UPDLOCK, HOLDLOCK) WHERE MaTK = @MaTK`);
    return result.recordset[0] || null;
  },

  async them(transaction, { tenDangNhap, matKhauHash, hoTen, vaiTro }) {
    const result = await new sql.Request(transaction)
      .input('TenDangNhap', sql.VarChar(50), tenDangNhap)
      .input('MatKhauHash', sql.VarChar(255), matKhauHash)
      .input('HoTen', sql.NVarChar(100), hoTen)
      .input('VaiTro', sql.VarChar(20), vaiTro).query(`
        INSERT INTO TAI_KHOAN (TenDangNhap, MatKhauHash, HoTen, VaiTro, TrangThai)
        OUTPUT INSERTED.MaTK
        VALUES (@TenDangNhap, @MatKhauHash, @HoTen, @VaiTro, 1)
      `);
    return result.recordset[0].MaTK;
  },

  async capNhat(transaction, maTK, { hoTen, vaiTro, trangThai }) {
    await new sql.Request(transaction)
      .input('MaTK', sql.Int, maTK)
      .input('HoTen', sql.NVarChar(100), hoTen)
      .input('VaiTro', sql.VarChar(20), vaiTro)
      .input('TrangThai', sql.Bit, trangThai).query(`
        UPDATE TAI_KHOAN SET HoTen = @HoTen, VaiTro = @VaiTro, TrangThai = @TrangThai
        WHERE MaTK = @MaTK
      `);
  },

  async doiMatKhau(transaction, maTK, matKhauHash) {
    await new sql.Request(transaction)
      .input('MaTK', sql.Int, maTK)
      .input('MatKhauHash', sql.VarChar(255), matKhauHash)
      .query('UPDATE TAI_KHOAN SET MatKhauHash = @MatKhauHash WHERE MaTK = @MaTK');
  },
};

module.exports = taiKhoanRepo;
