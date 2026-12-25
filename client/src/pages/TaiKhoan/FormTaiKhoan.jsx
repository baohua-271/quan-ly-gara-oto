import { useState } from 'react';
import taiKhoanApi from '../../api/taiKhoanApi';
import TruongNhap from '../../components/common/TruongNhap';
import { VAI_TRO } from '../../utils/formatters';

const FORM_TRONG = { tenDangNhap: '', hoTen: '', vaiTro: '', matKhau: '' };
const LUA_CHON_VAI_TRO = Object.entries(VAI_TRO).map(([ma, ten]) => ({ ma, ten }));

export default function FormTaiKhoan({ thucHien }) {
  const [form, setForm] = useState(FORM_TRONG);
  const taoO = (ten) => ({
    value: form[ten],
    onChange: (e) => setForm({ ...form, [ten]: e.target.value }),
    cot: 'col-md-3',
    required: true,
  });

  const handleThem = async (e) => {
    e.preventDefault();
    if (await thucHien(() => taiKhoanApi.themTaiKhoan(form))) setForm(FORM_TRONG);
  };

  return (
    <form onSubmit={handleThem} className="row g-3 mb-4" autoComplete="off">
      <TruongNhap nhan="Tên đăng nhập" {...taoO('tenDangNhap')} />
      <TruongNhap nhan="Họ tên" {...taoO('hoTen')} />
      <TruongNhap nhan="Vai trò" luaChon={LUA_CHON_VAI_TRO} {...taoO('vaiTro')} />
      <TruongNhap
        nhan="Mật khẩu"
        type="password"
        minLength={8}
        autoComplete="new-password"
        {...taoO('matKhau')}
      />
      <div className="col-12">
        <button type="submit" className="btn btn-primary">
          Thêm tài khoản
        </button>
      </div>
    </form>
  );
}
