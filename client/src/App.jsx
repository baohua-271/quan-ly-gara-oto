import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/Login/Login';
import ManHinhQuanLyDanhMuc from './pages/QuanLyDanhMuc/ManHinhQuanLyDanhMuc';
import ManHinhTaiKhoan from './pages/TaiKhoan/ManHinhTaiKhoan';
import ManHinhNhatKy from './pages/NhatKy/ManHinhNhatKy';
import ManHinhPhieuThuTien from './pages/ThuTien/ManHinhPhieuThuTien';
import ManHinhBaoCaoThang from './pages/BaoCao/ManHinhBaoCaoThang';
import ManHinhTiepNhanXe from './pages/TiepNhan/ManHinhTiepNhanXe';
import ManHinhPhieuSuaChua from './pages/SuaChua/ManHinhPhieuSuaChua';
import ManHinhTraCuuXe from './pages/TraCuu/ManHinhTraCuuXe';
import { layNguoiDung } from './utils/phien';

function ProtectedRoute({ children, allowedRoles }) {
  const user = layNguoiDung();

  if (!user.vaiTro) return <Navigate to="/login" replace />;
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

// Tự động điều hướng về đúng trang đầu tiên của từng vai trò sau khi đăng nhập
function DefaultRedirect() {
  const user = layNguoiDung();
  const homeByRole = {
    TiepNhan: '/tiep-nhan',
    KyThuat: '/sua-chua',
    ThuNgan: '/thu-tien',
    QuanLy: '/quy-dinh',
  };
  return <Navigate to={homeByRole[user.vaiTro] || '/tra-cuu'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<DefaultRedirect />} />

        <Route
          path="/tiep-nhan"
          element={
            <ProtectedRoute allowedRoles={['TiepNhan', 'QuanLy']}>
              <ManHinhTiepNhanXe />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sua-chua"
          element={
            <ProtectedRoute allowedRoles={['KyThuat', 'QuanLy']}>
              <ManHinhPhieuSuaChua />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tra-cuu"
          element={
            <ProtectedRoute allowedRoles={['TiepNhan', 'KyThuat', 'ThuNgan', 'QuanLy']}>
              <ManHinhTraCuuXe />
            </ProtectedRoute>
          }
        />
        <Route
          path="/thu-tien"
          element={
            <ProtectedRoute allowedRoles={['ThuNgan', 'QuanLy']}>
              <ManHinhPhieuThuTien />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bao-cao"
          element={
            <ProtectedRoute allowedRoles={['QuanLy']}>
              <ManHinhBaoCaoThang />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quy-dinh"
          element={
            <ProtectedRoute allowedRoles={['QuanLy']}>
              <ManHinhQuanLyDanhMuc />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tai-khoan"
          element={
            <ProtectedRoute allowedRoles={['QuanLy']}>
              <ManHinhTaiKhoan />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nhat-ky"
          element={
            <ProtectedRoute allowedRoles={['QuanLy']}>
              <ManHinhNhatKy />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
