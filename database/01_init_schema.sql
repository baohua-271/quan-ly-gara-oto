-- ============================================================================
-- KỊCH BẢN KHỞI TẠO CSDL HỆ THỐNG QUẢN LÝ GARA Ô TÔ (CHUẨN SPEC v1.0 - 70 CỘT)
-- Hệ quản trị CSDL: Microsoft SQL Server 2022
-- ============================================================================

USE master;
GO

IF EXISTS (SELECT name FROM sys.databases WHERE name = N'QuanLyGaraOto')
BEGIN
    ALTER DATABASE QuanLyGaraOto SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE QuanLyGaraOto;
END
GO

CREATE DATABASE QuanLyGaraOto;
GO

USE QuanLyGaraOto;
GO

-- ============================================================================
-- 1. BẢNG HỆ THỐNG (ĐĂNG NHẬP & PHÂN QUYỀN 4 VAI TRÒ)
-- ============================================================================

CREATE TABLE TAI_KHOAN (
    MaTK INT IDENTITY(1,1) PRIMARY KEY,
    TenDangNhap VARCHAR(50) NOT NULL UNIQUE,
    MatKhauHash VARCHAR(255) NOT NULL,
    HoTen NVARCHAR(100) NOT NULL,
    VaiTro VARCHAR(20) NOT NULL CHECK (VaiTro IN ('TiepNhan', 'KyThuat', 'ThuNgan', 'QuanLy')),
    TrangThai BIT NOT NULL DEFAULT 1
);
GO

-- ============================================================================
-- 2. MƯỜI BẢNG NGHIỆP VỤ CHÍNH (ĐÚNG TỪ ĐIỂN DỮ LIỆU MỤC 9 - 70 CỘT)
-- ============================================================================

-- 9.1. HIEU_XE (3 cột)
CREATE TABLE HIEU_XE (
    MaHieuXe INT IDENTITY(1,1) PRIMARY KEY,
    TenHieuXe NVARCHAR(50) NOT NULL UNIQUE,
    TrangThaiHoatDong BIT NOT NULL DEFAULT 1
);
GO

-- 9.2. TIEN_CONG (4 cột)
CREATE TABLE TIEN_CONG (
    MaTienCong INT IDENTITY(1,1) PRIMARY KEY,
    TenLoaiTienCong NVARCHAR(100) NOT NULL UNIQUE,
    DonGiaTienCong BIGINT NOT NULL CHECK (DonGiaTienCong >= 0),
    TrangThaiHoatDong BIT NOT NULL DEFAULT 1
);
GO

-- 9.3. THAM_SO (5 cột)
CREATE TABLE THAM_SO (
    TenThamSo VARCHAR(50) PRIMARY KEY,
    GiaTri INT NOT NULL CHECK (GiaTri > 0),
    MoTa NVARCHAR(255) NULL,
    CapNhatLuc DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    PhienBan ROWVERSION
);
GO

-- 9.4. HO_SO_XE (10 cột)
CREATE TABLE HO_SO_XE (
    MaXe BIGINT IDENTITY(1,1) PRIMARY KEY,
    BienSo VARCHAR(20) NOT NULL UNIQUE,
    MaHieuXe INT NOT NULL,
    TenChuXe NVARCHAR(100) NOT NULL,
    DienThoai VARCHAR(20) NOT NULL,
    DiaChi NVARCHAR(255) NOT NULL,
    Email VARCHAR(254) NULL,
    NgayChotNo DATE NOT NULL,
    NoDauKy BIGINT NOT NULL CHECK (NoDauKy >= 0),
    TienNo BIGINT NOT NULL CHECK (TienNo >= 0),
    CONSTRAINT FK_HO_SO_XE_HIEU_XE FOREIGN KEY (MaHieuXe) REFERENCES HIEU_XE(MaHieuXe)
);
GO

-- 9.5. TIEP_NHAN_XE (4 cột)
CREATE TABLE TIEP_NHAN_XE (
    MaTiepNhan BIGINT IDENTITY(1,1) PRIMARY KEY,
    MaXe BIGINT NOT NULL,
    NgayTiepNhan DATE NOT NULL,
    GhiChu NVARCHAR(500) NULL,
    CONSTRAINT UQ_TIEP_NHAN_XE_MaXe_Ngay UNIQUE (MaXe, NgayTiepNhan),
    CONSTRAINT FK_TIEP_NHAN_XE_HO_SO_XE FOREIGN KEY (MaXe) REFERENCES HO_SO_XE(MaXe)
);
GO

-- 9.6. VAT_TU_PHU_TUNG (8 cột)
CREATE TABLE VAT_TU_PHU_TUNG (
    MaVatTu INT IDENTITY(1,1) PRIMARY KEY,
    TenVatTu NVARCHAR(100) NOT NULL UNIQUE,
    DonViTinh NVARCHAR(20) NOT NULL,
    DonGiaHienHanh BIGINT NOT NULL CHECK (DonGiaHienHanh >= 0),
    NgayChotTon DATE NOT NULL,
    TonDauKy INT NOT NULL CHECK (TonDauKy >= 0),
    SoLuongTon INT NOT NULL CHECK (SoLuongTon >= 0),
    TrangThaiHoatDong BIT NOT NULL DEFAULT 1
);
GO

-- 9.7. PHIEU_NHAP_VAT_TU (7 cột)
CREATE TABLE PHIEU_NHAP_VAT_TU (
    MaPhieuNhap BIGINT IDENTITY(1,1) PRIMARY KEY,
    MaVatTu INT NOT NULL,
    NgayNhap DATE NOT NULL,
    SoLuongNhap INT NOT NULL CHECK (SoLuongNhap > 0),
    DonGiaNhap BIGINT NOT NULL CHECK (DonGiaNhap >= 0),
    ThanhTienNhap AS (CAST(SoLuongNhap AS BIGINT) * DonGiaNhap) PERSISTED,
    GhiChu NVARCHAR(500) NULL,
    CONSTRAINT FK_PHIEU_NHAP_VAT_TU FOREIGN KEY (MaVatTu) REFERENCES VAT_TU_PHU_TUNG(MaVatTu)
);
GO

-- 9.8. PHIEU_SUA_CHUA (9 cột)
CREATE TABLE PHIEU_SUA_CHUA (
    MaPhieuSuaChua BIGINT IDENTITY(1,1) PRIMARY KEY,
    MaTiepNhan BIGINT NOT NULL,
    NgaySuaChua DATE NOT NULL,
    MaHieuXeApDung INT NOT NULL,
    TenHieuXeApDung NVARCHAR(50) NOT NULL,
    BienSoApDung VARCHAR(20) NOT NULL,
    ChuXeApDung NVARCHAR(100) NOT NULL,
    TongTien BIGINT NOT NULL CHECK (TongTien >= 0),
    GhiChu NVARCHAR(500) NULL,
    CONSTRAINT FK_PHIEU_SUA_CHUA_TIEP_NHAN FOREIGN KEY (MaTiepNhan) REFERENCES TIEP_NHAN_XE(MaTiepNhan),
    CONSTRAINT FK_PHIEU_SUA_CHUA_HIEU_XE FOREIGN KEY (MaHieuXeApDung) REFERENCES HIEU_XE(MaHieuXe)
);
GO

-- 9.9. CT_PHIEU_SUA_CHUA (9 cột)
CREATE TABLE CT_PHIEU_SUA_CHUA (
    MaCTPSC BIGINT IDENTITY(1,1) PRIMARY KEY,
    MaPhieuSuaChua BIGINT NOT NULL,
    NoiDung NVARCHAR(255) NOT NULL,
    MaVatTu INT NULL,
    SoLuong INT NOT NULL CHECK (SoLuong >= 0),
    DonGiaApDung BIGINT NOT NULL CHECK (DonGiaApDung >= 0),
    MaTienCong INT NOT NULL,
    TienCongApDung BIGINT NOT NULL CHECK (TienCongApDung >= 0),
    ThanhTien AS (CAST(SoLuong AS BIGINT) * DonGiaApDung + TienCongApDung) PERSISTED,
    CONSTRAINT FK_CTPSC_PHIEU_SUA_CHUA FOREIGN KEY (MaPhieuSuaChua) REFERENCES PHIEU_SUA_CHUA(MaPhieuSuaChua),
    CONSTRAINT FK_CTPSC_VAT_TU FOREIGN KEY (MaVatTu) REFERENCES VAT_TU_PHU_TUNG(MaVatTu),
    CONSTRAINT FK_CTPSC_TIEN_CONG FOREIGN KEY (MaTienCong) REFERENCES TIEN_CONG(MaTienCong),
    CONSTRAINT CK_CTPSC_VatTu_SoLuong CHECK (
        (MaVatTu IS NULL AND SoLuong = 0 AND DonGiaApDung = 0) OR
        (MaVatTu IS NOT NULL AND SoLuong > 0 AND DonGiaApDung >= 0)
    )
);
GO

-- 9.10. PHIEU_THU_TIEN (11 cột)
CREATE TABLE PHIEU_THU_TIEN (
    MaPhieuThu BIGINT IDENTITY(1,1) PRIMARY KEY,
    MaXe BIGINT NOT NULL,
    NgayThuTien DATE NOT NULL,
    SoTienThu BIGINT NOT NULL CHECK (SoTienThu > 0),
    NoTruocThu BIGINT NOT NULL CHECK (NoTruocThu >= 0),
    NoSauThu AS (NoTruocThu - SoTienThu) PERSISTED,
    BienSoApDung VARCHAR(20) NOT NULL,
    ChuXeApDung NVARCHAR(100) NOT NULL,
    DienThoaiApDung VARCHAR(20) NOT NULL,
    EmailApDung VARCHAR(254) NULL,
    GhiChu NVARCHAR(500) NULL,
    CONSTRAINT CK_PHIEU_THU_TIEN_HanMuc CHECK (SoTienThu <= NoTruocThu),
    CONSTRAINT FK_PHIEU_THU_TIEN_HO_SO_XE FOREIGN KEY (MaXe) REFERENCES HO_SO_XE(MaXe)
);
GO

-- ============================================================================
-- 3. DỮ LIỆU KHỞI TẠO MẪU (MẬT KHẨU CHUNG: 123456)
-- ============================================================================

INSERT INTO TAI_KHOAN (TenDangNhap, MatKhauHash, HoTen, VaiTro, TrangThai) VALUES
('admin',     '$2b$10$O7IaU9YQgeU6ysp9C6CZo.X3gEdDl7Z31viE88GvhLLaSVgl50BY2', N'Phạm Võ Khánh Hà (Quản lý)', 'QuanLy', 1),
('tiepnhan1', '$2b$10$O7IaU9YQgeU6ysp9C6CZo.X3gEdDl7Z31viE88GvhLLaSVgl50BY2', N'Nguyễn Lê Hưng (Tiếp nhận)', 'TiepNhan', 1),
('kythuat1',  '$2b$10$O7IaU9YQgeU6ysp9C6CZo.X3gEdDl7Z31viE88GvhLLaSVgl50BY2', N'Nguyễn Viết Khang (Kỹ thuật)', 'KyThuat', 1),
('thungan1',  '$2b$10$O7IaU9YQgeU6ysp9C6CZo.X3gEdDl7Z31viE88GvhLLaSVgl50BY2', N'Hứa Gia Bảo (Thu ngân)', 'ThuNgan', 1);
GO

-- Tham số QĐ1: Trần tiếp nhận tối đa 30 xe/ngày
INSERT INTO THAM_SO (TenThamSo, GiaTri, MoTa) VALUES
('SoXeTiepNhanToiDa', 30, N'QĐ1: Số lượng xe tối đa được tiếp nhận sửa chữa trong một ngày');
GO

-- Danh mục Hiệu xe
INSERT INTO HIEU_XE (TenHieuXe, TrangThaiHoatDong) VALUES
(N'Toyota', 1),
(N'Honda', 1),
(N'Mazda', 1),
(N'Kia', 1),
(N'Hyundai', 1),
(N'Ford', 1),
(N'Suzuki', 1);
GO

-- Danh mục Vật tư phụ tùng (Mốc chốt tồn: 2026-10-01)
INSERT INTO VAT_TU_PHU_TUNG (TenVatTu, DonViTinh, DonGiaHienHanh, NgayChotTon, TonDauKy, SoLuongTon, TrangThaiHoatDong) VALUES
(N'Bugi đánh lửa Iridium', N'Chiếc', 120000, '2026-10-01', 10, 15, 1),
(N'Nhớt động cơ Castrol 4L', N'Bình', 650000, '2026-10-01', 30, 30, 1),
(N'Lọc nhớt động cơ', N'Cái', 180000, '2026-10-01', 25, 25, 1),
(N'Lọc gió điều hòa', N'Cái', 250000, '2026-10-01', 20, 20, 1),
(N'Má phanh trước (bộ)', N'Bộ', 1200000, '2026-10-01', 15, 15, 1);
GO

-- Danh mục Tiền công
INSERT INTO TIEN_CONG (TenLoaiTienCong, DonGiaTienCong, TrangThaiHoatDong) VALUES
(N'Thay bugi và kiểm tra hệ thống đánh lửa', 60000, 1),
(N'Kiểm tra hệ thống điện tổng quát', 100000, 1),
(N'Thay nhớt và bảo dưỡng định kỳ', 150000, 1),
(N'Thay thế má phanh và bảo dưỡng đĩa', 300000, 1),
(N'Sơn dặm cản trước/sau', 1500000, 1);
GO

-- Dữ liệu ví dụ xuyên suốt (Xe chị Lan 51A-123.45)
INSERT INTO HO_SO_XE (BienSo, MaHieuXe, TenChuXe, DienThoai, DiaChi, Email, NgayChotNo, NoDauKy, TienNo) VALUES
('51A-123.45', 1, N'Nguyễn Thị Lan', '0909123456', N'Quận 1, TP. Hồ Chí Minh', 'lan.nguyen@example.com', '2026-10-01', 100000, 150000),
('51H-678.90', 6, N'Trần Minh Tuấn', '0918654321', N'TP. Thủ Đức, TP. Hồ Chí Minh', NULL, '2026-10-01', 0, 600000);
GO

-- Phiếu nhập vật tư mẫu (Bugi: tồn đầu 10 + nhập tháng 10 (4) + nhập tháng 11 (5) - xuất (4) = 15)
INSERT INTO PHIEU_NHAP_VAT_TU (MaVatTu, NgayNhap, SoLuongNhap, DonGiaNhap, GhiChu) VALUES
(1, '2026-10-15', 4, 80000, N'Nhập bổ sung kỳ tháng 10'),
(1, '2026-11-05', 5, 80000, N'Nhập bổ sung kỳ tháng 11');
GO

-- Lượt tiếp nhận mẫu
INSERT INTO TIEP_NHAN_XE (MaXe, NgayTiepNhan, GhiChu) VALUES
(1, '2026-10-20', N'Bảo dưỡng định kỳ tháng 10'),
(1, '2026-11-10', N'Kiểm tra bugi và hệ thống điện'),
(2, '2026-11-12', N'Sơn dặm cản trước');
GO

-- Phiếu sửa chữa mẫu
INSERT INTO PHIEU_SUA_CHUA (MaTiepNhan, NgaySuaChua, MaHieuXeApDung, TenHieuXeApDung, BienSoApDung, ChuXeApDung, TongTien, GhiChu) VALUES
(2, '2026-11-10', 1, N'Toyota', '51A-123.45', N'Nguyễn Thị Lan', 400000, N'Hoàn tất sửa chữa'),
(3, '2026-11-12', 6, N'Ford', '51H-678.90', N'Trần Minh Tuấn', 600000, NULL);
GO

INSERT INTO CT_PHIEU_SUA_CHUA (MaPhieuSuaChua, NoiDung, MaVatTu, SoLuong, DonGiaApDung, MaTienCong, TienCongApDung) VALUES
(1, N'Thay hai bugi', 1, 2, 120000, 1, 60000),
(1, N'Kiểm tra hệ thống điện', NULL, 0, 0, 2, 100000),
(2, N'Sơn dặm cản trước', NULL, 0, 0, 5, 600000);
GO

-- Phiếu thu tiền mẫu
INSERT INTO PHIEU_THU_TIEN (MaXe, NgayThuTien, SoTienThu, NoTruocThu, BienSoApDung, ChuXeApDung, DienThoaiApDung, EmailApDung, GhiChu) VALUES
(1, '2026-11-10', 350000, 500000, '51A-123.45', N'Nguyễn Thị Lan', '0909123456', 'lan.nguyen@example.com', N'Thu một phần công nợ');
GO

SELECT * FROM TAI_KHOAN;
SELECT * FROM VAT_TU_PHU_TUNG;
SELECT * FROM PHIEU_NHAP_VAT_TU;
SELECT * FROM HO_SO_XE;
GO
