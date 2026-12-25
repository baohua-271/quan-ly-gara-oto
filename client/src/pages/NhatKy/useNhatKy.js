import { useCallback, useEffect, useState } from 'react';
import nhatKyApi from '../../api/nhatKyApi';

export default function useNhatKy() {
  const [tieuChi, setTieuChi] = useState({});
  const [ketQua, setKetQua] = useState(null);
  const [loi, setLoi] = useState('');
  const [isDangTai, setIsDangTai] = useState(false);

  const tai = useCallback(async (tieuChiTim, trang) => {
    setIsDangTai(true);
    setLoi('');
    try {
      const res = await nhatKyApi.layNhatKy({ ...tieuChiTim, trang });
      setKetQua(res.data);
    } catch (err) {
      setKetQua(null);
      setLoi(err.message);
    } finally {
      setIsDangTai(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    tai({}, 1);
  }, [tai]);

  const loc = (tieuChiMoi) => {
    setTieuChi(tieuChiMoi);
    return tai(tieuChiMoi, 1);
  };

  return { ketQua, loi, isDangTai, loc, chuyenTrang: (trang) => tai(tieuChi, trang) };
}
