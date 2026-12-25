const { sql, poolPromise } = require('../config/db');

/** Cột được phép thêm, sửa của từng danh mục. Tên cột chỉ lấy từ đây, không lấy từ người dùng. */
const DANH_MUC = {
  HIEU_XE: {
    khoa: 'MaHieuXe',
    cot: {
      tenHieuXe: ['TenHieuXe', sql.NVarChar(50)],
      trangThai: ['TrangThaiHoatDong', sql.Bit],
    },
  },
  VAT_TU_PHU_TUNG: {
    khoa: 'MaVatTu',
    cot: {
      tenVatTu: ['TenVatTu', sql.NVarChar(100)],
      donViTinh: ['DonViTinh', sql.NVarChar(20)],
      donGiaHienHanh: ['DonGiaHienHanh', sql.BigInt],
      trangThai: ['TrangThaiHoatDong', sql.Bit],
    },
    // Chỉ ghi lúc thêm: số dư mở đầu không được sửa về sau (Spec 4.4).
    cotKhiThem: {
      ngayChotTon: ['NgayChotTon', sql.Date],
      tonDauKy: ['TonDauKy', sql.Int],
      soLuongTon: ['SoLuongTon', sql.Int],
    },
  },
  TIEN_CONG: {
    khoa: 'MaTienCong',
    cot: {
      tenLoaiTienCong: ['TenLoaiTienCong', sql.NVarChar(100)],
      donGiaTienCong: ['DonGiaTienCong', sql.BigInt],
      trangThai: ['TrangThaiHoatDong', sql.Bit],
    },
  },
};

const ganCot = (request, cot, giaTri) => {
  const daDung = Object.entries(cot).filter(([ten]) => giaTri[ten] !== undefined);
  daDung.forEach(([ten, [tenCot, kieu]]) => request.input(tenCot, kieu, giaTri[ten]));
  return daDung.map(([, [tenCot]]) => tenCot);
};

const quanLyDanhMucRepo = {
  /** Tham số, ba danh mục và 20 phiếu nhập gần nhất. */
  async layTatCa() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT TenThamSo, GiaTri, MoTa, CapNhatLuc,
             CONVERT(VARCHAR(18), CONVERT(VARBINARY(8), PhienBan), 1) AS PhienBan
      FROM THAM_SO;
      SELECT * FROM HIEU_XE ORDER BY TenHieuXe;
      SELECT * FROM VAT_TU_PHU_TUNG ORDER BY TenVatTu;
      SELECT * FROM TIEN_CONG ORDER BY TenLoaiTienCong;
      SELECT TOP 20 pn.*, vt.TenVatTu, vt.DonViTinh
      FROM PHIEU_NHAP_VAT_TU pn JOIN VAT_TU_PHU_TUNG vt ON pn.MaVatTu = vt.MaVatTu
      ORDER BY pn.MaPhieuNhap DESC;
    `);
    const [thamSo, hieuXe, vatTu, tienCong, phieuNhap] = result.recordsets;
    return { thamSo, hieuXe, vatTu, tienCong, phieuNhap };
  },

  // --- Các hàm dưới đây chạy trong giao dịch ---

  async khoaDong(transaction, bang, ma) {
    const result = await new sql.Request(transaction)
      .input('Ma', sql.Int, ma)
      .query(`SELECT * FROM ${bang} WITH (UPDLOCK, HOLDLOCK) WHERE ${DANH_MUC[bang].khoa} = @Ma`);
    return result.recordset[0] || null;
  },

  async them(transaction, bang, giaTri) {
    const { khoa, cot, cotKhiThem } = DANH_MUC[bang];
    const request = new sql.Request(transaction);
    const tenCot = ganCot(request, { ...cot, ...cotKhiThem }, { ...giaTri, trangThai: true });
    const result = await request.query(`
      INSERT INTO ${bang} (${tenCot.join(', ')})
      OUTPUT INSERTED.${khoa} AS Ma
      VALUES (${tenCot.map((ten) => `@${ten}`).join(', ')})
    `);
    return result.recordset[0].Ma;
  },

  async capNhatThongTin(transaction, bang, ma, giaTri) {
    const { khoa, cot } = DANH_MUC[bang];
    const request = new sql.Request(transaction).input('Ma', sql.Int, ma);
    const tenCot = ganCot(request, cot, giaTri);
    await request.query(`
      UPDATE ${bang} SET ${tenCot.map((ten) => `${ten} = @${ten}`).join(', ')}
      WHERE ${khoa} = @Ma
    `);
  },

  /** Khóa cùng dòng tham số mà FN-01 khóa khi đếm lượt (Spec 8.2). */
  async khoaThamSo(transaction, tenThamSo) {
    const result = await new sql.Request(transaction).input('Ten', sql.VarChar(50), tenThamSo)
      .query(`
        SELECT GiaTri, CONVERT(VARCHAR(18), CONVERT(VARBINARY(8), PhienBan), 1) AS PhienBan
        FROM THAM_SO WITH (UPDLOCK, HOLDLOCK) WHERE TenThamSo = @Ten
      `);
    return result.recordset[0] || null;
  },

  async capNhatGiaTri(transaction, tenThamSo, giaTri) {
    await new sql.Request(transaction)
      .input('Ten', sql.VarChar(50), tenThamSo)
      .input('GiaTri', sql.Int, giaTri).query(`
        UPDATE THAM_SO SET GiaTri = @GiaTri, CapNhatLuc = SYSUTCDATETIME() WHERE TenThamSo = @Ten
      `);
  },

  async ghiNhanNhapKho(transaction, phieu) {
    const result = await new sql.Request(transaction)
      .input('MaVatTu', sql.Int, phieu.maVatTu)
      .input('NgayNhap', sql.Date, phieu.ngayNhap)
      .input('SoLuongNhap', sql.Int, phieu.soLuongNhap)
      .input('DonGiaNhap', sql.BigInt, phieu.donGiaNhap)
      .input('GhiChu', sql.NVarChar(500), phieu.ghiChu).query(`
        INSERT INTO PHIEU_NHAP_VAT_TU (MaVatTu, NgayNhap, SoLuongNhap, DonGiaNhap, GhiChu)
        OUTPUT INSERTED.MaPhieuNhap
        VALUES (@MaVatTu, @NgayNhap, @SoLuongNhap, @DonGiaNhap, @GhiChu)
      `);
    return Number(result.recordset[0].MaPhieuNhap);
  },

  async capNhatTonKho(transaction, maVatTu, soLuong) {
    await new sql.Request(transaction)
      .input('MaVatTu', sql.Int, maVatTu)
      .input('SoLuong', sql.Int, soLuong)
      .query(
        'UPDATE VAT_TU_PHU_TUNG SET SoLuongTon = SoLuongTon + @SoLuong WHERE MaVatTu = @MaVatTu'
      );
  },
};

module.exports = quanLyDanhMucRepo;
