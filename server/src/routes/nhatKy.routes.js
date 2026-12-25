const express = require('express');
const nhatKyController = require('../controllers/nhatKy.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// Chỉ có đường đọc: không vai trò nào sửa hoặc xóa được nhật ký qua ứng dụng (Spec 8.3).
router.get('/', verifyToken, requireRole(['QuanLy']), nhatKyController.layNhatKy);

module.exports = router;
