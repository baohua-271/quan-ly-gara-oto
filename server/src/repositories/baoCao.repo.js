const { sql, poolPromise } = require('../config/db');

// SQL Server báo lỗi 3952 khi CSDL chưa bật ALLOW_SNAPSHOT_ISOLATION (xem database/03_bang_ky_thuat.sql).
const SQL_CHUA_BAT_SNAPSHOT = 3952;

const CAU_DOANH_SO_THEO_HIEU_XE = `
  WITH PhieuTrongKy AS (
    SELECT MaHieuXeApDung, TenHieuXeApDung, TongTien,
           ROW_NUMBER() OVER (
             PARTITION BY MaHieuXeApDung
             ORDER BY NgaySuaChua DESC, MaPhieuSuaChua DESC
           ) AS ThuTuMoiNhat
    FROM PHIEU_SUA_CHUA
    WHERE NgaySuaChua >= @TuNgay AND NgaySuaChua < @DenNgay
  )
  SELECT MaHieuXeApDung,
         MAX(CASE WHEN ThuTuMoiNhat = 1 THEN TenHieuXeApDung END) AS TenHieuXe,
         COUNT(*) AS SoLuotSua,
         SUM(CAST(TongTien AS DECIMAL(38, 0))) AS ThanhTien
  FROM PhieuTrongKy
  GROUP BY MaHieuXeApDung
  ORDER BY MaHieuXeApDung
`;

// Chỉ tính phát sinh từ ngày chốt tồn của từng vật tư trở đi (Spec 4.3, 7.3).
const CAU_BIEN_DONG_TON_KHO = `
  WITH Nhap AS (
    SELECT pn.MaVatTu,
           SUM(CASE WHEN pn.NgayNhap < @TuNgay THEN CAST(pn.SoLuongNhap AS BIGINT) ELSE 0 END) AS NhapTruocKy,
           SUM(CASE WHEN pn.NgayNhap >= @TuNgay THEN CAST(pn.SoLuongNhap AS BIGINT) ELSE 0 END) AS NhapTrongKy
    FROM PHIEU_NHAP_VAT_TU pn
    JOIN VAT_TU_PHU_TUNG vt ON vt.MaVatTu = pn.MaVatTu
    WHERE pn.NgayNhap >= vt.NgayChotTon AND pn.NgayNhap < @DenNgay
    GROUP BY pn.MaVatTu
  ),
  Xuat AS (
    SELECT ct.MaVatTu,
           SUM(CASE WHEN psc.NgaySuaChua < @TuNgay THEN CAST(ct.SoLuong AS BIGINT) ELSE 0 END) AS XuatTruocKy,
           SUM(CASE WHEN psc.NgaySuaChua >= @TuNgay THEN CAST(ct.SoLuong AS BIGINT) ELSE 0 END) AS XuatTrongKy
    FROM CT_PHIEU_SUA_CHUA ct
    JOIN PHIEU_SUA_CHUA psc ON psc.MaPhieuSuaChua = ct.MaPhieuSuaChua
    JOIN VAT_TU_PHU_TUNG vt ON vt.MaVatTu = ct.MaVatTu
    WHERE ct.MaVatTu IS NOT NULL
      AND psc.NgaySuaChua >= vt.NgayChotTon AND psc.NgaySuaChua < @DenNgay
    GROUP BY ct.MaVatTu
  )
  SELECT vt.MaVatTu, vt.TenVatTu, vt.DonViTinh, vt.NgayChotTon, vt.TonDauKy, vt.TrangThaiHoatDong,
         ISNULL(n.NhapTruocKy, 0) AS NhapTruocKy, ISNULL(n.NhapTrongKy, 0) AS NhapTrongKy,
         ISNULL(x.XuatTruocKy, 0) AS XuatTruocKy, ISNULL(x.XuatTrongKy, 0) AS XuatTrongKy
  FROM VAT_TU_PHU_TUNG vt
  LEFT JOIN Nhap n ON n.MaVatTu = vt.MaVatTu
  LEFT JOIN Xuat x ON x.MaVatTu = vt.MaVatTu
  ORDER BY vt.TenVatTu
`;

const chayTruyVanKy = (request, cauTruyVan, { tuNgay, denNgay }) =>
  request
    .input('TuNgay', sql.Date, tuNgay)
    .input('DenNgay', sql.Date, denNgay)
    .query(cauTruyVan)
    .then((result) => result.recordset);

/**
 * Đọc dữ liệu đã COMMIT trong một ảnh chụp nhất quán (SNAPSHOT, không dùng NOLOCK – Spec 8.1).
 * Nếu CSDL chưa bật snapshot thì chạy câu truy vấn đơn (vẫn chỉ đọc dữ liệu đã COMMIT).
 */
const docTrongAnhChup = async (cauTruyVan, ky) => {
  const pool = await poolPromise;
  const transaction = new sql.Transaction(pool);
  await transaction.begin(sql.ISOLATION_LEVEL.SNAPSHOT);
  try {
    const ketQua = await chayTruyVanKy(new sql.Request(transaction), cauTruyVan, ky);
    await transaction.commit();
    return ketQua;
  } catch (err) {
    try {
      await transaction.rollback();
    } catch {
      // Giao dịch đã bị hủy, không còn gì để hoàn tác.
    }
    if (err.number !== SQL_CHUA_BAT_SNAPSHOT) throw err;
    return chayTruyVanKy(pool.request(), cauTruyVan, ky);
  }
};

const baoCaoRepo = {
  /** BM5.1: tổng hợp phiếu sửa trong [tuNgay, denNgay) theo hiệu xe ghi trên phiếu. */
  async layDoanhSoTheoHieuXe(ky) {
    return docTrongAnhChup(CAU_DOANH_SO_THEO_HIEU_XE, ky);
  },

  /** BM5.2: tồn mở đầu, nhập/xuất trước kỳ và trong kỳ của từng vật tư. */
  async layBienDongTonKho(ky) {
    return docTrongAnhChup(CAU_BIEN_DONG_TON_KHO, ky);
  },
};

module.exports = baoCaoRepo;
