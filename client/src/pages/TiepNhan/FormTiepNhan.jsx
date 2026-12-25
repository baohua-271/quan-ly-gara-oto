import TruongNhap from '../../components/common/TruongNhap';
import { dinhDangTien } from '../../utils/formatters';

const GhiChuHoSo = ({ hoSoCu }) => {
  if (hoSoCu === undefined) return null;
  if (hoSoCu === null) {
    return <div className="alert alert-info py-2 mb-0">Xe chưa có hồ sơ, sẽ tạo hồ sơ mới.</div>;
  }
  return (
    <div className="alert alert-warning py-2 mb-0">
      Đã có hồ sơ xe {hoSoCu.bienSo}, đang nợ <strong>{dinhDangTien(hoSoCu.tienNo)} đ</strong>. Kiểm
      tra lại thông tin với chủ xe.
    </div>
  );
};

/** Form BM1. Rời ô biển số thì tự tìm hồ sơ cũ để điền sẵn. */
export default function FormTiepNhan({
  form,
  hieuXe,
  hoSoCu,
  isKhoa,
  isDangLuu,
  onCapNhat,
  onTim,
  onLuu,
}) {
  const taoThuocTinh = (truong) => ({
    value: form[truong],
    onChange: (e) => onCapNhat(truong, e.target.value),
    disabled: isKhoa,
  });
  const luaChonHieuXe = hieuXe.map((h) => ({ ma: h.maHieuXe, ten: h.tenHieuXe }));
  if (hoSoCu && !hieuXe.some((h) => h.maHieuXe === hoSoCu.maHieuXe)) {
    luaChonHieuXe.push({ ma: hoSoCu.maHieuXe, ten: `${hoSoCu.tenHieuXe} (ngừng dùng)` });
  }
  const handleSubmit = (e) => {
    e.preventDefault();
    onLuu();
  };

  return (
    <form className="card shadow-sm" onSubmit={handleSubmit}>
      <div className="card-header fw-bold">Thông tin tiếp nhận</div>
      <div className="card-body row g-3">
        <TruongNhap
          nhan="Biển số"
          placeholder="vd 51A-123.45"
          maxLength={20}
          required
          {...taoThuocTinh('bienSo')}
          onBlur={onTim}
        />
        <TruongNhap nhan="Hiệu xe" luaChon={luaChonHieuXe} required {...taoThuocTinh('maHieuXe')} />
        <div className="col-12">
          <GhiChuHoSo hoSoCu={hoSoCu} />
        </div>
        <TruongNhap nhan="Tên chủ xe" maxLength={100} required {...taoThuocTinh('tenChuXe')} />
        <TruongNhap nhan="Điện thoại" maxLength={20} required {...taoThuocTinh('dienThoai')} />
        <TruongNhap
          nhan="Địa chỉ"
          cot="col-12"
          maxLength={255}
          required
          {...taoThuocTinh('diaChi')}
        />
        <TruongNhap nhan="Email" type="email" maxLength={254} {...taoThuocTinh('email')} />
        <TruongNhap nhan="Ghi chú" maxLength={500} {...taoThuocTinh('ghiChu')} />
        <div className="col-12">
          <button className="btn btn-success w-100 fw-bold" disabled={isKhoa || isDangLuu}>
            {isDangLuu ? 'Đang ghi...' : 'Tiếp nhận xe'}
          </button>
        </div>
      </div>
    </form>
  );
}
