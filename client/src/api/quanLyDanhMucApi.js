import axiosClient from './axiosClient';

/** Không có mã thì thêm mới, có mã thì cập nhật các trường gửi lên. */
const capNhat = (duongDan) => (ma, data) =>
  ma ? axiosClient.patch(`${duongDan}/${ma}`, data) : axiosClient.post(duongDan, data);

const quanLyDanhMucApi = {
  layTatCa: () => axiosClient.get('/quy-dinh'),
  capNhatThamSo: (data) => axiosClient.put('/quy-dinh/tham-so', data),
  capNhatHieuXe: capNhat('/quy-dinh/hieu-xe'),
  capNhatVatTu: capNhat('/quy-dinh/vat-tu'),
  capNhatTienCong: capNhat('/quy-dinh/tien-cong'),
  nhapKhoVatTu: (data) => axiosClient.post('/quy-dinh/vat-tu/nhap-kho', data),
};

export default quanLyDanhMucApi;
