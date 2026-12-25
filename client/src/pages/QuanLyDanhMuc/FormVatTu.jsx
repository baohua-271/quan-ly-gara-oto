import { useState } from 'react';
import quanLyDanhMucApi from '../../api/quanLyDanhMucApi';
import { layNgayHomNay } from '../../utils/formatters';
import ONhap from './ONhap';

const taoFormTrong = () => ({
  tenVatTu: '',
  donViTinh: '',
  donGiaHienHanh: '',
  ngayChotTon: layNgayHomNay(),
  tonDauKy: 0,
});

export default function FormVatTu({ thucHien }) {
  const [form, setForm] = useState(taoFormTrong);

  const handleThem = async (e) => {
    e.preventDefault();
    if (await thucHien(() => quanLyDanhMucApi.capNhatVatTu(null, form))) setForm(taoFormTrong());
  };
  const chung = { form, onDoi: setForm, required: true };

  return (
    <form onSubmit={handleThem} className="row g-2 mb-3">
      <div className="col-12 fw-bold text-primary">Thêm loại vật tư mới vào danh mục:</div>
      <ONhap {...chung} cot="col-md-3" ten="tenVatTu" placeholder="Tên vật tư..." />
      <ONhap {...chung} cot="col-md-2" ten="donViTinh" placeholder="Đơn vị (Chiếc, Bộ...)" />
      <ONhap
        {...chung}
        cot="col-md-2"
        ten="donGiaHienHanh"
        type="number"
        placeholder="Đơn giá bán (đ)"
        min="0"
      />
      <ONhap
        {...chung}
        cot="col-md-2"
        ten="ngayChotTon"
        type="date"
        title="Ngày chốt tồn ban đầu"
      />
      <ONhap
        {...chung}
        cot="col-md-2"
        ten="tonDauKy"
        type="number"
        placeholder="Tồn đầu kỳ"
        min="0"
      />
      <div className="col-md-1">
        <button type="submit" className="btn btn-outline-primary w-100">
          + Thêm
        </button>
      </div>
    </form>
  );
}
