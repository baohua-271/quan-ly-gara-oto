# CV-17 · Bộ test case FN-01, FN-02, FN-03 và luồng chung

Liên kết RTM (Spec 11.1): **FN-01** → TC-01, 02, 11 · **FN-02** → TC-03, 04, 13, 14 · **FN-03** → TC-05.

Kết quả là lần chạy 25/12/2026 **do AI (Claude Code) chạy**: tự động 9/9 đạt; trên SQL Server 2022 thật bằng Chromium tự động 25/25 đạt.

## 1. Kiểm thử tự động (`cd server && npm test`)

| Mã | Tình huống | Kết quả |
| - | - | - |
| TC-FN01-01 | Một biển số gõ nhiều kiểu → cùng một dạng lưu `51A-123.45` | Đạt |
| TC-FN01-02 | Trần 30: xe thứ 30 được nhận, thứ 31 bị từ chối | Đạt |
| TC-FN01-03 | Hạ trần dưới số đã nhận → không nhận thêm | Đạt |
| TC-FN01-04 | Cùng xe cùng ngày bị chặn dù còn chỗ | Đạt |
| TC-FN02-01 | 2 bugi + công 60.000 và dòng chỉ công 100.000 → tổng 400.000 | Đạt |
| TC-FN02-02 | Hai dòng cần 2 và 3 cùng mã, kho có 4 → chặn | Đạt |
| TC-FN02-03 | Gom vật tư theo mã tăng dần để khóa đúng thứ tự | Đạt |
| TC-FN02-04 | Vật tư ngừng dùng, ngày sửa trước ngày chốt tồn → từ chối | Đạt |
| TC-FN02-05 | Giá vật tư hoặc tiền công đã đổi → yêu cầu xác nhận lại | Đạt |
| TC-FN02-06 | Trạng thái lượt: chưa có phiếu, có phiếu, đã xác nhận | Đạt |

Ca FN-03 thêm ngày 30/12/2026, do AI (Claude Code) chạy:

| Mã | Tình huống | Kết quả |
| - | - | - |
| TC-FN03-01 | Không có xe khớp → danh sách rỗng, 0 trang | Đạt |
| TC-FN03-02 | Đúng 20 xe → 1 trang, STT 1 đến 20 | Đạt |
| TC-FN03-03 | 21 xe → 2 trang, dòng đầu trang 2 có STT 21 | Đạt |
| TC-FN03-04 | Đủ cột BM3, tiền nợ là số | Đạt |
| TC-FN03-05 | Nhiều tiêu chí → chuyển đủ xuống tầng dữ liệu | Đạt |
| TC-FN03-06 | Bỏ trống tiêu chí → không lọc, luôn 20 dòng | Đạt |
| TC-FN03-07 | Đầu vào sai → lỗi 400, không đọc CSDL | Đạt |

## 2. Trên SQL Server thật (E2E)

| Mã | Tình huống và kết quả mong đợi | Kết quả |
| - | - | - |
| E2E-01-01 | Xe mới gõ `60a 678 90` → tạo hồ sơ `60A-678.90`, nợ 0, có nhật ký | Đạt ([ảnh](anh/E2E-01-01_xe-moi.png)) |
| E2E-01-02 | Nhận lại cùng xe trong ngày → bị chặn, không ghi thêm | Đạt ([ảnh](anh/E2E-01-02_trung-ngay.png)) |
| E2E-01-03 | Xe cũ vào ngày khác → điền sẵn hồ sơ, giữ nợ, chỉ thêm lượt | Đạt |
| E2E-01-04 | Còn 1 chỗ, 6 yêu cầu đồng thời → 1 thành công, không để lại hồ sơ thừa | Đạt |
| E2E-01-05 | Hạ trần xuống 1 → giữ lượt cũ, chặn lượt mới; đổi trần có nhật ký | Đạt |
| E2E-01-06 | Gửi lặp cùng khóa → 1 lượt; đổi nội dung với khóa cũ → từ chối | Đạt |
| E2E-01-07 | Ngày tương lai, biển số, điện thoại, email, tên, hiệu xe, khóa sai → đúng mã lỗi | Đạt |
| E2E-01-08 | Quản lý chỉ xem; kỹ thuật, thu ngân nhận 403 | Đạt |
| E2E-02-01 | Phiếu 2 dòng tổng 400.000 → nợ +400.000, tồn bugi −2 | Đạt ([ảnh](anh/E2E-02-01_phieu-da-luu.png)) |
| E2E-02-02 | Hai dòng cùng vật tư vượt tồn → chặn cả phiếu | Đạt ([ảnh](anh/E2E-02-02_thieu-kho.png)) |
| E2E-02-03 | Giá đổi trong lúc nhập → từ chối, hiện giá mới, lưu lại thì dùng giá mới | Đạt |
| E2E-02-04 | Phiếu cũ giữ giá 120.000 sau khi giá đổi; một lượt có hai phiếu | Đạt |
| E2E-02-05 | Phiếu rỗng, ngày sai, số lượng 0 hoặc âm, thiếu tiền công, sai lượt → từ chối | Đạt |
| E2E-02-06 | Kho còn 3, 8 yêu cầu đồng thời → 3 thành công, nợ và tồn khớp | Đạt |
| E2E-02-07 | Gây lỗi ở bước trừ kho → ROLLBACK toàn bộ, có nhật ký lỗi | Đạt |
| E2E-02-08 | Gửi lặp cùng khóa → 1 phiếu, trừ kho 1 lần | Đạt |
| E2E-02-09 | Quản lý chỉ xem; vai trò khác nhận 403 | Đạt |
| E2E-02-10 | Chờ sửa → Đang sửa → Hoàn tất trên giao diện; có nhật ký; bấm hủy thì không đổi | Đạt |
| E2E-02-11 | Từ chối: chưa có phiếu, xác nhận lần hai, lập phiếu sau hoàn tất, sai vai trò | Đạt |
| E2E-02-12 | Gửi lặp phiếu cũ sau khi hoàn tất vẫn trả kết quả cũ | Đạt |
| E2E-02-13 | Hoàn tất và lập phiếu cùng lúc: không có phiếu nào ghi sau hoàn tất | Đạt |
| E2E-03-01 | Toyota + tên có "Lan" → không lẫn xe Ford của chị Lan | Đạt ([ảnh](anh/E2E-03-01_loc-and.png)) |
| E2E-03-02 | 21 kết quả → trang đầu 20 dòng, trang sau 1 dòng, STT 21; client không đổi được cỡ trang | Đạt ([ảnh](anh/E2E-03-02_phan-trang.png)) |
| E2E-03-03 | Không có xe khớp → báo không tìm thấy; xe hết nợ hiện 0; `%`, `_` không phải ký tự đại diện | Đạt |
| E2E-03-04 | Lỗi đọc dữ liệu → báo lỗi, không hiện nợ bằng 0 | Đạt |
| E2E-03-05 | Bốn vai trò đều xem được; chưa đăng nhập nhận 401 | Đạt |
| E2E-LC-01 | Tiếp nhận → sửa 330.000 → tra cứu → thu 230.000 → BM5.1 tăng đúng 330.000 | Đạt ([ảnh](anh/E2E-LC-01_bao-cao.png)) |
| E2E-LC-02 | Sau mọi ca: nợ, tồn, tổng phiếu đều bằng số tính lại từ chứng từ | Đạt |
| E2E-UI-01 | Không có lỗi JavaScript trên màn hình của bốn vai trò | Đạt |

E2E-LC-02 không xét nợ của `51H-678.90` và tồn của vật tư mã 2, vì hai số này bị kịch bản test chủ động sửa thẳng trong CSDL.

## 3. Hiệu năng tra cứu (Spec 6.4: ít nhất 95% trong 3 giây)

Dữ liệu 10.029 hồ sơ xe, 100.010 phiếu sửa; 5 người dùng đồng thời, 1.000 lượt gọi API với 5 kiểu lọc. Kết quả: trung vị 77 ms, 95% trong 157 ms, chậm nhất 418 ms, không lỗi. Đo trên một máy ảo, client và server cùng máy nên chưa tính độ trễ mạng.
