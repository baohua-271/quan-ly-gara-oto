import axiosClient from "./axiosClient";

const quyDinhApi = {
  getAll: () => axiosClient.get("/quy-dinh"),
  updateThamSo: (data) => axiosClient.put("/quy-dinh/tham-so", data),
  addHieuXe: (data) => axiosClient.post("/quy-dinh/hieu-xe", data),
  deleteHieuXe: (id) => axiosClient.delete(`/quy-dinh/hieu-xe/${id}`),
  addVatTu: (data) => axiosClient.post("/quy-dinh/vat-tu", data),
  nhapKho: (data) => axiosClient.put("/quy-dinh/vat-tu/nhap-kho", data),
  addTienCong: (data) => axiosClient.post("/quy-dinh/tien-cong", data),
};

export default quyDinhApi;
