const jwt = require("jsonwebtoken");

// Kiểm tra đã đăng nhập (có JWT Token hợp lệ)
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Vui lòng đăng nhập!" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Lưu { maTK, tenDangNhap, hoTen, vaiTro }
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ success: false, message: "Phiên đăng nhập hết hạn!" });
  }
};

// Kiểm tra đúng vai trò (VD: requireRole(['QuanLy']))
const requireRole = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.vaiTro)) {
    return res.status(403).json({
      success: false,
      message: "Bạn không có quyền thực hiện chức năng này!",
    });
  }
  next();
};

module.exports = { verifyToken, requireRole };
