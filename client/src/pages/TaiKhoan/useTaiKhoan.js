import { useCallback, useEffect, useState } from 'react';
import taiKhoanApi from '../../api/taiKhoanApi';

/** Danh sách tài khoản và cách chạy một thao tác: gọi API, báo kết quả, tải lại. */
export default function useTaiKhoan() {
  const [danhSach, setDanhSach] = useState([]);
  const [thongBao, setThongBao] = useState({ type: '', text: '' });

  const taiLai = useCallback(async () => {
    try {
      const res = await taiKhoanApi.layDanhSach();
      setDanhSach(res.data);
    } catch (err) {
      setThongBao({ type: 'danger', text: err.message });
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    taiLai();
  }, [taiLai]);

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

  return { danhSach, thongBao, thucHien };
}
