import axiosClient from './axiosClient';

const phienApi = {
  dangNhap: (data) => axiosClient.post('/auth/login', data),
  dangXuat: () => axiosClient.post('/auth/logout'),
};

export default phienApi;
