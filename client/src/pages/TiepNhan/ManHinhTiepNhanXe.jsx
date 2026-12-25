import ThongBao from '../../components/common/ThongBao';
import TruongNhap from '../../components/common/TruongNhap';
import { layNgayHomNay } from '../../utils/formatters';
import BangLuotTiepNhan from './BangLuotTiepNhan';
import FormTiepNhan from './FormTiepNhan';
import useTiepNhan from './useTiepNhan';
import { layNguoiDung } from '../../utils/phien';

/** FN-01 · BM1. Nhân viên tiếp nhận ghi lượt; Quản lý chỉ xem. */
export default function ManHinhTiepNhanXe() {
  const user = layNguoiDung();
  const canTiepNhan = user.vaiTro === 'TiepNhan';
  const manHinh = useTiepNhan();
  const { thongTin } = manHinh;

  return (
    <div className="container-fluid py-4">
      <h4 className="fw-bold mb-1">Tiếp nhận bảo trì xe (FN-01 · BM1)</h4>
      <p className="text-muted">
        Quy định QĐ1: mỗi xe tối đa một lượt mỗi ngày, tổng số xe trong ngày không vượt giới hạn.
        {!canTiepNhan && ' Bạn đang ở chế độ chỉ xem.'}
      </p>
      <ThongBao thongBao={manHinh.thongBao} />
      <div className="row mb-3">
        <TruongNhap
          nhan="Ngày tiếp nhận"
          cot="col-md-3"
          type="date"
          max={layNgayHomNay()}
          value={manHinh.ngay}
          onChange={(e) => e.target.value && manHinh.setNgay(e.target.value)}
        />
      </div>
      {thongTin ? (
        <div className="row g-4">
          <div className="col-lg-6">
            <FormTiepNhan
              form={manHinh.form}
              hieuXe={thongTin.hieuXe}
              hoSoCu={manHinh.hoSoCu}
              isKhoa={!canTiepNhan}
              isDangLuu={manHinh.isDangLuu}
              onCapNhat={manHinh.capNhatForm}
              onTim={manHinh.timHoSo}
              onLuu={manHinh.tiepNhan}
            />
          </div>
          <div className="col-lg-6">
            <BangLuotTiepNhan thongTin={thongTin} />
          </div>
        </div>
      ) : (
        <div className="text-muted">
          Chưa có dữ liệu của ngày này. Nếu chờ lâu, hãy tải lại trang.
        </div>
      )}
    </div>
  );
}
