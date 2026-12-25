const { sql, poolPromise } = require('../config/db');

// Mỗi tiêu chí bỏ trống thì không lọc; các tiêu chí đã nhập ghép bằng AND (Spec 3.3).
const DIEU_KIEN = `
  (@KhoaSoKhop IS NULL OR REPLACE(REPLACE(x.BienSo, '-', ''), '.', '') LIKE @KhoaSoKhop ESCAPE '!')
  AND (@MaHieuXe IS NULL OR x.MaHieuXe = @MaHieuXe)
  AND (@TenChuXe IS NULL OR x.TenChuXe LIKE @TenChuXe ESCAPE '!')
  AND (@ConNo = 0 OR x.TienNo > 0)
`;

/** Tìm đúng ký tự người dùng gõ, không coi %, _ và [ là ký tự đại diện. */
const taoMauLike = (chuoi) => (chuoi ? `%${chuoi.replace(/[!%_[]/g, '!$&')}%` : null);

const traCuuRepo = {
  async timXe({ khoaSoKhop, maHieuXe, tenChuXe, conNo, trang, soDong }) {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input('KhoaSoKhop', sql.VarChar(50), taoMauLike(khoaSoKhop))
      .input('MaHieuXe', sql.Int, maHieuXe)
      .input('TenChuXe', sql.NVarChar(210), taoMauLike(tenChuXe))
      .input('ConNo', sql.Bit, conNo)
      .input('BoQua', sql.Int, (trang - 1) * soDong)
      .input('SoDong', sql.Int, soDong).query(`
        SELECT COUNT(*) AS TongSo FROM HO_SO_XE x WHERE ${DIEU_KIEN};
        SELECT x.MaXe, x.BienSo, hx.TenHieuXe, x.TenChuXe, x.TienNo
        FROM HO_SO_XE x JOIN HIEU_XE hx ON hx.MaHieuXe = x.MaHieuXe
        WHERE ${DIEU_KIEN}
        ORDER BY x.BienSo
        OFFSET @BoQua ROWS FETCH NEXT @SoDong ROWS ONLY;
      `);
    return { tongSo: result.recordsets[0][0].TongSo, danhSach: result.recordsets[1] };
  },
};

module.exports = traCuuRepo;
