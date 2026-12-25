import TruongNhap from '../../components/common/TruongNhap';
import { dinhDangNgay, dinhDangTien, layNgayHomNay } from '../../utils/formatters';
import DongChiTiet from './DongChiTiet';
import { taoDongTrong, tinhTongTien } from './phieuSuaForm';

const BangNhapChiTiet = ({ chiTiet, danhMuc, onDoiChiTiet }) => (
  <div className="table-responsive">
    <table className="table table-sm align-middle" style={{ minWidth: 900 }}>
      <thead className="table-light">
        <tr>
          <th>STT</th>
          <th style={{ minWidth: 170 }}>Nội dung</th>
          <th style={{ minWidth: 170 }}>Vật tư phụ tùng</th>
          <th>Số lượng</th>
          <th className="text-end">Đơn giá</th>
          <th style={{ minWidth: 170 }}>Loại tiền công</th>
          <th className="text-end">Tiền công</th>
          <th className="text-end">Thành tiền</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {chiTiet.map((dong, i) => (
          <DongChiTiet
            key={dong.khoaDong}
            stt={i + 1}
            dong={dong}
            danhMuc={danhMuc}
            isDongDuyNhat={chiTiet.length === 1}
            onCapNhat={(moi) => onDoiChiTiet(chiTiet.map((d) => (d === dong ? moi : d)))}
            onXoa={() => onDoiChiTiet(chiTiet.filter((d) => d !== dong))}
          />
        ))}
      </tbody>
    </table>
  </div>
);

/** Form BM2: đầu phiếu, các dòng công việc và tổng tiền dự kiến. */
export default function FormPhieuSua({
  luot,
  danhMuc,
  dauPhieu,
  chiTiet,
  isDangLuu,
  onDoiDauPhieu,
  onDoiChiTiet,
  onLuu,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onLuu();
  };
  return (
    <form className="card shadow-sm mb-4 d-print-none" onSubmit={handleSubmit} noValidate>
      <div className="card-header fw-bold">
        2. Lập phiếu cho xe {luot.bienSo} · nhận ngày {dinhDangNgay(luot.ngayTiepNhan)}
      </div>
      <div className="card-body">
        <div className="row g-3 mb-3">
          <TruongNhap
            nhan="Ngày sửa chữa"
            cot="col-md-3"
            type="date"
            min={luot.ngayTiepNhan}
            max={layNgayHomNay()}
            required
            value={dauPhieu.ngaySuaChua}
            onChange={(e) => onDoiDauPhieu({ ...dauPhieu, ngaySuaChua: e.target.value })}
          />
          <TruongNhap
            nhan="Ghi chú"
            cot="col-md-9"
            maxLength={500}
            value={dauPhieu.ghiChu}
            onChange={(e) => onDoiDauPhieu({ ...dauPhieu, ghiChu: e.target.value })}
          />
        </div>
        <BangNhapChiTiet chiTiet={chiTiet} danhMuc={danhMuc} onDoiChiTiet={onDoiChiTiet} />
        <div className="d-flex justify-content-between align-items-center">
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() => onDoiChiTiet([...chiTiet, taoDongTrong()])}
          >
            + Thêm dòng
          </button>
          <div>
            Tổng dự kiến:{' '}
            <strong className="fs-5">{dinhDangTien(tinhTongTien(chiTiet, danhMuc))} đ</strong>
          </div>
          <button className="btn btn-success fw-bold" disabled={isDangLuu}>
            {isDangLuu ? 'Đang ghi sổ...' : 'Lưu phiếu sửa chữa'}
          </button>
        </div>
      </div>
    </form>
  );
}
