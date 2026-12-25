const express = require('express');
const suaChuaController = require('../controllers/suaChua.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// FN-02: Nhân viên kỹ thuật ghi; Quản lý chỉ được XEM (Spec 1.2).
const xem = requireRole(['KyThuat', 'QuanLy']);
const ghi = requireRole(['KyThuat']);

router.get('/luot-tiep-nhan', verifyToken, xem, suaChuaController.layLuotTiepNhan);
router.get('/danh-muc', verifyToken, xem, suaChuaController.layDanhMuc);
router.get('/', verifyToken, xem, suaChuaController.layPhieuTheoLuot);
router.get('/:maPhieu', verifyToken, xem, suaChuaController.layPhieu);
router.post('/', verifyToken, ghi, suaChuaController.lapPhieuSuaChua);
router.post(
  '/luot-tiep-nhan/:maTiepNhan/hoan-tat',
  verifyToken,
  ghi,
  suaChuaController.xacNhanHoanTat
);

module.exports = router;
