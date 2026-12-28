-- ============================================================================
-- ĐỐI SOÁT SỐ LIỆU VỚI CHỨNG TỪ (chỉ đọc, chạy lúc nào cũng được)
-- Mỗi dòng trả về là một chỗ lệch. Không có dòng nào nghĩa là số liệu khớp.
-- Nên chạy khi không có ai đang ghi sổ. Cần chạy 02_seed_data.sql trước,
-- vì dữ liệu ví dụ của riêng script 01 chưa đủ chứng từ tháng 10.
-- ============================================================================

USE QuanLyGaraOto;
GO

WITH NoTheoChungTu AS (
    -- Nợ = nợ đầu kỳ + phiếu sửa - phiếu thu, tính từ ngày chốt nợ
    SELECT x.MaXe, x.TienNo,
           x.NoDauKy
           + ISNULL((SELECT SUM(p.TongTien)
                     FROM PHIEU_SUA_CHUA p JOIN TIEP_NHAN_XE t ON t.MaTiepNhan = p.MaTiepNhan
                     WHERE t.MaXe = x.MaXe AND p.NgaySuaChua >= x.NgayChotNo), 0)
           - ISNULL((SELECT SUM(pt.SoTienThu)
                     FROM PHIEU_THU_TIEN pt
                     WHERE pt.MaXe = x.MaXe AND pt.NgayThuTien >= x.NgayChotNo), 0) AS TinhLai
    FROM HO_SO_XE x
), TonTheoChungTu AS (
    -- Tồn = tồn đầu kỳ + nhập - xuất, tính từ ngày chốt tồn
    SELECT v.MaVatTu, v.SoLuongTon,
           v.TonDauKy
           + ISNULL((SELECT SUM(CAST(n.SoLuongNhap AS BIGINT))
                     FROM PHIEU_NHAP_VAT_TU n
                     WHERE n.MaVatTu = v.MaVatTu AND n.NgayNhap >= v.NgayChotTon), 0)
           - ISNULL((SELECT SUM(CAST(ct.SoLuong AS BIGINT))
                     FROM CT_PHIEU_SUA_CHUA ct
                     JOIN PHIEU_SUA_CHUA p ON p.MaPhieuSuaChua = ct.MaPhieuSuaChua
                     WHERE ct.MaVatTu = v.MaVatTu AND p.NgaySuaChua >= v.NgayChotTon), 0) AS TinhLai
    FROM VAT_TU_PHU_TUNG v
), TongTheoChiTiet AS (
    SELECT p.MaPhieuSuaChua, p.TongTien,
           (SELECT SUM(ct.ThanhTien) FROM CT_PHIEU_SUA_CHUA ct
            WHERE ct.MaPhieuSuaChua = p.MaPhieuSuaChua) AS TinhLai
    FROM PHIEU_SUA_CHUA p
)
SELECT N'Nợ của xe lệch chứng từ' AS Loi, MaXe AS Ma, TienNo AS DangLuu, TinhLai
FROM NoTheoChungTu WHERE TienNo <> TinhLai
UNION ALL
SELECT N'Tồn vật tư lệch chứng từ', MaVatTu, SoLuongTon, TinhLai
FROM TonTheoChungTu WHERE SoLuongTon <> TinhLai
UNION ALL
SELECT N'Tổng phiếu sửa lệch chi tiết', MaPhieuSuaChua, TongTien, TinhLai
FROM TongTheoChiTiet WHERE TinhLai IS NOT NULL AND TongTien <> TinhLai
UNION ALL
SELECT N'Phiếu sửa không có dòng chi tiết', MaPhieuSuaChua, TongTien, NULL
FROM TongTheoChiTiet WHERE TinhLai IS NULL
UNION ALL
SELECT N'Ngày sửa trước ngày tiếp nhận', p.MaPhieuSuaChua, NULL, NULL
FROM PHIEU_SUA_CHUA p JOIN TIEP_NHAN_XE t ON t.MaTiepNhan = p.MaTiepNhan
WHERE p.NgaySuaChua < t.NgayTiepNhan
UNION ALL
SELECT N'Ngày thu trước ngày chốt nợ', pt.MaPhieuThu, NULL, NULL
FROM PHIEU_THU_TIEN pt JOIN HO_SO_XE x ON x.MaXe = pt.MaXe
WHERE pt.NgayThuTien < x.NgayChotNo
UNION ALL
SELECT N'Ngày nhập trước ngày chốt tồn', n.MaPhieuNhap, NULL, NULL
FROM PHIEU_NHAP_VAT_TU n JOIN VAT_TU_PHU_TUNG v ON v.MaVatTu = n.MaVatTu
WHERE n.NgayNhap < v.NgayChotTon
ORDER BY Loi, Ma;
GO
