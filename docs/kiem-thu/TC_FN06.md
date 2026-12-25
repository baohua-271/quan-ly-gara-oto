# CV-17 · Test case FN-06 và đăng nhập (gọi API trên SQL Server thật)

Do AI (Claude Code) chạy ngày 25/12/2026. Kết quả 12/12 đạt **sau khi sửa lỗi**; cột cuối ghi hành vi trước khi sửa.

| Mã | Tình huống | Kết quả mong đợi | Kết quả | Trước khi sửa |
| - | - | - | - | - |
| E2E-06-01 | Nhập kho 5 bugi | Thêm 1 phiếu nhập, tồn +5, giá bán không đổi | Đạt | Đạt |
| E2E-06-02 | Ngày nhập trước ngày chốt tồn | Từ chối, không ghi | Đạt | Đạt |
| E2E-06-03 | Số lượng nhập 0 | Từ chối | Đạt | Đạt |
| E2E-06-04 | Nhân viên kỹ thuật gọi API nhập kho | 403 | Đạt | Đạt |
| E2E-06-05 | Vật tư không tồn tại | 404 | Đạt | Đạt |
| E2E-06-06 | 10 yêu cầu nhập đồng thời, mỗi yêu cầu 1 chiếc | 10 phiếu, tồn +10 | Đạt | Đạt |
| E2E-06-07 | Số lượng nhập 1,5 | Từ chối | Đạt | Lỗi: vẫn ghi, tự cắt còn 1 |
| E2E-06-08 | Ngày nhập ở năm 2099 | Từ chối | Đạt | Lỗi: vẫn ghi phiếu |
| E2E-06-09 | Đơn giá là chữ hoặc số lẻ | 400 | Đạt | Lỗi: 500, lộ tên bảng và cột |
| E2E-06-10 | Thêm hiệu xe trùng tên | Từ chối | Đạt | Đạt |
| E2E-06-11 | Giới hạn xe mỗi ngày bằng −1 | Từ chối | Đạt | Đạt |
| E2E-06-12 | Đăng nhập thiếu mật khẩu | 400 | Đạt | Lỗi: 500 |

**Còn tồn tại:** đổi trạng thái một mã không có vẫn báo thành công; nhập kho chưa chống gửi lặp; đăng nhập sai nhiều lần chưa bị khóa tạm.
