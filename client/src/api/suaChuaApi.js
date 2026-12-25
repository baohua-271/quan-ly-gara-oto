import axiosClient from './axiosClient';

const suaChuaApi = {
  layLuotTiepNhan: (bienSo) =>
    axiosClient.get('/phieu-sua-chua/luot-tiep-nhan', { params: { bienSo } }),
  layDanhMuc: () => axiosClient.get('/phieu-sua-chua/danh-muc'),
  layPhieuTheoLuot: (maTiepNhan) => axiosClient.get('/phieu-sua-chua', { params: { maTiepNhan } }),
  layPhieu: (maPhieu) => axiosClient.get(`/phieu-sua-chua/${maPhieu}`),
  xacNhanHoanTat: (maTiepNhan) =>
    axiosClient.post(`/phieu-sua-chua/luot-tiep-nhan/${maTiepNhan}/hoan-tat`),
  lapPhieuSuaChua: (data) => axiosClient.post('/phieu-sua-chua', data),
};

export default suaChuaApi;
