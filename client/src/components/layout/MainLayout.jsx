import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import phienApi from '../../api/phienApi';
import ThongBao from '../common/ThongBao';
import { VAI_TRO } from '../../utils/formatters';
import { layNguoiDung, xoaNguoiDung } from '../../utils/phien';

export default function MainLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = layNguoiDung();
  const [loiDangXuat, setLoiDangXuat] = useState('');

  const handleLogout = async () => {
    try {
      await phienApi.dangXuat();
    } catch {
      // JavaScript không xóa được cookie HttpOnly nên phải báo khi máy chủ chưa xóa.
      setLoiDangXuat('Chưa đăng xuất được vì mất kết nối. Vui lòng thử lại!');
      return;
    }
    xoaNguoiDung();
    navigate('/login');
  };

  // Phân quyền menu cho đủ 4 vai trò theo bảng phân công
  const menuItems = [
    {
      path: '/tiep-nhan',
      label: '1. Tiếp nhận bảo trì xe',
      roles: ['TiepNhan', 'QuanLy'],
    },
    {
      path: '/sua-chua',
      label: '2. Lập phiếu sửa chữa',
      roles: ['KyThuat', 'QuanLy'],
    },
    {
      path: '/tra-cuu',
      label: '3. Tra cứu xe & công nợ',
      roles: ['TiepNhan', 'KyThuat', 'ThuNgan', 'QuanLy'],
    },
    {
      path: '/thu-tien',
      label: '4. Lập phiếu thu tiền',
      roles: ['ThuNgan', 'QuanLy'],
    },
    { path: '/bao-cao', label: '5. Báo cáo tháng', roles: ['QuanLy'] },
    { path: '/quy-dinh', label: '6. Danh mục & Quy định', roles: ['QuanLy'] },
    { path: '/tai-khoan', label: 'Tài khoản', roles: ['QuanLy'] },
    { path: '/nhat-ky', label: 'Nhật ký kiểm toán', roles: ['QuanLy'] },
  ];

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Header */}
      <nav className="navbar navbar-dark bg-dark px-4 d-print-none">
        <span className="navbar-brand fw-bold">🚗 HỆ THỐNG QUẢN LÝ GARA Ô TÔ</span>
        <div className="d-flex align-items-center text-white gap-3">
          <span>
            Xin chào, <strong>{user.hoTen}</strong>{' '}
            <span className="badge bg-info text-dark">{VAI_TRO[user.vaiTro] || user.vaiTro}</span>
          </span>
          <button onClick={handleLogout} className="btn btn-sm btn-outline-light">
            Đăng xuất
          </button>
        </div>
      </nav>

      <ThongBao thongBao={{ type: 'danger', text: loiDangXuat }} />

      {/* Body: Sidebar + Main Content */}
      <div className="d-flex flex-grow-1">
        <div
          className="bg-light border-end p-3 flex-shrink-0 d-print-none"
          style={{ width: '260px' }}
        >
          <div className="fw-bold text-muted small mb-2">CHỨC NĂNG NGHIỆP VỤ</div>
          <div className="list-group list-group-flush">
            {menuItems
              .filter((item) => item.roles.includes(user.vaiTro))
              .map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`list-group-item list-group-item-action rounded mb-1 ${
                    location.pathname === item.path ? 'active fw-bold' : ''
                  }`}
                >
                  {item.label}
                </Link>
              ))}
          </div>
        </div>

        {/* Nội dung từng trang */}
        <main className="flex-grow-1 bg-white" style={{ minWidth: 0 }}>
          {children}
        </main>
      </div>
    </div>
  );
}
