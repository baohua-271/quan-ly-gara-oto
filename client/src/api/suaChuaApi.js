import axiosClient from './axiosClient';

const suaChuaApi = {
  layLuotTiepNhan: (bienSo) =>
    axiosClient.get('/phieu-sua-chua/luot-tiep-nhan', { params: { bienSo } }),
  layDanhMuc: () => axiosClient.get('/phieu-sua-chua/danh-muc'),
  layPhieuTheoLuot: (maTiepNhan) => axiosClient.get('/phieu-sua-chua', { params: { maTiepNhan } }),
  layPhieu: (maPhieu) => axiosClient.get(`/phieu-sua-chua/${maPhieu}`),
  lapPhieuSuaChua: (data) => axiosClient.post('/phieu-sua-chua', data),
};

export default suaChuaApi;
