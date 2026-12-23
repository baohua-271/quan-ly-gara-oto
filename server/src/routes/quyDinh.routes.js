const express = require("express");
const router = express.Router();
const quyDinhController = require("../controllers/quyDinh.controller");
const { verifyToken, requireRole } = require("../middlewares/auth.middleware");

// Cả 4 vai trò đều có thể đọc danh mục để phục vụ nghiệp vụ
router.get("/", verifyToken, quyDinhController.getAll);

// Chỉ Người quản lý (QuanLy) mới được sửa tham số, danh mục và nhập kho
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
router.patch(
  "/hieu-xe/:id/trang-thai",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.toggleHieuXe,
);

router.post(
  "/vat-tu",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.addVatTu,
);
router.put(
  "/vat-tu/:id/gia",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.updateGiaVatTu,
);
router.patch(
  "/vat-tu/:id/trang-thai",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.toggleVatTu,
);
router.post(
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
router.put(
  "/tien-cong/:id/gia",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.updateGiaTienCong,
);
router.patch(
  "/tien-cong/:id/trang-thai",
  verifyToken,
  requireRole(["QuanLy"]),
  quyDinhController.toggleTienCong,
);

module.exports = router;
