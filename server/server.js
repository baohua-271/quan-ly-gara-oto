const express = require("express");
const cors = require("cors");
require("dotenv").config();

const quyDinhRoutes = require("./src/routes/quyDinh.routes");
const authRoutes = require("./src/routes/auth.routes");
const thuTienRoutes = require("./src/routes/thuTien.routes");
const baoCaoRoutes = require("./src/routes/baoCao.routes");
const tiepNhanRoutes = require("./src/routes/tiepNhan.routes");
const suaChuaRoutes = require("./src/routes/suaChua.routes");
const traCuuRoutes = require("./src/routes/traCuu.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/v1/quy-dinh", quyDinhRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/phieu-thu-tien", thuTienRoutes);
app.use("/api/v1/bao-cao", baoCaoRoutes);
app.use("/api/v1/tiep-nhan", tiepNhanRoutes);
app.use("/api/v1/phieu-sua-chua", suaChuaRoutes);
app.use("/api/v1/tra-cuu", traCuuRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    success: false,
    errorCode: err.errorCode || "INTERNAL_ERROR",
    // Lỗi ngoài dự kiến chỉ ghi ở máy chủ, không trả chi tiết CSDL cho người dùng.
    message: err.statusCode ? err.message : "Lỗi hệ thống phía máy chủ!",
    ...(err.chiTiet && { data: err.chiTiet }),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});
