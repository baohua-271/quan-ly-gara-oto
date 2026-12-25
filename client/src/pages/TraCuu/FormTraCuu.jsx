import { useState } from 'react';
import TruongNhap from '../../components/common/TruongNhap';

const TIEU_CHI_TRONG = { bienSo: '', maHieuXe: '', tenChuXe: '', conNo: false };

/** Bộ lọc BM3: biển số, hiệu xe, tên chủ xe và chỉ xe còn nợ. */
export default function FormTraCuu({ hieuXe, isDangTai, onTim }) {
  const [tieuChi, setTieuChi] = useState(TIEU_CHI_TRONG);
  const taoThuocTinh = (truong) => ({
    value: tieuChi[truong],
    onChange: (e) => setTieuChi((cu) => ({ ...cu, [truong]: e.target.value })),
  });
  const handleSubmit = (e) => {
    e.preventDefault();
    onTim(tieuChi);
  };

  return (
    <form className="row g-3 align-items-end mb-4" onSubmit={handleSubmit}>
      <TruongNhap nhan="Biển số" cot="col-md-3" maxLength={20} {...taoThuocTinh('bienSo')} />
      <TruongNhap nhan="Hiệu xe" cot="col-md-2" luaChon={hieuXe} {...taoThuocTinh('maHieuXe')} />
      <TruongNhap nhan="Tên chủ xe" cot="col-md-3" maxLength={100} {...taoThuocTinh('tenChuXe')} />
      <div className="col-md-2">
        <label className="form-check mb-2">
          <input
            type="checkbox"
            className="form-check-input"
            checked={tieuChi.conNo}
            onChange={(e) => setTieuChi((cu) => ({ ...cu, conNo: e.target.checked }))}
          />
          <span className="form-check-label">Chỉ xe còn nợ</span>
        </label>
      </div>
      <div className="col-md-2">
        <button className="btn btn-primary w-100" disabled={isDangTai}>
          Tra cứu
        </button>
      </div>
    </form>
  );
}
