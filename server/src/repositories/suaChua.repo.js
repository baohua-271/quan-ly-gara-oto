const { sql, poolPromise } = require('../config/db');

const taoRequest = async (transaction) =>
  transaction ? new sql.Request(transaction) : (await poolPromise).request();

/** Truyền danh sách mã INT qua JSON để vẫn dùng truy vấn có tham số. */
const NGUON_MA = `(SELECT CAST(value AS INT) AS Ma FROM OPENJSON(@DanhSachMa))`;

/** Số phiếu và việc đã xác nhận hoàn tất của lượt `tn`, dùng để suy ra trạng thái. */
const COT_TRANG_THAI = `
  (SELECT COUNT(*) FROM PHIEU_SUA_CHUA p WHERE p.MaTiepNhan = tn.MaTiepNhan) AS SoPhieu,
  CAST(IIF(EXISTS (SELECT 1 FROM HOAN_TAT_SUA_CHUA ht WHERE ht.MaTiepNhan = tn.MaTiepNhan), 1, 0)
    AS BIT) AS IsHoanTat`;

const suaChuaRepo = {
  /** Các lượt tiếp nhận gần nhất, lọc theo biển số nếu có, kèm số phiếu đã lập. */
  async layLuotTiepNhan(khoaSoKhop) {
    const request = await taoRequest();
    const result = await request.input('KhoaSoKhop', sql.VarChar(20), khoaSoKhop || null).query(`
      SELECT TOP 20 tn.MaTiepNhan, tn.NgayTiepNhan, tn.GhiChu, x.BienSo, x.TenChuXe, hx.TenHieuXe,
        x.TienNo, ${COT_TRANG_THAI}
      FROM TIEP_NHAN_XE tn
      JOIN HO_SO_XE x ON x.MaXe = tn.MaXe
      JOIN HIEU_XE hx ON hx.MaHieuXe = x.MaHieuXe
      WHERE @KhoaSoKhop IS NULL
        OR REPLACE(REPLACE(x.BienSo, '-', ''), '.', '') LIKE '%' + @KhoaSoKhop + '%'
      ORDER BY tn.NgayTiepNhan DESC, tn.MaTiepNhan DESC
    `);
    return result.recordset;
  },

  async layDanhMuc() {
    const request = await taoRequest();
    const result = await request.query(`
      SELECT MaVatTu, TenVatTu, DonViTinh, DonGiaHienHanh, SoLuongTon
      FROM VAT_TU_PHU_TUNG WHERE TrangThaiHoatDong = 1 ORDER BY TenVatTu;
      SELECT MaTienCong, TenLoaiTienCong, DonGiaTienCong
      FROM TIEN_CONG WHERE TrangThaiHoatDong = 1 ORDER BY TenLoaiTienCong;
    `);
    return { vatTu: result.recordsets[0], tienCong: result.recordsets[1] };
  },

  async layPhieuTheoMa(maPhieu) {
    const request = await taoRequest();
    const result = await request.input('MaPhieu', sql.BigInt, maPhieu).query(`
      SELECT * FROM PHIEU_SUA_CHUA WHERE MaPhieuSuaChua = @MaPhieu;
      SELECT ct.*, vt.TenVatTu, vt.DonViTinh, tc.TenLoaiTienCong
      FROM CT_PHIEU_SUA_CHUA ct
      LEFT JOIN VAT_TU_PHU_TUNG vt ON vt.MaVatTu = ct.MaVatTu
      JOIN TIEN_CONG tc ON tc.MaTienCong = ct.MaTienCong
      WHERE ct.MaPhieuSuaChua = @MaPhieu ORDER BY ct.MaCTPSC;
    `);
    const phieu = result.recordsets[0][0];
    return phieu ? { phieu, chiTiet: result.recordsets[1] } : null;
  },

  async layPhieuTheoLuot(maTiepNhan) {
    const request = await taoRequest();
    const result = await request.input('MaTiepNhan', sql.BigInt, maTiepNhan).query(`
      SELECT MaPhieuSuaChua, NgaySuaChua, TongTien FROM PHIEU_SUA_CHUA
      WHERE MaTiepNhan = @MaTiepNhan ORDER BY MaPhieuSuaChua
    `);
    return result.recordset;
  },

  // --- Trong giao dịch. Thứ tự khóa: hồ sơ xe → vật tư → tiền công, mã tăng dần (Spec 8.2) ---

  async khoaXeTheoLuot(transaction, maTiepNhan) {
    const request = await taoRequest(transaction);
    const result = await request.input('MaTiepNhan', sql.BigInt, maTiepNhan).query(`
      SELECT tn.NgayTiepNhan, x.MaXe, x.BienSo, x.TenChuXe, x.NgayChotNo, x.TienNo,
        x.MaHieuXe, hx.TenHieuXe
      FROM TIEP_NHAN_XE tn
      JOIN HO_SO_XE x WITH (UPDLOCK, HOLDLOCK) ON x.MaXe = tn.MaXe
      JOIN HIEU_XE hx ON hx.MaHieuXe = x.MaHieuXe
      WHERE tn.MaTiepNhan = @MaTiepNhan
    `);
    return result.recordset[0] || null;
  },

  /** Gọi sau khoaXeTheoLuot: mọi thao tác trên lượt đều khóa hồ sơ xe trước nên số liệu đã ổn định. */
  async layTrangThaiLuot(transaction, maTiepNhan) {
    const request = await taoRequest(transaction);
    const result = await request
      .input('MaTiepNhan', sql.BigInt, maTiepNhan)
      .query(`SELECT ${COT_TRANG_THAI} FROM TIEP_NHAN_XE tn WHERE tn.MaTiepNhan = @MaTiepNhan`);
    return result.recordset[0];
  },

  async themHoanTat(transaction, maTiepNhan, maTK) {
    const request = await taoRequest(transaction);
    await request
      .input('MaTiepNhan', sql.BigInt, maTiepNhan)
      .input('MaTK', sql.Int, maTK)
      .query('INSERT INTO HOAN_TAT_SUA_CHUA (MaTiepNhan, MaTK) VALUES (@MaTiepNhan, @MaTK)');
  },

  async khoaVatTu(transaction, danhSachMa) {
    const request = await taoRequest(transaction);
    const result = await request.input(
      'DanhSachMa',
      sql.NVarChar(sql.MAX),
      JSON.stringify(danhSachMa)
    ).query(`
        SELECT MaVatTu, TenVatTu, DonGiaHienHanh, NgayChotTon, SoLuongTon, TrangThaiHoatDong
        FROM VAT_TU_PHU_TUNG WITH (UPDLOCK, HOLDLOCK)
        WHERE MaVatTu IN ${NGUON_MA} ORDER BY MaVatTu
      `);
    return result.recordset;
  },

  async khoaTienCong(transaction, danhSachMa) {
    const request = await taoRequest(transaction);
    const result = await request.input(
      'DanhSachMa',
      sql.NVarChar(sql.MAX),
      JSON.stringify(danhSachMa)
    ).query(`
        SELECT MaTienCong, TenLoaiTienCong, DonGiaTienCong, TrangThaiHoatDong
        FROM TIEN_CONG WITH (UPDLOCK, HOLDLOCK)
        WHERE MaTienCong IN ${NGUON_MA} ORDER BY MaTienCong
      `);
    return result.recordset;
  },

  async themPhieu(transaction, phieu) {
    const request = await taoRequest(transaction);
    const result = await request
      .input('MaTiepNhan', sql.BigInt, phieu.maTiepNhan)
      .input('NgaySuaChua', sql.Date, phieu.ngaySuaChua)
      .input('MaHieuXe', sql.Int, phieu.maHieuXe)
      .input('TenHieuXe', sql.NVarChar(50), phieu.tenHieuXe)
      .input('BienSo', sql.VarChar(20), phieu.bienSo)
      .input('ChuXe', sql.NVarChar(100), phieu.chuXe)
      .input('TongTien', sql.BigInt, phieu.tongTien)
      .input('GhiChu', sql.NVarChar(500), phieu.ghiChu).query(`
        INSERT INTO PHIEU_SUA_CHUA
          (MaTiepNhan, NgaySuaChua, MaHieuXeApDung, TenHieuXeApDung, BienSoApDung, ChuXeApDung,
           TongTien, GhiChu)
        OUTPUT INSERTED.MaPhieuSuaChua
        VALUES (@MaTiepNhan, @NgaySuaChua, @MaHieuXe, @TenHieuXe, @BienSo, @ChuXe, @TongTien, @GhiChu)
      `);
    return Number(result.recordset[0].MaPhieuSuaChua);
  },

  async themChiTiet(transaction, maPhieu, dong) {
    const request = await taoRequest(transaction);
    await request
      .input('MaPhieu', sql.BigInt, maPhieu)
      .input('NoiDung', sql.NVarChar(255), dong.noiDung)
      .input('MaVatTu', sql.Int, dong.maVatTu)
      .input('SoLuong', sql.Int, dong.soLuong)
      .input('DonGia', sql.BigInt, dong.donGiaApDung)
      .input('MaTienCong', sql.Int, dong.maTienCong)
      .input('TienCong', sql.BigInt, dong.tienCongApDung).query(`
        INSERT INTO CT_PHIEU_SUA_CHUA
          (MaPhieuSuaChua, NoiDung, MaVatTu, SoLuong, DonGiaApDung, MaTienCong, TienCongApDung)
        VALUES (@MaPhieu, @NoiDung, @MaVatTu, @SoLuong, @DonGia, @MaTienCong, @TienCong)
      `);
  },

  async congNo(transaction, maXe, soTien) {
    const request = await taoRequest(transaction);
    await request
      .input('MaXe', sql.BigInt, maXe)
      .input('SoTien', sql.BigInt, soTien)
      .query('UPDATE HO_SO_XE SET TienNo = TienNo + @SoTien WHERE MaXe = @MaXe');
  },

  /** soLuong âm khi xuất kho, dương khi nhập. */
  async capNhatTonKho(transaction, maVatTu, soLuong) {
    const request = await taoRequest(transaction);
    await request
      .input('MaVatTu', sql.Int, maVatTu)
      .input('SoLuong', sql.Int, soLuong)
      .query(
        'UPDATE VAT_TU_PHU_TUNG SET SoLuongTon = SoLuongTon + @SoLuong WHERE MaVatTu = @MaVatTu'
      );
  },
};

module.exports = suaChuaRepo;
