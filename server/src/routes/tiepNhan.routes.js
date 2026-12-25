const express = require('express');
const tiepNhanController = require('../controllers/tiepNhan.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// FN-01: Nhân viên tiếp nhận ghi; Quản lý chỉ được XEM (Spec 1.2).
const xem = requireRole(['TiepNhan', 'QuanLy']);

router.get('/', verifyToken, xem, tiepNhanController.layThongTinNgay);
router.get('/xe', verifyToken, xem, tiepNhanController.timHoSoTheoBienSo);
router.post('/', verifyToken, requireRole(['TiepNhan']), tiepNhanController.tiepNhanXe);

module.exports = router;
