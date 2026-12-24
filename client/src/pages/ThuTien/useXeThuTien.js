import { useState } from 'react';
import thuTienApi from '../../api/thuTienApi';
import { taoFormTrong, taoKhoaYeuCau } from './phieuThuForm';

/** Tìm xe, giữ thông tin công nợ và nội dung phiếu thu đang nhập của xe được chọn. */
export default function useXeThuTien(hienThongBao) {
  const [ketQuaTim, setKetQuaTim] = useState(null);
  const [thongTin, setThongTin] = useState(null);
  const [form, setForm] = useState(taoFormTrong());
  const [khoaYeuCau, setKhoaYeuCau] = useState(taoKhoaYeuCau);

  const taiThongTinXe = async (maXe, giuForm = false) => {
    const res = await thuTienApi.layThongTinXe(maXe);
    setThongTin(res.data);
    if (!giuForm) {
      setForm(taoFormTrong(res.data.xe));
      setKhoaYeuCau(taoKhoaYeuCau());
    }
  };

  const timXe = async (bienSo) => {
    setThongTin(null);
    try {
      const res = await thuTienApi.timXeTheoBienSo(bienSo);
      setKetQuaTim(res.data);
      if (res.data.length === 0) {
        hienThongBao('warning', 'Không tìm thấy xe có biển số này. Vui lòng kiểm tra lại.');
      } else if (res.data.length === 1) {
        await taiThongTinXe(res.data[0].maXe);
      }
    } catch (err) {
      hienThongBao('danger', err.message || 'Lỗi đọc dữ liệu xe!');
    }
  };

  const chonXe = async (maXe) => {
    try {
      await taiThongTinXe(maXe);
    } catch (err) {
      hienThongBao('danger', err.message || 'Lỗi đọc dữ liệu xe!');
    }
  };

  const capNhatForm = (truong, giaTri) => setForm((cu) => ({ ...cu, [truong]: giaTri }));

  return { ketQuaTim, thongTin, form, khoaYeuCau, taiThongTinXe, timXe, chonXe, capNhatForm };
}
