# Nhật ký AI

**Người dùng AI:** Phạm Võ Khánh Hà · **Công cụ:** Claude Code (CLI), Claude Opus 5.5 và 5.6

## Phạm vi sử dụng AI

| Đợt | Phần việc AI hỗ trợ |
| - | - |
| 24–25/12/2026 | Viết mã và kiểm thử FN-01 đến FN-05; đồng bộ FN-06, đăng nhập theo đặc tả |
| 28/12/2026 | Script 06, 07, ma trận truy vết, hướng dẫn cài đặt |
| 30/12/2026 | Bổ sung kiểm thử FN-03 và các nhánh lỗi FN-04 |

File này ghi chi tiết đợt 30/12/2026. Hai prompt dưới đây do Claude Code soạn theo yêu cầu của Khánh Hà và chạy trong ngày đó, sau khi phần mã đã xong. Prompt của các đợt trước ngắn hơn, nằm trong lịch sử Git (thư mục `docs/nhat-ky-ai` tại commit `2ed0643`).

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

## 2. Kết quả AI đề xuất

Commit `e487680`: 7 ca mới trong `server/tests/traCuu.test.js`, 4 ca mới trong `server/tests/thuTien.test.js`. Không sửa mã nghiệp vụ.

| Nhánh lỗi FN-04 | Ca đã có | Ca bổ sung |
| - | - | - |
| `SO_TIEN_THU_KHONG_HOP_LE`, `XE_KHONG_CON_NO`, `SO_TIEN_THU_VUOT_CONG_NO` | TC-FN04-03 đến 06 | |
| `NGAY_THU_TRUOC_NGAY_CHOT_NO`, `NGAY_THU_TRONG_TUONG_LAI` | TC-FN04-07 | |
| `KHOA_YEU_CAU_DA_DUNG` | TC-FN04-09 | |
| `GIAO_DICH_XUNG_DOT` | TC-FN04-10 (lỗi 1205) | |
| `KHONG_TIM_THAY_XE` | Chưa có | TC-FN04-15, 18 |
| `CONG_NO_DA_THAY_DOI` | Chưa có | TC-FN04-16 |
| `YEU_CAU_DANG_XU_LY`, `VI_PHAM_RANG_BUOC_DU_LIEU` | Chưa có | TC-FN04-17 |
| `KHONG_TIM_THAY_PHIEU_THU` | Chưa có | TC-FN04-18 |

## 3. Kết quả kiểm tra (AI chạy, 30/12/2026)

`npm test`: 58/58 đạt (trước đợt này là 47/47).

Cố ý làm sai mã trên bản sao, mỗi lần một chỗ, rồi chạy lại test:

| Chỗ làm sai | Ca phát hiện |
| - | - |
| FN-03: 20 dòng mỗi trang thành 10 | TC-FN03-02, 03, 06 |
| FN-03: số thứ tự lệch 1 | TC-FN03-02, 03, 04 |
| FN-03: làm tròn xuống số trang | TC-FN03-03 |
| FN-04: bỏ kiểm tra cập nhật công nợ | TC-FN04-16 |
| FN-04: bỏ nhận diện lỗi trùng khóa | TC-FN04-17 |
| FN-04: bỏ nhận diện lỗi vi phạm ràng buộc | TC-FN04-17 |

Với ba chỗ làm sai của FN-04, 14 ca cũ vẫn đạt hết, tức là trước đợt này các chỗ đó chưa được kiểm thử tự động.

## 4. Đánh giá

- Đợt này không tìm ra lỗi mới trong mã nghiệp vụ, chỉ bù ca kiểm thử còn thiếu.
- Prompt có tiêu chí nghiệm thu rõ thì dễ đối chiếu kết quả hơn các câu lệnh ngắn ở những đợt trước.
- Giới hạn: test dùng repository giả nên không kiểm chứng câu SQL và khóa thật. Nhánh `ETIMEOUT` chưa có ca riêng.

## 5. Phê duyệt của nhóm

| Phần | Người review | Quyết định | Ngày |
| - | - | - | - |
| Kiểm thử FN-03, FN-04 | | Chưa duyệt | |
