import axiosClient from './axiosClient';

const traCuuApi = {
  traCuuXe: (tieuChi) => axiosClient.get('/tra-cuu/xe', { params: tieuChi }),
};

export default traCuuApi;
