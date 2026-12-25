import { dinhDangTien, dinhDangTyLe } from '../../utils/formatters';

const ThanBang = ({ danhSach }) => (
  <tbody>
    {danhSach.map((dong) => (
      <tr key={dong.maHieuXe}>
        <td className="text-end">{dong.stt}</td>
        <td>{dong.tenHieuXe}</td>
        <td className="text-end">{dinhDangTien(dong.soLuotSua)}</td>
        <td className="text-end">{dinhDangTien(dong.thanhTien)}</td>
        <td className="text-end">{dinhDangTyLe(dong.tyLe)}</td>
      </tr>
    ))}
  </tbody>
);

const DongTong = ({ baoCao }) => (
  <tfoot className="fw-bold">
    <tr>
      <td />
      <td>Tổng đối chiếu</td>
      <td className="text-end">{dinhDangTien(baoCao.tongSoLuotSua)}</td>
      <td className="text-end">{dinhDangTien(baoCao.tongDoanhThu)}</td>
      <td className="text-end">{dinhDangTyLe(baoCao.tongTyLe)}</td>
    </tr>
  </tfoot>
);

/** BM5.1 · Báo cáo doanh số sửa chữa theo hiệu xe. */
export default function BangDoanhSo({ baoCao }) {
  return (
    <div className="card shadow-sm">
      <div className="card-header">
        <div className="fw-bold">
          BM5.1 · BÁO CÁO DOANH SỐ · Tháng {baoCao.thang}/{baoCao.nam}
        </div>
        <div>
          Tổng doanh thu: <strong>{dinhDangTien(baoCao.tongDoanhThu)} đồng</strong>
        </div>
      </div>
      <div className="card-body p-0">
        {baoCao.danhSach.length === 0 && (
          <div className="alert alert-info m-3">
            Không có phiếu sửa chữa nào được ghi sổ trong tháng này. Tổng doanh số bằng 0.
          </div>
        )}
        <table className="table table-bordered table-sm mb-0 align-middle">
          <thead className="table-light">
            <tr>
              <th className="text-end" style={{ width: 60 }}>
                STT
              </th>
              <th>Hiệu xe</th>
              <th className="text-end">Số lượt sửa</th>
              <th className="text-end">Thành tiền (đ)</th>
              <th className="text-end">Tỷ lệ</th>
            </tr>
          </thead>
          <ThanBang danhSach={baoCao.danhSach} />
          <DongTong baoCao={baoCao} />
        </table>
      </div>
      <div className="card-footer small text-muted">
        Số lượt sửa = số phiếu sửa chữa; doanh số lấy từ tổng tiền phiếu sửa theo ngày sửa chữa và
        hiệu xe ghi trên phiếu, không phải số tiền đã thu.
      </div>
    </div>
  );
}
