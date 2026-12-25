import { useCallback, useEffect, useState } from 'react';
import suaChuaApi from '../../api/suaChuaApi';
import { layNgayHomNay } from '../../utils/formatters';
import useGhiSo from '../../utils/useGhiSo';
import { kiemTraChiTiet, taoChiTietGui, taoDongTrong } from './phieuSuaForm';

const LOI_CAN_TAI_LAI_DANH_MUC = ['GIA_DA_THAY_DOI', 'KHONG_DU_TON_KHO', 'DANH_MUC_KHONG_HOP_LE'];

/** Dữ liệu chọn lượt và danh mục của màn hình FN-02. */
const useDuLieuSuaChua = () => {
  const [danhSachLuot, setDanhSachLuot] = useState([]);
  const [danhMuc, setDanhMuc] = useState(null);

  const taiLuot = useCallback(async (bienSo) => {
    const res = await suaChuaApi.layLuotTiepNhan(bienSo);
    setDanhSachLuot(res.data);
    return res.data;
  }, []);
  const taiDanhMuc = useCallback(async () => {
    const res = await suaChuaApi.layDanhMuc();
    setDanhMuc(res.data);
  }, []);

  return { danhSachLuot, danhMuc, taiLuot, taiDanhMuc };
};

export default function useSuaChua() {
  const { danhSachLuot, danhMuc, taiLuot, taiDanhMuc } = useDuLieuSuaChua();
  const [bienSo, setBienSo] = useState('');
  const [luot, setLuot] = useState(null);
  const [phieuCuaLuot, setPhieuCuaLuot] = useState([]);
  const [phieuHienThi, setPhieuHienThi] = useState(null);
  const [dauPhieu, setDauPhieu] = useState({ ngaySuaChua: layNgayHomNay(), ghiChu: '' });
  const [chiTiet, setChiTiet] = useState(() => [taoDongTrong()]);
  const { luu, isDangLuu, thongBao, hienThongBao } = useGhiSo(suaChuaApi.lapPhieuSuaChua);

  /** Chạy thao tác đọc dữ liệu và báo lỗi thống nhất. */
  const doc = async (thaoTac) => {
    try {
      await thaoTac();
    } catch (err) {
      hienThongBao('danger', err.message || 'Lỗi đọc dữ liệu!');
    }
  };

  useEffect(() => {
    Promise.all([taiLuot(''), taiDanhMuc()]).catch(() => {});
  }, [taiLuot, taiDanhMuc]);

  const taiPhieuCuaLuot = async (maTiepNhan) => {
    const res = await suaChuaApi.layPhieuTheoLuot(maTiepNhan);
    setPhieuCuaLuot(res.data);
  };
  const lamMoiPhieu = () => {
    setDauPhieu({ ngaySuaChua: layNgayHomNay(), ghiChu: '' });
    setChiTiet([taoDongTrong()]);
  };
  const chonLuot = (luotMoi) =>
    doc(async () => {
      hienThongBao('', '');
      setLuot(luotMoi);
      setPhieuHienThi(null);
      lamMoiPhieu();
      await taiPhieuCuaLuot(luotMoi.maTiepNhan);
    });
  /** Tải lại các lượt và cập nhật trạng thái của lượt đang chọn. */
  const taiLaiLuot = async () => {
    const timLuotDangChon = (ds) => ds.find((l) => l.maTiepNhan === luot.maTiepNhan);
    const luotMoi =
      timLuotDangChon(await taiLuot(bienSo)) ||
      timLuotDangChon((await suaChuaApi.layLuotTiepNhan(luot.bienSo)).data);
    if (luotMoi) setLuot(luotMoi);
  };
  const xemPhieu = (maPhieu) =>
    doc(async () => setPhieuHienThi((await suaChuaApi.layPhieu(maPhieu)).data));

  const lapPhieu = async () => {
    const loiForm = kiemTraChiTiet(chiTiet, danhMuc);
    if (loiForm) {
      hienThongBao('danger', loiForm);
      return;
    }
    const { data, loi } = await luu({
      maTiepNhan: luot.maTiepNhan,
      ...dauPhieu,
      chiTiet: taoChiTietGui(chiTiet, danhMuc),
    });
    if (data) {
      setPhieuHienThi(data);
      lamMoiPhieu();
      await doc(() => Promise.all([taiPhieuCuaLuot(luot.maTiepNhan), taiDanhMuc(), taiLaiLuot()]));
    } else if (LOI_CAN_TAI_LAI_DANH_MUC.includes(loi.errorCode)) {
      await doc(taiDanhMuc);
    } else if (loi.errorCode === 'LUOT_DA_HOAN_TAT') {
      await doc(taiLaiLuot);
    }
  };

  return {
    bienSo,
    setBienSo,
    danhSachLuot,
    danhMuc,
    luot,
    phieuCuaLuot,
    phieuHienThi,
    dauPhieu,
    setDauPhieu,
    chiTiet,
    setChiTiet,
    isDangLuu,
    thongBao,
    timLuot: () => doc(() => taiLuot(bienSo)),
    chonLuot,
    xemPhieu,
    lapPhieu,
    hienThongBao,
    taiLaiLuot: () => doc(taiLaiLuot),
    dongPhieu: () => setPhieuHienThi(null),
  };
}
