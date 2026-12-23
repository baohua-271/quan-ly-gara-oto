-- ============================================================================
-- KỊCH BẢN KHỞI TẠO CƠ SỞ DỮ LIỆU HỆ THỐNG QUẢN LÝ GARA Ô TÔ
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
-- 2. TẠO CÁC BẢNG DANH MỤC & HỆ THỐNG (ĐỘC LẬP)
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

CREATE TABLE THAM_SO (
    TenThamSo VARCHAR(50) PRIMARY KEY,
    GiaTri INT NOT NULL CHECK (GiaTri >= 0),
    MoTa NVARCHAR(200) NULL
);
GO

CREATE TABLE HIEU_XE (
    MaHieuXe INT IDENTITY(1,1) PRIMARY KEY,
    TenHieuXe NVARCHAR(50) NOT NULL UNIQUE
);
GO

CREATE TABLE CHU_XE (
    MaChuXe INT IDENTITY(1,1) PRIMARY KEY,
    TenChuXe NVARCHAR(100) NOT NULL,
    DienThoai VARCHAR(15) NOT NULL,
    DiaChi NVARCHAR(200) NULL
);
GO

CREATE TABLE VAT_TU (
    MaVatTu INT IDENTITY(1,1) PRIMARY KEY,
    TenVatTu NVARCHAR(100) NOT NULL UNIQUE,
    DonGiaHienTai DECIMAL(18, 0) NOT NULL CHECK (DonGiaHienTai >= 0),
    SoLuongTon INT NOT NULL DEFAULT 0 CHECK (SoLuongTon >= 0)
);
GO

CREATE TABLE TIEN_CONG (
    MaTienCong INT IDENTITY(1,1) PRIMARY KEY,
    NoiDungCong NVARCHAR(100) NOT NULL UNIQUE,
    MucTienCong DECIMAL(18, 0) NOT NULL CHECK (MucTienCong >= 0)
);
GO

-- ============================================================================
-- 3. TẠO CÁC BẢNG NGHIỆP VỤ (CÓ KHÓA NGOẠI)
-- ============================================================================

CREATE TABLE XE (
    BienSo VARCHAR(15) PRIMARY KEY,
    MaChuXe INT NOT NULL,
    MaHieuXe INT NOT NULL,
    NgayTiepNhan DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    TienNo DECIMAL(18, 0) NOT NULL DEFAULT 0 CHECK (TienNo >= 0),
    CONSTRAINT FK_XE_CHUXE FOREIGN KEY (MaChuXe) REFERENCES CHU_XE(MaChuXe),
    CONSTRAINT FK_XE_HIEUXE FOREIGN KEY (MaHieuXe) REFERENCES HIEU_XE(MaHieuXe)
);
GO

CREATE TABLE PHIEU_SUA_CHUA (
    MaPSC INT IDENTITY(1,1) PRIMARY KEY,
    BienSo VARCHAR(15) NOT NULL,
    NgaySuaChua DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    TongTien DECIMAL(18, 0) NOT NULL DEFAULT 0 CHECK (TongTien >= 0),
    CONSTRAINT FK_PSC_XE FOREIGN KEY (BienSo) REFERENCES XE(BienSo)
);
GO

CREATE TABLE CT_PHIEU_SUA_CHUA (
    MaCTPSC INT IDENTITY(1,1) PRIMARY KEY,
    MaPSC INT NOT NULL,
    NoiDung NVARCHAR(200) NOT NULL,
    MaVatTu INT NULL,
    SoLuong INT NOT NULL DEFAULT 0 CHECK (SoLuong >= 0),
    DonGiaVatTu DECIMAL(18, 0) NOT NULL DEFAULT 0 CHECK (DonGiaVatTu >= 0),
    MaTienCong INT NOT NULL,
    TienCong DECIMAL(18, 0) NOT NULL DEFAULT 0 CHECK (TienCong >= 0),
    ThanhTien DECIMAL(18, 0) NOT NULL DEFAULT 0 CHECK (ThanhTien >= 0),
    CONSTRAINT FK_CTPSC_PSC FOREIGN KEY (MaPSC) REFERENCES PHIEU_SUA_CHUA(MaPSC) ON DELETE CASCADE,
    CONSTRAINT FK_CTPSC_VATTU FOREIGN KEY (MaVatTu) REFERENCES VAT_TU(MaVatTu),
    CONSTRAINT FK_CTPSC_TIENCONG FOREIGN KEY (MaTienCong) REFERENCES TIEN_CONG(MaTienCong)
);
GO

CREATE TABLE PHIEU_THU_TIEN (
    MaPTT INT IDENTITY(1,1) PRIMARY KEY,
    BienSo VARCHAR(15) NOT NULL,
    NgayThuTien DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    SoTienThu DECIMAL(18, 0) NOT NULL CHECK (SoTienThu > 0),
    CONSTRAINT FK_PTT_XE FOREIGN KEY (BienSo) REFERENCES XE(BienSo)
);
GO

-- ============================================================================
-- 4. THÊM DỮ LIỆU MẪU (MOCK DATA - MẬT KHẨU CHUNG: 123456)
-- ============================================================================

INSERT INTO TAI_KHOAN (TenDangNhap, MatKhauHash, HoTen, VaiTro, TrangThai) VALUES
('admin',     '$2b$10$O7IaU9YQgeU6ysp9C6CZo.X3gEdDl7Z31viE88GvhLLaSVgl50BY2', N'Phạm Võ Khánh Hà (Quản lý)', 'QuanLy', 1),
('tiepnhan1', '$2b$10$O7IaU9YQgeU6ysp9C6CZo.X3gEdDl7Z31viE88GvhLLaSVgl50BY2', N'Nguyễn Lê Hưng (Tiếp nhận)', 'TiepNhan', 1),
('kythuat1',  '$2b$10$O7IaU9YQgeU6ysp9C6CZo.X3gEdDl7Z31viE88GvhLLaSVgl50BY2', N'Nguyễn Viết Khang (Kỹ thuật)', 'KyThuat', 1),
('thungan1',  '$2b$10$O7IaU9YQgeU6ysp9C6CZo.X3gEdDl7Z31viE88GvhLLaSVgl50BY2', N'Hứa Gia Bảo (Thu ngân)', 'ThuNgan', 1);
GO

INSERT INTO THAM_SO (TenThamSo, GiaTri, MoTa) VALUES
('SoXeTiepNhanToiDa', 30, N'Quy định 1: Số lượng xe tối đa được tiếp nhận sửa chữa trong một ngày'),
('KiemTraTienThuVuotNo', 1, N'Quy định 2: Số tiền thu không được vượt quá số tiền khách đang nợ (1: Có, 0: Không)');
GO

INSERT INTO HIEU_XE (TenHieuXe) VALUES
(N'Toyota'),
(N'Honda'),
(N'Mazda'),
(N'Kia'),
(N'Hyundai'),
(N'Ford'),
(N'Mercedes-Benz');
GO

INSERT INTO VAT_TU (TenVatTu, DonGiaHienTai, SoLuongTon) VALUES
(N'Nhớt động cơ Castrol 4L', 650000, 50),
(N'Lọc nhớt động cơ', 180000, 40),
(N'Lọc gió điều hòa', 250000, 35),
(N'Má phanh trước (bộ)', 1200000, 20),
(N'Bugi đánh lửa Iridium', 320000, 60),
(N'Bình ắc quy 12V-60Ah', 1850000, 15),
(N'Nước làm mát động cơ', 150000, 45);
GO

INSERT INTO TIEN_CONG (NoiDungCong, MucTienCong) VALUES
(N'Thay nhớt và kiểm tra tổng quát', 150000),
(N'Vệ sinh kim phun, buồng đốt', 450000),
(N'Thay thế má phanh và bảo dưỡng đĩa', 300000),
(N'Thay bugi và kiểm tra hệ thống đánh lửa', 200000),
(N'Thay bình ắc quy và đo dòng sạc', 100000),
(N'Sơn dặm cản trước/sau', 1500000);
GO

INSERT INTO CHU_XE (TenChuXe, DienThoai, DiaChi) VALUES
(N'Trần Minh Tuấn', '0909123456', N'Quận 1, TP. Hồ Chí Minh'),
(N'Lê Thị Hồng Hạnh', '0918654321', N'TP. Thủ Đức, TP. Hồ Chí Minh'),
(N'Nguyễn Hoàng Nam', '0987112233', N'Quận Bình Thạnh, TP. Hồ Chí Minh');
GO

INSERT INTO XE (BienSo, MaChuXe, MaHieuXe, NgayTiepNhan, TienNo) VALUES
('51G-123.45', 1, 1, '2026-12-20', 640000),
('51H-678.90', 2, 3, '2026-12-21', 1500000),
('51K-999.88', 3, 2, '2026-12-22', 0);
GO

INSERT INTO PHIEU_SUA_CHUA (BienSo, NgaySuaChua, TongTien) VALUES
('51G-123.45', '2026-12-20', 1640000);

INSERT INTO CT_PHIEU_SUA_CHUA (MaPSC, NoiDung, MaVatTu, SoLuong, DonGiaVatTu, MaTienCong, TienCong, ThanhTien) VALUES
(1, N'Bảo dưỡng định kỳ thay nhớt', 1, 1, 650000, 1, 150000, 800000),
(1, N'Thay 2 bugi bị yếu', 5, 2, 320000, 4, 200000, 840000);

INSERT INTO PHIEU_SUA_CHUA (BienSo, NgaySuaChua, TongTien) VALUES
('51H-678.90', '2026-12-21', 1500000);

INSERT INTO CT_PHIEU_SUA_CHUA (MaPSC, NoiDung, MaVatTu, SoLuong, DonGiaVatTu, MaTienCong, TienCong, ThanhTien) VALUES
(2, N'Mòn má phanh trước cần thay mới', 4, 1, 1200000, 3, 300000, 1500000);
GO

INSERT INTO PHIEU_THU_TIEN (BienSo, NgayThuTien, SoTienThu) VALUES
('51G-123.45', '2026-12-20', 1000000);
GO

SELECT * FROM TAI_KHOAN;
SELECT * FROM THAM_SO;
SELECT * FROM XE;
GO
