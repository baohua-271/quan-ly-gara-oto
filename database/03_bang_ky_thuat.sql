-- ============================================================================
-- BẢNG KỸ THUẬT HỖ TRỢ GHI SỔ (KHÔNG THUỘC 10 BẢNG NGHIỆP VỤ)
-- Spec mục 8.2 (chống gửi lặp), 8.3 (nhật ký kiểm toán), 8.1 (báo cáo đọc ảnh chụp nhất quán)
-- Chạy SAU 01_init_schema.sql. Script chạy lại nhiều lần không lỗi.
-- ============================================================================

USE QuanLyGaraOto;
GO

-- FN-05: cho phép báo cáo đọc một ảnh chụp nhất quán của dữ liệu đã COMMIT (không dùng NOLOCK).
ALTER DATABASE QuanLyGaraOto SET ALLOW_SNAPSHOT_ISOLATION ON;
GO

-- ----------------------------------------------------------------------------
-- YEU_CAU_GHI_SO: lưu khóa UUID của mỗi yêu cầu ghi sổ (FN-01, FN-02, FN-04).
-- Định danh = người dùng + thao tác + khóa yêu cầu. Lưu mã băm nội dung để
-- phát hiện việc dùng lại khóa với nội dung khác, và mã kết quả để trả lại
-- đúng kết quả cũ khi client gửi lặp.
-- ----------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.YEU_CAU_GHI_SO', N'U') IS NULL
BEGIN
    CREATE TABLE YEU_CAU_GHI_SO (
        MaYeuCau BIGINT IDENTITY(1,1) NOT NULL,
        MaTK INT NOT NULL,
        ThaoTac VARCHAR(50) NOT NULL,
        KhoaYeuCau UNIQUEIDENTIFIER NOT NULL,
        MaBamNoiDung CHAR(64) NOT NULL,
        MaKetQua BIGINT NOT NULL,
        ThoiDiem DATETIME2(0) NOT NULL CONSTRAINT DF_YEU_CAU_GHI_SO_ThoiDiem DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_YEU_CAU_GHI_SO PRIMARY KEY (MaYeuCau),
        CONSTRAINT UQ_YEU_CAU_GHI_SO_Khoa UNIQUE (MaTK, ThaoTac, KhoaYeuCau),
        CONSTRAINT FK_YEU_CAU_GHI_SO_TAI_KHOAN FOREIGN KEY (MaTK) REFERENCES TAI_KHOAN(MaTK)
    );
END
GO

-- ----------------------------------------------------------------------------
-- NHAT_KY_KIEM_TOAN: ai, lúc nào, làm gì, trên đối tượng nào, kết quả,
-- giá trị trước/sau. Không lưu mật khẩu hoặc mã phiên.
-- ----------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.NHAT_KY_KIEM_TOAN', N'U') IS NULL
BEGIN
    CREATE TABLE NHAT_KY_KIEM_TOAN (
        MaNhatKy BIGINT IDENTITY(1,1) NOT NULL,
        MaTK INT NOT NULL,
        ThoiDiem DATETIME2(0) NOT NULL CONSTRAINT DF_NHAT_KY_KIEM_TOAN_ThoiDiem DEFAULT SYSUTCDATETIME(),
        ThaoTac VARCHAR(50) NOT NULL,
        DoiTuong VARCHAR(50) NOT NULL,
        MaDoiTuong VARCHAR(50) NULL,
        KetQua VARCHAR(20) NOT NULL,
        GiaTriTruoc NVARCHAR(MAX) NULL,
        GiaTriSau NVARCHAR(MAX) NULL,
        CONSTRAINT PK_NHAT_KY_KIEM_TOAN PRIMARY KEY (MaNhatKy),
        CONSTRAINT CK_NHAT_KY_KIEM_TOAN_KetQua CHECK (KetQua IN ('ThanhCong', 'TuChoi', 'Loi')),
        CONSTRAINT FK_NHAT_KY_KIEM_TOAN_TAI_KHOAN FOREIGN KEY (MaTK) REFERENCES TAI_KHOAN(MaTK)
    );
END
GO

-- ----------------------------------------------------------------------------
-- HOAN_TAT_SUA_CHUA: lượt tiếp nhận đã được kỹ thuật viên xác nhận sửa xong.
-- Từ điển TIEP_NHAN_XE không có cột trạng thái (Spec 5.3, 10.1) nên lưu riêng:
-- chưa có phiếu = Chờ sửa, có phiếu = Đang sửa, có dòng ở bảng này = Hoàn tất.
-- ----------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.HOAN_TAT_SUA_CHUA', N'U') IS NULL
BEGIN
    CREATE TABLE HOAN_TAT_SUA_CHUA (
        MaTiepNhan BIGINT NOT NULL,
        MaTK INT NOT NULL,
        ThoiDiem DATETIME2(0) NOT NULL CONSTRAINT DF_HOAN_TAT_SUA_CHUA_ThoiDiem DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_HOAN_TAT_SUA_CHUA PRIMARY KEY (MaTiepNhan),
        CONSTRAINT FK_HOAN_TAT_SUA_CHUA_TIEP_NHAN_XE FOREIGN KEY (MaTiepNhan) REFERENCES TIEP_NHAN_XE(MaTiepNhan),
        CONSTRAINT FK_HOAN_TAT_SUA_CHUA_TAI_KHOAN FOREIGN KEY (MaTK) REFERENCES TAI_KHOAN(MaTK)
    );
END
GO

-- ----------------------------------------------------------------------------
-- Chỉ mục phục vụ FN-04 và FN-05 theo Spec mục 7.5
-- ----------------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_PHIEU_THU_TIEN_MaXe_NgayThuTien')
    CREATE INDEX IX_PHIEU_THU_TIEN_MaXe_NgayThuTien ON PHIEU_THU_TIEN (MaXe, NgayThuTien);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_PHIEU_SUA_CHUA_NgaySuaChua_HieuXe')
    CREATE INDEX IX_PHIEU_SUA_CHUA_NgaySuaChua_HieuXe
        ON PHIEU_SUA_CHUA (NgaySuaChua, MaHieuXeApDung) INCLUDE (TongTien);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_CT_PHIEU_SUA_CHUA_MaVatTu_MaPhieu')
    CREATE INDEX IX_CT_PHIEU_SUA_CHUA_MaVatTu_MaPhieu
        ON CT_PHIEU_SUA_CHUA (MaVatTu, MaPhieuSuaChua) INCLUDE (SoLuong);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_PHIEU_NHAP_VAT_TU_MaVatTu_NgayNhap')
    CREATE INDEX IX_PHIEU_NHAP_VAT_TU_MaVatTu_NgayNhap
        ON PHIEU_NHAP_VAT_TU (MaVatTu, NgayNhap) INCLUDE (SoLuongNhap);
GO

-- Tra người thu của phiếu từ nhật ký (Spec 10.1: phiếu thu không có cột NguoiThu)
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_NHAT_KY_KIEM_TOAN_DoiTuong')
    CREATE INDEX IX_NHAT_KY_KIEM_TOAN_DoiTuong
        ON NHAT_KY_KIEM_TOAN (DoiTuong, MaDoiTuong, ThaoTac) INCLUDE (MaTK, KetQua);
GO

-- ----------------------------------------------------------------------------
-- Chỉ mục phục vụ FN-01, FN-02, FN-03 theo Spec mục 7.5
-- ----------------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_TIEP_NHAN_XE_NgayTiepNhan_MaXe')
    CREATE INDEX IX_TIEP_NHAN_XE_NgayTiepNhan_MaXe ON TIEP_NHAN_XE (NgayTiepNhan, MaXe);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_CT_PHIEU_SUA_CHUA_MaPhieu')
    CREATE INDEX IX_CT_PHIEU_SUA_CHUA_MaPhieu ON CT_PHIEU_SUA_CHUA (MaPhieuSuaChua);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_HO_SO_XE_MaHieuXe_TenChuXe')
    CREATE INDEX IX_HO_SO_XE_MaHieuXe_TenChuXe
        ON HO_SO_XE (MaHieuXe, TenChuXe, MaXe) INCLUDE (BienSo, TienNo);
GO
