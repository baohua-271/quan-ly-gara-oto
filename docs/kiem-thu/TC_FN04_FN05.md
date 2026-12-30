# CV-17 · Bộ test case FN-04 & FN-05 (phần Phạm Võ Khánh Hà)

Liên kết RTM (Spec 11.1): **FN-04** → FR-006, 007, 012, 013 · BR-005, 009 · NFR-004, 006 · TC-06, 12, 13.
**FN-05** → FR-008, 009 · BR-006, 009 · NFR-002, 009 · TC-07, 08.

Có hai lớp kiểm thử:

1. **Tự động (Control)** – `server/tests/*.test.js`, giả lập tầng repository, chạy `cd server && npm test`.
2. **Thủ công trên CSDL thật (E2E)** – chạy sau `01_init_schema.sql` + `02_seed_data.sql` + `03_bang_ky_thuat.sql`, tài khoản mật khẩu `123456`.

Cột **Kết quả** ghi `Đạt`/`Không đạt` + ngày chạy. Kết quả tự động là lần chạy 24/12/2026 (24/24 đạt). Kết quả E2E là lần chạy 25/12/2026 (20/20 đạt) trên SQL Server 2022 (16.0.4335.5, Developer, Linux), **do AI (Claude Code) chạy** bằng Chromium tự động trên CSDL vừa khởi tạo lại. Khánh Hà chưa tự chạy lại.

Lần chạy đầu cùng ngày đạt 19/20: E2E-04-01 hỏng do kịch bản test đọc form trước khi dữ liệu tải xong, không phải lỗi ứng dụng. Đã sửa điều kiện chờ rồi chạy lại đủ 20 ca.

Khi xem ảnh chụp, phát hiện thêm một lỗi giao diện: ô "Số tiền thu" quá hẹp nên `300.000` hiện thành `300.00`. Đã cho ô này chiếm cả hàng, thêm kiểm tra không bị cắt chữ vào kịch bản E2E-04-05 và chạy lại đủ 20 ca: 20/20 đạt.

---

## 1. Kiểm thử tự động

| Mã | Tình huống | Kết quả mong đợi | Liên kết | Kết quả |
| - | - | - | - | - |
| TC-FN04-01 | Nợ 500.000, thu 350.000 | Chấp nhận, nợ còn 150.000 | TC-06, BR-005 | Đạt |
| TC-FN04-02 | Thu đúng bằng nợ | Nợ về 0 | TC-06 | Đạt |
| TC-FN04-03 | Thu vượt 1 đồng | Từ chối, nợ giữ nguyên, không tạo phiếu | TC-06, BR-005 | Đạt |
| TC-FN04-04 | Thu 0 / số âm | Từ chối | BR-005 | Đạt |
| TC-FN04-05 | Nợ 0, thu 1 đồng | Từ chối `XE_KHONG_CON_NO` | BR-005 | Đạt |
| TC-FN04-06 | Hai quầy 350.000 rồi 200.000 trên nợ 500.000 | Khoản sau bị từ chối, trả nợ mới 150.000 | TC-12, NFR-006 | Đạt |
| TC-FN04-07 | Ngày thu trước ngày chốt nợ / ở tương lai | Từ chối | FR-006 | Đạt |
| TC-FN04-08 | Gửi lại cùng khóa, cùng nội dung | Trả phiếu cũ, không trừ nợ lần 2 | FR-012, TC-13 | Đạt |
| TC-FN04-09 | Dùng lại khóa, đổi nội dung | Từ chối `KHOA_YEU_CAU_DA_DUNG` | FR-012 | Đạt |
| TC-FN04-10 | Lỗi ở bước ghi cuối (giả deadlock) | ROLLBACK: không phiếu, nợ giữ nguyên | NFR-004, FR-013 | Đạt |
| TC-FN04-11 | Đổi tên chủ xe sau khi thu | Phiếu giữ tên lúc thu | BR-009 | Đạt |
| TC-FN04-12 | Thu thành công + bị từ chối | Nhật ký `ThanhCong`, `TuChoi`, có nợ trước/sau | Spec 8.3 | Đạt |
| TC-FN04-13 | Số tiền lẻ/chữ, email sai, khóa sai, ngày 30/02 | Controller từ chối đúng mã, ghi nhật ký | FR-007 | Đạt |
| TC-FN04-14 | Tạo mới rồi gửi lặp qua controller | 201 rồi 200 (`isGuiLap`) | FR-012 | Đạt |
| TC-FN04-15 | Xe không tồn tại | 404, không tạo phiếu | FR-006 | Đạt (30/12/2026) |
| TC-FN04-16 | Không cập nhật được công nợ | 409, phiếu đã thêm bị hoàn tác | NFR-004, FR-013 | Đạt (30/12/2026) |
| TC-FN04-17 | Lỗi SQL 2601, 2627, 547 | Mã lỗi rõ ràng, hoàn tác | NFR-004 | Đạt (30/12/2026) |
| TC-FN04-18 | Xem phiếu thu hoặc xe không tồn tại | 404 | FR-006 | Đạt (30/12/2026) |
| TC-FN05-01 | Kỳ 11/2026, 12/2025 | [01/11, 01/12); tháng 12 sang 01/01 năm sau | FR-008 | Đạt |
| TC-FN05-02 | Kỳ tương lai, tháng 0/13, năm 1999 | Từ chối | FR-008 | Đạt |
| TC-FN05-03 | Toyota 400.000 + Ford 600.000 | 40,00% / 60,00%, tổng 1.000.000, 2 lượt | TC-07, BR-006 | Đạt |
| TC-FN05-04 | Tháng không có phiếu | Tổng 0, tỷ lệ 0,00% | TC-07 | Đạt |
| TC-FN05-05 | Ba hiệu bằng nhau | 33,34 + 33,33 + 33,33 = 100,00% | TC-07 | Đạt |
| TC-FN05-06 | Mốc 10, T10 +4 −2, T11 +5 −2 | 12 / +3 / 15 | TC-08 | Đạt |
| TC-FN05-07 | Không phát sinh | Tồn cuối = tồn đầu | TC-08 | Đạt |
| TC-FN05-08 | Nhập 2, xuất 5 | −3, tồn cuối 9 | TC-08 | Đạt |
| TC-FN05-09 | Mốc chốt sau kỳ | Báo thiếu dữ liệu, số liệu `null` | TC-08 | Đạt |
| TC-FN05-10 | Mốc chốt giữa kỳ | Tồn đầu = tồn mở đầu tại mốc | TC-08 | Đạt |

## 2. Kiểm thử thủ công trên CSDL thật (E2E)

Dữ liệu mẫu ban đầu: xe `51A-123.45` (chị Lan) nợ 150.000; xe `51H-678.90` nợ 600.000.

### 2.1. FN-04

| Mã | Bước thực hiện | Kết quả mong đợi | Kết quả |
| - | - | - | - |
| E2E-04-01 | Đăng nhập `thungan1` → menu "4. Lập phiếu thu tiền" → tìm `51a 123 45` | Tìm thấy 51A-123.45, nợ 150.000, BM4 hiển thị tên, biển số, điện thoại, email | Đạt |
| E2E-04-02 | Nhập 150.001 → Lưu | Giao diện chặn "không được vượt số nợ" | Đạt ([ảnh](anh/E2E-04-02_chan-vuot-no.png)) |
| E2E-04-03 | Bấm "Thu đủ" → Lưu | Phiếu mới: nợ trước 150.000, thu 150.000, nợ sau 0, người thu = Hứa Gia Bảo; nút lưu bị khóa | Đạt ([ảnh](anh/E2E-04-03_phieu-thu.png)) |
| E2E-04-04 | SSMS: `SELECT TienNo FROM HO_SO_XE WHERE MaXe=1`; xem `NHAT_KY_KIEM_TOAN`, `YEU_CAU_GHI_SO` | TienNo = 0; 1 dòng nhật ký `ThanhCong`; 1 dòng yêu cầu | Đạt (truy vấn bằng script thay SSMS) |
| E2E-04-05 | Hai trình duyệt cùng mở xe `51H-678.90` (nợ 600.000). Tab 1 thu 400.000, tab 2 (chưa tải lại) thu 300.000 | Tab 1 thành công; tab 2 báo vượt nợ 200.000 và tự cập nhật số nợ | Đạt ([ảnh](anh/E2E-04-05_hai-quay.png)) |
| E2E-04-06 | Tắt server ngay sau khi bấm Lưu (hoặc chặn mạng ở DevTools), bật lại, bấm Lưu với nội dung cũ | Hiện "Phiếu thu này đã được ghi sổ trước đó"; chỉ có 1 phiếu, nợ chỉ trừ 1 lần | Đạt (mô phỏng: server đã ghi sổ, trình duyệt bị cắt phản hồi) |
| E2E-04-07 | Bấm "Xem" ở lịch sử → "In phiếu" | Hiển thị lại phiếu từ dữ liệu đã lưu | Đạt (kiểm tra lệnh in được gọi, chưa in ra giấy) |
| E2E-04-08 | Đăng nhập `admin` → FN-04 | Xem được, mọi ô nhập và nút lưu bị khóa | Đạt |
| E2E-04-09 | Postman `POST /phieu-thu-tien` bằng token `admin` / `kythuat1` | 403 | Đạt (gọi API bằng script thay Postman, thử thêm `tiepnhan1`) |
| E2E-04-10 | Gây lỗi thật ở bước ghi `YEU_CAU_GHI_SO` bằng trigger tạm | ROLLBACK toàn bộ: nợ, phiếu, yêu cầu, nhật ký thành công không đổi | Đạt |
| E2E-04-11 | 10 yêu cầu đồng thời, mỗi yêu cầu 30.000, trên nợ 150.000 | 5 thành công, 5 bị từ chối, nợ về 0, không âm | Đạt |
| E2E-04-12 | 5 yêu cầu đồng thời cùng khóa, cùng nội dung | 1 phiếu, nợ trừ 1 lần; 1 lần trả 201, 4 lần trả 200 | Đạt |

### 2.2. FN-05

| Mã | Bước thực hiện | Kết quả mong đợi | Kết quả |
| - | - | - | - |
| E2E-05-01 | `admin` → "5. Báo cáo tháng" → 11/2026 → BM5.1 | Toyota 1 lượt 400.000 (40,00%), Ford 1 lượt 600.000 (60,00%), tổng 1.000.000 | Đạt ([ảnh](anh/E2E-05-01_BM51.png)) |
| E2E-05-02 | Chọn 09/2026 → BM5.1 | Không có phiếu: thông báo, tổng 0, 0,00% | Đạt |
| E2E-05-03 | 11/2026 → BM5.2 | Bugi: tồn đầu 12, phát sinh +3 (nhập 5, xuất 2), tồn cuối 15 | Đạt ([ảnh](anh/E2E-05-03_BM52.png)) |
| E2E-05-04 | Chọn tháng sau tháng hiện tại | Báo "kỳ trong tương lai" | Đạt (chọn 01/2027: ô Năm chặn ở giao diện, API trả `KY_BAO_CAO_TUONG_LAI`) |
| E2E-05-05 | Sau E2E-04-03 (thu tiền), lập lại BM5.1 tháng hiện tại | Doanh số không thay đổi vì thu tiền (doanh số ≠ thực thu) | Đạt |
| E2E-05-06 | `thungan1` gõ `/bao-cao` / gọi API | Giao diện báo không có quyền; API 403 | Đạt |
| E2E-05-07 | Thêm vật tư mới ở FN-06 với ngày chốt hôm nay, lập BM5.2 tháng trước | Dòng vật tư đó hiện "Thiếu dữ liệu tồn đầu kỳ" | Đạt ([ảnh](anh/E2E-05-07_thieu-moc.png); thêm vật tư qua API FN-06) |
| E2E-05-08 | Lập BM5.1 khi một giao dịch khác đang sửa phiếu nhưng chưa COMMIT | Không chờ khóa, không đọc dữ liệu chưa COMMIT | Đạt |

**Ghi chú dữ liệu mẫu:** `01_init_schema.sql` thiếu chứng từ xuất 2 bugi trong tháng 10 nên tồn theo chứng từ (17) lệch `SoLuongTon` (15). `02_seed_data.sql` đã bổ sung phiếu sửa và phiếu thu ngày 20/10/2026, hai số nay khớp nhau. Sau thay đổi này, E2E-05-02 chuyển sang tháng 09/2026, E2E-05-03 đổi số mong đợi và đã chạy lại đủ 20 ca ngày 25/12/2026: 20/20 đạt.
