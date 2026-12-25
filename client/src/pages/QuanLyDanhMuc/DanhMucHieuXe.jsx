import { useState } from 'react';
import quanLyDanhMucApi from '../../api/quanLyDanhMucApi';
import NutThaoTac from './NutThaoTac';

export default function DanhMucHieuXe({ hieuXe, thucHien }) {
  const [tenHieuXe, setTenHieuXe] = useState('');

  const handleThem = async (e) => {
    e.preventDefault();
    if (await thucHien(() => quanLyDanhMucApi.capNhatHieuXe(null, { tenHieuXe }))) {
      setTenHieuXe('');
    }
  };

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-header bg-dark text-white fw-bold">3. Danh mục Hiệu xe</div>
      <div className="card-body">
        <form onSubmit={handleThem} className="input-group mb-3">
          <input
            className="form-control"
            placeholder="Nhập tên hiệu xe..."
            value={tenHieuXe}
            onChange={(e) => setTenHieuXe(e.target.value)}
            required
          />
          <button className="btn btn-primary" type="submit">
            Thêm
          </button>
        </form>
        <ul className="list-group">
          {hieuXe.map((hx) => (
            <li
              key={hx.MaHieuXe}
              className="list-group-item d-flex justify-content-between align-items-center"
            >
              <span
                className={hx.TrangThaiHoatDong ? '' : 'text-decoration-line-through text-muted'}
              >
                {hx.TenHieuXe}
              </span>
              <NutThaoTac
                ten={hx.TenHieuXe}
                truongTen="tenHieuXe"
                isHoatDong={hx.TrangThaiHoatDong}
                capNhat={(thayDoi) =>
                  thucHien(() => quanLyDanhMucApi.capNhatHieuXe(hx.MaHieuXe, thayDoi))
                }
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
