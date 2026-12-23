const express = require("express");
const router = express.Router();
const quyDinhController = require("../controllers/quyDinh.controller");
const { verifyToken, requireRole } = require("../middlewares/auth.middleware");

// Nhân viên & Quản lý đều được xem danh mục để hiển thị lên form
router.get("/", verifyToken, quyDinhController.getAll);

// Chỉ Quản lý mới được phép thay đổi tham số, danh mục & nhập kho
router.put(
  "/tham-so",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.updateThamSo,
);
router.post(
  "/hieu-xe",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.addHieuXe,
);
router.delete(
  "/hieu-xe/:id",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.deleteHieuXe,
);
router.post(
  "/vat-tu",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.addVatTu,
);
router.put(
  "/vat-tu/nhap-kho",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.nhapKho,
);
router.post(
  "/tien-cong",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.addTienCong,
);

module.exports = router;
