import { useState } from 'react';
import suaChuaApi from '../../api/suaChuaApi';

/** Kỹ thuật viên kết thúc lượt sửa. Hoàn tất sửa không có nghĩa khách đã trả hết tiền (Spec 5.3). */
export default function KhungHoanTat({ luot, onThongBao, onXong }) {
  const [isDangGui, setIsDangGui] = useState(false);

  const handleHoanTat = async () => {
    if (!window.confirm(`Xe ${luot.bienSo} đã sửa xong? Sau đó không lập thêm phiếu cho lượt này.`))
      return;
    setIsDangGui(true);
    try {
      const res = await suaChuaApi.xacNhanHoanTat(luot.maTiepNhan);
      onThongBao('success', res.message);
    } catch (err) {
      onThongBao('danger', err.message);
    }
    setIsDangGui(false);
    await onXong();
  };

  if (luot.trangThai === 'HoanTat') {
    return <div className="alert alert-success d-print-none">Lượt sửa này đã hoàn tất.</div>;
  }
  return (
    <button
      type="button"
      className="btn btn-outline-success mb-3 d-print-none"
      disabled={isDangGui}
      onClick={handleHoanTat}
    >
      Xác nhận hoàn tất lượt sửa
    </button>
  );
}
