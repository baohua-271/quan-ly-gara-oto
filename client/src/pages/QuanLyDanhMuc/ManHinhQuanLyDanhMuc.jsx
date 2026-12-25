import ThongBao from '../../components/common/ThongBao';
import DanhMucHieuXe from './DanhMucHieuXe';
import DanhMucTienCong from './DanhMucTienCong';
import DanhMucVatTu from './DanhMucVatTu';
import FormNhapKho from './FormNhapKho';
import FormThamSo from './FormThamSo';
import FormVatTu from './FormVatTu';
import useDanhMuc from './useDanhMuc';

/** FN-06: đổi tham số, quản lý danh mục và nhập kho. Chỉ Quản lý được mở. */
export default function ManHinhQuanLyDanhMuc() {
  const { data, thongBao, setThongBao, taiLai, thucHien } = useDanhMuc();
  const thamSo = data.thamSo.find((ts) => ts.TenThamSo === 'SoXeTiepNhanToiDa');

  return (
    <div className="container py-4">
      <h3 className="mb-4 text-primary fw-bold">Quản Lý Danh Mục, Tham Số & Nhập Kho (FN-06)</h3>
      <ThongBao thongBao={thongBao} />

      <div className="card shadow-sm mb-4">
        <div className="card-header bg-dark text-white fw-bold">
          1. Thay đổi tham số quy định (QĐ1)
        </div>
        <div className="card-body">
          {thamSo && <FormThamSo key={thamSo.PhienBan} thamSo={thamSo} thucHien={thucHien} />}
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-header bg-dark text-white fw-bold">
          2. Nhập kho & Danh mục Vật tư phụ tùng
        </div>
        <div className="card-body">
          <FormNhapKho vatTu={data.vatTu} onThongBao={setThongBao} onDaLuu={taiLai} />
          <FormVatTu thucHien={thucHien} />
          <DanhMucVatTu vatTu={data.vatTu} thucHien={thucHien} />
        </div>
      </div>

      <div className="row">
        <div className="col-md-5">
          <DanhMucHieuXe hieuXe={data.hieuXe} thucHien={thucHien} />
        </div>
        <div className="col-md-7">
          <DanhMucTienCong tienCong={data.tienCong} thucHien={thucHien} />
        </div>
      </div>
    </div>
  );
}
