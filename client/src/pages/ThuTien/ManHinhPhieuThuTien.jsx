import { useState } from 'react';
import thuTienApi from '../../api/thuTienApi';
import BangLichSuThu from './BangLichSuThu';
import FormPhieuThu from './FormPhieuThu';
import KhungTimXe from './KhungTimXe';
import PhieuThuDaLuu from './PhieuThuDaLuu';
import useLuuPhieuThu from './useLuuPhieuThu';
import useXeThuTien from './useXeThuTien';
import { layNguoiDung } from '../../utils/phien';

const TieuDe = ({ canLapPhieu, thongBao }) => (
  <>
    <h4 className="fw-bold mb-1">Lập phiếu thu tiền (FN-04 · BM4)</h4>
    <p className="text-muted mb-4">
      Quy định QĐ4: 0 &lt; Số tiền thu ≤ Số nợ hiện tại của xe.
      {!canLapPhieu && ' Bạn đang ở chế độ chỉ xem.'}
    </p>
    {thongBao.text && (
      <div className={`alert alert-${thongBao.type} py-2 d-print-none`}>{thongBao.text}</div>
    )}
  </>
);

const KhungThuTien = ({ thongTin, onXemPhieu, ...thuocTinhForm }) => (
  <div className="row g-4 d-print-none">
    <div className="col-lg-5">
      <FormPhieuThu xe={thongTin.xe} {...thuocTinhForm} />
    </div>
    <div className="col-lg-7">
      <BangLichSuThu danhSach={thongTin.lichSuThu} onXemPhieu={onXemPhieu} />
    </div>
  </div>
);

/** Quản lý phiếu đang hiển thị và các thao tác của màn hình FN-04. */
const usePhieuThuTien = () => {
  const [phieuHienThi, setPhieuHienThi] = useState(null);
  const [thongBao, setThongBao] = useState({ type: '', text: '' });
  const hienThongBao = (type, text) => setThongBao({ type, text });

  const xeThu = useXeThuTien(hienThongBao);
  const { isDangLuu, luuPhieuThu } = useLuuPhieuThu({
    taiThongTinXe: xeThu.taiThongTinXe,
    hienThongBao,
    onDaLuu: setPhieuHienThi,
  });

  const timXe = (bienSo) => {
    hienThongBao('', '');
    setPhieuHienThi(null);
    return xeThu.timXe(bienSo);
  };
  const chonXe = (maXe) => {
    setPhieuHienThi(null);
    return xeThu.chonXe(maXe);
  };
  const xemPhieu = async (maPhieuThu) => {
    try {
      const res = await thuTienApi.layPhieuThu(maPhieuThu);
      setPhieuHienThi(res.data);
    } catch (err) {
      hienThongBao('danger', err.message || 'Không đọc được phiếu thu!');
    }
  };
  const luuPhieu = () => luuPhieuThu(xeThu.thongTin.xe, xeThu.form, xeThu.khoaYeuCau);
  const dongPhieu = () => setPhieuHienThi(null);

  return {
    ...xeThu,
    phieuHienThi,
    thongBao,
    isDangLuu,
    timXe,
    chonXe,
    xemPhieu,
    luuPhieu,
    dongPhieu,
  };
};

export default function ManHinhPhieuThuTien() {
  const user = layNguoiDung();
  const canLapPhieu = user.vaiTro === 'ThuNgan'; // Quản lý chỉ được xem FN-04
  const manHinh = usePhieuThuTien();
  const { thongTin } = manHinh;

  return (
    <div className="container-fluid py-4">
      <TieuDe canLapPhieu={canLapPhieu} thongBao={manHinh.thongBao} />
      <KhungTimXe
        ketQuaTim={manHinh.ketQuaTim}
        maXeDangChon={thongTin?.xe.maXe}
        onTimXe={manHinh.timXe}
        onChonXe={manHinh.chonXe}
      />
      <PhieuThuDaLuu phieuThu={manHinh.phieuHienThi} onDong={manHinh.dongPhieu} />
      {thongTin && (
        <KhungThuTien
          thongTin={thongTin}
          form={manHinh.form}
          canLapPhieu={canLapPhieu}
          isDangLuu={manHinh.isDangLuu}
          onCapNhat={manHinh.capNhatForm}
          onLuu={manHinh.luuPhieu}
          onXemPhieu={manHinh.xemPhieu}
        />
      )}
    </div>
  );
}
