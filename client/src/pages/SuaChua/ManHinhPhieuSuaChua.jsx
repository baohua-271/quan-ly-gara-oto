import ThongBao from '../../components/common/ThongBao';
import { dinhDangNgay, dinhDangTien } from '../../utils/formatters';
import BangChonLuot from './BangChonLuot';
import FormPhieuSua from './FormPhieuSua';
import KhungHoanTat from './KhungHoanTat';
import PhieuSuaDaLuu from './PhieuSuaDaLuu';
import useSuaChua from './useSuaChua';
import { layNguoiDung } from '../../utils/phien';

const PhieuCuaLuot = ({ danhSach, onXem }) =>
  danhSach.length > 0 && (
    <div className="mb-3 d-print-none">
      <span className="me-2">Phiếu đã lập cho lượt này:</span>
      {danhSach.map((p) => (
        <button
          type="button"
          key={p.maPhieuSuaChua}
          className="btn btn-sm btn-outline-secondary me-2"
          onClick={() => onXem(p.maPhieuSuaChua)}
        >
          Số {p.maPhieuSuaChua} · {dinhDangNgay(p.ngaySuaChua)} · {dinhDangTien(p.tongTien)} đ
        </button>
      ))}
    </div>
  );

/** FN-02 · BM2. Nhân viên kỹ thuật lập phiếu; Quản lý chỉ xem. */
export default function ManHinhPhieuSuaChua() {
  const user = layNguoiDung();
  const canLapPhieu = user.vaiTro === 'KyThuat';
  const manHinh = useSuaChua();

  return (
    <div className="container-fluid py-4">
      <h4 className="fw-bold mb-1">Lập phiếu sửa chữa (FN-02 · BM2)</h4>
      <p className="text-muted d-print-none">
        Tiền dòng = Số lượng × Đơn giá vật tư + Tiền công. Lưu phiếu sẽ cộng nợ của xe và trừ tồn
        kho.
        {!canLapPhieu && ' Bạn đang ở chế độ chỉ xem.'}
      </p>
      <ThongBao thongBao={manHinh.thongBao} />
      <PhieuSuaDaLuu phieu={manHinh.phieuHienThi} onDong={manHinh.dongPhieu} />
      <BangChonLuot
        bienSo={manHinh.bienSo}
        danhSach={manHinh.danhSachLuot}
        maDangChon={manHinh.luot?.maTiepNhan}
        onNhap={manHinh.setBienSo}
        onTim={manHinh.timLuot}
        onChon={manHinh.chonLuot}
      />
      <PhieuCuaLuot danhSach={manHinh.phieuCuaLuot} onXem={manHinh.xemPhieu} />
      {canLapPhieu && manHinh.luot && manHinh.luot.trangThai !== 'ChoSua' && (
        <KhungHoanTat
          luot={manHinh.luot}
          onThongBao={manHinh.hienThongBao}
          onXong={manHinh.taiLaiLuot}
        />
      )}
      {canLapPhieu && manHinh.luot && manHinh.luot.trangThai !== 'HoanTat' && manHinh.danhMuc && (
        <FormPhieuSua
          luot={manHinh.luot}
          danhMuc={manHinh.danhMuc}
          dauPhieu={manHinh.dauPhieu}
          chiTiet={manHinh.chiTiet}
          isDangLuu={manHinh.isDangLuu}
          onDoiDauPhieu={manHinh.setDauPhieu}
          onDoiChiTiet={manHinh.setChiTiet}
          onLuu={manHinh.lapPhieu}
        />
      )}
    </div>
  );
}
