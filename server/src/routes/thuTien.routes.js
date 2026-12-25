const express = require('express');
const thuTienController = require('../controllers/thuTien.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// FN-04: Thu ngân lập phiếu; Quản lý chỉ được XEM (Spec 1.2).
const VAI_TRO_XEM = ['ThuNgan', 'QuanLy'];
const VAI_TRO_GHI = ['ThuNgan'];

router.get('/xe', verifyToken, requireRole(VAI_TRO_XEM), thuTienController.timXe);
router.get('/xe/:maXe', verifyToken, requireRole(VAI_TRO_XEM), thuTienController.layThongTinXe);
router.get('/:maPhieuThu', verifyToken, requireRole(VAI_TRO_XEM), thuTienController.layPhieuThu);
router.post('/', verifyToken, requireRole(VAI_TRO_GHI), thuTienController.lapPhieuThu);

module.exports = router;
