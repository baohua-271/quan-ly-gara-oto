const { sql, poolPromise } = require('../config/db');

const COT_XE = `
  x.MaXe, x.BienSo, x.MaHieuXe, hx.TenHieuXe, x.TenChuXe, x.DienThoai, x.DiaChi, x.Email, x.TienNo
`;
const DIEU_KIEN_BIEN_SO = `REPLACE(REPLACE(x.BienSo, '-', ''), '.', '') = @KhoaSoKhop`;

const taoRequest = async (transaction) =>
  transaction ? new sql.Request(transaction) : (await poolPromise).request();

const ganThongTinXe = (request, xe) =>
  request
    .input('BienSo', sql.VarChar(20), xe.bienSo)
    .input('MaHieuXe', sql.Int, xe.maHieuXe)
    .input('TenChuXe', sql.NVarChar(100), xe.tenChuXe)
    .input('DienThoai', sql.VarChar(20), xe.dienThoai)
    .input('DiaChi', sql.NVarChar(255), xe.diaChi)
    .input('Email', sql.VarChar(254), xe.email);

const tiepNhanRepo = {
  async layHieuXeDangDung() {
    const request = await taoRequest();
    const result = await request.query(
      'SELECT MaHieuXe, TenHieuXe FROM HIEU_XE WHERE TrangThaiHoatDong = 1 ORDER BY TenHieuXe'
    );
    return result.recordset;
  },

  async layGioiHanNgay() {
    const request = await taoRequest();
    const result = await request.query(
      "SELECT GiaTri FROM THAM_SO WHERE TenThamSo = 'SoXeTiepNhanToiDa'"
    );
    return result.recordset[0]?.GiaTri ?? null;
  },

  async layLuotTheoNgay(ngay) {
    const request = await taoRequest();
    const result = await request.input('Ngay', sql.Date, ngay).query(`
      SELECT tn.MaTiepNhan, tn.NgayTiepNhan, tn.GhiChu, ${COT_XE}
      FROM TIEP_NHAN_XE tn
      JOIN HO_SO_XE x ON x.MaXe = tn.MaXe
      JOIN HIEU_XE hx ON hx.MaHieuXe = x.MaHieuXe
      WHERE tn.NgayTiepNhan = @Ngay
      ORDER BY tn.MaTiepNhan
    `);
    return result.recordset;
  },

  async layLuotTheoMa(maTiepNhan) {
    const request = await taoRequest();
    const result = await request.input('MaTiepNhan', sql.BigInt, maTiepNhan).query(`
      SELECT tn.MaTiepNhan, tn.NgayTiepNhan, tn.GhiChu, ${COT_XE}
      FROM TIEP_NHAN_XE tn
      JOIN HO_SO_XE x ON x.MaXe = tn.MaXe
      JOIN HIEU_XE hx ON hx.MaHieuXe = x.MaHieuXe
      WHERE tn.MaTiepNhan = @MaTiepNhan
    `);
    return result.recordset[0] || null;
  },

  async timHoSoTheoBienSo(khoaSoKhop) {
    const request = await taoRequest();
    const result = await request.input('KhoaSoKhop', sql.VarChar(20), khoaSoKhop).query(`
      SELECT ${COT_XE}
      FROM HO_SO_XE x JOIN HIEU_XE hx ON hx.MaHieuXe = x.MaHieuXe
      WHERE ${DIEU_KIEN_BIEN_SO}
    `);
    return result.recordset[0] || null;
  },

  // --- Các hàm dưới đây chạy trong giao dịch. Thứ tự khóa: tham số → hồ sơ xe (Spec 8.2) ---

  /** Khóa dòng tham số để hai quầy phải lần lượt đếm số lượt trong ngày. */
  async khoaGioiHanNgay(transaction) {
    const request = await taoRequest(transaction);
    const result = await request.query(`
      SELECT GiaTri FROM THAM_SO WITH (UPDLOCK, HOLDLOCK)
      WHERE TenThamSo = 'SoXeTiepNhanToiDa'
    `);
    return result.recordset[0]?.GiaTri ?? null;
  },

  async khoaXeTheoBienSo(transaction, khoaSoKhop) {
    const request = await taoRequest(transaction);
    const result = await request.input('KhoaSoKhop', sql.VarChar(20), khoaSoKhop).query(`
      SELECT ${COT_XE}
      FROM HO_SO_XE x WITH (UPDLOCK, HOLDLOCK)
      JOIN HIEU_XE hx ON hx.MaHieuXe = x.MaHieuXe
      WHERE ${DIEU_KIEN_BIEN_SO}
    `);
    return result.recordset[0] || null;
  },

  async layTrangThaiHieuXe(transaction, maHieuXe) {
    const request = await taoRequest(transaction);
    const result = await request
      .input('MaHieuXe', sql.Int, maHieuXe)
      .query('SELECT TrangThaiHoatDong FROM HIEU_XE WHERE MaHieuXe = @MaHieuXe');
    return result.recordset[0] || null;
  },

  /** Đếm số lượt trong ngày và cho biết xe này đã có lượt hay chưa. */
  async demLuotTrongNgay(transaction, ngay, maXe) {
    const request = await taoRequest(transaction);
    const result = await request.input('Ngay', sql.Date, ngay).input('MaXe', sql.BigInt, maXe)
      .query(`
        SELECT COUNT(*) AS SoLuot, COUNT(CASE WHEN MaXe = @MaXe THEN 1 END) AS SoLuotCuaXe
        FROM TIEP_NHAN_XE WITH (UPDLOCK, HOLDLOCK)
        WHERE NgayTiepNhan = @Ngay
      `);
    return result.recordset[0];
  },

  async themHoSoXe(transaction, xe, ngayChotNo) {
    const request = ganThongTinXe(await taoRequest(transaction), xe);
    const result = await request.input('NgayChotNo', sql.Date, ngayChotNo).query(`
      INSERT INTO HO_SO_XE
        (BienSo, MaHieuXe, TenChuXe, DienThoai, DiaChi, Email, NgayChotNo, NoDauKy, TienNo)
      OUTPUT INSERTED.MaXe
      VALUES (@BienSo, @MaHieuXe, @TenChuXe, @DienThoai, @DiaChi, @Email, @NgayChotNo, 0, 0)
    `);
    return Number(result.recordset[0].MaXe);
  },

  /** Cập nhật thông tin liên hệ của hồ sơ cũ. Không đụng tới biển số và công nợ. */
  async capNhatThongTinChuXe(transaction, maXe, xe) {
    const request = ganThongTinXe(await taoRequest(transaction), xe);
    await request.input('MaXe', sql.BigInt, maXe).query(`
      UPDATE HO_SO_XE
      SET MaHieuXe = @MaHieuXe, TenChuXe = @TenChuXe, DienThoai = @DienThoai,
          DiaChi = @DiaChi, Email = @Email
      WHERE MaXe = @MaXe
    `);
  },

  async themLuotTiepNhan(transaction, { maXe, ngayTiepNhan, ghiChu }) {
    const request = await taoRequest(transaction);
    const result = await request
      .input('MaXe', sql.BigInt, maXe)
      .input('NgayTiepNhan', sql.Date, ngayTiepNhan)
      .input('GhiChu', sql.NVarChar(500), ghiChu).query(`
        INSERT INTO TIEP_NHAN_XE (MaXe, NgayTiepNhan, GhiChu)
        OUTPUT INSERTED.MaTiepNhan
        VALUES (@MaXe, @NgayTiepNhan, @GhiChu)
      `);
    return Number(result.recordset[0].MaTiepNhan);
  },
};

module.exports = tiepNhanRepo;
