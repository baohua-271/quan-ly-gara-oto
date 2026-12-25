const express = require("express");
const cors = require("cors");
require("dotenv").config();

const quyDinhRoutes = require("./src/routes/quyDinh.routes");
const authRoutes = require("./src/routes/auth.routes");
const thuTienRoutes = require("./src/routes/thuTien.routes");
const baoCaoRoutes = require("./src/routes/baoCao.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/v1/quy-dinh", quyDinhRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/phieu-thu-tien", thuTienRoutes);
app.use("/api/v1/bao-cao", baoCaoRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    success: false,
    errorCode: err.errorCode || "INTERNAL_ERROR",
    message: err.message || "Lỗi hệ thống phía máy chủ!",
    ...(err.chiTiet && { data: err.chiTiet }),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});
