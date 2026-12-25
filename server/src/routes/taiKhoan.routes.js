const express = require('express');
const taiKhoanController = require('../controllers/taiKhoan.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();
router.use(verifyToken, requireRole(['QuanLy']));

router.get('/', taiKhoanController.layDanhSach);
router.post('/', taiKhoanController.themTaiKhoan);
router.patch('/:id', taiKhoanController.capNhatTaiKhoan);
router.put('/:id/mat-khau', taiKhoanController.datLaiMatKhau);

module.exports = router;
