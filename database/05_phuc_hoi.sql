-- ============================================================================
-- PHỤC HỒI CSDL TỪ BẢN SAO LƯU (Spec 6.4: RPO <= 24 giờ, RTO <= 4 giờ)
-- Chỉ người quản lý thực hiện, bằng tài khoản quản trị SQL Server.
-- Sửa @TepSaoLuu thành tệp .bak mới nhất rồi chạy toàn bộ script.
-- Mặc định phục hồi ra CSDL riêng để kiểm tra, KHÔNG ghi đè CSDL đang chạy.
-- Muốn thay CSDL đang chạy: dừng ứng dụng, đổi @TenCsdl thành QuanLyGaraOto, @GhiDe = 1,
-- sau đó chạy lại 04_tai_khoan_ung_dung.sql.
-- ============================================================================

USE master;
GO
DECLARE @TepSaoLuu NVARCHAR(400) = N'D:\SaoLuuGara\QuanLyGaraOto_YYYYMMDD_HHMMSS.bak';
DECLARE @TenCsdl SYSNAME = N'QuanLyGaraOto_PhucHoi';
DECLARE @GhiDe BIT = 0;

-- 1. Kiểm tra tệp còn nguyên vẹn trước khi phục hồi.
RESTORE VERIFYONLY FROM DISK = @TepSaoLuu WITH CHECKSUM;
IF @@ERROR <> 0 RETURN;

IF DB_ID(@TenCsdl) IS NOT NULL AND @GhiDe = 0
BEGIN
    RAISERROR(N'CSDL %s đã có. Đổi @TenCsdl hoặc đặt @GhiDe = 1.', 16, 1, @TenCsdl);
    RETURN;
END;

-- 2. Đặt tệp dữ liệu và nhật ký vào thư mục mặc định của máy chủ.
DECLARE @ThuMuc NVARCHAR(400) = CONVERT(NVARCHAR(400), SERVERPROPERTY('InstanceDefaultDataPath'));
DECLARE @TepDuLieu NVARCHAR(500) = @ThuMuc + @TenCsdl + N'.mdf';
DECLARE @TepLog NVARCHAR(500) = @ThuMuc + @TenCsdl + N'_log.ldf';

IF DB_ID(@TenCsdl) IS NOT NULL
BEGIN
    DECLARE @Lenh NVARCHAR(500) =
        N'ALTER DATABASE ' + QUOTENAME(@TenCsdl) + N' SET SINGLE_USER WITH ROLLBACK IMMEDIATE';
    EXEC (@Lenh);
END;

RESTORE DATABASE @TenCsdl FROM DISK = @TepSaoLuu
WITH MOVE N'QuanLyGaraOto' TO @TepDuLieu,
     MOVE N'QuanLyGaraOto_log' TO @TepLog,
     CHECKSUM, REPLACE, RECOVERY;

IF @GhiDe = 1
BEGIN
    SET @Lenh = N'ALTER DATABASE ' + QUOTENAME(@TenCsdl) + N' SET MULTI_USER';
    EXEC (@Lenh);
END;
GO
