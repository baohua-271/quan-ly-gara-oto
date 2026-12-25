import axiosClient from './axiosClient';

const quyDinhApi = {
  getAll: () => axiosClient.get('/quy-dinh'),
  updateThamSo: (data) => axiosClient.put('/quy-dinh/tham-so', data),

  addHieuXe: (data) => axiosClient.post('/quy-dinh/hieu-xe', data),
  toggleHieuXe: (id, trangThai) =>
    axiosClient.patch(`/quy-dinh/hieu-xe/${id}/trang-thai`, { trangThai }),

  addVatTu: (data) => axiosClient.post('/quy-dinh/vat-tu', data),
  updateGiaVatTu: (id, donGiaHienHanh) =>
    axiosClient.put(`/quy-dinh/vat-tu/${id}/gia`, { donGiaHienHanh }),
  toggleVatTu: (id, trangThai) =>
    axiosClient.patch(`/quy-dinh/vat-tu/${id}/trang-thai`, { trangThai }),
  nhapKho: (data) => axiosClient.post('/quy-dinh/vat-tu/nhap-kho', data),

  addTienCong: (data) => axiosClient.post('/quy-dinh/tien-cong', data),
  updateGiaTienCong: (id, donGiaTienCong) =>
    axiosClient.put(`/quy-dinh/tien-cong/${id}/gia`, { donGiaTienCong }),
  toggleTienCong: (id, trangThai) =>
    axiosClient.patch(`/quy-dinh/tien-cong/${id}/trang-thai`, { trangThai }),
};

export default quyDinhApi;
