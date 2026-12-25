import { useState } from 'react';
import quanLyDanhMucApi from '../../api/quanLyDanhMucApi';
import { dinhDangTien } from '../../utils/formatters';
import NutThaoTac from './NutThaoTac';
import ONhap from './ONhap';

const FORM_TRONG = { tenLoaiTienCong: '', donGiaTienCong: '' };

function BangTienCong({ tienCong, thucHien }) {
  return (
    <table className="table table-bordered align-middle">
      <thead className="table-secondary">
        <tr>
          <th>Tên loại tiền công</th>
          <th>Đơn giá</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {tienCong.map((tc) => (
          <tr key={tc.MaTienCong} className={tc.TrangThaiHoatDong ? '' : 'table-light text-muted'}>
            <td>{tc.TenLoaiTienCong}</td>
            <td>{dinhDangTien(tc.DonGiaTienCong)} đ</td>
            <td>
              <NutThaoTac
                ten={tc.TenLoaiTienCong}
                truongTen="tenLoaiTienCong"
                gia={tc.DonGiaTienCong}
                truongGia="donGiaTienCong"
                isHoatDong={tc.TrangThaiHoatDong}
                capNhat={(thayDoi) =>
                  thucHien(() => quanLyDanhMucApi.capNhatTienCong(tc.MaTienCong, thayDoi))
                }
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function DanhMucTienCong({ tienCong, thucHien }) {
  const [form, setForm] = useState(FORM_TRONG);

  const handleThem = async (e) => {
    e.preventDefault();
    if (await thucHien(() => quanLyDanhMucApi.capNhatTienCong(null, form))) setForm(FORM_TRONG);
  };
  const chung = { form, onDoi: setForm, required: true };

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-header bg-dark text-white fw-bold">4. Danh mục Loại tiền công</div>
      <div className="card-body">
        <form onSubmit={handleThem} className="row g-2 mb-3">
          <ONhap
            {...chung}
            cot="col-md-6"
            ten="tenLoaiTienCong"
            placeholder="Tên loại công việc..."
          />
          <ONhap
            {...chung}
            cot="col-md-4"
            ten="donGiaTienCong"
            type="number"
            placeholder="Đơn giá công (đ)"
            min="0"
          />
          <div className="col-md-2">
            <button type="submit" className="btn btn-primary w-100">
              Thêm
            </button>
          </div>
        </form>
        <BangTienCong tienCong={tienCong} thucHien={thucHien} />
      </div>
    </div>
  );
}
