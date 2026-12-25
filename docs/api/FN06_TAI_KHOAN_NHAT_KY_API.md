# API · Đăng nhập, FN-06, tài khoản, nhật ký

Tiền tố `/api/v1`. Kết quả đúng: `{ success: true, data, message }`; lỗi: `{ success: false, errorCode, message }`.

| Method | Đường dẫn | Vai trò | Việc |
| - | - | - | - |
| POST | `/auth/login` | Mọi người | Đặt cookie phiên 8 giờ, trả họ tên và vai trò |
| POST | `/auth/logout` | Mọi người | Xóa cookie phiên |
| GET | `/quy-dinh` | Cả bốn vai trò | Tham số, ba danh mục, 20 phiếu nhập gần nhất |
| PUT | `/quy-dinh/tham-so` | QuanLy | `tenThamSo`, `giaTri`, `phienBan` đang xem |
| POST, PATCH | `/quy-dinh/hieu-xe`, `/quy-dinh/hieu-xe/:id` | QuanLy | Thêm; đổi tên, trạng thái |
| POST, PATCH | `/quy-dinh/vat-tu`, `/quy-dinh/vat-tu/:id` | QuanLy | Thêm; đổi tên, đơn vị, giá, trạng thái |
| POST, PATCH | `/quy-dinh/tien-cong`, `/quy-dinh/tien-cong/:id` | QuanLy | Thêm; đổi tên, giá, trạng thái |
| POST | `/quy-dinh/vat-tu/nhap-kho` | QuanLy | Ghi phiếu nhập, cộng tồn; cần `khoaYeuCau` (UUID) |
| GET, POST | `/tai-khoan` | QuanLy | Danh sách; thêm tài khoản |
| PATCH | `/tai-khoan/:id` | QuanLy | Đổi họ tên, vai trò, khóa hoặc mở khóa |
| PUT | `/tai-khoan/:id/mat-khau` | QuanLy | Đặt lại mật khẩu |
| GET | `/nhat-ky?trang=&ngay=&tenDangNhap=&ketQua=` | QuanLy | Nhật ký, 20 dòng mỗi trang |

PATCH chỉ đổi các trường gửi lên. Mã lỗi riêng: `PHIEN_BAN_DA_THAY_DOI` (409, tham số vừa bị người khác đổi), `TEN_DA_TON_TAI`, `NGAY_NHAP_TRUOC_MOC`, `NGAY_TRONG_TUONG_LAI`, `KHONG_TU_KHOA` (400), `KHONG_TIM_THAY` (404).

Đăng nhập sai 5 lần từ cùng một máy: `TAM_CHAN_DANG_NHAP` (429) trong 15 phút.
