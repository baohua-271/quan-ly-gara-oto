import { dinhDangNgay, dinhDangPhatSinh, dinhDangTien } from '../../utils/formatters';

const DongThieuDuLieu = ({ dong }) => (
  <tr className="table-warning">
    <td className="text-end">{dong.stt}</td>
    <td>
      {dong.tenVatTu} ({dong.donViTinh})
    </td>
    <td colSpan={3} className="text-center fst-italic">
      Thiếu dữ liệu tồn đầu kỳ – mốc chốt tồn {dinhDangNgay(dong.ngayChotTon)} sau kỳ báo cáo
    </td>
  </tr>
);

const DongTonKho = ({ dong }) => (
  <tr>
    <td className="text-end">{dong.stt}</td>
    <td>
      {dong.tenVatTu} ({dong.donViTinh})
      {!dong.trangThaiHoatDong && <span className="badge bg-secondary ms-2">Ngừng dùng</span>}
      {dong.isMocChotTrongKy && (
        <span
          className="badge bg-info text-dark ms-2"
          title="Tồn đầu là tồn mở đầu tại ngày chốt nằm trong tháng"
        >
          Mốc chốt {dinhDangNgay(dong.ngayChotTon)}
        </span>
      )}
    </td>
    <td className="text-end">{dinhDangTien(dong.tonDau)}</td>
    <td className="text-end">
      <span className={dong.phatSinh < 0 ? 'text-danger' : ''}>
        {dinhDangPhatSinh(dong.phatSinh)}
      </span>
      <div className="small text-muted">
        nhập {dinhDangTien(dong.nhapTrongKy)} · xuất {dinhDangTien(dong.xuatTrongKy)}
      </div>
    </td>
    <td className="text-end fw-semibold">{dinhDangTien(dong.tonCuoi)}</td>
  </tr>
);

/** BM5.2 · Báo cáo tồn vật tư phụ tùng theo tháng. */
export default function BangTonKho({ baoCao }) {
  return (
    <div className="card shadow-sm">
      <div className="card-header fw-bold">
        BM5.2 · BÁO CÁO TỒN VẬT TƯ PHỤ TÙNG · Tháng {baoCao.thang}/{baoCao.nam}
      </div>
      <div className="card-body p-0">
        {baoCao.soVatTuThieuDuLieu > 0 && (
          <div className="alert alert-warning m-3">
            Có {baoCao.soVatTuThieuDuLieu} vật tư chưa có mốc chốt tồn trong kỳ này nên không xác
            định được tồn đầu tháng.
          </div>
        )}
        <table className="table table-bordered table-sm mb-0 align-middle">
          <thead className="table-light">
            <tr>
              <th className="text-end" style={{ width: 60 }}>
                STT
              </th>
              <th>Vật tư phụ tùng</th>
              <th className="text-end">Tồn đầu</th>
              <th className="text-end">Phát sinh</th>
              <th className="text-end">Tồn cuối</th>
            </tr>
          </thead>
          <tbody>
            {baoCao.danhSach.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted">
                  Danh mục vật tư đang trống.
                </td>
              </tr>
            )}
            {baoCao.danhSach.map((dong) =>
              dong.hasDuLieu ? (
                <DongTonKho key={dong.maVatTu} dong={dong} />
              ) : (
                <DongThieuDuLieu key={dong.maVatTu} dong={dong} />
              )
            )}
          </tbody>
        </table>
      </div>
      <div className="card-footer small text-muted">
        Tồn đầu = tồn mở đầu tại mốc chốt + nhập − xuất từ mốc đến trước tháng. Phát sinh = nhập −
        xuất trong tháng. Tồn cuối = Tồn đầu + Phát sinh.
      </div>
    </div>
  );
}
