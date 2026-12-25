import { useCallback, useEffect, useState } from 'react';
import quanLyDanhMucApi from '../../api/quanLyDanhMucApi';

const DU_LIEU_TRONG = { thamSo: [], hieuXe: [], vatTu: [], tienCong: [], phieuNhap: [] };
const THONG_BAO_TRONG = { type: '', text: '' };

/** Dữ liệu FN-06 và cách chạy một thao tác: gọi API, báo kết quả, tải lại. */
export default function useDanhMuc() {
  const [data, setData] = useState(DU_LIEU_TRONG);
  const [thongBao, setThongBao] = useState(THONG_BAO_TRONG);

  const taiLai = useCallback(async () => {
    try {
      const res = await quanLyDanhMucApi.layTatCa();
      setData(res.data);
    } catch (err) {
      setThongBao({ type: 'danger', text: err.message });
    }
  }, []);

  // Chỉ tải khi mở màn hình; mỗi thao tác lưu tự tải lại.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    taiLai();
  }, [taiLai]);

  /** Trả true khi thành công để form biết lúc nào xóa nội dung đã nhập. */
  const thucHien = async (goiApi) => {
    try {
      const res = await goiApi();
      setThongBao({ type: 'success', text: res.message });
      return true;
    } catch (err) {
      setThongBao({ type: 'danger', text: err.message });
      return false;
    } finally {
      await taiLai();
    }
  };

  return { data, thongBao, setThongBao, taiLai, thucHien };
}
