import axios from 'axios';
import { xoaNguoiDung } from '../utils/phien';

// Phiên nằm trong cookie HttpOnly, trình duyệt tự gửi kèm mỗi yêu cầu.
const axiosClient = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      xoaNguoiDung();
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || { message: 'Lỗi kết nối Server!' });
  }
);

export default axiosClient;
