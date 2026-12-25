import { useState } from 'react';
import thuTienApi from '../../api/thuTienApi';
import { kiemTraForm } from './phieuThuForm';

const taoDuLieuGui = (xe, form, khoaYeuCau) => ({
  khoaYeuCau,
  maXe: xe.maXe,
  ngayThuTien: form.ngayThuTien,
  soTienThu: Number(form.soTienThu),
  emailApDung: form.emailApDung.trim(),
  ghiChu: form.ghiChu.trim(),
});

/** Báo lỗi khi lưu phiếu và tải lại số nợ nếu số nợ trên màn hình đã cũ. */
const xuLyLoiLuu = async (err, { maXe, taiThongTinXe, hienThongBao }) => {
  if (err.success === undefined) {
    // Không nhận được phản hồi: giữ nguyên khóa để bấm lưu lại an toàn, không thu trùng.
    hienThongBao(
      'warning',
      'Không nhận được phản hồi từ máy chủ. Hãy bấm "Lưu phiếu thu" lại (giữ nguyên nội dung) để kiểm tra kết quả – hệ thống không thu trùng.'
    );
    return;
  }
  hienThongBao('danger', err.message);
  try {
    if (err.errorCode === 'KHOA_YEU_CAU_DA_DUNG') {
      // Lần gửi trước (mất phản hồi) đã ghi sổ: tải lại số nợ và làm mới form + khóa.
      await taiThongTinXe(maXe);
    } else if (err.data?.tienNoHienTai !== undefined) {
      // Số nợ đã đổi do quầy khác vừa thu: cập nhật số nợ, giữ nguyên nội dung đang nhập.
      await taiThongTinXe(maXe, true);
    }
  } catch {
    // Lỗi tải lại không che thông báo từ chối ở trên.
  }
};

/** Kiểm tra form, gửi yêu cầu ghi sổ phiếu thu rồi tải lại công nợ của xe. */
export default function useLuuPhieuThu({ taiThongTinXe, hienThongBao, onDaLuu }) {
  const [isDangLuu, setIsDangLuu] = useState(false);

  const guiPhieuThu = async (xe, form, khoaYeuCau) => {
    try {
      const res = await thuTienApi.lapPhieuThu(taoDuLieuGui(xe, form, khoaYeuCau));
      hienThongBao('success', res.message);
      onDaLuu(res.data);
    } catch (err) {
      await xuLyLoiLuu(err, { maXe: xe.maXe, taiThongTinXe, hienThongBao });
      return;
    }
    try {
      await taiThongTinXe(xe.maXe);
    } catch {
      hienThongBao('warning', 'Đã lưu phiếu thu nhưng chưa tải lại được số nợ. Hãy tìm lại xe.');
    }
  };

  const luuPhieuThu = async (xe, form, khoaYeuCau) => {
    const loi = kiemTraForm(form, xe);
    if (loi) {
      hienThongBao('danger', loi);
      return;
    }
    setIsDangLuu(true);
    await guiPhieuThu(xe, form, khoaYeuCau);
    setIsDangLuu(false);
  };

  return { isDangLuu, luuPhieuThu };
}
