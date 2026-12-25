import { useState } from 'react';
import TruongNhap from '../../components/common/TruongNhap';

const KET_QUA = [
  { ma: 'ThanhCong', ten: 'Thành công' },
  { ma: 'TuChoi', ten: 'Từ chối' },
  { ma: 'Loi', ten: 'Lỗi' },
];

export default function FormLocNhatKy({ isDangTai, onLoc }) {
  const [form, setForm] = useState({ ngay: '', tenDangNhap: '', ketQua: '' });
  const taoO = (ten) => ({
    cot: 'col-md-3',
    value: form[ten],
    onChange: (e) => setForm({ ...form, [ten]: e.target.value }),
  });
  const handleLoc = (e) => {
    e.preventDefault();
    onLoc(form);
  };

  return (
    <form onSubmit={handleLoc} className="row g-3 align-items-end mb-3">
      <TruongNhap nhan="Ngày" type="date" {...taoO('ngay')} />
      <TruongNhap nhan="Tên đăng nhập" {...taoO('tenDangNhap')} />
      <TruongNhap nhan="Kết quả" luaChon={KET_QUA} {...taoO('ketQua')} />
      <div className="col-md-3">
        <button type="submit" className="btn btn-primary" disabled={isDangTai}>
          Lọc
        </button>
      </div>
    </form>
  );
}
