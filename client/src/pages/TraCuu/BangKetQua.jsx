import PhanTrang from '../../components/common/PhanTrang';
import { dinhDangTien } from '../../utils/formatters';

/** Bảng BM3 đúng năm cột: STT, biển số, hiệu xe, chủ xe, tiền nợ. */
export default function BangKetQua({ ketQua, isDangTai, onChuyenTrang }) {
  if (ketQua.tongSo === 0) {
    return (
      <div className="alert alert-warning">Không tìm thấy xe khớp với các tiêu chí đã nhập.</div>
    );
  }
  return (
    <>
      <p className="mb-2">
        Tìm thấy <strong>{ketQua.tongSo}</strong> xe.
      </p>
      <table className="table table-bordered table-hover align-middle">
        <thead className="table-light">
          <tr>
            <th className="text-end">STT</th>
            <th>Biển số</th>
            <th>Hiệu xe</th>
            <th>Chủ xe</th>
            <th className="text-end">Tiền nợ (đ)</th>
          </tr>
        </thead>
        <tbody>
          {ketQua.danhSach.map((xe) => (
            <tr key={xe.maXe}>
              <td className="text-end">{xe.stt}</td>
              <td className="fw-semibold">{xe.bienSo}</td>
              <td>{xe.tenHieuXe}</td>
              <td>{xe.tenChuXe}</td>
              <td className="text-end">{dinhDangTien(xe.tienNo)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <PhanTrang {...ketQua} isDangTai={isDangTai} onChuyenTrang={onChuyenTrang} />
    </>
  );
}
