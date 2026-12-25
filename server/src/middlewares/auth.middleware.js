const taiKhoanService = require('../services/taiKhoan.service');
const nhatKyRepo = require('../repositories/nhatKy.repo');
const { docCookiePhien } = require('../config/phien');

// Kiểm tra đã đăng nhập (cookie phiên hợp lệ và tài khoản còn hoạt động)
const verifyToken = async (req, res, next) => {
  try {
    const token = docCookiePhien(req);
    if (!token) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập!' });
    }
    const user = await taiKhoanService.xacThucPhien(token);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Phiên đăng nhập hết hạn!' });
    }
    req.user = user; // { maTK, tenDangNhap, hoTen, vaiTro, trangThai }
    next();
  } catch (err) {
    next(err);
  }
};

/** Thao tác ghi trái quyền cũng là sự kiện bị từ chối cần lưu lại (Spec 8.3). */
const ghiTraiQuyen = async (req) => {
  try {
    await nhatKyRepo.ghiNhatKy({
      maTK: req.user.maTK,
      thaoTac: 'TRAI_QUYEN',
      doiTuong: 'API',
      maDoiTuong: null,
      ketQua: 'TuChoi',
      giaTriTruoc: null,
      giaTriSau: { yeuCau: `${req.method} ${req.originalUrl}`.slice(0, 200) },
    });
  } catch {
    // Nhật ký thất bại không được che phản hồi 403.
  }
};

// Kiểm tra đúng vai trò (VD: requireRole(['QuanLy']))
const requireRole = (roles) => async (req, res, next) => {
  if (roles.includes(req.user.vaiTro)) return next();
  if (req.method !== 'GET') await ghiTraiQuyen(req);
  return res.status(403).json({
    success: false,
    message: 'Bạn không có quyền thực hiện chức năng này!',
  });
};

module.exports = { verifyToken, requireRole };
