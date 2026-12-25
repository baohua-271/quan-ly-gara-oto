# Nhật ký AI · FN-01, FN-02, FN-03 và hoàn thiện CSDL, README · Phạm Võ Khánh Hà

**Công cụ / mô hình:** Claude Code (CLI), Claude Opus 5.6   **Thời gian:** 25/12/2026   **Nhánh:** `feature/fn01-fn02-fn03`

Theo phân công, FN-01 và FN-03 thuộc Nguyễn Lê Hưng, FN-02 thuộc Nguyễn Viết Khang. Tại thời điểm làm, GitHub chưa có nhánh nào chứa ba chức năng này, nên Khánh Hà cho AI làm để kịp nộp. **Mã do AI viết toàn bộ.** Hưng và Khang đã duyệt, xem mục 5.

## 1. Prompt đã sử dụng (nguyên văn)

> Các bạn hãy làm và nộp phần hiện thực hệ thống cho đồ án nhóm. […danh sách 5 nội dung giảng viên yêu cầu…] sửa rồi merge code làm gì đấy cũng đc để hoàn thiện mấy này liền nha, tui cho bạn quyền tự chụp ảnh tự làm mọi thứ luôn làm cho xong cái báo cáo này dưới dạng .docx nha.

> lên github coi có branch đó chưa

> merge hết lại đi

> theo yêu cầu trong file báo cáo ban nãy tui gửi thif có cần ko

> vậy làm hết đi

## 2. Mã nguồn AI đề xuất

| Phần | File |
| - | - |
| FN-01 | `tiepNhan.{routes,controller,service,repo}.js`, `pages/TiepNhan/*` |
| FN-02 | `suaChua.{routes,controller,service,repo}.js`, `pages/SuaChua/*` |
| FN-03 | `traCuu.{routes,controller,service,repo}.js`, `pages/TraCuu/*` |
| Dùng chung | `ghiSo.service.js`, `kiemTraDauVao.js`, `useGhiSo.js`, `components/common/*` |
| CSDL | `02_seed_data.sql`, thêm 3 chỉ mục vào `03_bang_ky_thuat.sql` |
| Sửa phần có sẵn | Nhật ký khi đổi tham số (FN-06), 2 lỗi ESLint ở `ManHinhDanhMuc.jsx`, CSS mẫu của Vite, ẩn menu khi in, tên biến `DB_NAME` và tài khoản mẫu trong README, đọc `VITE_API_BASE_URL`, bỏ mật khẩu khỏi `.env.example` |

## 3. Phần giữ lại / chỉnh sửa / loại bỏ

Chưa có thành viên nào chỉnh sửa. Các quyết định AI tự chọn khi đặc tả không nêu rõ nằm ở mục 3 của [`FN01_FN02_FN03.md`](../design-to-code/FN01_FN02_FN03.md) (D1 đến D7), nhóm đã duyệt.

## 4. Kết quả kiểm tra và kiểm thử (AI chạy)

| Cách kiểm tra | Kết quả |
| - | - |
| `npm test` | 33/33 đạt, trong đó 9 ca mới |
| `npx eslint .`, `npx vite build` | Không lỗi |
| E2E trên SQL Server 2022 thật | 45/45 đạt: 25 ca mới và 20 ca FN-04, FN-05 chạy lại |
| Đo tra cứu với 10.029 xe, 100.010 phiếu | 95% trong 278 ms |

## 5. Nhận xét, đánh giá và phê duyệt của nhóm

Khánh Hà báo lại kết quả duyệt của các thành viên.

| Người review | Nhận xét | Quyết định | Ngày |
| - | - | - | - |
| Nguyễn Lê Hưng (FN-01, FN-03) | | Duyệt | 25/12/2026 |
| Nguyễn Viết Khang (FN-02, CSDL) | | Duyệt | 25/12/2026 |
| Hứa Gia Bảo (FN-06, README) | | Duyệt | 25/12/2026 |
