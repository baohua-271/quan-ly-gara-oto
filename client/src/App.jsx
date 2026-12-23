import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import Login from "./pages/Login/Login";
import ManHinhDanhMuc from "./pages/ThayDoiQuyDinh/ManHinhDanhMuc";

// Component bảo vệ route theo đăng nhập và vai trò
function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.vaiTro)) {
    return (
      <MainLayout>
        <div className="container py-5">
          <div className="alert alert-danger fw-bold">
            ⛔ Bạn không có quyền truy cập chức năng này!
          </div>
        </div>
      </MainLayout>
    );
  }
  return <MainLayout>{children}</MainLayout>;
}

// Trang tạm chờ 3 thành viên khác gắn code vào
const ComingSoon = ({ title }) => (
  <div className="container py-4">
    <div className="alert alert-info">
      Chức năng <strong>{title}</strong> đang được phát triển...
    </div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/quy-dinh" replace />} />

        <Route
          path="/tiep-nhan"
          element={
            <ProtectedRoute allowedRoles={["NhanVien", "QuanLy"]}>
              <ComingSoon title="Tiếp nhận bảo trì xe (FN-01)" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sua-chua"
          element={
            <ProtectedRoute allowedRoles={["NhanVien", "QuanLy"]}>
              <ComingSoon title="Lập phiếu sửa chữa (FN-02)" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tra-cuu"
          element={
            <ProtectedRoute allowedRoles={["NhanVien", "QuanLy"]}>
              <ComingSoon title="Tra cứu xe & công nợ (FN-03)" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/thu-tien"
          element={
            <ProtectedRoute allowedRoles={["NhanVien", "QuanLy"]}>
              <ComingSoon title="Lập phiếu thu tiền (FN-04)" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bao-cao"
          element={
            <ProtectedRoute allowedRoles={["QuanLy"]}>
              <ComingSoon title="Báo cáo tháng (FN-05)" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quy-dinh"
          element={
            <ProtectedRoute allowedRoles={["QuanLy"]}>
              <ManHinhDanhMuc />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
