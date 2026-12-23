const express = require("express");
const router = express.Router();
const quyDinhController = require("../controllers/quyDinh.controller");

router.get("/", quyDinhController.getAll);
router.put("/tham-so", quyDinhController.updateThamSo);
router.post("/hieu-xe", quyDinhController.addHieuXe);
router.delete("/hieu-xe/:id", quyDinhController.deleteHieuXe);
router.post("/vat-tu", quyDinhController.addVatTu);
router.put("/vat-tu/nhap-kho", quyDinhController.nhapKho);
router.post("/tien-cong", quyDinhController.addTienCong);

module.exports = router;
