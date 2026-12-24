import { dinhDangNgay, dinhDangTien } from '../../utils/formatters';

const TieuDePhieu = ({ maPhieuThu, onDong }) => (
  <div className="card-header bg-success text-white d-flex justify-content-between align-items-center">
    <span className="fw-bold">PHIẾU THU TIỀN (BM4) · Số {maPhieuThu}</span>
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

/** Hiển thị một phiếu thu đã ghi sổ (BM4) – chỉ đọc giá trị chụp trên phiếu. */
export default function PhieuThuDaLuu({ phieuThu, onDong }) {
  if (!phieuThu) return null;

  const dongThongTin = [
    ['Họ tên chủ xe', phieuThu.chuXeApDung],
    ['Biển số', phieuThu.bienSoApDung],
    ['Điện thoại', phieuThu.dienThoaiApDung],
    ['Email', phieuThu.emailApDung || '—'],
    ['Ngày thu tiền', dinhDangNgay(phieuThu.ngayThuTien)],
    ['Nợ trước thu', `${dinhDangTien(phieuThu.noTruocThu)} đ`],
    ['Số tiền thu', `${dinhDangTien(phieuThu.soTienThu)} đ`],
    ['Nợ sau thu', `${dinhDangTien(phieuThu.noSauThu)} đ`],
    ['Người thu', phieuThu.nguoiThu || '—'],
  ];

  return (
    <div className="card border-success mb-4" id="phieu-thu-in">
      <TieuDePhieu maPhieuThu={phieuThu.maPhieuThu} onDong={onDong} />
      <div className="card-body">
        <table className="table table-sm mb-0">
          <tbody>
            {dongThongTin.map(([nhan, giaTri]) => (
              <tr key={nhan}>
                <th className="text-muted fw-semibold" style={{ width: '40%' }}>
                  {nhan}
                </th>
                <td className={nhan === 'Số tiền thu' ? 'fw-bold text-success' : ''}>{giaTri}</td>
              </tr>
            ))}
            {phieuThu.ghiChu && (
              <tr>
                <th className="text-muted fw-semibold">Ghi chú</th>
                <td>{phieuThu.ghiChu}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
