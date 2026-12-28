# Hệ thống Quản lý Gara Ô tô (Car Garage Management System)

Ứng dụng Web hỗ trợ số hóa quy trình vận hành tại gara ô tô: từ tiếp nhận bảo trì xe, lập phiếu sửa chữa, quản lý tồn kho vật tư, tra cứu công nợ, thu tiền đến xuất báo cáo doanh thu định kỳ và tùy chỉnh quy định gara.

---

## Công nghệ sử dụng (Tech Stack)

* **Frontend:** ReactJS (Vite), Bootstrap 5, Axios, React Router DOM
* **Backend:** Node.js, Express.js (Kiến trúc 3-Layer), JSON Web Token (JWT), `bcryptjs`
* **Cơ sở dữ liệu:** Microsoft SQL Server 2022
* **Công cụ & Quản lý:** VS Code, SSMS, Postman, Git / GitHub

---

## Cấu trúc dự án

```text
quan-ly-gara-oto/
├── database/          # Script tạo bảng (01), dữ liệu mẫu (02), bảng kỹ thuật (03), tài khoản CSDL (04), phục hồi (05), ràng buộc bổ sung (06), đối soát (07)
├── server/            # Mã nguồn Backend (Node.js + Express theo mô hình 3-Layer)
├── client/            # Mã nguồn Frontend (ReactJS + Vite + Bootstrap 5)
├── docs/              # API, hướng dẫn sử dụng, kiểm thử, design-to-code, nhật ký AI, truy vết
├── CODE_GUIDELINE.md  # Quy ước đặt tên, định dạng code và quy trình Git của nhóm
└── README.md          # Tài liệu hướng dẫn cài đặt & chạy dự án
```

---

## Hướng dẫn cài đặt và chạy dự án (Local Setup)

### Cần cài trước

| Phần mềm | Ghi chú |
| :--- | :--- |
| **Node.js** 22.18 trở lên (dòng 22) hoặc 24 trở lên | Kiểm tra bằng `node -v`. Node 20 không dùng được vì thư viện kết nối SQL Server cần Node 22 |
| **SQL Server 2022** bản Developer hoặc Express | Cài kèm **SSMS** để chạy script |
| **Git** | |
| Chrome, Edge hoặc Firefox | |

### Bước 1: Tải mã nguồn về máy
```bash
git clone https://github.com/baohua-271/quan-ly-gara-oto.git
cd quan-ly-gara-oto
```

### Bước 2: Cho phép ứng dụng kết nối SQL Server
Chỉ làm một lần trên mỗi máy. Bản Express mặc định tắt TCP/IP nên bỏ qua bước này thì backend không kết nối được.

1. Mở **SQL Server Configuration Manager** → *SQL Server Network Configuration* → *Protocols for MSSQLSERVER* (hoặc *SQLEXPRESS*) → bật **TCP/IP**.
2. Nếu tên máy chủ có dạng `localhost\SQLEXPRESS`: vào *SQL Server Services*, mở **SQL Server Browser**, đặt *Start Mode* là *Automatic* rồi *Start*.
3. Mở SSMS và kết nối bằng *Windows Authentication*. Nếu báo lỗi chứng chỉ thì chọn *Trust server certificate*.
4. Chuột phải tên máy chủ → *Properties* → *Security* → chọn **SQL Server and Windows Authentication mode**.
5. **Khởi động lại dịch vụ SQL Server** để các thay đổi có hiệu lực.

### Bước 3: Tạo cơ sở dữ liệu
Trong SSMS, mở từng file trong thư mục `database/` và nhấn **Execute (F5)**, **đúng thứ tự** sau:

| Thứ tự | File | Tác dụng |
| :-: | :--- | :--- |
| 1 | `01_init_schema.sql` | Tạo CSDL `QuanLyGaraOto`, 10 bảng nghiệp vụ, bảng tài khoản và dữ liệu ví dụ. **Xóa CSDL `QuanLyGaraOto` cũ nếu có** |
| 2 | `02_seed_data.sql` | Nâng danh mục lên 10 hiệu xe, 200 vật tư, 100 loại tiền công; thêm chứng từ mẫu tháng 10 |
| 3 | `03_bang_ky_thuat.sql` | Tạo bảng chống gửi lặp, nhật ký kiểm toán, hoàn tất lượt sửa; thêm chỉ mục, bật snapshot cho báo cáo |
| 4 | `04_tai_khoan_ung_dung.sql` | Tạo tài khoản `gara_app` cho ứng dụng kết nối, không có quyền xóa dữ liệu và sửa nhật ký |
| 5 | `06_bo_sung_rang_buoc.sql` | Thêm chỉ mục cho FN-02 và ràng buộc chặn chuỗi rỗng. Trả về 17 ràng buộc, 1 chỉ mục |

Kiểm tra: chạy `07_doi_soat.sql` (chỉ đọc). Không trả về dòng nào là đúng.

**Không** chạy `05_phuc_hoi.sql` lúc cài đặt, file này chỉ dùng khi phục hồi từ bản sao lưu. Máy đã cài bản cũ chỉ cần chạy lại 03, 04 rồi 06, dữ liệu đang có được giữ nguyên.

### Bước 4: Chạy Backend
Từ thư mục gốc của dự án:
```bash
cd server
npm ci
cp .env.example .env
```
`npm ci` cài đúng phiên bản trong `package-lock.json`. Nếu dùng Command Prompt (cmd) trên Windows, thay lệnh cuối bằng `copy .env.example .env`.

Mở `server/.env` và sửa `DB_SERVER` cho khớp ô *Server name* trong SSMS:

| Bản SQL Server | Giá trị |
| :--- | :--- |
| Express (mặc định trong file mẫu) | `DB_SERVER=localhost\SQLEXPRESS` |
| Developer, cài mặc định | `DB_SERVER=localhost` |

Các dòng còn lại dùng được ngay khi chạy thử trên một máy. `DB_PASSWORD` phải trùng mật khẩu trong script 04. Giữ `PORT=5000`, vì giao diện chuyển `/api` về cổng này (`client/vite.config.js`).

```bash
npm run dev
```
Chạy đúng thì cửa sổ hiện `Server đang chạy tại http://localhost:5000` và `Đã kết nối thành công SQL Server 2022`. Giữ cửa sổ này mở.

### Bước 5: Chạy Frontend
Mở **cửa sổ Terminal thứ hai** tại thư mục gốc của dự án:
```bash
cd client
npm ci
npm run dev
```
Mở `http://localhost:5173`, đăng nhập `admin` / `123456`. Các tài khoản khác ở [bảng bên dưới](#tài-khoản-đăng-nhập-mẫu).

### Lỗi thường gặp

| Thông báo | Cách xử lý |
| :--- | :--- |
| `Login failed for user 'gara_app'` | Chưa chạy script 04, chưa bật chế độ đăng nhập ở Bước 2.4, chưa khởi động lại dịch vụ, hoặc sai `DB_PASSWORD` |
| `Failed to connect to localhost:1433` | SQL Server chưa chạy, chưa bật TCP/IP, hoặc đang dùng bản Express mà `DB_SERVER` thiếu `\SQLEXPRESS` |
| `Failed to connect to localhost\SQLEXPRESS` | Chưa bật SQL Server Browser, hoặc máy cài bản Developer: đổi thành `localhost` |
| `EADDRINUSE ... 5000` | Cổng 5000 đang bị chương trình khác dùng: tắt chương trình đó rồi chạy lại |
| Giao diện mở được nhưng đăng nhập báo lỗi hệ thống hoặc mất kết nối | Backend đã dừng: xem lỗi ở cửa sổ Backend |

Sau khi sửa `server/.env` phải nhấn `Ctrl + C` rồi chạy lại `npm run dev`, vì backend không tự đọc lại file này.

---

## Triển khai cho nhiều máy trạm

1. **HTTPS:** xin chứng chỉ cho tên máy chủ, ghi đường dẫn vào `HTTPS_KEY` và `HTTPS_CERT`. Khi chưa có chứng chỉ, máy chủ chỉ nhận kết nối từ chính máy đó.
2. **Giao diện:** chạy `npm run build` trong `client/`, rồi `npm start` trong `server/`. Máy trạm mở `https://<ten-may-chu>:5000`.
3. **Sao lưu:** đặt `SAO_LUU_THU_MUC` là ổ mạng ngoài máy chủ CSDL mà dịch vụ SQL Server ghi được. Máy chủ ứng dụng kiểm tra mỗi giờ và tự sao lưu khi bản gần nhất đã đủ 23 giờ.
4. **Phục hồi:** quản lý chạy `database/05_phuc_hoi.sql`. Mặc định script phục hồi ra CSDL riêng để kiểm tra trước.
5. **Mật khẩu:** đổi mật khẩu trong script 04, `JWT_SECRET` và mật khẩu các tài khoản mẫu (menu Tài khoản).

---

## Tài khoản đăng nhập mẫu

| Vai trò | Tên đăng nhập | Mật khẩu mẫu | Quyền hạn |
| :--- | :--- | :--- | :--- |
| **Quản lý** | `admin` | `123456` | FN-05 Báo cáo tháng, FN-06 Danh mục và quy định, tài khoản, nhật ký kiểm toán; chỉ xem FN-01 đến FN-04 |
| **Nhân viên tiếp nhận** | `tiepnhan1` | `123456` | FN-01 Tiếp nhận xe, FN-03 Tra cứu |
| **Nhân viên kỹ thuật** | `kythuat1` | `123456` | FN-02 Lập phiếu sửa chữa, FN-03 Tra cứu |
| **Thu ngân** | `thungan1` | `123456` | FN-04 Lập phiếu thu tiền, FN-03 Tra cứu |

---

## Kiểm thử

Chạy từ thư mục gốc, sau khi đã `npm ci` ở Bước 4 và 5:

```bash
npm --prefix server test        # kiểm thử tự động, không cần SQL Server
npm --prefix client run lint    # kiểm tra quy tắc ESLint
```

Kịch bản và kết quả kiểm thử trên SQL Server: [`docs/kiem-thu`](./docs/kiem-thu). Hướng dẫn sử dụng: [`docs/huong-dan-su-dung`](./docs/huong-dan-su-dung).

---

## Phân công & Quy tắc làm việc nhóm

* Vui lòng đọc kỹ file [`CODE_GUIDELINE.md`](./CODE_GUIDELINE.md) trước khi bắt đầu viết code.
* Tuyệt đối **không push trực tiếp lên nhánh `main` hoặc `develop`**. Mọi tính năng mới phải tạo nhánh `feature/<ten-chuc-nang>` từ `develop` và tạo Pull Request để review trước khi gộp code.
