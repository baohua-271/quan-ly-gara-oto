const crypto = require('crypto');
const thuTienRepo = require('../repositories/thuTien.repo');
const nhatKyRepo = require('../repositories/nhatKy.repo');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { layNgayHomNay, dinhDangNgaySql } = require('../utils/ngayNghiepVu');
const { layKhoaSoKhopBienSo } = require('../utils/bienSo');

const THAO_TAC_LAP_PHIEU_THU = 'LAP_PHIEU_THU';
const DOI_TUONG_PHIEU_THU = 'PHIEU_THU_TIEN';

// Mã lỗi SQL Server cần xử lý riêng
const SQL_DEADLOCK = 1205;
const SQL_TRUNG_KHOA = [2601, 2627];
const SQL_VI_PHAM_RANG_BUOC = 547;

// mssql trả BIGINT dạng chuỗi để không mất độ chính xác → đổi về Number khi ánh xạ JSON.
const sangSo = (giaTri) => (giaTri == null ? null : Number(giaTri));

const anhXaHoSoXe = (dong) => ({
  maXe: sangSo(dong.MaXe),
  bienSo: dong.BienSo,
  maHieuXe: dong.MaHieuXe,
  tenHieuXe: dong.TenHieuXe,
  tenChuXe: dong.TenChuXe,
  dienThoai: dong.DienThoai,
  diaChi: dong.DiaChi,
  email: dong.Email,
  ngayChotNo: dinhDangNgaySql(dong.NgayChotNo),
  tienNo: sangSo(dong.TienNo),
});

const anhXaPhieuThu = (dong) => ({
  maPhieuThu: sangSo(dong.MaPhieuThu),
  maXe: sangSo(dong.MaXe),
  ngayThuTien: dinhDangNgaySql(dong.NgayThuTien),
  soTienThu: sangSo(dong.SoTienThu),
  noTruocThu: sangSo(dong.NoTruocThu),
  noSauThu: sangSo(dong.NoSauThu),
  bienSoApDung: dong.BienSoApDung,
  chuXeApDung: dong.ChuXeApDung,
  dienThoaiApDung: dong.DienThoaiApDung,
  emailApDung: dong.EmailApDung,
  ghiChu: dong.GhiChu,
  nguoiThu: dong.NguoiThu || null,
});

/**
 * QĐ4: 0 < Số tiền thu ≤ Nợ ngay trước khi thu.
 * @param {number} soTienThu Số tiền đề nghị thu (đồng, số nguyên)
 * @param {number} noTruocThu Số nợ đọc được khi đã khóa hồ sơ
 * @throws 400 SO_TIEN_THU_KHONG_HOP_LE | 409 XE_KHONG_CON_NO | 409 SO_TIEN_THU_VUOT_CONG_NO
 */
const kiemTraSoTienThu = (soTienThu, noTruocThu) => {
  if (!Number.isSafeInteger(soTienThu) || soTienThu <= 0) {
    throw taoLoiNghiepVu(
      400,
      'SO_TIEN_THU_KHONG_HOP_LE',
      'Số tiền thu phải là số nguyên đồng lớn hơn 0!'
    );
  }
  if (noTruocThu <= 0) {
    throw taoLoiNghiepVu(409, 'XE_KHONG_CON_NO', 'Xe hiện không còn nợ, không thể lập phiếu thu!', {
      tienNoHienTai: noTruocThu,
    });
  }
  if (soTienThu > noTruocThu) {
    throw taoLoiNghiepVu(
      409,
      'SO_TIEN_THU_VUOT_CONG_NO',
      `Số tiền thu vượt quá số nợ hiện tại (${noTruocThu.toLocaleString('vi-VN')} đ)!`,
      { tienNoHienTai: noTruocThu }
    );
  }
};

/** Nợ sau thu = Nợ trước thu − Số tiền thu (không âm theo QĐ4). */
const tinhNoSauThu = (noTruocThu, soTienThu) => noTruocThu - soTienThu;

/** Ngày thu là ngày nghiệp vụ: không ở tương lai và không trước ngày chốt nợ của xe. */
const kiemTraNgayThu = (ngayThuTien, ngayChotNo) => {
  if (ngayThuTien > layNgayHomNay()) {
    throw taoLoiNghiepVu(400, 'NGAY_THU_TRONG_TUONG_LAI', 'Ngày thu tiền không được ở tương lai!');
  }
  if (ngayThuTien < ngayChotNo) {
    throw taoLoiNghiepVu(
      400,
      'NGAY_THU_TRUOC_NGAY_CHOT_NO',
      `Ngày thu tiền không được trước ngày chốt nợ của xe (${ngayChotNo})!`
    );
  }
};

/** Mã băm SHA-256 của nội dung yêu cầu, dùng để phát hiện dùng lại khóa với nội dung khác. */
const tinhMaBamNoiDung = (duLieu) =>
  crypto
    .createHash('sha256')
    .update(
      JSON.stringify([
        duLieu.maXe,
        duLieu.ngayThuTien,
        duLieu.soTienThu,
        duLieu.emailApDung === undefined ? '__HO_SO__' : duLieu.emailApDung,
        duLieu.ghiChu,
      ])
    )
    .digest('hex');

const hoanTacAnToan = async (transaction) => {
  try {
    await transaction.rollback();
  } catch {
    // Giao dịch có thể đã bị SQL Server tự hủy (ví dụ deadlock) → không còn gì để hoàn tác.
  }
};

/** Đổi lỗi kỹ thuật của SQL Server thành lỗi có mã rõ ràng cho client. */
const chuyenLoiSql = (err) => {
  if (err.statusCode) return err;
  if (err.number === SQL_DEADLOCK || err.code === 'ETIMEOUT') {
    return taoLoiNghiepVu(
      409,
      'GIAO_DICH_XUNG_DOT',
      'Hệ thống đang bận xử lý giao dịch khác trên xe này. Vui lòng bấm lưu lại!'
    );
  }
  if (SQL_TRUNG_KHOA.includes(err.number)) {
    return taoLoiNghiepVu(
      409,
      'YEU_CAU_DANG_XU_LY',
      'Yêu cầu này vừa được gửi và đang xử lý. Vui lòng bấm lưu lại để nhận kết quả!'
    );
  }
  if (err.number === SQL_VI_PHAM_RANG_BUOC) {
    return taoLoiNghiepVu(
      400,
      'VI_PHAM_RANG_BUOC_DU_LIEU',
      'Dữ liệu phiếu thu vi phạm ràng buộc QĐ4!'
    );
  }
  return err;
};

/** Ghi nhật ký sự kiện bị từ chối/lỗi ngoài giao dịch nghiệp vụ. Không làm hỏng phản hồi chính. */
const ghiNhatKyThatBai = async (maTK, duLieu, loi) => {
  try {
    await nhatKyRepo.ghiNhatKy({
      maTK,
      thaoTac: THAO_TAC_LAP_PHIEU_THU,
      doiTuong: DOI_TUONG_PHIEU_THU,
      maDoiTuong: null,
      ketQua: loi.statusCode && loi.statusCode < 500 ? 'TuChoi' : 'Loi',
      giaTriTruoc: null,
      giaTriSau: {
        maXe: duLieu.maXe,
        ngayThuTien: duLieu.ngayThuTien,
        soTienThu: duLieu.soTienThu,
        errorCode: loi.errorCode || 'INTERNAL_ERROR',
      },
    });
  } catch {
    // Nhật ký thất bại không được che lỗi nghiệp vụ gốc.
  }
};

/** Bước kiểm tra + ghi sổ bên trong giao dịch đã khóa hồ sơ (SD-04). */
const ghiSoPhieuThu = async (transaction, maTK, duLieu) => {
  const xe = await thuTienRepo.khoaHoSoXe(transaction, duLieu.maXe);
  if (!xe) {
    throw taoLoiNghiepVu(404, 'KHONG_TIM_THAY_XE', 'Không tìm thấy hồ sơ xe cần thu tiền!');
  }
  const noTruocThu = Number(xe.TienNo);
  kiemTraNgayThu(duLieu.ngayThuTien, dinhDangNgaySql(xe.NgayChotNo));
  kiemTraSoTienThu(duLieu.soTienThu, noTruocThu);

  const phieuMoi = {
    maXe: duLieu.maXe,
    ngayThuTien: duLieu.ngayThuTien,
    soTienThu: duLieu.soTienThu,
    noTruocThu,
    bienSoApDung: xe.BienSo,
    chuXeApDung: xe.TenChuXe,
    dienThoaiApDung: xe.DienThoai,
    emailApDung: duLieu.emailApDung === undefined ? xe.Email : duLieu.emailApDung,
    ghiChu: duLieu.ghiChu,
  };
  const daThem = await thuTienRepo.themPhieuThu(transaction, phieuMoi);
  const soDong = await thuTienRepo.capNhatCongNo(transaction, phieuMoi);
  if (soDong !== 1) {
    throw taoLoiNghiepVu(
      409,
      'CONG_NO_DA_THAY_DOI',
      'Công nợ của xe vừa thay đổi. Vui lòng tải lại!'
    );
  }

  const maPhieuThu = Number(daThem.MaPhieuThu);
  await nhatKyRepo.ghiNhatKy(
    {
      maTK,
      thaoTac: THAO_TAC_LAP_PHIEU_THU,
      doiTuong: DOI_TUONG_PHIEU_THU,
      maDoiTuong: maPhieuThu,
      ketQua: 'ThanhCong',
      giaTriTruoc: { maXe: duLieu.maXe, tienNo: noTruocThu },
      giaTriSau: {
        maXe: duLieu.maXe,
        tienNo: tinhNoSauThu(noTruocThu, duLieu.soTienThu),
        soTienThu: duLieu.soTienThu,
      },
    },
    transaction
  );
  return maPhieuThu;
};

const thuTienService = {
  kiemTraSoTienThu,
  tinhNoSauThu,
  tinhMaBamNoiDung,
  ghiNhatKyThatBai,

  async timXeTheoBienSo(bienSo) {
    const danhSach = await thuTienRepo.timXeTheoBienSo(layKhoaSoKhopBienSo(bienSo));
    return danhSach.map(anhXaHoSoXe);
  },

  /** Thông tin BM4 của xe và lịch sử các phiếu thu đã ghi sổ. */
  async layThongTinThuTien(maXe) {
    const xe = await thuTienRepo.layXeTheoMa(maXe);
    if (!xe) throw taoLoiNghiepVu(404, 'KHONG_TIM_THAY_XE', 'Không tìm thấy hồ sơ xe!');
    const lichSu = await thuTienRepo.layDanhSachPhieuThuTheoXe(maXe);
    return { xe: anhXaHoSoXe(xe), lichSuThu: lichSu.map(anhXaPhieuThu) };
  },

  async layPhieuThu(maPhieuThu) {
    const phieu = await thuTienRepo.layPhieuThuTheoMa(maPhieuThu);
    if (!phieu) throw taoLoiNghiepVu(404, 'KHONG_TIM_THAY_PHIEU_THU', 'Không tìm thấy phiếu thu!');
    return anhXaPhieuThu(phieu);
  },

  /**
   * FN-04 · lapPhieuThu(): ghi phiếu thu và trừ công nợ trong MỘT giao dịch (SD-04, Spec 3.4, 8.2).
   * 1. Khóa khóa-yêu-cầu: gửi lặp cùng nội dung → trả lại kết quả cũ; khác nội dung → từ chối.
   * 2. Khóa hồ sơ xe (UPDLOCK, HOLDLOCK) và đọc lại số nợ mới nhất.
   * 3. Kiểm tra ngày thu và QĐ4 trên số nợ vừa đọc.
   * 4. Ghi PHIEU_THU_TIEN (chụp biển số, chủ xe, điện thoại, email, nợ trước thu),
   *    trừ HO_SO_XE.TienNo, ghi nhật ký và khóa yêu cầu → COMMIT.
   * @param {{maTK:number}} nguoiDung Người dùng từ JWT
   * @param {{khoaYeuCau:string, maXe:number, ngayThuTien:string, soTienThu:number,
   *          emailApDung?:string|null, ghiChu:string|null}} duLieu Đã được controller kiểm tra định dạng
   * @returns {Promise<{phieuThu:object, isGuiLap:boolean}>}
   * @throws 404/409/400 theo mã lỗi nghiệp vụ; mọi lỗi đều ROLLBACK toàn bộ.
   */
  async lapPhieuThu(nguoiDung, duLieu) {
    const maBamNoiDung = tinhMaBamNoiDung(duLieu);
    const dinhDanhYeuCau = {
      maTK: nguoiDung.maTK,
      thaoTac: THAO_TAC_LAP_PHIEU_THU,
      khoaYeuCau: duLieu.khoaYeuCau,
    };
    const transaction = await thuTienRepo.moGiaoDich();

    try {
      const daXuLy = await thuTienRepo.khoaYeuCauDaXuLy(transaction, dinhDanhYeuCau);
      if (daXuLy) {
        if (daXuLy.MaBamNoiDung !== maBamNoiDung) {
          throw taoLoiNghiepVu(
            409,
            'KHOA_YEU_CAU_DA_DUNG',
            'Khóa yêu cầu đã được dùng cho một phiếu thu khác. Vui lòng tải lại màn hình!'
          );
        }
        const phieuCu = await thuTienRepo.layPhieuThuTheoMa(daXuLy.MaKetQua, transaction);
        await transaction.commit();
        return { phieuThu: anhXaPhieuThu(phieuCu), isGuiLap: true };
      }

      const maPhieuThu = await ghiSoPhieuThu(transaction, nguoiDung.maTK, duLieu);
      await thuTienRepo.ghiYeuCauDaXuLy(transaction, {
        ...dinhDanhYeuCau,
        maBamNoiDung,
        maKetQua: maPhieuThu,
      });
      const phieuDaLuu = await thuTienRepo.layPhieuThuTheoMa(maPhieuThu, transaction);
      await transaction.commit();
      return { phieuThu: anhXaPhieuThu(phieuDaLuu), isGuiLap: false };
    } catch (err) {
      await hoanTacAnToan(transaction);
      const loi = chuyenLoiSql(err);
      await ghiNhatKyThatBai(nguoiDung.maTK, duLieu, loi);
      throw loi;
    }
  },
};

module.exports = thuTienService;
