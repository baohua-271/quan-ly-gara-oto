import { useCallback, useEffect, useState } from 'react';
import tiepNhanApi from '../../api/tiepNhanApi';
import { layNgayHomNay } from '../../utils/formatters';
import useGhiSo from '../../utils/useGhiSo';

const FORM_TRONG = {
  bienSo: '',
  maHieuXe: '',
  tenChuXe: '',
  dienThoai: '',
  diaChi: '',
  email: '',
  ghiChu: '',
};

/** Trạng thái màn hình BM1: ngày đang xem, danh sách lượt, form và hồ sơ cũ (nếu có). */
export default function useTiepNhan() {
  const [ngay, setNgay] = useState(layNgayHomNay());
  const [thongTin, setThongTin] = useState(null);
  const [form, setForm] = useState(FORM_TRONG);
  const [hoSoCu, setHoSoCu] = useState(undefined); // undefined: chưa tìm, null: xe mới
  const { luu, isDangLuu, thongBao, hienThongBao } = useGhiSo(tiepNhanApi.tiepNhanXe);

  const taiThongTin = useCallback(async (ngayXem) => {
    try {
      const res = await tiepNhanApi.layThongTinNgay(ngayXem);
      setThongTin(res.data);
    } catch {
      setThongTin(null);
    }
  }, []);

  useEffect(() => {
    let isConHieuLuc = true;
    tiepNhanApi
      .layThongTinNgay(ngay)
      .then((res) => isConHieuLuc && setThongTin(res.data))
      .catch(() => isConHieuLuc && setThongTin(null));
    return () => {
      isConHieuLuc = false;
    };
  }, [ngay]);

  const capNhatForm = (truong, giaTri) => {
    setForm((cu) => ({ ...cu, [truong]: giaTri }));
    if (truong === 'bienSo') setHoSoCu(undefined);
  };

  const timHoSo = async () => {
    if (!form.bienSo.trim()) return;
    try {
      const { data: xe } = await tiepNhanApi.timHoSoTheoBienSo(form.bienSo);
      setHoSoCu(xe);
      if (!xe) return;
      setForm((cu) => ({
        ...cu,
        bienSo: xe.bienSo,
        maHieuXe: String(xe.maHieuXe),
        tenChuXe: xe.tenChuXe,
        dienThoai: xe.dienThoai,
        diaChi: xe.diaChi,
        email: xe.email || '',
      }));
    } catch (err) {
      hienThongBao('danger', err.message);
    }
  };

  const tiepNhan = async () => {
    const { data } = await luu({ ...form, ngayTiepNhan: ngay });
    if (data) {
      setForm(FORM_TRONG);
      setHoSoCu(undefined);
    }
    await taiThongTin(ngay);
  };

  return {
    ngay,
    setNgay,
    thongTin,
    form,
    hoSoCu,
    isDangLuu,
    thongBao,
    capNhatForm,
    timHoSo,
    tiepNhan,
  };
}
