import { layNgayHomNay } from '../../utils/formatters';
import OSoTienThu from './OSoTienThu';
import TruongPhieuThu from './TruongPhieuThu';

/** Các ô của BM4: thông tin xe chỉ đọc và nội dung thu tiền. */
export default function CacTruongPhieuThu({ xe, form, isKhoa, onCapNhat }) {
  const taoThuocTinh = (truong) => ({
    value: form[truong],
    onChange: (e) => onCapNhat(truong, e.target.value),
    disabled: isKhoa,
  });

  return (
    <div className="row g-2 mb-2">
      <TruongPhieuThu nhan="Họ tên chủ xe" value={xe.tenChuXe} readOnly />
      <TruongPhieuThu nhan="Biển số" value={xe.bienSo} readOnly />
      <TruongPhieuThu nhan="Điện thoại" value={xe.dienThoai} readOnly />
      <TruongPhieuThu
        nhan="Email"
        type="email"
        placeholder="Không bắt buộc"
        {...taoThuocTinh('emailApDung')}
      />
      <TruongPhieuThu
        nhan="Ngày thu tiền"
        cot="col-12"
        type="date"
        min={xe.ngayChotNo}
        max={layNgayHomNay()}
        required
        {...taoThuocTinh('ngayThuTien')}
      />
      <TruongPhieuThu nhan="Số tiền thu (đ)" cot="col-12">
        <OSoTienThu
          soTienThu={form.soTienThu}
          tienNo={xe.tienNo}
          isKhoa={isKhoa}
          onThayDoi={(giaTri) => onCapNhat('soTienThu', giaTri)}
        />
      </TruongPhieuThu>
      <TruongPhieuThu nhan="Ghi chú" cot="col-12" maxLength={500} {...taoThuocTinh('ghiChu')} />
    </div>
  );
}
