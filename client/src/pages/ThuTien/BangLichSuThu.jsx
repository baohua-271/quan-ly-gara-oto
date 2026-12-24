import { dinhDangNgay, dinhDangTien } from '../../utils/formatters';

/** Danh sách các phiếu thu đã ghi sổ của một xe. */
export default function BangLichSuThu({ danhSach, onXemPhieu }) {
  return (
    <div className="card shadow-sm">
      <div className="card-header fw-bold">Lịch sử phiếu thu của xe</div>
      <div className="card-body p-0">
        {danhSach.length === 0 ? (
          <div className="p-3 text-muted">Xe chưa có phiếu thu nào.</div>
        ) : (
          <table className="table table-hover table-sm mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th>Số phiếu</th>
                <th>Ngày thu</th>
                <th className="text-end">Nợ trước thu (đ)</th>
                <th className="text-end">Số tiền thu (đ)</th>
                <th className="text-end">Nợ sau thu (đ)</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {danhSach.map((phieu) => (
                <tr key={phieu.maPhieuThu}>
                  <td>{phieu.maPhieuThu}</td>
                  <td>{dinhDangNgay(phieu.ngayThuTien)}</td>
                  <td className="text-end">{dinhDangTien(phieu.noTruocThu)}</td>
                  <td className="text-end fw-semibold">{dinhDangTien(phieu.soTienThu)}</td>
                  <td className="text-end">{dinhDangTien(phieu.noSauThu)}</td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => onXemPhieu(phieu.maPhieuThu)}
                    >
                      Xem
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
