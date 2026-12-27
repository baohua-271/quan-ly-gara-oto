/*
    05_test_queries.sql
    Truy van doi soat cong no, ton kho va du lieu mau xe chi Lan.
    Phan dau chi doc du lieu. Phan cuoi la rollback test, moi thay doi
    deu nam trong transaction va bi ROLLBACK khi vi pham CHECK ton kho.
*/

USE [QuanLyGaraOto];
GO
SET NOCOUNT ON;
GO

/* ============================================================================
   1. DOI SOAT BAT BIEN CONG NO CUA TAT CA XE
   TienNo = NoDauKy + tong phieu sua tu NgayChotNo - tong phieu thu tu NgayChotNo.
   ============================================================================ */
SELECT
    hs.MaXe,
    hs.BienSo,
    hs.NoDauKy,
    hs.TienNo AS TienNoHienTai,
    CONVERT(DECIMAL(38,0), hs.NoDauKy)
        + ISNULL(ps.TongTienSua, CONVERT(DECIMAL(38,0), 0))
        - ISNULL(pt.TongTienThu, CONVERT(DECIMAL(38,0), 0)) AS TienNoTheoChungTu,
    CONVERT(DECIMAL(38,0), hs.TienNo)
        -
    (
        CONVERT(DECIMAL(38,0), hs.NoDauKy)
        + ISNULL(ps.TongTienSua, CONVERT(DECIMAL(38,0), 0))
        - ISNULL(pt.TongTienThu, CONVERT(DECIMAL(38,0), 0))
    ) AS ChenhLech,
    CASE
        WHEN CONVERT(DECIMAL(38,0), hs.TienNo) =
             CONVERT(DECIMAL(38,0), hs.NoDauKy)
             + ISNULL(ps.TongTienSua, CONVERT(DECIMAL(38,0), 0))
             - ISNULL(pt.TongTienThu, CONVERT(DECIMAL(38,0), 0))
        THEN N'KHOP'
        ELSE N'LECH - CAN KIEM TRA'
    END AS KetQuaDoiSoat
FROM dbo.HO_SO_XE AS hs
OUTER APPLY
(
    SELECT SUM(CONVERT(DECIMAL(38,0), psc.TongTien)) AS TongTienSua
    FROM dbo.TIEP_NHAN_XE AS tn
    INNER JOIN dbo.PHIEU_SUA_CHUA AS psc ON psc.MaTiepNhan = tn.MaTiepNhan
    WHERE tn.MaXe = hs.MaXe
      AND psc.NgaySuaChua >= hs.NgayChotNo
) AS ps
OUTER APPLY
(
    SELECT SUM(CONVERT(DECIMAL(38,0), ptt.SoTienThu)) AS TongTienThu
    FROM dbo.PHIEU_THU_TIEN AS ptt
    WHERE ptt.MaXe = hs.MaXe
      AND ptt.NgayThuTien >= hs.NgayChotNo
) AS pt
ORDER BY hs.BienSo;
GO

/* ============================================================================
   2. DOI SOAT BAT BIEN TON KHO CUA TAT CA VAT TU
   SoLuongTon = TonDauKy + nhap tu NgayChotTon - xuat tu NgayChotTon.
   Ngay xuat lay theo PHIEU_SUA_CHUA.NgaySuaChua.
   ============================================================================ */
SELECT
    v.MaVatTu,
    v.TenVatTu,
    v.TonDauKy,
    v.SoLuongTon AS SoLuongTonHienTai,
    CONVERT(BIGINT,
        CONVERT(DECIMAL(38,0), v.TonDauKy)
        + ISNULL(pn.TongNhap, CONVERT(DECIMAL(38,0), 0))
        - ISNULL(xuat.TongXuat, CONVERT(DECIMAL(38,0), 0))
    ) AS SoLuongTonTheoChungTu,
    CONVERT(DECIMAL(38,0), v.SoLuongTon)
        -
    (
        CONVERT(DECIMAL(38,0), v.TonDauKy)
        + ISNULL(pn.TongNhap, CONVERT(DECIMAL(38,0), 0))
        - ISNULL(xuat.TongXuat, CONVERT(DECIMAL(38,0), 0))
    ) AS ChenhLech,
    CASE
        WHEN CONVERT(DECIMAL(38,0), v.SoLuongTon) =
             CONVERT(DECIMAL(38,0), v.TonDauKy)
             + ISNULL(pn.TongNhap, CONVERT(DECIMAL(38,0), 0))
             - ISNULL(xuat.TongXuat, CONVERT(DECIMAL(38,0), 0))
        THEN N'KHOP'
        ELSE N'LECH - CAN KIEM TRA'
    END AS KetQuaDoiSoat
FROM dbo.VAT_TU_PHU_TUNG AS v
OUTER APPLY
(
    SELECT SUM(CONVERT(DECIMAL(38,0), pnv.SoLuongNhap)) AS TongNhap
    FROM dbo.PHIEU_NHAP_VAT_TU AS pnv
    WHERE pnv.MaVatTu = v.MaVatTu
      AND pnv.NgayNhap >= v.NgayChotTon
) AS pn
OUTER APPLY
(
    SELECT SUM(CONVERT(DECIMAL(38,0), ct.SoLuong)) AS TongXuat
    FROM dbo.CT_PHIEU_SUA_CHUA AS ct
    INNER JOIN dbo.PHIEU_SUA_CHUA AS psc ON psc.MaPhieuSuaChua = ct.MaPhieuSuaChua
    WHERE ct.MaVatTu = v.MaVatTu
      AND psc.NgaySuaChua >= v.NgayChotTon
) AS xuat
ORDER BY v.TenVatTu;
GO

/* ============================================================================
   3. DOI SOAT RIENG DU LIEU MAU XE CHI LAN
   Ky vong: no dau 100.000; phieu sua 400.000; no truoc thu 500.000;
   thu 350.000; no con 150.000. Bugi: 12 + 4 + 1 - 2 = 15.
   ============================================================================ */
SELECT
    hs.BienSo,
    hs.TenChuXe,
    hs.NoDauKy,
    psc.MaPhieuSuaChua,
    psc.TongTien AS TongTienPhieuSua,
    ptt.SoTienThu,
    ptt.NoTruocThu,
    ptt.NoSauThu,
    hs.TienNo AS TienNoHienTai
FROM dbo.HO_SO_XE AS hs
LEFT JOIN dbo.TIEP_NHAN_XE AS tn ON tn.MaXe = hs.MaXe
LEFT JOIN dbo.PHIEU_SUA_CHUA AS psc
    ON psc.MaTiepNhan = tn.MaTiepNhan
   AND psc.GhiChu = N'Phiếu mẫu đối soát xe chị Lan'
LEFT JOIN dbo.PHIEU_THU_TIEN AS ptt
    ON ptt.MaXe = hs.MaXe
   AND ptt.GhiChu = N'Thu một phần công nợ - dữ liệu mẫu'
WHERE hs.BienSo = '51A-123.45';
GO

SELECT
    hs.BienSo,
    v.TenVatTu,
    v.TonDauKy,
    ISNULL(pn.TongNhap, 0) AS TongNhap,
    ISNULL(xuat.TongXuat, 0) AS TongXuat,
    v.SoLuongTon AS SoLuongTonHienTai,
    v.TonDauKy + ISNULL(pn.TongNhap, 0) - ISNULL(xuat.TongXuat, 0) AS SoLuongTonTheoChungTu
FROM dbo.HO_SO_XE AS hs
CROSS JOIN dbo.VAT_TU_PHU_TUNG AS v
OUTER APPLY
(
    SELECT SUM(pnv.SoLuongNhap) AS TongNhap
    FROM dbo.PHIEU_NHAP_VAT_TU AS pnv
    WHERE pnv.MaVatTu = v.MaVatTu
      AND pnv.NgayNhap >= v.NgayChotTon
) AS pn
OUTER APPLY
(
    SELECT SUM(ct.SoLuong) AS TongXuat
    FROM dbo.CT_PHIEU_SUA_CHUA AS ct
    INNER JOIN dbo.PHIEU_SUA_CHUA AS psc ON psc.MaPhieuSuaChua = ct.MaPhieuSuaChua
    INNER JOIN dbo.TIEP_NHAN_XE AS tn ON tn.MaTiepNhan = psc.MaTiepNhan
    WHERE ct.MaVatTu = v.MaVatTu
      AND psc.NgaySuaChua >= v.NgayChotTon
) AS xuat
WHERE hs.BienSo = '51A-123.45'
  AND v.TenVatTu = N'Bugi đánh lửa Iridium';
GO

SELECT
    psc.MaPhieuSuaChua,
    ct.NoiDung,
    ct.SoLuong,
    ct.DonGiaApDung,
    ct.TienCongApDung,
    ct.ThanhTien
FROM dbo.PHIEU_SUA_CHUA AS psc
INNER JOIN dbo.TIEP_NHAN_XE AS tn ON tn.MaTiepNhan = psc.MaTiepNhan
INNER JOIN dbo.HO_SO_XE AS hs ON hs.MaXe = tn.MaXe
INNER JOIN dbo.CT_PHIEU_SUA_CHUA AS ct ON ct.MaPhieuSuaChua = psc.MaPhieuSuaChua
WHERE hs.BienSo = '51A-123.45'
  AND psc.GhiChu = N'Phiếu mẫu đối soát xe chị Lan'
ORDER BY ct.MaCTPSC;
GO

/* ============================================================================
   4. TEST ROLLBACK AN TOAN
   Mo phong mot transaction da cong no, sau do co gang xuat 20 bugi trong khi
   seed data chi con 15. CHECK constraint chan so ton am; ca transaction bi
   ROLLBACK, nen TienNo va SoLuongTon phai giu nguyen.

   Phan nay chi chay neu con du lieu mau xe chi Lan va bugi mau.
   ============================================================================ */
DECLARE @MaXeTest BIGINT;
DECLARE @MaVatTuTest INT;
DECLARE @NoTruocTest BIGINT;
DECLARE @TonTruocTest INT;

SELECT @MaXeTest = MaXe
FROM dbo.HO_SO_XE
WHERE BienSo = '51A-123.45';

SELECT @MaVatTuTest = MaVatTu
FROM dbo.VAT_TU_PHU_TUNG
WHERE TenVatTu = N'Bugi đánh lửa Iridium';

IF @MaXeTest IS NULL OR @MaVatTuTest IS NULL
BEGIN
    ;THROW 51050, N'Khong tim thay du lieu mau xe chi Lan/bugi. Hay chay 04_seed_data.sql truoc.', 1;
END;

SELECT @NoTruocTest = TienNo FROM dbo.HO_SO_XE WHERE MaXe = @MaXeTest;
SELECT @TonTruocTest = SoLuongTon FROM dbo.VAT_TU_PHU_TUNG WHERE MaVatTu = @MaVatTuTest;

IF @TonTruocTest >= 20
BEGIN
    ;THROW 51051, N'Test rollback nay can ton bugi duoi 20 de kich hoat CHECK constraint; khong thay doi du lieu.', 1;
END;

BEGIN TRY
    BEGIN TRANSACTION;

    -- Buoc 1: gia lap viec tang cong no trong transaction.
    UPDATE dbo.HO_SO_XE
    SET TienNo = TienNo + 400000
    WHERE MaXe = @MaXeTest;

    -- Buoc 2: co tinh xuat 20, vuot ton hien tai; CHECK constraint se bao loi.
    UPDATE dbo.VAT_TU_PHU_TUNG
    SET SoLuongTon = SoLuongTon - 20
    WHERE MaVatTu = @MaVatTuTest;

    -- Khong mong doi den duoc COMMIT trong seed data chuan.
    COMMIT TRANSACTION;
    PRINT N'CANH BAO: transaction da commit; kiem tra lai ton kho va du lieu mau.';
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0
        ROLLBACK TRANSACTION;

    SELECT
        ERROR_NUMBER() AS MaLoi,
        ERROR_MESSAGE() AS NoiDungLoi,
        N'Transaction da duoc rollback sau loi ton kho.' AS KetQuaTest;
END CATCH;

SELECT
    hs.BienSo,
    hs.TienNo AS TienNoSauTest,
    @NoTruocTest AS TienNoTruocTest,
    CASE WHEN hs.TienNo = @NoTruocTest THEN N'PASS - NO KHONG DOI' ELSE N'FAIL' END AS KiemTraNo,
    v.TenVatTu,
    v.SoLuongTon AS TonSauTest,
    @TonTruocTest AS TonTruocTest,
    CASE WHEN v.SoLuongTon = @TonTruocTest THEN N'PASS - TON KHONG DOI' ELSE N'FAIL' END AS KiemTraTon
FROM dbo.HO_SO_XE AS hs
CROSS JOIN dbo.VAT_TU_PHU_TUNG AS v
WHERE hs.MaXe = @MaXeTest
  AND v.MaVatTu = @MaVatTuTest;
GO
