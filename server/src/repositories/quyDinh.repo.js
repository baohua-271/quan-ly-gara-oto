const { sql, poolPromise } = require("../config/db");
const nhatKyRepo = require("./nhatKy.repo");

const quyDinhRepo = {
  // Lấy toàn bộ tham số, danh mục & lịch sử phiếu nhập kho
  async getAllData() {
    const pool = await poolPromise;
    const thamSo = await pool
      .request()
      .query("SELECT TenThamSo, GiaTri, MoTa, CapNhatLuc FROM THAM_SO");
    const hieuXe = await pool
      .request()
      .query("SELECT * FROM HIEU_XE ORDER BY TenHieuXe");
    const vatTu = await pool
      .request()
      .query("SELECT * FROM VAT_TU_PHU_TUNG ORDER BY TenVatTu");
    const tienCong = await pool
      .request()
      .query("SELECT * FROM TIEN_CONG ORDER BY TenLoaiTienCong");
    const phieuNhap = await pool.request().query(`
      SELECT TOP 20 pn.*, vt.TenVatTu, vt.DonViTinh 
      FROM PHIEU_NHAP_VAT_TU pn
      JOIN VAT_TU_PHU_TUNG vt ON pn.MaVatTu = vt.MaVatTu
      ORDER BY pn.MaPhieuNhap DESC
    `);

    return {
      thamSo: thamSo.recordset,
      hieuXe: hieuXe.recordset,
      vatTu: vatTu.recordset,
      tienCong: tienCong.recordset,
      phieuNhap: phieuNhap.recordset,
    };
  },

  // Cập nhật tham số quy định (QĐ1: SoXeTiepNhanToiDa)
  // Ghi nhật ký giá trị trước/sau trong cùng giao dịch (Spec 8.3). Trả false nếu không có tham số.
  async updateThamSo(tenThamSo, giaTri, maTK) {
    const transaction = new sql.Transaction(await poolPromise);
    await transaction.begin();
    try {
      const result = await new sql.Request(transaction)
        .input("TenThamSo", sql.VarChar(50), tenThamSo)
        .input("GiaTri", sql.Int, giaTri).query(`
          UPDATE THAM_SO
          SET GiaTri = @GiaTri, CapNhatLuc = SYSUTCDATETIME()
          OUTPUT DELETED.GiaTri AS GiaTriCu
          WHERE TenThamSo = @TenThamSo
        `);
      const dongCu = result.recordset[0];
      if (dongCu) {
        await nhatKyRepo.ghiNhatKy(
          {
            maTK,
            thaoTac: "CAP_NHAT_THAM_SO",
            doiTuong: "THAM_SO",
            maDoiTuong: tenThamSo,
            ketQua: "ThanhCong",
            giaTriTruoc: { giaTri: dongCu.GiaTriCu },
            giaTriSau: { giaTri },
          },
          transaction,
        );
      }
      await transaction.commit();
      return Boolean(dongCu);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  },

  // --- HIỆU XE (Thêm, Cập nhật tên, Bật/Ngừng sử dụng) ---
  async addHieuXe(tenHieuXe) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("TenHieuXe", sql.NVarChar(50), tenHieuXe)
      .query(
        "INSERT INTO HIEU_XE (TenHieuXe, TrangThaiHoatDong) VALUES (@TenHieuXe, 1)",
      );
  },

  async toggleHieuXe(maHieuXe, trangThai) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("MaHieuXe", sql.Int, maHieuXe)
      .input("TrangThaiHoatDong", sql.Bit, trangThai)
      .query(
        "UPDATE HIEU_XE SET TrangThaiHoatDong = @TrangThaiHoatDong WHERE MaHieuXe = @MaHieuXe",
      );
  },

  // --- VẬT TƯ PHỤ TUNG (Thêm mới, Cập nhật đơn giá bán, Bật/Ngừng sử dụng) ---
  async addVatTu({
    tenVatTu,
    donViTinh,
    donGiaHienHanh,
    ngayChotTon,
    tonDauKy,
  }) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("TenVatTu", sql.NVarChar(100), tenVatTu)
      .input("DonViTinh", sql.NVarChar(20), donViTinh)
      .input("DonGiaHienHanh", sql.BigInt, donGiaHienHanh)
      .input("NgayChotTon", sql.Date, ngayChotTon)
      .input("TonDauKy", sql.Int, tonDauKy).query(`
        INSERT INTO VAT_TU_PHU_TUNG (TenVatTu, DonViTinh, DonGiaHienHanh, NgayChotTon, TonDauKy, SoLuongTon, TrangThaiHoatDong)
        VALUES (@TenVatTu, @DonViTinh, @DonGiaHienHanh, @NgayChotTon, @TonDauKy, @TonDauKy, 1)
      `);
  },

  async updateGiaVatTu(maVatTu, donGiaHienHanh) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("MaVatTu", sql.Int, maVatTu)
      .input("DonGiaHienHanh", sql.BigInt, donGiaHienHanh)
      .query(
        "UPDATE VAT_TU_PHU_TUNG SET DonGiaHienHanh = @DonGiaHienHanh WHERE MaVatTu = @MaVatTu",
      );
  },

  async toggleVatTu(maVatTu, trangThai) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("MaVatTu", sql.Int, maVatTu)
      .input("TrangThaiHoatDong", sql.Bit, trangThai)
      .query(
        "UPDATE VAT_TU_PHU_TUNG SET TrangThaiHoatDong = @TrangThaiHoatDong WHERE MaVatTu = @MaVatTu",
      );
  },

  // --- NHẬP KHO VẬT TƯ (Transaction: Ghi PHIEU_NHAP_VAT_TU + Cộng SoLuongTon) ---
  async nhapKhoVatTu({ maVatTu, ngayNhap, soLuongNhap, donGiaNhap, ghiChu }) {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      // 1. Kiểm tra ngày nhập >= NgayChotTon của vật tư
      const checkRes = await new sql.Request(transaction)
        .input("MaVatTu", sql.Int, maVatTu)
        .query(
          "SELECT NgayChotTon FROM VAT_TU_PHU_TUNG WHERE MaVatTu = @MaVatTu",
        );

      const vatTu = checkRes.recordset[0];
      if (!vatTu) {
        const err = new Error("Không tìm thấy vật tư trong danh mục!");
        err.statusCode = 404;
        throw err;
      }

      const ngayChot = new Date(vatTu.NgayChotTon).toISOString().split("T")[0];
      if (ngayNhap < ngayChot) {
        const err = new Error(
          `Ngày nhập (${ngayNhap}) không được trước ngày chốt tồn (${ngayChot})!`,
        );
        err.statusCode = 400;
        throw err;
      }

      // 2. Thêm bản ghi vào PHIEU_NHAP_VAT_TU
      await new sql.Request(transaction)
        .input("MaVatTu", sql.Int, maVatTu)
        .input("NgayNhap", sql.Date, ngayNhap)
        .input("SoLuongNhap", sql.Int, soLuongNhap)
        .input("DonGiaNhap", sql.BigInt, donGiaNhap)
        .input("GhiChu", sql.NVarChar(500), ghiChu || null).query(`
          INSERT INTO PHIEU_NHAP_VAT_TU (MaVatTu, NgayNhap, SoLuongNhap, DonGiaNhap, GhiChu)
          VALUES (@MaVatTu, @NgayNhap, @SoLuongNhap, @DonGiaNhap, @GhiChu)
        `);

      // 3. Cộng dồn số lượng tồn kho (Giữ nguyên đơn giá bán hiện hành theo Spec)
      await new sql.Request(transaction)
        .input("MaVatTu", sql.Int, maVatTu)
        .input("SoLuongNhap", sql.Int, soLuongNhap).query(`
          UPDATE VAT_TU_PHU_TUNG
          SET SoLuongTon = SoLuongTon + @SoLuongNhap
          WHERE MaVatTu = @MaVatTu
        `);

      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  },

  // --- TIỀN CÔNG (Thêm mới, Cập nhật đơn giá, Bật/Ngừng sử dụng) ---
  async addTienCong(tenLoaiTienCong, donGiaTienCong) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("TenLoaiTienCong", sql.NVarChar(100), tenLoaiTienCong)
      .input("DonGiaTienCong", sql.BigInt, donGiaTienCong).query(`
        INSERT INTO TIEN_CONG (TenLoaiTienCong, DonGiaTienCong, TrangThaiHoatDong)
        VALUES (@TenLoaiTienCong, @DonGiaTienCong, 1)
      `);
  },

  async updateGiaTienCong(maTienCong, donGiaTienCong) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("MaTienCong", sql.Int, maTienCong)
      .input("DonGiaTienCong", sql.BigInt, donGiaTienCong)
      .query(
        "UPDATE TIEN_CONG SET DonGiaTienCong = @DonGiaTienCong WHERE MaTienCong = @MaTienCong",
      );
  },

  async toggleTienCong(maTienCong, trangThai) {
    const pool = await poolPromise;
    await pool
      .request()
      .input("MaTienCong", sql.Int, maTienCong)
      .input("TrangThaiHoatDong", sql.Bit, trangThai)
      .query(
        "UPDATE TIEN_CONG SET TrangThaiHoatDong = @TrangThaiHoatDong WHERE MaTienCong = @MaTienCong",
      );
  },
};

module.exports = quyDinhRepo;
