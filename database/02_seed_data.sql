-- ============================================================================
-- DỮ LIỆU MẪU BỔ SUNG (GIẢ ĐỊNH, PHỤC VỤ DEMO VÀ KIỂM THỬ)
-- Chạy SAU 01_init_schema.sql. Script chạy lại nhiều lần không tạo bản ghi trùng.
-- 1. Nâng danh mục lên quy mô khởi tạo của QĐ1, QĐ2: 10 hiệu xe, 200 vật tư, 100 loại tiền công.
-- 2. Bổ sung phiếu sửa tháng 10 (xuất 2 bugi) và phiếu thu tương ứng để tồn kho, công nợ khớp chứng từ.
-- ============================================================================

USE QuanLyGaraOto;
GO

-- 1a. Đủ 10 hiệu xe
INSERT INTO HIEU_XE (TenHieuXe)
SELECT v.Ten
FROM (VALUES (N'Mitsubishi'), (N'Nissan'), (N'VinFast')) v(Ten)
WHERE NOT EXISTS (SELECT 1 FROM HIEU_XE h WHERE h.TenHieuXe = v.Ten);
GO

-- 1b. Đủ 200 loại vật tư: 39 tên phụ tùng × 5 dòng xe = 195 loại, cộng 5 loại của script 01
WITH PhuTung AS (
    SELECT * FROM (VALUES
        (N'Lọc xăng', N'Cái', 220000), (N'Lọc gió động cơ', N'Cái', 210000),
        (N'Má phanh sau', N'Bộ', 950000), (N'Đĩa phanh trước', N'Cái', 1350000),
        (N'Đĩa phanh sau', N'Cái', 1150000), (N'Dầu phanh DOT4', N'Chai', 120000),
        (N'Nước làm mát', N'Can', 180000), (N'Dầu hộp số', N'Bình', 780000),
        (N'Dây curoa tổng', N'Sợi', 650000), (N'Dây curoa cam', N'Sợi', 1250000),
        (N'Bi tăng curoa', N'Cái', 720000), (N'Ắc quy 12V', N'Bình', 1650000),
        (N'Bóng đèn pha', N'Cái', 190000), (N'Bóng đèn hậu', N'Cái', 60000),
        (N'Cầu chì', N'Bộ', 50000), (N'Rơ le đề', N'Cái', 280000),
        (N'Gạt mưa trước', N'Bộ', 350000), (N'Gạt mưa sau', N'Cái', 180000),
        (N'Lốp xe', N'Cái', 1850000), (N'Van lốp', N'Cái', 30000),
        (N'Giảm xóc trước', N'Cái', 1750000), (N'Giảm xóc sau', N'Cái', 1450000),
        (N'Rô tuyn lái trong', N'Cái', 420000), (N'Rô tuyn lái ngoài', N'Cái', 390000),
        (N'Rô tuyn trụ đứng', N'Cái', 480000), (N'Cao su càng A', N'Cái', 260000),
        (N'Bi moay ơ', N'Cái', 890000), (N'Két nước', N'Cái', 2600000),
        (N'Bơm nước', N'Cái', 1350000), (N'Van hằng nhiệt', N'Cái', 380000),
        (N'Bơm xăng', N'Cái', 1900000), (N'Kim phun', N'Cái', 1200000),
        (N'Bô bin đánh lửa', N'Cái', 850000), (N'Cảm biến oxy', N'Cái', 1550000),
        (N'Gioăng nắp máy', N'Cái', 320000), (N'Phớt đầu trục cơ', N'Cái', 240000),
        (N'Gas điều hòa', N'Lần', 450000), (N'Lốc điều hòa', N'Cái', 5200000),
        (N'Bộ côn', N'Bộ', 3200000)
    ) p(Ten, DonVi, Gia)
), DongXe AS (
    SELECT * FROM (VALUES
        (N'xe hạng A', 80), (N'xe hạng B', 90), (N'xe hạng C', 100), (N'xe SUV', 120), (N'xe bán tải', 130)
    ) d(Ten, HeSo)
)
INSERT INTO VAT_TU_PHU_TUNG (TenVatTu, DonViTinh, DonGiaHienHanh, NgayChotTon, TonDauKy, SoLuongTon)
SELECT p.Ten + N' - ' + d.Ten, p.DonVi, p.Gia * d.HeSo / 100, '2026-10-01', 20, 20
FROM PhuTung p CROSS JOIN DongXe d
WHERE NOT EXISTS (SELECT 1 FROM VAT_TU_PHU_TUNG v WHERE v.TenVatTu = p.Ten + N' - ' + d.Ten);
GO

-- 1c. Đủ 100 loại tiền công: 19 công việc × 5 dòng xe = 95 loại, cộng 5 loại của script 01
WITH CongViec AS (
    SELECT * FROM (VALUES
        (N'Thay lọc gió', 50000), (N'Thay lọc xăng', 120000), (N'Thay dầu phanh', 200000),
        (N'Thay nước làm mát', 150000), (N'Thay dầu hộp số', 250000), (N'Thay dây curoa', 350000),
        (N'Thay ắc quy', 80000), (N'Thay bóng đèn', 50000), (N'Thay gạt mưa', 30000),
        (N'Thay và cân bằng lốp', 150000), (N'Cân chỉnh thước lái', 400000),
        (N'Thay giảm xóc', 450000), (N'Thay rô tuyn', 300000), (N'Thay bi moay ơ', 400000),
        (N'Thay két nước', 600000), (N'Vệ sinh kim phun', 500000), (N'Vệ sinh điều hòa', 450000),
        (N'Nạp gas điều hòa', 200000), (N'Thay bộ côn', 1500000)
    ) c(Ten, Gia)
), DongXe AS (
    SELECT * FROM (VALUES
        (N'xe hạng A', 80), (N'xe hạng B', 90), (N'xe hạng C', 100), (N'xe SUV', 120), (N'xe bán tải', 130)
    ) d(Ten, HeSo)
)
INSERT INTO TIEN_CONG (TenLoaiTienCong, DonGiaTienCong)
SELECT c.Ten + N' - ' + d.Ten, c.Gia * d.HeSo / 100
FROM CongViec c CROSS JOIN DongXe d
WHERE NOT EXISTS (SELECT 1 FROM TIEN_CONG t WHERE t.TenLoaiTienCong = c.Ten + N' - ' + d.Ten);
GO

-- 2. Lượt 20/10/2026 của xe 51A-123.45: thay 2 bugi (300.000 đ), khách trả đủ trong ngày.
--    Tồn bugi: 10 + 4 - 2 = 12 đầu tháng 11; 12 + 5 - 2 = 15 cuối tháng 11 (khớp SoLuongTon).
--    Nợ xe: 100.000 + 300.000 - 300.000 + 400.000 - 350.000 = 150.000 (khớp TienNo).
SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT 1 FROM PHIEU_SUA_CHUA WHERE BienSoApDung = '51A-123.45' AND NgaySuaChua = '2026-10-20'
)
BEGIN
    DECLARE @MaXe BIGINT = (SELECT MaXe FROM HO_SO_XE WHERE BienSo = '51A-123.45');
    DECLARE @MaTiepNhan BIGINT = (
        SELECT MaTiepNhan FROM TIEP_NHAN_XE WHERE MaXe = @MaXe AND NgayTiepNhan = '2026-10-20'
    );
    DECLARE @MaPhieu BIGINT;

    INSERT INTO PHIEU_SUA_CHUA
        (MaTiepNhan, NgaySuaChua, MaHieuXeApDung, TenHieuXeApDung, BienSoApDung, ChuXeApDung, TongTien, GhiChu)
    SELECT @MaTiepNhan, '2026-10-20', x.MaHieuXe, h.TenHieuXe, x.BienSo, x.TenChuXe, 300000, N'Bảo dưỡng tháng 10'
    FROM HO_SO_XE x JOIN HIEU_XE h ON h.MaHieuXe = x.MaHieuXe
    WHERE x.MaXe = @MaXe;
    SET @MaPhieu = SCOPE_IDENTITY();

    INSERT INTO CT_PHIEU_SUA_CHUA (MaPhieuSuaChua, NoiDung, MaVatTu, SoLuong, DonGiaApDung, MaTienCong, TienCongApDung)
    SELECT @MaPhieu, N'Thay hai bugi', v.MaVatTu, 2, 120000, t.MaTienCong, 60000
    FROM VAT_TU_PHU_TUNG v CROSS JOIN TIEN_CONG t
    WHERE v.TenVatTu = N'Bugi đánh lửa Iridium'
      AND t.TenLoaiTienCong = N'Thay bugi và kiểm tra hệ thống đánh lửa';

    INSERT INTO PHIEU_THU_TIEN
        (MaXe, NgayThuTien, SoTienThu, NoTruocThu, BienSoApDung, ChuXeApDung, DienThoaiApDung, EmailApDung, GhiChu)
    SELECT MaXe, '2026-10-20', 300000, 400000, BienSo, TenChuXe, DienThoai, Email, N'Thu đủ lần sửa tháng 10'
    FROM HO_SO_XE WHERE MaXe = @MaXe;
END
COMMIT TRANSACTION;
GO
