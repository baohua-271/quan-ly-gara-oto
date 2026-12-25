/** Danh sách xe đã nhận trong ngày và số lượt so với trần QĐ1. */
export default function BangLuotTiepNhan({ thongTin }) {
  const isDayCho = thongTin.soLuot >= thongTin.gioiHan;
  return (
    <div className="card shadow-sm">
      <div className="card-header fw-bold d-flex justify-content-between">
        <span>Xe đã nhận trong ngày</span>
        <span className={`badge ${isDayCho ? 'bg-danger' : 'bg-primary'}`}>
          {thongTin.soLuot} / {thongTin.gioiHan} xe
        </span>
      </div>
      {thongTin.danhSach.length === 0 ? (
        <div className="card-body text-muted">Chưa nhận xe nào trong ngày này.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-sm table-hover mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th>STT</th>
                <th>Biển số</th>
                <th>Hiệu xe</th>
                <th>Chủ xe</th>
                <th>Điện thoại</th>
              </tr>
            </thead>
            <tbody>
              {thongTin.danhSach.map((luot, i) => (
                <tr key={luot.maTiepNhan} title={luot.ghiChu || ''}>
                  <td>{i + 1}</td>
                  <td className="fw-semibold text-nowrap">{luot.bienSo}</td>
                  <td>{luot.tenHieuXe}</td>
                  <td>{luot.tenChuXe}</td>
                  <td>{luot.dienThoai}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
