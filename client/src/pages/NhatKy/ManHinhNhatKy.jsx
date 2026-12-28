import PhanTrang from '../../components/common/PhanTrang';
import BangNhatKy from './BangNhatKy';
import FormLocNhatKy from './FormLocNhatKy';
import useNhatKy from './useNhatKy';

/** Quản lý xem nhật ký kiểm toán. Chỉ đọc, không có thao tác sửa hoặc xóa (Spec 8.3). */
export default function ManHinhNhatKy() {
  const { ketQua, loi, isDangTai, loc, chuyenTrang } = useNhatKy();

  return (
    <div className="container-fluid py-4">
      <h4 className="fw-bold mb-3">Nhật ký kiểm toán</h4>
      <FormLocNhatKy isDangTai={isDangTai} onLoc={loc} />
      {loi && (
        <div className="alert alert-danger" role="alert">
          {loi}
        </div>
      )}
      {ketQua?.tongSo === 0 && <div className="alert alert-warning">Không có dòng nào khớp.</div>}
      {ketQua?.tongSo > 0 && (
        <>
          <BangNhatKy danhSach={ketQua.danhSach} />
          <PhanTrang {...ketQua} isDangTai={isDangTai} onChuyenTrang={chuyenTrang} />
        </>
      )}
    </div>
  );
}
