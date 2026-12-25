import { dinhDangNgay } from '../../utils/formatters';

const tenTrangThai = ({ trangThai, soPhieu }) =>
  ({ ChoSua: 'Chờ sửa', DangSua: `Đang sửa (${soPhieu} phiếu)`, HoanTat: 'Hoàn tất' })[trangThai];

/** Tìm và chọn một lượt tiếp nhận để lập phiếu. */
export default function BangChonLuot({ bienSo, danhSach, maDangChon, onNhap, onTim, onChon }) {
  const handleTim = (e) => {
    e.preventDefault();
    onTim();
  };
  return (
    <div className="card shadow-sm mb-4 d-print-none">
      <div className="card-header fw-bold">1. Chọn lượt tiếp nhận</div>
      <form className="card-body d-flex gap-2 pb-2" onSubmit={handleTim}>
        <input
          className="form-control"
          style={{ maxWidth: 260 }}
          placeholder="Lọc theo biển số"
          aria-label="Lọc theo biển số"
          value={bienSo}
          onChange={(e) => onNhap(e.target.value)}
        />
        <button className="btn btn-primary">Tìm lượt</button>
      </form>
      <div className="table-responsive" style={{ maxHeight: 230 }}>
        <table className="table table-sm table-hover mb-0 align-middle">
          <thead className="table-light">
            <tr>
              <th>Ngày nhận</th>
              <th>Biển số</th>
              <th>Hiệu xe</th>
              <th>Chủ xe</th>
              <th>Tình trạng</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {danhSach.map((luot) => (
              <tr
                key={luot.maTiepNhan}
                className={luot.maTiepNhan === maDangChon ? 'table-primary' : ''}
              >
                <td>{dinhDangNgay(luot.ngayTiepNhan)}</td>
                <td className="fw-semibold">{luot.bienSo}</td>
                <td>{luot.tenHieuXe}</td>
                <td>{luot.tenChuXe}</td>
                <td>{tenTrangThai(luot)}</td>
                <td className="text-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => onChon(luot)}
                  >
                    Chọn
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {danhSach.length === 0 && (
          <div className="p-3 text-muted">Không có lượt tiếp nhận nào.</div>
        )}
      </div>
    </div>
  );
}
