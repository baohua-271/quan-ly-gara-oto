import { dinhDangNgay, dinhDangTien } from '../../utils/formatters';

const TieuDePhieu = ({ maPhieu, onDong }) => (
  <div className="card-header bg-success text-white d-flex justify-content-between align-items-center">
    <span className="fw-bold">PHIẾU SỬA CHỮA (BM2) · Số {maPhieu}</span>
    <div className="d-flex gap-2 d-print-none">
      <button type="button" className="btn btn-sm btn-light" onClick={() => window.print()}>
        In phiếu
      </button>
      <button type="button" className="btn btn-sm btn-outline-light" onClick={onDong}>
        Đóng
      </button>
    </div>
  </div>
);

/** Phiếu đã ghi sổ; giá, biển số, chủ xe là giá trị chụp tại thời điểm lập. */
export default function PhieuSuaDaLuu({ phieu, onDong }) {
  if (!phieu) return null;
  return (
    <div className="card border-success mb-4" id="phieu-sua-in">
      <TieuDePhieu maPhieu={phieu.maPhieuSuaChua} onDong={onDong} />
      <div className="card-body">
        <p className="mb-2">
          Biển số <strong>{phieu.bienSoApDung}</strong> · {phieu.tenHieuXeApDung} · Chủ xe{' '}
          <strong>{phieu.chuXeApDung}</strong> · Ngày sửa {dinhDangNgay(phieu.ngaySuaChua)}
        </p>
        <table className="table table-sm table-bordered mb-2">
          <thead className="table-light">
            <tr>
              <th>STT</th>
              <th>Nội dung</th>
              <th>Vật tư phụ tùng</th>
              <th className="text-end">Số lượng</th>
              <th className="text-end">Đơn giá</th>
              <th className="text-end">Tiền công</th>
              <th className="text-end">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {phieu.chiTiet.map((dong, i) => (
              <tr key={dong.maCTPSC}>
                <td>{i + 1}</td>
                <td>{dong.noiDung}</td>
                <td>{dong.tenVatTu || '—'}</td>
                <td className="text-end">{dong.soLuong}</td>
                <td className="text-end">{dinhDangTien(dong.donGiaApDung)}</td>
                <td className="text-end">{dinhDangTien(dong.tienCongApDung)}</td>
                <td className="text-end">{dinhDangTien(dong.thanhTien)}</td>
              </tr>
            ))}
            <tr className="fw-bold">
              <td colSpan={6}>Tổng cộng</td>
              <td className="text-end">{dinhDangTien(phieu.tongTien)}</td>
            </tr>
          </tbody>
        </table>
        {phieu.ghiChu && <div className="text-muted">Ghi chú: {phieu.ghiChu}</div>}
      </div>
    </div>
  );
}
