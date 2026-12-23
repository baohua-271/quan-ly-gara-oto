const { sql, poolPromise } = require("../config/db");

const quyDinhRepo = {
  async getAllData() {
    const pool = await poolPromise;
    const thamSo = await pool.request().query("SELECT * FROM THAM_SO");
    const hieuXe = await pool
      .request()
      .query("SELECT * FROM HIEU_XE ORDER BY TenHieuXe");
    const vatTu = await pool
      .request()
      .query("SELECT * FROM VAT_TU ORDER BY TenVatTu");
    const tienCong = await pool
      .request()
      .query("SELECT * FROM TIEN_CONG ORDER BY NoiDungCong");
    return {
      thamSo: thamSo.recordset,
      hieuXe: hieuXe.recordset,
      vatTu: vatTu.recordset,
      tienCong: tienCong.recordset,
    };
  },

  async updateThamSo(tenThamSo, giaTri) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("TenThamSo", sql.VarChar(50), tenThamSo)
      .input("GiaTri", sql.Int, giaTri)
      .query(
        "UPDATE THAM_SO SET GiaTri = @GiaTri WHERE TenThamSo = @TenThamSo",
      );
  },

  async addHieuXe(tenHieuXe) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("TenHieuXe", sql.NVarChar(50), tenHieuXe)
      .query("INSERT INTO HIEU_XE (TenHieuXe) VALUES (@TenHieuXe)");
  },

  async deleteHieuXe(maHieuXe) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("MaHieuXe", sql.Int, maHieuXe)
      .query("DELETE FROM HIEU_XE WHERE MaHieuXe = @MaHieuXe");
  },

  async addVatTu(tenVatTu, donGiaHienTai, soLuongTon) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("TenVatTu", sql.NVarChar(100), tenVatTu)
      .input("DonGiaHienTai", sql.Decimal(18, 0), donGiaHienTai)
      .input("SoLuongTon", sql.Int, soLuongTon)
      .query(
        "INSERT INTO VAT_TU (TenVatTu, DonGiaHienTai, SoLuongTon) VALUES (@TenVatTu, @DonGiaHienTai, @SoLuongTon)",
      );
  },

  async nhapKhoVatTu(maVatTu, soLuongNhap, donGiaMoi) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("MaVatTu", sql.Int, maVatTu)
      .input("SoLuongNhap", sql.Int, soLuongNhap)
      .input("DonGiaMoi", sql.Decimal(18, 0), donGiaMoi).query(`
        UPDATE VAT_TU 
        SET SoLuongTon = SoLuongTon + @SoLuongNhap,
            DonGiaHienTai = CASE WHEN @DonGiaMoi > 0 THEN @DonGiaMoi ELSE DonGiaHienTai END
        WHERE MaVatTu = @MaVatTu
      `);
  },

  async addTienCong(noiDungCong, mucTienCong) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("NoiDungCong", sql.NVarChar(100), noiDungCong)
      .input("MucTienCong", sql.Decimal(18, 0), mucTienCong)
      .query(
        "INSERT INTO TIEN_CONG (NoiDungCong, MucTienCong) VALUES (@NoiDungCong, @MucTienCong)",
      );
  },
};

module.exports = quyDinhRepo;
