import { dinhDangThoiDiem } from '../../utils/formatters';

const NHAN_KET_QUA = {
  ThanhCong: { ten: 'Thành công', mau: 'bg-success' },
  TuChoi: { ten: 'Từ chối', mau: 'bg-warning text-dark' },
  Loi: { ten: 'Lỗi', mau: 'bg-danger' },
};

const hienGiaTri = (giaTri) =>
  giaTri
    ? Object.entries(giaTri)
        .map(
          ([ten, gt]) =>
            `${ten}: ${gt !== null && typeof gt === 'object' ? JSON.stringify(gt) : gt}`
        )
        .join('\n')
    : '';

export default function BangNhatKy({ danhSach }) {
  return (
    <div className="table-responsive">
      <table className="table table-bordered table-sm align-top small">
        <thead className="table-light">
          <tr>
            <th>Thời điểm</th>
            <th>Người thực hiện</th>
            <th>Thao tác</th>
            <th>Đối tượng</th>
            <th>Kết quả</th>
            <th>Trước</th>
            <th>Sau</th>
          </tr>
        </thead>
        <tbody>
          {danhSach.map((nk) => (
            <tr key={nk.maNhatKy}>
              <td className="text-nowrap">{dinhDangThoiDiem(nk.thoiDiem)}</td>
              <td>{nk.tenDangNhap}</td>
              <td>{nk.thaoTac}</td>
              <td>{[nk.doiTuong, nk.maDoiTuong].filter(Boolean).join(' · ')}</td>
              <td>
                <span className={`badge ${NHAN_KET_QUA[nk.ketQua].mau}`}>
                  {NHAN_KET_QUA[nk.ketQua].ten}
                </span>
              </td>
              <td style={{ whiteSpace: 'pre-line' }}>{hienGiaTri(nk.giaTriTruoc)}</td>
              <td style={{ whiteSpace: 'pre-line' }}>{hienGiaTri(nk.giaTriSau)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
