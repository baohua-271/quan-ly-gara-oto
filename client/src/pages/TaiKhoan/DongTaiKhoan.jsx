import { useState } from 'react';
import { VAI_TRO } from '../../utils/formatters';

/** Đặt lại mật khẩu ngay trên dòng, che ký tự khi gõ. */
function FormMatKhau({ onLuu, onHuy }) {
  const [matKhau, setMatKhau] = useState('');
  const handleLuu = async (e) => {
    e.preventDefault();
    if (await onLuu(matKhau)) onHuy();
  };
  return (
    <form className="d-flex gap-1" onSubmit={handleLuu}>
      <input
        type="password"
        className="form-control form-control-sm"
        aria-label="Mật khẩu mới"
        placeholder="Mật khẩu mới, từ 8 ký tự"
        autoComplete="new-password"
        minLength={8}
        value={matKhau}
        onChange={(e) => setMatKhau(e.target.value)}
        required
      />
      <button type="submit" className="btn btn-sm btn-primary">
        Lưu
      </button>
      <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onHuy}>
        Hủy
      </button>
    </form>
  );
}

export default function DongTaiKhoan({ taiKhoan, isDangDung, onCapNhat, onDatLaiMatKhau }) {
  const [isDoiMatKhau, setIsDoiMatKhau] = useState(false);
  const { tenDangNhap, hoTen, vaiTro, trangThai } = taiKhoan;

  return (
    <tr className={trangThai ? '' : 'table-light text-muted'}>
      <td className="fw-semibold">{tenDangNhap}</td>
      <td>{hoTen}</td>
      <td>
        <select
          className="form-select form-select-sm"
          aria-label={`Vai trò của ${tenDangNhap}`}
          value={vaiTro}
          disabled={isDangDung}
          onChange={(e) => onCapNhat({ vaiTro: e.target.value })}
        >
          {Object.entries(VAI_TRO).map(([ma, ten]) => (
            <option key={ma} value={ma}>
              {ten}
            </option>
          ))}
        </select>
      </td>
      <td>{trangThai ? 'Hoạt động' : 'Đã khóa'}</td>
      <td>
        {isDoiMatKhau ? (
          <FormMatKhau onLuu={onDatLaiMatKhau} onHuy={() => setIsDoiMatKhau(false)} />
        ) : (
          <div className="d-flex gap-1">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => setIsDoiMatKhau(true)}
            >
              Đặt lại mật khẩu
            </button>
            <button
              type="button"
              className={`btn btn-sm ${trangThai ? 'btn-outline-danger' : 'btn-outline-success'}`}
              disabled={isDangDung}
              onClick={() => onCapNhat({ trangThai: !trangThai })}
            >
              {trangThai ? 'Khóa' : 'Mở khóa'}
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}
