const taiKhoanService = require('../services/taiKhoan.service');
const { docHoacTuChoi } = require('../services/ghiSo.service');
const { taoLoiNghiepVu } = require('../utils/taoLoi');
const { docMa, docChuoi } = require('../utils/kiemTraDauVao');
const { TEN_COOKIE, TUY_CHON_COOKIE } = require('../config/phien');

const VAI_TRO = ['TiepNhan', 'KyThuat', 'ThuNgan', 'QuanLy'];
const DINH_DANG_TEN = /^[a-zA-Z0-9_.]{3,50}$/;
const DO_DAI_MAT_KHAU = { toiThieu: 8, toiDaByte: 72 }; // BCrypt chỉ dùng 72 byte đầu

const baoSai = (message) => taoLoiNghiepVu(400, 'DU_LIEU_KHONG_HOP_LE', message);

const docMatKhau = (giaTri) => {
  if (
    typeof giaTri !== 'string' ||
    giaTri.length < DO_DAI_MAT_KHAU.toiThieu ||
    Buffer.byteLength(giaTri) > DO_DAI_MAT_KHAU.toiDaByte
  ) {
    throw baoSai('Mật khẩu phải có từ 8 đến 72 ký tự!');
  }
  return giaTri;
};
const docVaiTro = (giaTri) => {
  if (!VAI_TRO.includes(giaTri)) throw baoSai('Vai trò không hợp lệ!');
  return giaTri;
};
const docHoTen = (giaTri) => docChuoi(giaTri, 'Họ tên', { toiDa: 100, batBuoc: true });
const docTenDangNhap = (giaTri) => {
  if (!DINH_DANG_TEN.test(String(giaTri ?? ''))) {
    throw baoSai('Tên đăng nhập gồm 3 đến 50 chữ không dấu, số, dấu chấm hoặc gạch dưới!');
  }
  return giaTri;
};

const docThayDoi = (body) => {
  if (body.trangThai !== undefined && typeof body.trangThai !== 'boolean') {
    throw baoSai('Trạng thái không hợp lệ!');
  }
  return {
    ...(body.hoTen !== undefined && { hoTen: docHoTen(body.hoTen) }),
    ...(body.vaiTro !== undefined && { vaiTro: docVaiTro(body.vaiTro) }),
    ...(body.trangThai !== undefined && { trangThai: body.trangThai }),
  };
};

const taoYeuCau = (req, thaoTac) => {
  const { tenDangNhap, hoTen, vaiTro, trangThai } = req.body || {};
  const tomTat = { ma: req.params.id, tenDangNhap, hoTen, vaiTro, trangThai };
  return { maTK: req.user.maTK, thaoTac, doiTuong: 'TAI_KHOAN', tomTat };
};

const taiKhoanController = {
  // POST /api/v1/auth/login: mã phiên chỉ nằm trong cookie, không trả về cho JavaScript.
  async dangNhap(req, res, next) {
    try {
      const { tenDangNhap, matKhau } = req.body || {};
      if (typeof tenDangNhap !== 'string' || typeof matKhau !== 'string') {
        throw baoSai('Vui lòng nhập tên đăng nhập và mật khẩu!');
      }
      const { token, user } = await taiKhoanService.dangNhap(tenDangNhap, matKhau, req.ip);
      res.cookie(TEN_COOKIE, token, {
        ...TUY_CHON_COOKIE,
        maxAge: taiKhoanService.THOI_HAN_PHIEN_GIAY * 1000,
      });
      res.json({ success: true, data: { user } });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/v1/auth/logout
  dangXuat(req, res) {
    res.clearCookie(TEN_COOKIE, TUY_CHON_COOKIE);
    res.json({ success: true, message: 'Đã đăng xuất!' });
  },

  // GET /api/v1/tai-khoan
  async layDanhSach(req, res, next) {
    try {
      res.json({ success: true, data: await taiKhoanService.layDanhSach() });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/v1/tai-khoan
  async themTaiKhoan(req, res, next) {
    try {
      const body = req.body || {};
      const duLieu = await docHoacTuChoi(taoYeuCau(req, 'THEM_TAI_KHOAN'), () => ({
        tenDangNhap: docTenDangNhap(body.tenDangNhap),
        hoTen: docHoTen(body.hoTen),
        vaiTro: docVaiTro(body.vaiTro),
        matKhau: docMatKhau(body.matKhau),
      }));
      const maTK = await taiKhoanService.themTaiKhoan(req.user, duLieu);
      res.status(201).json({ success: true, message: 'Đã thêm tài khoản!', data: { maTK } });
    } catch (err) {
      next(err);
    }
  },

  // PATCH /api/v1/tai-khoan/:id
  async capNhatTaiKhoan(req, res, next) {
    try {
      const { ma, thayDoi } = await docHoacTuChoi(taoYeuCau(req, 'CAP_NHAT_TAI_KHOAN'), () => ({
        ma: docMa(req.params.id, 'Mã tài khoản'),
        thayDoi: docThayDoi(req.body || {}),
      }));
      await taiKhoanService.capNhatTaiKhoan(req.user, ma, thayDoi);
      res.json({ success: true, message: 'Đã cập nhật tài khoản!' });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/v1/tai-khoan/:id/mat-khau
  async datLaiMatKhau(req, res, next) {
    try {
      const { ma, matKhau } = await docHoacTuChoi(taoYeuCau(req, 'DAT_LAI_MAT_KHAU'), () => ({
        ma: docMa(req.params.id, 'Mã tài khoản'),
        matKhau: docMatKhau(req.body?.matKhau),
      }));
      await taiKhoanService.datLaiMatKhau(req.user, ma, matKhau);
      res.json({ success: true, message: 'Đã đặt lại mật khẩu!' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = taiKhoanController;
