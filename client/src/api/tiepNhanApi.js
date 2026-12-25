import axiosClient from './axiosClient';

const tiepNhanApi = {
  layThongTinNgay: (ngay) => axiosClient.get('/tiep-nhan', { params: { ngay } }),
  timHoSoTheoBienSo: (bienSo) => axiosClient.get('/tiep-nhan/xe', { params: { bienSo } }),
  tiepNhanXe: (data) => axiosClient.post('/tiep-nhan', data),
};

export default tiepNhanApi;
