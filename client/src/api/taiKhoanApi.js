import axiosClient from './axiosClient';

const taiKhoanApi = {
  layDanhSach: () => axiosClient.get('/tai-khoan'),
  themTaiKhoan: (data) => axiosClient.post('/tai-khoan', data),
  capNhatTaiKhoan: (maTK, data) => axiosClient.patch(`/tai-khoan/${maTK}`, data),
  datLaiMatKhau: (maTK, matKhau) => axiosClient.put(`/tai-khoan/${maTK}/mat-khau`, { matKhau }),
};

export default taiKhoanApi;
