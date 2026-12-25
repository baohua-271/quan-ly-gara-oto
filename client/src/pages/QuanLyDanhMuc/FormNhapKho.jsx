import { useEffect, useState } from 'react';
import quanLyDanhMucApi from '../../api/quanLyDanhMucApi';
import { layNgayHomNay } from '../../utils/formatters';
import useGhiSo from '../../utils/useGhiSo';
import ONhap from './ONhap';

const taoFormTrong = () => ({
  maVatTu: '',
  ngayNhap: layNgayHomNay(),
  soLuongNhap: '',
  donGiaNhap: '',
  ghiChu: '',
});

function ChonVatTu({ vatTu, form, onDoi }) {
  return (
    <select
      className="form-select"
      aria-label="Vật tư nhập"
      value={form.maVatTu}
      onChange={(e) => onDoi({ ...form, maVatTu: e.target.value })}
      required
    >
      <option value="">-- Chọn vật tư nhập --</option>
      {vatTu
        .filter((vt) => vt.TrangThaiHoatDong)
        .map((vt) => (
          <option key={vt.MaVatTu} value={vt.MaVatTu}>
            {vt.TenVatTu} ({vt.DonViTinh} - Tồn: {vt.SoLuongTon})
          </option>
        ))}
    </select>
  );
}

/** Lập phiếu nhập kho. Khóa yêu cầu giữ nguyên khi mất phản hồi nên bấm lại không cộng tồn hai lần. */
export default function FormNhapKho({ vatTu, onThongBao, onDaLuu }) {
  const [form, setForm] = useState(taoFormTrong);
  const { luu, isDangLuu, thongBao } = useGhiSo(quanLyDanhMucApi.nhapKhoVatTu);

  useEffect(() => {
    if (thongBao.text) onThongBao(thongBao);
  }, [thongBao, onThongBao]);

  const handleNhapKho = async (e) => {
    e.preventDefault();
    const { data } = await luu(form);
    if (data) setForm(taoFormTrong());
    onDaLuu();
  };
  const chung = { form, onDoi: setForm };

  return (
    <form onSubmit={handleNhapKho} className="row g-2 mb-4 p-3 bg-light rounded border">
      <div className="col-12 fw-bold text-success">Lập phiếu nhập kho vật tư:</div>
      <div className="col-md-3">
        <ChonVatTu vatTu={vatTu} form={form} onDoi={setForm} />
      </div>
      <ONhap {...chung} cot="col-md-2" ten="ngayNhap" type="date" title="Ngày nhập" required />
      <ONhap
        {...chung}
        cot="col-md-2"
        ten="soLuongNhap"
        type="number"
        placeholder="Số lượng nhập"
        min="1"
        required
      />
      <ONhap
        {...chung}
        cot="col-md-2"
        ten="donGiaNhap"
        type="number"
        placeholder="Đơn giá mua (đ)"
        min="0"
        required
      />
      <ONhap {...chung} cot="col-md-2" ten="ghiChu" type="text" placeholder="Ghi chú..." />
      <div className="col-md-1">
        <button type="submit" className="btn btn-success w-100" disabled={isDangLuu}>
          Nhập
        </button>
      </div>
    </form>
  );
}
