import axiosClient from './axiosClient';

const thuTienApi = {
  timXeTheoBienSo: (bienSo) => axiosClient.get('/phieu-thu-tien/xe', { params: { bienSo } }),
  layThongTinXe: (maXe) => axiosClient.get(`/phieu-thu-tien/xe/${maXe}`),
  layPhieuThu: (maPhieuThu) => axiosClient.get(`/phieu-thu-tien/${maPhieuThu}`),
  lapPhieuThu: (data) => axiosClient.post('/phieu-thu-tien', data),
};

export default thuTienApi;
