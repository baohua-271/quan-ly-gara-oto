const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const taiKhoanRepo = require('../repositories/taiKhoan.repo');
const { thucHienCapNhat } = require('./ghiSo.service');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { choPhepThu, xoaLanSai } = require('../utils/chanDangNhap');

const SO_VONG_BAM = 10;
const THOI_HAN_PHIEN_GIAY = 8 * 60 * 60;
const SQL_TRUNG_KHOA = [2601, 2627];

const anhXa = (dong) => ({
  maTK: dong.MaTK,
  tenDangNhap: dong.TenDangNhap,
  hoTen: dong.HoTen,
  vaiTro: dong.VaiTro,
  trangThai: dong.TrangThai,
});

const taoYeuCau = (nguoiDung, thaoTac, tomTat) => ({
  maTK: nguoiDung.maTK,
  thaoTac,
  doiTuong: 'TAI_KHOAN',
  tomTat,
});

const khoaHoacBaoLoi = async (transaction, maTK) => {
  const dong = await taiKhoanRepo.khoaTaiKhoan(transaction, maTK);
  if (!dong) throw taoLoiNghiepVu(404, 'KHONG_TIM_THAY', 'Không tìm thấy tài khoản!');
  return anhXa(dong);
};

const taiKhoanService = {
  THOI_HAN_PHIEN_GIAY,

  /**
   * Trả thông tin người dùng và mã phiên có thời hạn; sai thông tin thì báo chung một lỗi.
   * Sai 5 lần liên tiếp từ cùng một máy thì tạm chặn 15 phút.
   */
  async dangNhap(tenDangNhap, matKhau, diaChi) {
    const khoaChan = `${diaChi}|${tenDangNhap.toLowerCase().slice(0, 50)}`;
    if (!choPhepThu(khoaChan)) {
      throw taoLoiNghiepVu(
        429,
        'TAM_CHAN_DANG_NHAP',
        'Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút!'
      );
    }
    const dong = await taiKhoanRepo.timDeDangNhap(tenDangNhap);
    if (!dong || !(await bcrypt.compare(matKhau, dong.MatKhauHash))) {
      throw taoLoiNghiepVu(401, 'SAI_THONG_TIN', 'Sai tên đăng nhập hoặc mật khẩu!');
    }
    xoaLanSai(khoaChan);
    const token = jwt.sign({ maTK: dong.MaTK }, process.env.JWT_SECRET, {
      expiresIn: THOI_HAN_PHIEN_GIAY,
    });
    return { token, user: anhXa(dong) };
  },

  /**
   * Đọc người dùng của phiên. Vai trò và trạng thái lấy từ CSDL ở mỗi yêu cầu,
   * nên khóa tài khoản hoặc đổi vai trò có hiệu lực ngay.
   */
  async xacThucPhien(token) {
    let maTK;
    try {
      ({ maTK } = jwt.verify(token, process.env.JWT_SECRET));
    } catch {
      return null;
    }
    const dong = await taiKhoanRepo.layTheoMa(maTK);
    return dong?.TrangThai ? anhXa(dong) : null;
  },

  async layDanhSach() {
    return (await taiKhoanRepo.layDanhSach()).map(anhXa);
  },

  async themTaiKhoan(nguoiDung, { matKhau, ...thongTin }) {
    const matKhauHash = await bcrypt.hash(matKhau, SO_VONG_BAM);
    return thucHienCapNhat(
      taoYeuCau(nguoiDung, 'THEM_TAI_KHOAN', thongTin),
      async (transaction) => {
        const ma = await taiKhoanRepo
          .them(transaction, { ...thongTin, matKhauHash })
          .catch((err) => {
            if (!SQL_TRUNG_KHOA.includes(err.number)) throw err;
            throw taoLoiNghiepVu(400, 'TEN_DA_TON_TAI', 'Tên đăng nhập đã tồn tại!');
          });
        return { ma, giaTriTruoc: null, giaTriSau: thongTin };
      }
    );
  },

  /** Quản lý không tự khóa hoặc tự hạ quyền, để hệ thống luôn còn người quản lý. */
  async capNhatTaiKhoan(nguoiDung, maTK, thayDoi) {
    const yeuCau = taoYeuCau(nguoiDung, 'CAP_NHAT_TAI_KHOAN', { maTK, ...thayDoi });
    return thucHienCapNhat(yeuCau, async (transaction) => {
      const giaTriTruoc = await khoaHoacBaoLoi(transaction, maTK);
      const giaTriSau = { ...giaTriTruoc, ...thayDoi };
      if (maTK === nguoiDung.maTK && (giaTriSau.vaiTro !== 'QuanLy' || !giaTriSau.trangThai)) {
        throw taoLoiNghiepVu(
          400,
          'KHONG_TU_KHOA',
          'Không thể tự khóa hoặc tự đổi vai trò của tài khoản đang dùng!'
        );
      }
      await taiKhoanRepo.capNhat(transaction, maTK, giaTriSau);
      return { ma: maTK, giaTriTruoc, giaTriSau };
    });
  },

  /** Nhật ký chỉ ghi việc đặt lại, không ghi mật khẩu (Spec 8.3). */
  async datLaiMatKhau(nguoiDung, maTK, matKhau) {
    const matKhauHash = await bcrypt.hash(matKhau, SO_VONG_BAM);
    const yeuCau = taoYeuCau(nguoiDung, 'DAT_LAI_MAT_KHAU', { maTK });
    return thucHienCapNhat(yeuCau, async (transaction) => {
      const { tenDangNhap } = await khoaHoacBaoLoi(transaction, maTK);
      await taiKhoanRepo.doiMatKhau(transaction, maTK, matKhauHash);
      return { ma: maTK, giaTriTruoc: null, giaTriSau: { tenDangNhap } };
    });
  },
};

module.exports = taiKhoanService;
