const express = require('express');
const taiKhoanController = require('../controllers/taiKhoan.controller');

const router = express.Router();

router.post('/login', taiKhoanController.dangNhap);
router.post('/logout', taiKhoanController.dangXuat);

module.exports = router;
