const express = require('express');
const quanLyDanhMucController = require('../controllers/quanLyDanhMuc.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();
const quanLy = [verifyToken, requireRole(['QuanLy'])];

// Cả 4 vai trò đều có thể đọc danh mục để phục vụ nghiệp vụ
router.get('/', verifyToken, quanLyDanhMucController.layTatCa);

// Chỉ Người quản lý (QuanLy) mới được sửa tham số, danh mục và nhập kho
router.put('/tham-so', quanLy, quanLyDanhMucController.capNhatThamSo);
router.post('/vat-tu/nhap-kho', quanLy, quanLyDanhMucController.nhapKhoVatTu);

router.post('/hieu-xe', quanLy, quanLyDanhMucController.capNhatHieuXe);
router.patch('/hieu-xe/:id', quanLy, quanLyDanhMucController.capNhatHieuXe);
router.post('/vat-tu', quanLy, quanLyDanhMucController.capNhatVatTu);
router.patch('/vat-tu/:id', quanLy, quanLyDanhMucController.capNhatVatTu);
router.post('/tien-cong', quanLy, quanLyDanhMucController.capNhatTienCong);
router.patch('/tien-cong/:id', quanLy, quanLyDanhMucController.capNhatTienCong);

module.exports = router;
