import axiosClient from './axiosClient';

const nhatKyApi = {
  layNhatKy: (params) => axiosClient.get('/nhat-ky', { params }),
};

export default nhatKyApi;
