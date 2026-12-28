-- ============================================================================
-- RÀNG BUỘC VÀ CHỈ MỤC BỔ SUNG (Spec 7.5 và từ điển dữ liệu mục 9)
-- Chạy SAU 03_bang_ky_thuat.sql bằng tài khoản quản trị. Chạy lại nhiều lần không lỗi.
-- Không thêm, sửa hoặc xóa dữ liệu, không đổi cột.
--
-- KHÔNG tạo trigger trên PHIEU_SUA_CHUA, PHIEU_THU_TIEN, PHIEU_NHAP_VAT_TU: tầng repository
-- dùng INSERT ... OUTPUT không kèm INTO, SQL Server báo lỗi 334 nếu bảng có trigger đang bật.
-- Điều kiện về ngày được kiểm tra ở tầng service và đối soát lại bằng 07_doi_soat.sql.
-- ============================================================================

USE QuanLyGaraOto;
GO
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- ----------------------------------------------------------------------------
-- 1. Chỉ mục cho FN-02: đếm và liệt kê phiếu sửa theo lượt tiếp nhận.
-- ----------------------------------------------------------------------------
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID(N'dbo.PHIEU_SUA_CHUA') AND name = N'IX_PHIEU_SUA_CHUA_MaTiepNhan'
)
    CREATE INDEX IX_PHIEU_SUA_CHUA_MaTiepNhan ON dbo.PHIEU_SUA_CHUA (MaTiepNhan, MaPhieuSuaChua);
GO

-- ----------------------------------------------------------------------------
-- 2. Các cột bắt buộc không được là chuỗi rỗng hoặc chỉ có dấu cách.
--    Thêm tất cả hoặc không thêm gì. Nếu dữ liệu cũ vi phạm, SQL Server báo lỗi 547
--    kèm tên ràng buộc: sửa dữ liệu ở cột đó rồi chạy lại.
-- ----------------------------------------------------------------------------
SET XACT_ABORT ON;
DECLARE @Lenh NVARCHAR(MAX);

SELECT @Lenh = STRING_AGG(
    CAST(N'ALTER TABLE dbo.' + QUOTENAME(c.Bang) + N' WITH CHECK ADD CONSTRAINT '
        + QUOTENAME(N'CK_' + c.Bang + N'_' + c.Cot + N'_KhongRong')
        + N' CHECK (LEN(LTRIM(' + QUOTENAME(c.Cot) + N')) > 0);' AS NVARCHAR(MAX)),
    NCHAR(10))
FROM (VALUES
    (N'TAI_KHOAN', N'TenDangNhap'),
    (N'TAI_KHOAN', N'HoTen'),
    (N'HIEU_XE', N'TenHieuXe'),
    (N'TIEN_CONG', N'TenLoaiTienCong'),
    (N'HO_SO_XE', N'BienSo'),
    (N'HO_SO_XE', N'TenChuXe'),
    (N'HO_SO_XE', N'DienThoai'),
    (N'HO_SO_XE', N'DiaChi'),
    (N'VAT_TU_PHU_TUNG', N'TenVatTu'),
    (N'VAT_TU_PHU_TUNG', N'DonViTinh'),
    (N'PHIEU_SUA_CHUA', N'TenHieuXeApDung'),
    (N'PHIEU_SUA_CHUA', N'BienSoApDung'),
    (N'PHIEU_SUA_CHUA', N'ChuXeApDung'),
    (N'CT_PHIEU_SUA_CHUA', N'NoiDung'),
    (N'PHIEU_THU_TIEN', N'BienSoApDung'),
    (N'PHIEU_THU_TIEN', N'ChuXeApDung'),
    (N'PHIEU_THU_TIEN', N'DienThoaiApDung')
) AS c(Bang, Cot)
WHERE OBJECT_ID(N'dbo.CK_' + c.Bang + N'_' + c.Cot + N'_KhongRong', N'C') IS NULL;

IF @Lenh IS NOT NULL
BEGIN
    BEGIN TRANSACTION;
    EXEC sys.sp_executesql @Lenh;
    COMMIT TRANSACTION;
END;
GO

-- Kết quả mong đợi: 17 ràng buộc, 1 chỉ mục.
SELECT
    (SELECT COUNT(*) FROM sys.check_constraints WHERE name LIKE N'CK[_]%[_]KhongRong') AS SoRangBuoc,
    (SELECT COUNT(*) FROM sys.indexes WHERE name = N'IX_PHIEU_SUA_CHUA_MaTiepNhan') AS SoChiMuc;
GO
