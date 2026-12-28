import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import phienApi from '../../api/phienApi';
import { luuNguoiDung } from '../../utils/phien';

export default function Login() {
  const [tenDangNhap, setTenDangNhap] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [loi, setLoi] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoi('');
    try {
      const res = await phienApi.dangNhap({ tenDangNhap, matKhau });
      luuNguoiDung(res.data.user);
      navigate('/');
    } catch (err) {
      setLoi(err.message || 'Đăng nhập thất bại!');
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      <div className="card shadow p-4" style={{ width: '400px' }}>
        <h3 className="text-center text-primary fw-bold mb-3">GARA Ô TÔ - ĐĂNG NHẬP</h3>
        {loi && (
          <div className="alert alert-danger py-2" role="alert">
            {loi}
          </div>
        )}
        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Tên đăng nhập</label>
            <input
              type="text"
              className="form-control"
              placeholder="vd admin"
              value={tenDangNhap}
              onChange={(e) => setTenDangNhap(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold">Mật khẩu</label>
            <input
              type="password"
              className="form-control"
              value={matKhau}
              onChange={(e) => setMatKhau(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary w-100 fw-bold">
            Đăng nhập
          </button>
        </form>
      </div>
    </div>
  );
}
