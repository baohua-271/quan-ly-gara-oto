import { useState } from 'react';
import baoCaoApi from '../../api/baoCaoApi';
import { LOAI_DOANH_SO } from './loaiBaoCao';

const kiemTraKyTuongLai = (thang, nam) => {
  const homNay = new Date();
  return (
    nam > homNay.getFullYear() || (nam === homNay.getFullYear() && thang > homNay.getMonth() + 1)
  );
};

/** Gọi API lập BM5.1/BM5.2 và giữ kết quả, trạng thái tải, lỗi. */
export default function useBaoCaoThang() {
  const [baoCao, setBaoCao] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loi, setLoi] = useState('');

  const lapBaoCao = async ({ thang, nam, loaiBaoCao }) => {
    setLoi('');
    setBaoCao(null);
    if (kiemTraKyTuongLai(thang, nam)) {
      setLoi('Không thể lập báo cáo cho kỳ trong tương lai!');
      return;
    }
    setIsLoading(true);
    try {
      const res =
        loaiBaoCao === LOAI_DOANH_SO
          ? await baoCaoApi.layBaoCaoDoanhSo(thang, nam)
          : await baoCaoApi.layBaoCaoTonKho(thang, nam);
      setBaoCao({ loai: loaiBaoCao, ...res.data });
    } catch (err) {
      // Lỗi đọc dữ liệu: không hiển thị số 0 thay cho kết quả chưa xác định.
      setLoi(err.message || 'Lỗi đọc dữ liệu báo cáo!');
    } finally {
      setIsLoading(false);
    }
  };

  return { baoCao, isLoading, loi, lapBaoCao };
}
