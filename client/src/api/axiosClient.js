import axios from "axios";

const axiosClient = axios.create({
  baseURL: "http://localhost:5000/api/v1",
  headers: { "Content-Type": "application/json" },
});

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) =>
    Promise.reject(error.response?.data || { message: "Lỗi kết nối Server!" }),
);

export default axiosClient;
