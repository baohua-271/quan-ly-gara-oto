import { useState } from 'react';
import { LOAI_DOANH_SO, LOAI_TON_KHO } from './loaiBaoCao';

const DANH_SACH_THANG = Array.from({ length: 12 }, (_, viTri) => ({
  giaTri: viTri + 1,
  nhan: `Tháng ${viTri + 1}`,
}));
const DANH_SACH_LOAI = [
  { giaTri: LOAI_DOANH_SO, nhan: 'BM5.1 · Doanh số theo hiệu xe' },
  { giaTri: LOAI_TON_KHO, nhan: 'BM5.2 · Tồn vật tư phụ tùng' },
];

const OChon = ({ nhan, giaTri, danhSach, onChon }) => (
  <div className="col-auto">
    <label className="form-label small fw-semibold">{nhan}</label>
    <select className="form-select" value={giaTri} onChange={(e) => onChon(e.target.value)}>
      {danhSach.map((muc) => (
        <option key={muc.giaTri} value={muc.giaTri}>
          {muc.nhan}
        </option>
      ))}
    </select>
  </div>
);

const ONhapNam = ({ nam, onNhap }) => (
  <div className="col-auto">
    <label className="form-label small fw-semibold">Năm</label>
    <input
      type="number"
      className="form-control"
      style={{ width: 110 }}
      min={2000}
      max={new Date().getFullYear()}
      value={nam}
      onChange={(e) => onNhap(Number(e.target.value))}
      required
    />
  </div>
);

const NutInBaoCao = () => (
  <div className="col-auto">
    <button type="button" className="btn btn-outline-secondary" onClick={() => window.print()}>
      In báo cáo
    </button>
  </div>
);

/** Chọn tháng, năm và loại báo cáo cần lập (FN-05). */
export default function FormKyBaoCao({ isLoading, canIn, onLapBaoCao }) {
  const homNay = new Date();
  const [thang, setThang] = useState(homNay.getMonth() + 1);
  const [nam, setNam] = useState(homNay.getFullYear());
  const [loaiBaoCao, setLoaiBaoCao] = useState(LOAI_DOANH_SO);

  const handleSubmit = (e) => {
    e.preventDefault();
    onLapBaoCao({ thang, nam, loaiBaoCao });
  };

  return (
    <form className="row g-2 align-items-end mb-4 d-print-none" onSubmit={handleSubmit}>
      <OChon
        nhan="Tháng"
        giaTri={thang}
        danhSach={DANH_SACH_THANG}
        onChon={(giaTri) => setThang(Number(giaTri))}
      />
      <ONhapNam nam={nam} onNhap={setNam} />
      <OChon
        nhan="Loại báo cáo"
        giaTri={loaiBaoCao}
        danhSach={DANH_SACH_LOAI}
        onChon={setLoaiBaoCao}
      />
      <div className="col-auto">
        <button type="submit" className="btn btn-primary fw-bold" disabled={isLoading}>
          {isLoading ? 'Đang lập...' : 'Lập báo cáo'}
        </button>
      </div>
      {canIn && <NutInBaoCao />}
    </form>
  );
}
