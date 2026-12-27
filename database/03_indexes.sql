/*
    03_indexes.sql
    Tao cac nonclustered index theo muc 7.5 cua tai lieu thiet ke,
    bo sung index truy van phieu theo MaTiepNhan va nhat ky ky thuat.
    Co the chay lai an toan: index da ton tai se duoc bo qua.
*/

USE [QuanLyGaraOto];
GO

IF OBJECT_ID(N'dbo.HO_SO_XE', N'U') IS NULL
   OR OBJECT_ID(N'dbo.TIEP_NHAN_XE', N'U') IS NULL
   OR OBJECT_ID(N'dbo.PHIEU_SUA_CHUA', N'U') IS NULL
   OR OBJECT_ID(N'dbo.CT_PHIEU_SUA_CHUA', N'U') IS NULL
   OR OBJECT_ID(N'dbo.PHIEU_NHAP_VAT_TU', N'U') IS NULL
   OR OBJECT_ID(N'dbo.PHIEU_THU_TIEN', N'U') IS NULL
   OR OBJECT_ID(N'dbo.NHAT_KY_KIEM_TOAN', N'U') IS NULL
BEGIN
    ;THROW 51020, N'Thieu bang. Hay chay 02_tables_and_constraints.sql truoc.', 1;
END;
GO

/* HO_SO_XE(BienSo) da duoc UNIQUE constraint tao unique index tu dong. */
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.HO_SO_XE') AND name = N'IX_HO_SO_XE_MaHieuXe_TenChuXe_MaXe')
BEGIN
    CREATE NONCLUSTERED INDEX IX_HO_SO_XE_MaHieuXe_TenChuXe_MaXe
    ON dbo.HO_SO_XE (MaHieuXe, TenChuXe, MaXe)
    INCLUDE (BienSo, TienNo);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.TIEP_NHAN_XE') AND name = N'IX_TIEP_NHAN_XE_NgayTiepNhan_MaXe')
BEGIN
    CREATE NONCLUSTERED INDEX IX_TIEP_NHAN_XE_NgayTiepNhan_MaXe
    ON dbo.TIEP_NHAN_XE (NgayTiepNhan, MaXe);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.PHIEU_SUA_CHUA') AND name = N'IX_PHIEU_SUA_CHUA_Ngay_MaHieuXe')
BEGIN
    CREATE NONCLUSTERED INDEX IX_PHIEU_SUA_CHUA_Ngay_MaHieuXe
    ON dbo.PHIEU_SUA_CHUA (NgaySuaChua, MaHieuXeApDung)
    INCLUDE (TongTien);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.PHIEU_SUA_CHUA') AND name = N'IX_PHIEU_SUA_CHUA_MaTiepNhan')
BEGIN
    CREATE NONCLUSTERED INDEX IX_PHIEU_SUA_CHUA_MaTiepNhan
    ON dbo.PHIEU_SUA_CHUA (MaTiepNhan, MaPhieuSuaChua);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.CT_PHIEU_SUA_CHUA') AND name = N'IX_CTPSC_MaPhieuSuaChua')
BEGIN
    CREATE NONCLUSTERED INDEX IX_CTPSC_MaPhieuSuaChua
    ON dbo.CT_PHIEU_SUA_CHUA (MaPhieuSuaChua);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.CT_PHIEU_SUA_CHUA') AND name = N'IX_CTPSC_MaVatTu_MaPhieuSuaChua')
BEGIN
    CREATE NONCLUSTERED INDEX IX_CTPSC_MaVatTu_MaPhieuSuaChua
    ON dbo.CT_PHIEU_SUA_CHUA (MaVatTu, MaPhieuSuaChua)
    WHERE MaVatTu IS NOT NULL;
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.PHIEU_NHAP_VAT_TU') AND name = N'IX_PHIEU_NHAP_VAT_TU_MaVatTu_NgayNhap')
BEGIN
    CREATE NONCLUSTERED INDEX IX_PHIEU_NHAP_VAT_TU_MaVatTu_NgayNhap
    ON dbo.PHIEU_NHAP_VAT_TU (MaVatTu, NgayNhap)
    INCLUDE (SoLuongNhap, ThanhTienNhap);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.PHIEU_THU_TIEN') AND name = N'IX_PHIEU_THU_TIEN_MaXe_NgayThuTien')
BEGIN
    CREATE NONCLUSTERED INDEX IX_PHIEU_THU_TIEN_MaXe_NgayThuTien
    ON dbo.PHIEU_THU_TIEN (MaXe, NgayThuTien)
    INCLUDE (SoTienThu, NoTruocThu, NoSauThu);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.NHAT_KY_KIEM_TOAN') AND name = N'IX_NHAT_KY_ThoiDiem')
BEGIN
    CREATE NONCLUSTERED INDEX IX_NHAT_KY_ThoiDiem
    ON dbo.NHAT_KY_KIEM_TOAN (ThoiDiem DESC, MaNhatKy DESC)
    INCLUDE (MaTK, HanhDong, DoiTuong, KetQua);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.NHAT_KY_KIEM_TOAN') AND name = N'IX_NHAT_KY_DoiTuong')
BEGIN
    CREATE NONCLUSTERED INDEX IX_NHAT_KY_DoiTuong
    ON dbo.NHAT_KY_KIEM_TOAN (DoiTuong, MaDoiTuong, ThoiDiem DESC);
END;
GO

PRINT N'Hoan tat 03_indexes.sql.';
GO
