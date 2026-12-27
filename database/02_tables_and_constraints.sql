/*
    02_tables_and_constraints.sql
    Tao 10 bang nghiep vu (dung 70 cot theo tu dien du lieu muc 9)
    va 3 bang ky thuat phuc vu tai khoan, audit log, idempotency.

    Chay sau 01_init_database.sql.
    Script nay KHONG tu dong xoa/ghi de bang da ton tai.
*/

USE [QuanLyGaraOto];
GO

IF OBJECT_ID(N'dbo.HIEU_XE', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.TIEN_CONG', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.THAM_SO', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.HO_SO_XE', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.TIEP_NHAN_XE', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.VAT_TU_PHU_TUNG', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.PHIEU_NHAP_VAT_TU', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.PHIEU_SUA_CHUA', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.CT_PHIEU_SUA_CHUA', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.PHIEU_THU_TIEN', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.TAI_KHOAN', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.NHAT_KY_KIEM_TOAN', N'U') IS NOT NULL
   OR OBJECT_ID(N'dbo.YEU_CAU_IDEMPOTENCY', N'U') IS NOT NULL
BEGIN
    ;THROW 51000, N'Phat hien schema da ton tai. Khong chay lai DDL tren database dang co du lieu; hay kiem tra/migrate rieng.', 1;
END;
GO

/* ============================================================================
   A. CAC BANG DANH MUC VA CAU HINH NGHIEP VU
   ============================================================================ */

-- 9.1 HIEU_XE (3 cot)
CREATE TABLE dbo.HIEU_XE
(
    MaHieuXe           INT IDENTITY(1,1) NOT NULL,
    TenHieuXe          NVARCHAR(50) NOT NULL,
    TrangThaiHoatDong  BIT NOT NULL CONSTRAINT DF_HIEU_XE_TrangThai DEFAULT (1),
    CONSTRAINT PK_HIEU_XE PRIMARY KEY CLUSTERED (MaHieuXe),
    CONSTRAINT UQ_HIEU_XE_TenHieuXe UNIQUE (TenHieuXe)
);
GO

-- 9.2 TIEN_CONG (4 cot)
CREATE TABLE dbo.TIEN_CONG
(
    MaTienCong         INT IDENTITY(1,1) NOT NULL,
    TenLoaiTienCong    NVARCHAR(100) NOT NULL,
    DonGiaTienCong     BIGINT NOT NULL,
    TrangThaiHoatDong  BIT NOT NULL CONSTRAINT DF_TIEN_CONG_TrangThai DEFAULT (1),
    CONSTRAINT PK_TIEN_CONG PRIMARY KEY CLUSTERED (MaTienCong),
    CONSTRAINT UQ_TIEN_CONG_TenLoai UNIQUE (TenLoaiTienCong),
    CONSTRAINT CK_TIEN_CONG_DonGia CHECK (DonGiaTienCong >= 0)
);
GO

-- 9.3 THAM_SO (5 cot)
CREATE TABLE dbo.THAM_SO
(
    TenThamSo   VARCHAR(50) NOT NULL,
    GiaTri      INT NOT NULL,
    MoTa        NVARCHAR(255) NULL,
    CapNhatLuc  DATETIME2(0) NOT NULL CONSTRAINT DF_THAM_SO_CapNhatLuc DEFAULT (SYSUTCDATETIME()),
    PhienBan    ROWVERSION NOT NULL,
    CONSTRAINT PK_THAM_SO PRIMARY KEY CLUSTERED (TenThamSo),
    CONSTRAINT CK_THAM_SO_GiaTri CHECK (GiaTri > 0)
);
GO

/* ============================================================================
   B. TAI KHOAN - BANG KY THUAT 1/3
   Dung mot cot VaiTro co CHECK theo contract da thong nhat voi phan Auth.
   Cac role key: TiepNhan, KyThuat, ThuNgan, QuanLy.
   ============================================================================ */
CREATE TABLE dbo.TAI_KHOAN
(
    MaTK          INT IDENTITY(1,1) NOT NULL,
    TenDangNhap   VARCHAR(50) NOT NULL,
    MatKhauHash   VARCHAR(255) NOT NULL,
    HoTen         NVARCHAR(100) NOT NULL,
    VaiTro        VARCHAR(20) NOT NULL,
    TrangThai     BIT NOT NULL CONSTRAINT DF_TAI_KHOAN_TrangThai DEFAULT (1),
    CONSTRAINT PK_TAI_KHOAN PRIMARY KEY CLUSTERED (MaTK),
    CONSTRAINT UQ_TAI_KHOAN_TenDangNhap UNIQUE (TenDangNhap),
    CONSTRAINT CK_TAI_KHOAN_VaiTro CHECK (VaiTro IN ('TiepNhan', 'KyThuat', 'ThuNgan', 'QuanLy')),
    CONSTRAINT CK_TAI_KHOAN_TenDangNhap CHECK (LEN(LTRIM(RTRIM(TenDangNhap))) > 0),
    CONSTRAINT CK_TAI_KHOAN_HoTen CHECK (LEN(LTRIM(RTRIM(HoTen))) > 0)
);
GO

-- 9.4 HO_SO_XE (10 cot)
CREATE TABLE dbo.HO_SO_XE
(
    MaXe       BIGINT IDENTITY(1,1) NOT NULL,
    BienSo     VARCHAR(20) NOT NULL,
    MaHieuXe   INT NOT NULL,
    TenChuXe   NVARCHAR(100) NOT NULL,
    DienThoai  VARCHAR(20) NOT NULL,
    DiaChi     NVARCHAR(255) NOT NULL,
    Email      VARCHAR(254) NULL,
    NgayChotNo DATE NOT NULL,
    NoDauKy    BIGINT NOT NULL,
    TienNo     BIGINT NOT NULL,
    CONSTRAINT PK_HO_SO_XE PRIMARY KEY CLUSTERED (MaXe),
    CONSTRAINT UQ_HO_SO_XE_BienSo UNIQUE (BienSo),
    CONSTRAINT FK_HO_SO_XE_HIEU_XE FOREIGN KEY (MaHieuXe)
        REFERENCES dbo.HIEU_XE (MaHieuXe)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT CK_HO_SO_XE_NoDauKy CHECK (NoDauKy >= 0),
    CONSTRAINT CK_HO_SO_XE_TienNo CHECK (TienNo >= 0),
    CONSTRAINT CK_HO_SO_XE_BienSo CHECK (LEN(LTRIM(RTRIM(BienSo))) > 0),
    CONSTRAINT CK_HO_SO_XE_TenChuXe CHECK (LEN(LTRIM(RTRIM(TenChuXe))) > 0),
    CONSTRAINT CK_HO_SO_XE_DienThoai CHECK (LEN(LTRIM(RTRIM(DienThoai))) > 0),
    CONSTRAINT CK_HO_SO_XE_DiaChi CHECK (LEN(LTRIM(RTRIM(DiaChi))) > 0)
);
GO

-- 9.5 TIEP_NHAN_XE (4 cot)
CREATE TABLE dbo.TIEP_NHAN_XE
(
    MaTiepNhan  BIGINT IDENTITY(1,1) NOT NULL,
    MaXe        BIGINT NOT NULL,
    NgayTiepNhan DATE NOT NULL,
    GhiChu      NVARCHAR(500) NULL,
    CONSTRAINT PK_TIEP_NHAN_XE PRIMARY KEY CLUSTERED (MaTiepNhan),
    CONSTRAINT UQ_TIEP_NHAN_XE_MaXe_Ngay UNIQUE (MaXe, NgayTiepNhan),
    CONSTRAINT FK_TIEP_NHAN_XE_HO_SO_XE FOREIGN KEY (MaXe)
        REFERENCES dbo.HO_SO_XE (MaXe)
        ON DELETE NO ACTION ON UPDATE NO ACTION
);
GO

-- 9.6 VAT_TU_PHU_TUNG (8 cot)
CREATE TABLE dbo.VAT_TU_PHU_TUNG
(
    MaVatTu          INT IDENTITY(1,1) NOT NULL,
    TenVatTu         NVARCHAR(100) NOT NULL,
    DonViTinh        NVARCHAR(20) NOT NULL,
    DonGiaHienHanh   BIGINT NOT NULL,
    NgayChotTon      DATE NOT NULL,
    TonDauKy         INT NOT NULL,
    SoLuongTon       INT NOT NULL,
    TrangThaiHoatDong BIT NOT NULL CONSTRAINT DF_VAT_TU_TrangThai DEFAULT (1),
    CONSTRAINT PK_VAT_TU_PHU_TUNG PRIMARY KEY CLUSTERED (MaVatTu),
    CONSTRAINT UQ_VAT_TU_TenVatTu UNIQUE (TenVatTu),
    CONSTRAINT CK_VAT_TU_DonGia CHECK (DonGiaHienHanh >= 0),
    CONSTRAINT CK_VAT_TU_TonDauKy CHECK (TonDauKy >= 0),
    CONSTRAINT CK_VAT_TU_SoLuongTon CHECK (SoLuongTon >= 0),
    CONSTRAINT CK_VAT_TU_TenVatTu CHECK (LEN(LTRIM(RTRIM(TenVatTu))) > 0),
    CONSTRAINT CK_VAT_TU_DonViTinh CHECK (LEN(LTRIM(RTRIM(DonViTinh))) > 0)
);
GO

/* ============================================================================
   C. CAC BANG CHUNG TU NGHIEP VU
   ============================================================================ */

-- 9.7 PHIEU_NHAP_VAT_TU (7 cot)
CREATE TABLE dbo.PHIEU_NHAP_VAT_TU
(
    MaPhieuNhap  BIGINT IDENTITY(1,1) NOT NULL,
    MaVatTu      INT NOT NULL,
    NgayNhap     DATE NOT NULL,
    SoLuongNhap  INT NOT NULL,
    DonGiaNhap   BIGINT NOT NULL,
    ThanhTienNhap AS
    (
        CONVERT(BIGINT,
            CONVERT(DECIMAL(38,0), SoLuongNhap)
            * CONVERT(DECIMAL(38,0), DonGiaNhap)
        )
    ) PERSISTED,
    GhiChu       NVARCHAR(500) NULL,
    CONSTRAINT PK_PHIEU_NHAP_VAT_TU PRIMARY KEY CLUSTERED (MaPhieuNhap),
    CONSTRAINT FK_PHIEU_NHAP_VAT_TU_VAT_TU FOREIGN KEY (MaVatTu)
        REFERENCES dbo.VAT_TU_PHU_TUNG (MaVatTu)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT CK_PHIEU_NHAP_VAT_TU_SoLuong CHECK (SoLuongNhap > 0),
    CONSTRAINT CK_PHIEU_NHAP_VAT_TU_DonGia CHECK (DonGiaNhap >= 0)
);
GO

-- 9.8 PHIEU_SUA_CHUA (9 cot)
CREATE TABLE dbo.PHIEU_SUA_CHUA
(
    MaPhieuSuaChua  BIGINT IDENTITY(1,1) NOT NULL,
    MaTiepNhan      BIGINT NOT NULL,
    NgaySuaChua     DATE NOT NULL,
    MaHieuXeApDung  INT NOT NULL,
    TenHieuXeApDung NVARCHAR(50) NOT NULL,
    BienSoApDung    VARCHAR(20) NOT NULL,
    ChuXeApDung     NVARCHAR(100) NOT NULL,
    TongTien        BIGINT NOT NULL,
    GhiChu          NVARCHAR(500) NULL,
    CONSTRAINT PK_PHIEU_SUA_CHUA PRIMARY KEY CLUSTERED (MaPhieuSuaChua),
    CONSTRAINT FK_PHIEU_SUA_CHUA_TIEP_NHAN FOREIGN KEY (MaTiepNhan)
        REFERENCES dbo.TIEP_NHAN_XE (MaTiepNhan)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT FK_PHIEU_SUA_CHUA_HIEU_XE FOREIGN KEY (MaHieuXeApDung)
        REFERENCES dbo.HIEU_XE (MaHieuXe)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT CK_PHIEU_SUA_CHUA_TongTien CHECK (TongTien >= 0),
    CONSTRAINT CK_PHIEU_SUA_CHUA_TenHieuXe CHECK (LEN(LTRIM(RTRIM(TenHieuXeApDung))) > 0),
    CONSTRAINT CK_PHIEU_SUA_CHUA_BienSo CHECK (LEN(LTRIM(RTRIM(BienSoApDung))) > 0),
    CONSTRAINT CK_PHIEU_SUA_CHUA_ChuXe CHECK (LEN(LTRIM(RTRIM(ChuXeApDung))) > 0)
);
GO

-- 9.9 CT_PHIEU_SUA_CHUA (9 cot)
CREATE TABLE dbo.CT_PHIEU_SUA_CHUA
(
    MaCTPSC          BIGINT IDENTITY(1,1) NOT NULL,
    MaPhieuSuaChua   BIGINT NOT NULL,
    NoiDung          NVARCHAR(255) NOT NULL,
    MaVatTu          INT NULL,
    SoLuong          INT NOT NULL,
    DonGiaApDung     BIGINT NOT NULL,
    MaTienCong       INT NOT NULL,
    TienCongApDung   BIGINT NOT NULL,
    ThanhTien AS
    (
        CONVERT(BIGINT,
            CONVERT(DECIMAL(38,0), SoLuong)
                * CONVERT(DECIMAL(38,0), DonGiaApDung)
            + CONVERT(DECIMAL(38,0), TienCongApDung)
        )
    ) PERSISTED,
    CONSTRAINT PK_CT_PHIEU_SUA_CHUA PRIMARY KEY CLUSTERED (MaCTPSC),
    CONSTRAINT FK_CTPSC_PHIEU_SUA_CHUA FOREIGN KEY (MaPhieuSuaChua)
        REFERENCES dbo.PHIEU_SUA_CHUA (MaPhieuSuaChua)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT FK_CTPSC_VAT_TU FOREIGN KEY (MaVatTu)
        REFERENCES dbo.VAT_TU_PHU_TUNG (MaVatTu)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT FK_CTPSC_TIEN_CONG FOREIGN KEY (MaTienCong)
        REFERENCES dbo.TIEN_CONG (MaTienCong)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT CK_CTPSC_SoLuong CHECK (SoLuong >= 0),
    CONSTRAINT CK_CTPSC_DonGiaApDung CHECK (DonGiaApDung >= 0),
    CONSTRAINT CK_CTPSC_TienCongApDung CHECK (TienCongApDung >= 0),
    CONSTRAINT CK_CTPSC_NoiDung CHECK (LEN(LTRIM(RTRIM(NoiDung))) > 0),
    CONSTRAINT CK_CTPSC_QuyTacVatTu CHECK
    (
        (MaVatTu IS NULL AND SoLuong = 0 AND DonGiaApDung = 0)
        OR
        (MaVatTu IS NOT NULL AND SoLuong > 0)
    )
);
GO

-- 9.10 PHIEU_THU_TIEN (11 cot)
CREATE TABLE dbo.PHIEU_THU_TIEN
(
    MaPhieuThu       BIGINT IDENTITY(1,1) NOT NULL,
    MaXe             BIGINT NOT NULL,
    NgayThuTien      DATE NOT NULL,
    SoTienThu        BIGINT NOT NULL,
    NoTruocThu       BIGINT NOT NULL,
    NoSauThu AS
    (
        CONVERT(BIGINT,
            CONVERT(DECIMAL(38,0), NoTruocThu)
            - CONVERT(DECIMAL(38,0), SoTienThu)
        )
    ) PERSISTED,
    BienSoApDung     VARCHAR(20) NOT NULL,
    ChuXeApDung      NVARCHAR(100) NOT NULL,
    DienThoaiApDung VARCHAR(20) NOT NULL,
    EmailApDung      VARCHAR(254) NULL,
    GhiChu           NVARCHAR(500) NULL,
    CONSTRAINT PK_PHIEU_THU_TIEN PRIMARY KEY CLUSTERED (MaPhieuThu),
    CONSTRAINT FK_PHIEU_THU_TIEN_HO_SO_XE FOREIGN KEY (MaXe)
        REFERENCES dbo.HO_SO_XE (MaXe)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT CK_PHIEU_THU_TIEN_SoTien CHECK (SoTienThu > 0),
    CONSTRAINT CK_PHIEU_THU_TIEN_NoTruoc CHECK (NoTruocThu >= 0),
    CONSTRAINT CK_PHIEU_THU_TIEN_HanMuc CHECK (SoTienThu <= NoTruocThu),
    CONSTRAINT CK_PHIEU_THU_TIEN_BienSo CHECK (LEN(LTRIM(RTRIM(BienSoApDung))) > 0),
    CONSTRAINT CK_PHIEU_THU_TIEN_ChuXe CHECK (LEN(LTRIM(RTRIM(ChuXeApDung))) > 0),
    CONSTRAINT CK_PHIEU_THU_TIEN_DienThoai CHECK (LEN(LTRIM(RTRIM(DienThoaiApDung))) > 0)
);
GO

/* ============================================================================
   D. CAC BANG KY THUAT CON LAI
   ============================================================================ */

-- BANG KY THUAT 2/3: NHAT_KY_KIEM_TOAN
CREATE TABLE dbo.NHAT_KY_KIEM_TOAN
(
    MaNhatKy       BIGINT IDENTITY(1,1) NOT NULL,
    MaTK           INT NULL,
    ThoiDiem       DATETIME2(0) NOT NULL CONSTRAINT DF_NHAT_KY_ThoiDiem DEFAULT (SYSUTCDATETIME()),
    HanhDong       VARCHAR(50) NOT NULL,
    DoiTuong       VARCHAR(100) NOT NULL,
    MaDoiTuong     NVARCHAR(100) NULL,
    KetQua         VARCHAR(20) NOT NULL,
    GiaTriTruoc    NVARCHAR(MAX) NULL,
    GiaTriSau      NVARCHAR(MAX) NULL,
    ThongTinThem   NVARCHAR(MAX) NULL,
    CONSTRAINT PK_NHAT_KY_KIEM_TOAN PRIMARY KEY CLUSTERED (MaNhatKy),
    CONSTRAINT FK_NHAT_KY_TAI_KHOAN FOREIGN KEY (MaTK)
        REFERENCES dbo.TAI_KHOAN (MaTK)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT CK_NHAT_KY_KetQua CHECK (KetQua IN ('ThanhCong', 'TuChoi', 'Loi')),
    CONSTRAINT CK_NHAT_KY_HanhDong CHECK (LEN(LTRIM(RTRIM(HanhDong))) > 0),
    CONSTRAINT CK_NHAT_KY_DoiTuong CHECK (LEN(LTRIM(RTRIM(DoiTuong))) > 0)
);
GO

-- BANG KY THUAT 3/3: YEU_CAU_IDEMPOTENCY
CREATE TABLE dbo.YEU_CAU_IDEMPOTENCY
(
    MaYeuCau        BIGINT IDENTITY(1,1) NOT NULL,
    MaTK            INT NOT NULL,
    TenThaoTac      VARCHAR(10) NOT NULL,
    IdempotencyKey  UNIQUEIDENTIFIER NOT NULL,
    HashNoiDung     BINARY(32) NOT NULL,
    TrangThai       VARCHAR(20) NOT NULL CONSTRAINT DF_IDEMPOTENCY_TrangThai DEFAULT ('DangXuLy'),
    MaTrangThaiHTTP SMALLINT NULL,
    MaDoiTuong      BIGINT NULL,
    PhanHoiJson     NVARCHAR(MAX) NULL,
    TaoLuc          DATETIME2(0) NOT NULL CONSTRAINT DF_IDEMPOTENCY_TaoLuc DEFAULT (SYSUTCDATETIME()),
    HoanTatLuc      DATETIME2(0) NULL,
    CONSTRAINT PK_YEU_CAU_IDEMPOTENCY PRIMARY KEY CLUSTERED (MaYeuCau),
    CONSTRAINT UQ_IDEMPOTENCY_NguoiThaoTacKey UNIQUE (MaTK, TenThaoTac, IdempotencyKey),
    CONSTRAINT FK_IDEMPOTENCY_TAI_KHOAN FOREIGN KEY (MaTK)
        REFERENCES dbo.TAI_KHOAN (MaTK)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT CK_IDEMPOTENCY_ThaoTac CHECK (TenThaoTac IN ('FN01', 'FN02', 'FN04')),
    CONSTRAINT CK_IDEMPOTENCY_TrangThai CHECK (TrangThai IN ('DangXuLy', 'HoanTat')),
    CONSTRAINT CK_IDEMPOTENCY_HTTP CHECK (MaTrangThaiHTTP IS NULL OR MaTrangThaiHTTP BETWEEN 100 AND 599),
    CONSTRAINT CK_IDEMPOTENCY_JSON CHECK (PhanHoiJson IS NULL OR ISJSON(PhanHoiJson) = 1),
    CONSTRAINT CK_IDEMPOTENCY_HoanTat CHECK
    (
        (TrangThai = 'DangXuLy' AND HoanTatLuc IS NULL)
        OR
        (TrangThai = 'HoanTat' AND HoanTatLuc IS NOT NULL AND MaTrangThaiHTTP IS NOT NULL)
    )
);
GO

/* ============================================================================
   E. RANG BUOC LIEN BANG (khong the viet bang CHECK thong thuong)
   ============================================================================ */

-- PHIEU_NHAP_VAT_TU.NgayNhap phai >= VAT_TU_PHU_TUNG.NgayChotTon.
CREATE OR ALTER TRIGGER dbo.TR_PHIEU_NHAP_VAT_TU_KiemTraNgay
ON dbo.PHIEU_NHAP_VAT_TU
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS
    (
        SELECT 1
        FROM inserted AS i
        INNER JOIN dbo.VAT_TU_PHU_TUNG AS v ON v.MaVatTu = i.MaVatTu
        WHERE i.NgayNhap < v.NgayChotTon
    )
    BEGIN
        ;THROW 51011, N'NgayNhap khong duoc truoc NgayChotTon cua vat tu.', 1;
    END;
END;
GO

-- PHIEU_SUA_CHUA.NgaySuaChua phai >= TIEP_NHAN_XE.NgayTiepNhan.
CREATE OR ALTER TRIGGER dbo.TR_PHIEU_SUA_CHUA_KiemTraNgay
ON dbo.PHIEU_SUA_CHUA
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS
    (
        SELECT 1
        FROM inserted AS i
        INNER JOIN dbo.TIEP_NHAN_XE AS tn ON tn.MaTiepNhan = i.MaTiepNhan
        WHERE i.NgaySuaChua < tn.NgayTiepNhan
    )
    BEGIN
        ;THROW 51012, N'NgaySuaChua khong duoc truoc NgayTiepNhan.', 1;
    END;
END;
GO

-- PHIEU_THU_TIEN.NgayThuTien phai >= HO_SO_XE.NgayChotNo.
CREATE OR ALTER TRIGGER dbo.TR_PHIEU_THU_TIEN_KiemTraNgay
ON dbo.PHIEU_THU_TIEN
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS
    (
        SELECT 1
        FROM inserted AS i
        INNER JOIN dbo.HO_SO_XE AS hs ON hs.MaXe = i.MaXe
        WHERE i.NgayThuTien < hs.NgayChotNo
    )
    BEGIN
        ;THROW 51013, N'NgayThuTien khong duoc truoc NgayChotNo cua xe.', 1;
    END;
END;
GO

/*
    Cac dieu kien phai duoc kiem tra trong cung transaction tai DAL/service:
    - Moi PHIEU_SUA_CHUA da ghi so phai co >= 1 dong CT_PHIEU_SUA_CHUA.
    - TongTien = SUM(CT_PHIEU_SUA_CHUA.ThanhTien).
    - TienNo va SoLuongTon phai duoc cap nhat cung giao dich voi chung tu.
    - SoTienThu phai duoc doi chieu voi TienNo hien tai sau khi khoa HO_SO_XE.
    - FN-02 phai gom cac dong trung MaVatTu truoc khi kiem tra ton.
    - Khong UPDATE/DELETE chung tu da ghi so; danh muc da su dung chi chuyen TrangThaiHoatDong = 0.

    Cac bang ky thuat khong duoc tinh vao 10 bang nghiep vu / 70 cot.
*/

PRINT N'Hoan tat 02_tables_and_constraints.sql.';
GO
