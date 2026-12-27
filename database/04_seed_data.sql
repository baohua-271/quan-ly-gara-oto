/*
    04_seed_data.sql
    Du lieu mau co the chay lai: chi them ban ghi chua co, khong reset du lieu.

    Tai khoan demo (chi dung tren database local):
      admin      / GaraDemo!2026
      tiepnhan1  / GaraDemo!2026
      kythuat1   / GaraDemo!2026
      thungan1   / GaraDemo!2026
    Mat khau duoc luu bang BCrypt cost 12, khong luu plaintext.
*/

USE [QuanLyGaraOto];
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
GO

BEGIN TRY
    BEGIN TRANSACTION;

    DECLARE @PasswordHash VARCHAR(255) = '$2b$12$IImjPoROD4DofogzFsUIF.WijiXY//6lOt.j/7wfJNoqnj6W54g1q';

    /* 1. Tai khoan demo cho bon vai tro. */
    INSERT INTO dbo.TAI_KHOAN (TenDangNhap, MatKhauHash, HoTen, VaiTro, TrangThai)
    SELECT s.TenDangNhap, @PasswordHash, s.HoTen, s.VaiTro, 1
    FROM (VALUES
        ('admin',     N'Tài khoản quản lý',        'QuanLy'),
        ('tiepnhan1', N'Tài khoản tiếp nhận',      'TiepNhan'),
        ('kythuat1',  N'Tài khoản kỹ thuật',       'KyThuat'),
        ('thungan1',  N'Tài khoản thu ngân',       'ThuNgan')
    ) AS s(TenDangNhap, HoTen, VaiTro)
    WHERE NOT EXISTS
    (
        SELECT 1 FROM dbo.TAI_KHOAN AS tk WHERE tk.TenDangNhap = s.TenDangNhap
    );

    /* 2. Tham so QD1/QD2. TenThamSo la key ma backend phai dung thong nhat. */
    INSERT INTO dbo.THAM_SO (TenThamSo, GiaTri, MoTa)
    SELECT s.TenThamSo, s.GiaTri, s.MoTa
    FROM (VALUES
        ('SoHieuXeToiDa',       10,  N'QĐ1: Quy mô danh mục hiệu xe ban đầu.'),
        ('SoXeTiepNhanToiDa',  30,  N'QĐ1: Số lượng xe tối đa được tiếp nhận trong một ngày.'),
        ('SoLoaiVatTuToiDa',   200,  N'QĐ2: Giới hạn số loại vật tư/phụ tùng trong danh mục.'),
        ('SoLoaiTienCongToiDa',100,  N'QĐ2: Giới hạn số loại tiền công trong danh mục.')
    ) AS s(TenThamSo, GiaTri, MoTa)
    WHERE NOT EXISTS
    (
        SELECT 1 FROM dbo.THAM_SO AS ts WHERE ts.TenThamSo = s.TenThamSo
    );

    /* 3. Danh muc 10 hieu xe theo quy mo QD1. */
    INSERT INTO dbo.HIEU_XE (TenHieuXe, TrangThaiHoatDong)
    SELECT s.TenHieuXe, 1
    FROM (VALUES
        (N'Toyota'), (N'Honda'), (N'Suzuki'), (N'Ford'), (N'Mazda'),
        (N'Kia'), (N'Hyundai'), (N'Mitsubishi'), (N'Nissan'), (N'Isuzu')
    ) AS s(TenHieuXe)
    WHERE NOT EXISTS
    (
        SELECT 1 FROM dbo.HIEU_XE AS hx WHERE hx.TenHieuXe = s.TenHieuXe
    );

    /* 4. Danh muc vat tu dai dien. Bugi co TonDauKy 12, nhap 5, xuat 2 => con 15. */
    INSERT INTO dbo.VAT_TU_PHU_TUNG
        (TenVatTu, DonViTinh, DonGiaHienHanh, NgayChotTon, TonDauKy, SoLuongTon, TrangThaiHoatDong)
    SELECT s.TenVatTu, s.DonViTinh, s.DonGiaHienHanh, CONVERT(date, '20261001', 112),
           s.TonDauKy, s.SoLuongTon, 1
    FROM (VALUES
        (N'Bugi đánh lửa Iridium',       N'Chiếc', 120000, 12, 15),
        (N'Nhớt động cơ Castrol 4L',     N'Bình',  650000, 30, 30),
        (N'Lọc nhớt động cơ',            N'Cái',   180000, 25, 25),
        (N'Lọc gió điều hòa',            N'Cái',   250000, 20, 20),
        (N'Má phanh trước (bộ)',         N'Bộ',   1200000, 15, 15)
    ) AS s(TenVatTu, DonViTinh, DonGiaHienHanh, TonDauKy, SoLuongTon)
    WHERE NOT EXISTS
    (
        SELECT 1 FROM dbo.VAT_TU_PHU_TUNG AS v WHERE v.TenVatTu = s.TenVatTu
    );

    /* 5. Danh muc tien cong dai dien. */
    INSERT INTO dbo.TIEN_CONG (TenLoaiTienCong, DonGiaTienCong, TrangThaiHoatDong)
    SELECT s.TenLoaiTienCong, s.DonGiaTienCong, 1
    FROM (VALUES
        (N'Thay bugi và kiểm tra hệ thống đánh lửa',  60000),
        (N'Kiểm tra hệ thống điện tổng quát',        100000),
        (N'Thay nhớt và bảo dưỡng định kỳ',          150000),
        (N'Thay thế má phanh và bảo dưỡng đĩa',      300000),
        (N'Sơn dặm cản trước/sau',                  1500000)
    ) AS s(TenLoaiTienCong, DonGiaTienCong)
    WHERE NOT EXISTS
    (
        SELECT 1 FROM dbo.TIEN_CONG AS tc WHERE tc.TenLoaiTienCong = s.TenLoaiTienCong
    );

    DECLARE @MaHieuXeToyota INT;
    DECLARE @MaBugi INT;
    DECLARE @MaTienCongBugi INT;
    DECLARE @MaTienCongDien INT;
    DECLARE @MaXeLan BIGINT;
    DECLARE @MaTiepNhanLan BIGINT;
    DECLARE @MaPhieuSuaLan BIGINT;

    SELECT @MaHieuXeToyota = MaHieuXe
    FROM dbo.HIEU_XE
    WHERE TenHieuXe = N'Toyota';

    SELECT @MaBugi = MaVatTu
    FROM dbo.VAT_TU_PHU_TUNG
    WHERE TenVatTu = N'Bugi đánh lửa Iridium';

    SELECT @MaTienCongBugi = MaTienCong
    FROM dbo.TIEN_CONG
    WHERE TenLoaiTienCong = N'Thay bugi và kiểm tra hệ thống đánh lửa';

    SELECT @MaTienCongDien = MaTienCong
    FROM dbo.TIEN_CONG
    WHERE TenLoaiTienCong = N'Kiểm tra hệ thống điện tổng quát';

    IF @MaHieuXeToyota IS NULL OR @MaBugi IS NULL
       OR @MaTienCongBugi IS NULL OR @MaTienCongDien IS NULL
    BEGIN
        ;THROW 51040, N'Thieu danh muc can thiet de tao du lieu mau.', 1;
    END;

    /* 6. Ho so xe chi Lan. So du cuoi da doi soat: 100.000 + 400.000 - 350.000 = 150.000. */
    IF NOT EXISTS (SELECT 1 FROM dbo.HO_SO_XE WHERE BienSo = '51A-123.45')
    BEGIN
        INSERT INTO dbo.HO_SO_XE
            (BienSo, MaHieuXe, TenChuXe, DienThoai, DiaChi, Email, NgayChotNo, NoDauKy, TienNo)
        VALUES
            ('51A-123.45', @MaHieuXeToyota, N'Nguyễn Thị Lan', '0909123456',
             N'Quận 1, TP. Hồ Chí Minh', 'lan.nguyen@example.com',
             CONVERT(date, '20261101', 112), 100000, 150000);
    END;

    SELECT @MaXeLan = MaXe FROM dbo.HO_SO_XE WHERE BienSo = '51A-123.45';

    /* 7. Mot luot tiep nhan ngay 10/11/2026. */
    IF NOT EXISTS
    (
        SELECT 1 FROM dbo.TIEP_NHAN_XE
        WHERE MaXe = @MaXeLan AND NgayTiepNhan = CONVERT(date, '20261110', 112)
    )
    BEGIN
        INSERT INTO dbo.TIEP_NHAN_XE (MaXe, NgayTiepNhan, GhiChu)
        VALUES (@MaXeLan, CONVERT(date, '20261110', 112), N'Kiểm tra bugi và hệ thống điện');
    END;

    SELECT @MaTiepNhanLan = MaTiepNhan
    FROM dbo.TIEP_NHAN_XE
    WHERE MaXe = @MaXeLan AND NgayTiepNhan = CONVERT(date, '20261110', 112);

    /* 8. Phieu nhap bugi: ton dau 12 + nhap 4 + nhap 1 = 17 truoc sua. */
    IF NOT EXISTS
    (
        SELECT 1 FROM dbo.PHIEU_NHAP_VAT_TU
        WHERE MaVatTu = @MaBugi AND NgayNhap = CONVERT(date, '20261015', 112)
          AND SoLuongNhap = 4 AND DonGiaNhap = 80000
    )
    BEGIN
        INSERT INTO dbo.PHIEU_NHAP_VAT_TU (MaVatTu, NgayNhap, SoLuongNhap, DonGiaNhap, GhiChu)
        VALUES (@MaBugi, CONVERT(date, '20261015', 112), 4, 80000, N'Nhập bổ sung kỳ tháng 10');
    END;

    IF NOT EXISTS
    (
        SELECT 1 FROM dbo.PHIEU_NHAP_VAT_TU
        WHERE MaVatTu = @MaBugi AND NgayNhap = CONVERT(date, '20261105', 112)
          AND SoLuongNhap = 1 AND DonGiaNhap = 80000
    )
    BEGIN
        INSERT INTO dbo.PHIEU_NHAP_VAT_TU (MaVatTu, NgayNhap, SoLuongNhap, DonGiaNhap, GhiChu)
        VALUES (@MaBugi, CONVERT(date, '20261105', 112), 1, 80000, N'Nhập bổ sung trước đợt sửa xe chị Lan');
    END;

    /* 9. Phieu sua chi Lan: 2 bugi x 120.000 + 60.000 tien cong; them dong chi co cong 100.000. */
    IF NOT EXISTS
    (
        SELECT 1 FROM dbo.PHIEU_SUA_CHUA
        WHERE MaTiepNhan = @MaTiepNhanLan
          AND NgaySuaChua = CONVERT(date, '20261110', 112)
          AND GhiChu = N'Phiếu mẫu đối soát xe chị Lan'
    )
    BEGIN
        INSERT INTO dbo.PHIEU_SUA_CHUA
            (MaTiepNhan, NgaySuaChua, MaHieuXeApDung, TenHieuXeApDung,
             BienSoApDung, ChuXeApDung, TongTien, GhiChu)
        VALUES
            (@MaTiepNhanLan, CONVERT(date, '20261110', 112), @MaHieuXeToyota,
             N'Toyota', '51A-123.45', N'Nguyễn Thị Lan', 400000,
             N'Phiếu mẫu đối soát xe chị Lan');
    END;

    SELECT @MaPhieuSuaLan = MaPhieuSuaChua
    FROM dbo.PHIEU_SUA_CHUA
    WHERE MaTiepNhan = @MaTiepNhanLan
      AND NgaySuaChua = CONVERT(date, '20261110', 112)
      AND GhiChu = N'Phiếu mẫu đối soát xe chị Lan';

    IF NOT EXISTS
    (
        SELECT 1 FROM dbo.CT_PHIEU_SUA_CHUA
        WHERE MaPhieuSuaChua = @MaPhieuSuaLan AND NoiDung = N'Thay hai bugi'
    )
    BEGIN
        INSERT INTO dbo.CT_PHIEU_SUA_CHUA
            (MaPhieuSuaChua, NoiDung, MaVatTu, SoLuong, DonGiaApDung, MaTienCong, TienCongApDung)
        VALUES
            (@MaPhieuSuaLan, N'Thay hai bugi', @MaBugi, 2, 120000, @MaTienCongBugi, 60000);
    END;

    IF NOT EXISTS
    (
        SELECT 1 FROM dbo.CT_PHIEU_SUA_CHUA
        WHERE MaPhieuSuaChua = @MaPhieuSuaLan AND NoiDung = N'Kiểm tra hệ thống điện'
    )
    BEGIN
        INSERT INTO dbo.CT_PHIEU_SUA_CHUA
            (MaPhieuSuaChua, NoiDung, MaVatTu, SoLuong, DonGiaApDung, MaTienCong, TienCongApDung)
        VALUES
            (@MaPhieuSuaLan, N'Kiểm tra hệ thống điện', NULL, 0, 0, @MaTienCongDien, 100000);
    END;

    /* 10. Phieu thu 350.000 tu no truoc thu 500.000 => no sau thu 150.000. */
    IF NOT EXISTS
    (
        SELECT 1 FROM dbo.PHIEU_THU_TIEN
        WHERE MaXe = @MaXeLan AND NgayThuTien = CONVERT(date, '20261110', 112)
          AND SoTienThu = 350000 AND NoTruocThu = 500000
          AND GhiChu = N'Thu một phần công nợ - dữ liệu mẫu'
    )
    BEGIN
        INSERT INTO dbo.PHIEU_THU_TIEN
            (MaXe, NgayThuTien, SoTienThu, NoTruocThu, BienSoApDung,
             ChuXeApDung, DienThoaiApDung, EmailApDung, GhiChu)
        VALUES
            (@MaXeLan, CONVERT(date, '20261110', 112), 350000, 500000,
             '51A-123.45', N'Nguyễn Thị Lan', '0909123456', 'lan.nguyen@example.com',
             N'Thu một phần công nợ - dữ liệu mẫu');
    END;

    COMMIT TRANSACTION;
    PRINT N'Hoan tat seed data. Du lieu mau xe chi Lan da duoc tao/kiem tra.';
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
