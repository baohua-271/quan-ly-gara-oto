# Kết quả AI tự review mã nguồn (25/12/2026)

Người review là **Claude Code (Claude Opus 5.6)**, cũng là công cụ đã viết FN-01 đến FN-05. Đây không phải review độc lập và **không thay cho phê duyệt của thành viên**.

Prompt của Khánh Hà: "mọi thứ ổn hết chưa, có chính xác, có đủ mọi thứ cần cho báo cáo chưa" và "tự tạo đại đi, đóng vai nếu là bạn thì bạn làm như nào la đc rồi đổi theo hết đi". AI không viết thay lời khai, nhận xét hay phê duyệt của Bảo, Khang, Hưng.

| Phần mã | Nhận xét | Xử lý |
| - | - | - |
| FN-01 | Khóa tham số trước khi đếm nên không vượt trần khi ghi đồng thời. Mọi lượt tiếp nhận phải chờ nhau, chấp nhận được với 30 xe mỗi ngày | Giữ |
| FN-02 | Kiểm tồn trên tổng số lượng, khóa đúng thứ tự. Lưu từng dòng chi tiết bằng một truy vấn riêng, chậm nếu phiếu rất dài | Giữ, giới hạn 100 dòng |
| FN-03 | Tìm tên theo mẫu chứa chuỗi nên không dùng được chỉ mục; đo với 10.000 xe vẫn đạt yêu cầu | Giữ |
| FN-03 | Ô biển số coi `%`, `_` là ký tự đại diện | Đã sửa |
| FN-01, FN-02 | Yêu cầu sai định dạng bị từ chối nhưng không ghi nhật ký như FN-04 | Chưa sửa |
| FN-04 | Có luồng ghi sổ riêng, trùng nhiều với `ghiSo.service.js` viết sau | Nên gộp ở bản sau |
| FN-05 | Đọc nhất quán bằng SNAPSHOT, trả mức cô lập về mặc định sau khi đọc | Giữ |
| FN-06 | Nhận số lượng lẻ, ngày nhập tương lai; đơn giá sai kiểu gây lỗi 500 | Đã sửa |
| FN-06 | Đổi trạng thái mã không tồn tại vẫn báo thành công; nhập kho chưa chống gửi lặp | Chưa sửa |
| Đăng nhập | Thiếu mật khẩu gây lỗi 500 | Đã sửa |
| Đăng nhập | Chưa giới hạn số lần thử sai; token ở `localStorage` | Chưa sửa |
| Dùng chung | Lỗi 500 trả nguyên thông báo của CSDL cho người dùng | Đã sửa |
