const express = require('express');
const baoCaoController = require('../controllers/baoCao.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// FN-05: chỉ Người quản lý được lập báo cáo tháng (Spec 1.2, 4.1).
router.get('/doanh-so', verifyToken, requireRole(['QuanLy']), baoCaoController.layBaoCaoDoanhSo);
router.get('/ton-kho', verifyToken, requireRole(['QuanLy']), baoCaoController.layBaoCaoTonKho);

module.exports = router;
