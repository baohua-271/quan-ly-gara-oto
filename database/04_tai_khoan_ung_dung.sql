-- ============================================================================
-- TÀI KHOẢN CSDL QUYỀN TỐI THIỂU CHO ỨNG DỤNG (Spec 6.4, 8.3)
-- Chạy SAU 03_bang_ky_thuat.sql bằng tài khoản quản trị. Chạy lại nhiều lần không lỗi.
-- Đổi mật khẩu dưới đây trước khi triển khai và ghi cùng giá trị vào server/.env.
-- ============================================================================

USE master;
GO
IF SUSER_ID(N'gara_app') IS NULL
    CREATE LOGIN gara_app WITH PASSWORD = N'GaraApp@2026', DEFAULT_DATABASE = QuanLyGaraOto;
GO

-- Đọc lịch sử sao lưu để biết khi nào đến hạn sao lưu tiếp.
USE msdb;
GO
IF USER_ID(N'gara_app') IS NULL CREATE USER gara_app FOR LOGIN gara_app;
GO
GRANT SELECT ON dbo.backupset TO gara_app;
GO

USE QuanLyGaraOto;
GO
IF USER_ID(N'gara_app') IS NULL CREATE USER gara_app FOR LOGIN gara_app;
GO
-- Khi phục hồi CSDL sang máy khác, nối lại người dùng với tài khoản đăng nhập của máy đó.
ALTER USER gara_app WITH LOGIN = gara_app;
GO

-- Ứng dụng không xóa dữ liệu nên không được cấp DELETE.
GRANT SELECT, INSERT, UPDATE ON SCHEMA::dbo TO gara_app;
-- Nhật ký chỉ được thêm và đọc.
DENY UPDATE, DELETE ON dbo.NHAT_KY_KIEM_TOAN TO gara_app;
GRANT BACKUP DATABASE TO gara_app;
GO
