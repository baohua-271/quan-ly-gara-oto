import axiosClient from './axiosClient';

const baoCaoApi = {
  layBaoCaoDoanhSo: (thang, nam) =>
    axiosClient.get('/bao-cao/doanh-so', { params: { thang, nam } }),
  layBaoCaoTonKho: (thang, nam) => axiosClient.get('/bao-cao/ton-kho', { params: { thang, nam } }),
};

export default baoCaoApi;
