import { useState } from 'react';
import traCuuApi from '../../api/traCuuApi';

/** Giữ tiêu chí đã tìm để chuyển trang. Khi lỗi thì xóa kết quả cũ, không tự coi nợ bằng 0. */
export default function useTraCuu() {
  const [tieuChi, setTieuChi] = useState({});
  const [ketQua, setKetQua] = useState(null);
  const [loi, setLoi] = useState('');
  const [isDangTai, setIsDangTai] = useState(false);

  const tai = async (tieuChiTim, trang) => {
    setIsDangTai(true);
    setLoi('');
    try {
      const res = await traCuuApi.traCuuXe({ ...tieuChiTim, trang });
      setKetQua(res.data);
    } catch (err) {
      setKetQua(null);
      setLoi(`Lỗi đọc dữ liệu, chưa xác định được công nợ: ${err.message}`);
    } finally {
      setIsDangTai(false);
    }
  };

  const timXe = (tieuChiMoi) => {
    setTieuChi(tieuChiMoi);
    return tai(tieuChiMoi, 1);
  };

  return { ketQua, loi, isDangTai, timXe, chuyenTrang: (trang) => tai(tieuChi, trang) };
}
