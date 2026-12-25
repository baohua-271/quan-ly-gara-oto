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

## Bổ sung sau đợt sửa theo Spec

Do AI (Claude Code) chạy ngày 25/12/2026 trên SQL Server 2022, ứng dụng kết nối bằng `gara_app`. Kết quả 13/13 đạt; 12 ca ở trên chạy lại vẫn đạt.

| Mã | Tình huống | Kết quả |
| - | - | - |
| E2E-PH-01 | Cookie có Secure, HttpOnly, SameSite=Strict; JavaScript và phản hồi API không có mã phiên | Đạt |
| E2E-PH-02 | Gửi mã phiên qua header bị từ chối; đăng xuất xóa cookie | Đạt |
| E2E-06-13 | Hai quản lý cùng sửa tham số, người lưu sau bị chặn và thấy giá trị mới | Đạt |
| E2E-06-14 | 8 yêu cầu đồng thời cùng phiên bản: 1 thành công, 7 bị từ chối | Đạt |
| E2E-06-15 | Thêm, sửa tên, sửa giá, ngừng dùng; nhật ký có giá trị trước và sau | Đạt |
| E2E-06-16 | 4 yêu cầu nhập kho cùng khóa: tồn cộng một lần | Đạt |
| E2E-06-17 | Nhập kho mất phản hồi, bấm lại: tồn cộng một lần | Đạt |
| E2E-NK-01 | FN-01, FN-02, FN-06 sai định dạng và thao tác trái quyền đều có nhật ký | Đạt |
| E2E-NK-02 | Lọc và phân trang nhật ký; không có API sửa, xóa | Đạt |
| E2E-TK-01 | Thêm tài khoản, đặt lại mật khẩu, khóa có hiệu lực ngay; nhật ký không chứa mật khẩu | Đạt |
| E2E-TK-02 | Không tự khóa, không trùng tên, mật khẩu từ 8 ký tự, vai trò khác nhận 403 | Đạt |
| E2E-QT-01 | `gara_app` không sửa, xóa được nhật ký và không xóa được dữ liệu | Đạt |
| E2E-UI-02 | Không có lỗi JavaScript | Đạt |

**Sao lưu, phục hồi:** máy chủ tự tạo tệp `.bak` khi khởi động lần đầu. Phục hồi ra CSDL riêng mất 2 giây, đủ 200 vật tư, 100 tiền công, 4 tài khoản, 3 phiếu sửa. Chế độ ghi đè cũng đạt.

**HTTPS:** chạy với chứng chỉ tự ký; giao diện và API trả 200 qua HTTPS, HTTP thường bị từ chối.

| Mã | Tình huống bổ sung | Kết quả |
| - | - | - |
| E2E-DN-01 | Sai 5 lần thì chặn 15 phút, kể cả gửi 20 yêu cầu cùng lúc; tài khoản khác và phiên đang mở không ảnh hưởng | Đạt |
| E2E-QT-02 | Đường dẫn sai về trang chính; API sai và JSON hỏng có thông báo rõ | Đạt |
| E2E-UI-03 | Không có lỗi JavaScript | Đạt |
