const express = require('express');
const traCuuController = require('../controllers/traCuu.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// FN-03: cả bốn vai trò đều được tra cứu (Spec 1.2).
const VAI_TRO_XEM = ['TiepNhan', 'KyThuat', 'ThuNgan', 'QuanLy'];

router.get('/xe', verifyToken, requireRole(VAI_TRO_XEM), traCuuController.traCuuXe);

module.exports = router;
