import { useState } from 'react';
import { taoKhoaYeuCau } from '../pages/ThuTien/phieuThuForm';

const THONG_BAO_TRONG = { type: '', text: '' };

/**
 * Gửi một yêu cầu ghi sổ kèm khóa UUID (Spec 8.2). Mất phản hồi thì giữ nguyên khóa,
 * nên bấm lưu lại với cùng nội dung không tạo bản ghi trùng.
 * @param {(data: object) => Promise<object>} guiYeuCau Hàm API nhận dữ liệu có `khoaYeuCau`
 */
export default function useGhiSo(guiYeuCau) {
  const [khoaYeuCau, setKhoaYeuCau] = useState(taoKhoaYeuCau);
  const [isDangLuu, setIsDangLuu] = useState(false);
  const [thongBao, setThongBao] = useState(THONG_BAO_TRONG);

  const hienThongBao = (type, text) => setThongBao({ type, text });

  /** Trả { data } khi thành công hoặc { loi } khi bị từ chối/mất kết nối. */
  const luu = async (duLieu) => {
    setIsDangLuu(true);
    setThongBao(THONG_BAO_TRONG);
    try {
      const res = await guiYeuCau({ ...duLieu, khoaYeuCau });
      setKhoaYeuCau(taoKhoaYeuCau());
      hienThongBao('success', res.message);
      return { data: res.data };
    } catch (err) {
      if (err.success === undefined) {
        hienThongBao(
          'warning',
          'Không nhận được phản hồi từ máy chủ. Hãy bấm lưu lại và giữ nguyên nội dung, hệ thống không ghi trùng.'
        );
      } else {
        hienThongBao('danger', err.message);
        if (err.errorCode === 'KHOA_YEU_CAU_DA_DUNG') setKhoaYeuCau(taoKhoaYeuCau());
      }
      return { loi: err };
    } finally {
      setIsDangLuu(false);
    }
  };

  return { luu, isDangLuu, thongBao, hienThongBao };
}
