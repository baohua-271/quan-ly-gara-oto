# Nhật ký AI · Đợt kiểm chứng 30/12/2026 · Phạm Võ Khánh Hà

**Công cụ / mô hình:** Claude Code (CLI), Claude Opus 5.6

Đợt này làm sau khi phần mã đã xong, để bù chỗ còn hở về kiểm thử. Hai prompt dưới đây do Claude Code soạn theo yêu cầu của Khánh Hà rồi được chạy trong cùng ngày. Đây không phải prompt đã dùng để viết FN-01 đến FN-06; prompt của các đợt đó nằm ở các file nhật ký khác trong thư mục này.

## 1. Prompt đã sử dụng

### Prompt KC-01 · Kiểm thử đơn vị cho FN-03

```text
[VAI TRÒ]
Bạn là kỹ sư kiểm thử của dự án Node.js/Express, làm việc độc lập với người viết mã.

[BỐI CẢNH]
FN-03 (tra cứu xe, BM3) chưa có kiểm thử tự động, xem mục 3 của MA_TRAN_TRUY_VET.md.

[ĐẦU VÀO]
- Yêu cầu: các tiêu chí ghép bằng AND; kết quả phân trang 20 dòng; BM3 có 5 cột gồm
  STT, biển số, hiệu xe, chủ xe, tiền nợ; chức năng chỉ đọc dữ liệu.
- Mã: traCuu.controller.js, traCuu.service.js.
- Mẫu viết test: server/tests/giaLap.js, thuTien.test.js.

[NHIỆM VỤ]
Viết server/tests/traCuu.test.js bằng phân lớp tương đương và giá trị biên.

[RÀNG BUỘC]
- Dùng node:test, giả lập repository, không kết nối SQL Server.
- Kết quả mong đợi lấy từ yêu cầu ở trên, không chép từ mã.
- Không sửa mã nghiệp vụ. Thấy mã khác yêu cầu thì báo lại.

[ĐẦU RA]
Mã ca TC-FN03-xx, tên ca tiếng Việt nêu dữ liệu và kết quả mong đợi.

[NGHIỆM THU]
1. Có ca cho 0, 20 và 21 kết quả.
2. Có ca đầu vào sai bị từ chối trước khi đọc CSDL.
3. Toàn bộ npm test đạt.
4. Cố ý làm sai mã trên một bản sao thì phải có ca hỏng.
```

### Prompt KC-02 · Tìm nhánh lỗi FN-04 chưa được kiểm thử

```text
[VAI TRÒ]
Bạn là người rà soát mã, ưu tiên tính đúng đắn của công nợ.

[ĐẦU VÀO]
- Quy tắc: 0 < tiền thu ≤ nợ hiện tại; phiếu, công nợ và nhật ký cùng thành công
  hoặc cùng hoàn tác; gửi lặp không trừ nợ hai lần.
- Mã: thuTien.service.js. Kiểm thử hiện có: thuTien.test.js (TC-FN04-01 đến 14).

[NHIỆM VỤ]
1. Liệt kê các nhánh trả lỗi trong service và ca kiểm thử tương ứng.
2. Với nhánh chưa có ca nào, viết thêm ca từ TC-FN04-15.

[RÀNG BUỘC]
- Không sửa mã nghiệp vụ và các ca đang có.
- Mỗi ca lỗi phải kiểm tra cả mã lỗi lẫn dữ liệu sau lỗi: nợ và số phiếu giữ nguyên.
- Không kết luận về khóa thật của SQL Server, vì test dùng repository giả.

[ĐẦU RA]
Bảng nhánh lỗi – ca kiểm thử, và các ca mới trong thuTien.test.js.

[NGHIỆM THU]
Mọi mã lỗi trong thuTien.service.js có ít nhất một ca; toàn bộ npm test đạt.
```
