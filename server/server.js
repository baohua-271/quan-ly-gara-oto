const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const express = require('express');
require('dotenv').config();

const quanLyDanhMucRoutes = require('./src/routes/quanLyDanhMuc.routes');
const authRoutes = require('./src/routes/auth.routes');
const taiKhoanRoutes = require('./src/routes/taiKhoan.routes');
const nhatKyRoutes = require('./src/routes/nhatKy.routes');
const thuTienRoutes = require('./src/routes/thuTien.routes');
const baoCaoRoutes = require('./src/routes/baoCao.routes');
const tiepNhanRoutes = require('./src/routes/tiepNhan.routes');
const suaChuaRoutes = require('./src/routes/suaChua.routes');
const traCuuRoutes = require('./src/routes/traCuu.routes');
const { batDauSaoLuuTuDong } = require('./src/services/saoLuu.service');

const app = express();
app.use(express.json());

app.use('/api/v1/quy-dinh', quanLyDanhMucRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tai-khoan', taiKhoanRoutes);
app.use('/api/v1/nhat-ky', nhatKyRoutes);
app.use('/api/v1/phieu-thu-tien', thuTienRoutes);
app.use('/api/v1/bao-cao', baoCaoRoutes);
app.use('/api/v1/tiep-nhan', tiepNhanRoutes);
app.use('/api/v1/phieu-sua-chua', suaChuaRoutes);
app.use('/api/v1/tra-cuu', traCuuRoutes);
app.use('/api', (req, res) =>
  res.status(404).json({
    success: false,
    errorCode: 'KHONG_TIM_THAY',
    message: 'Không tìm thấy chức năng được yêu cầu!',
  })
);

// Khi đã build giao diện, máy chủ phục vụ luôn để máy trạm chỉ dùng một địa chỉ.
const THU_MUC_GIAO_DIEN = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(path.join(THU_MUC_GIAO_DIEN, 'index.html'))) {
  app.use(express.static(THU_MUC_GIAO_DIEN));
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile('index.html', { root: THU_MUC_GIAO_DIEN }));
}

app.use((err, req, res, next) => {
  // Lỗi do thư viện đọc body (JSON hỏng, quá lớn) có sẵn mã 4xx.
  const status = err.statusCode || 500;
  const isLoiDocBody = !err.errorCode && status < 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    success: false,
    errorCode: err.errorCode || (isLoiDocBody ? 'DU_LIEU_KHONG_HOP_LE' : 'INTERNAL_ERROR'),
    // Lỗi ngoài dự kiến chỉ ghi ở máy chủ, không trả chi tiết CSDL cho người dùng.
    message: err.errorCode
      ? err.message
      : isLoiDocBody
        ? 'Dữ liệu gửi lên không đọc được!'
        : 'Lỗi hệ thống phía máy chủ!',
    ...(err.chiTiet && { data: err.chiTiet }),
  });
});

/** Có chứng chỉ thì mở HTTPS cho máy trạm; không có thì chỉ nhận kết nối từ chính máy này. */
const moMayChu = () => {
  const { HTTPS_KEY, HTTPS_CERT, PORT = 5000 } = process.env;
  if (HTTPS_KEY && HTTPS_CERT) {
    const chungChi = { key: fs.readFileSync(HTTPS_KEY), cert: fs.readFileSync(HTTPS_CERT) };
    https.createServer(chungChi, app).listen(PORT, () => {
      console.log(`🚀 Server đang chạy tại https://localhost:${PORT}`);
    });
    return;
  }
  http.createServer(app).listen(PORT, '127.0.0.1', () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
  });
};

moMayChu();
batDauSaoLuuTuDong(process.env.SAO_LUU_THU_MUC);
