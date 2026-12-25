import { dinhDangTien } from '../../utils/formatters';
import CacTruongPhieuThu from './CacTruongPhieuThu';

const GhiChuCongNo = ({ hasDebt, soTienNhap, noSauThuDuKien }) => {
  if (!hasDebt) {
    return (
      <div className="small text-muted mb-2">Xe không còn nợ nên không thể lập phiếu thu.</div>
    );
  }
  if (soTienNhap <= 0) return null;
  return (
    <div className={`small mb-2 ${noSauThuDuKien < 0 ? 'text-danger fw-bold' : 'text-muted'}`}>
      Nợ sau thu dự kiến: {dinhDangTien(noSauThuDuKien)} đ
    </div>
  );
};

/** Form lập phiếu thu (BM4). Xe hết nợ hoặc người dùng chỉ được xem → khóa ô nhập và nút lưu. */
export default function FormPhieuThu({ xe, form, canLapPhieu, isDangLuu, onCapNhat, onLuu }) {
  const hasDebt = xe.tienNo > 0;
  const isKhoa = !canLapPhieu || !hasDebt;
  const soTienNhap = Number(form.soTienThu || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    onLuu();
  };

  return (
    <div className="card shadow-sm">
      <div className="card-header fw-bold">Thông tin phiếu thu</div>
      <div className="card-body">
        <div
          className={`alert ${hasDebt ? 'alert-warning' : 'alert-secondary'} d-flex justify-content-between`}
        >
          <span>Số nợ hiện tại</span>
          <strong>{dinhDangTien(xe.tienNo)} đ</strong>
        </div>
        <form onSubmit={handleSubmit}>
          <CacTruongPhieuThu xe={xe} form={form} isKhoa={isKhoa} onCapNhat={onCapNhat} />
          <GhiChuCongNo
            hasDebt={hasDebt}
            soTienNhap={soTienNhap}
            noSauThuDuKien={xe.tienNo - soTienNhap}
          />
          <button
            type="submit"
            className="btn btn-success w-100 fw-bold"
            disabled={isKhoa || isDangLuu}
          >
            {isDangLuu ? 'Đang ghi sổ...' : 'Lưu phiếu thu'}
          </button>
        </form>
      </div>
    </div>
  );
}
