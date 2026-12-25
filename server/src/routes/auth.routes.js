const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sql, poolPromise } = require("../config/db");

const router = express.Router();

router.post("/login", async (req, res, next) => {
  try {
    const { tenDangNhap, matKhau } = req.body;
    if (typeof tenDangNhap !== "string" || typeof matKhau !== "string") {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập tên đăng nhập và mật khẩu!",
      });
    }
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("TenDangNhap", sql.VarChar(50), tenDangNhap)
      .query(
        "SELECT * FROM TAI_KHOAN WHERE TenDangNhap = @TenDangNhap AND TrangThai = 1",
      );

    const user = result.recordset[0];
    if (!user || !(await bcrypt.compare(matKhau, user.MatKhauHash))) {
      return res
        .status(401)
        .json({ success: false, message: "Sai tên đăng nhập hoặc mật khẩu!" });
    }

    const payload = {
      maTK: user.MaTK,
      tenDangNhap: user.TenDangNhap,
      hoTen: user.HoTen,
      vaiTro: user.VaiTro,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "8h",
    });

    res.json({ success: true, data: { token, user: payload } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
