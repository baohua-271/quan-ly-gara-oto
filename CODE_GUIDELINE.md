# QUY TẮC LẬP TRÌNH & QUY TRÌNH LÀM VIỆC NHÓM (CODE GUIDELINE)

**Dự án:** Hệ thống Quản lý Gara Ô tô  
**Tech Stack:** ReactJS (Vite) + Bootstrap 5 | Node.js + Express.js | Microsoft SQL Server 2022

---

## 1. Quy ước đặt tên (Naming Convention)

Thống nhất sử dụng tiếng Việt không dấu (hoặc tiếng Anh chuyên ngành ngắn gọn) theo đúng từ điển nghiệp vụ của gara để đồng bộ từ Database lên tới Giao diện.

| Đối tượng            | Quy tắc viết | Lưu ý & Ví dụ chuẩn                            |
| :------------------- | :----------- | :--------------------------------------------- |
| **Biến (Variables)** | `camelCase`  | Danh từ rõ nghĩa, tránh viết tắt khó hiểu.<br> |

✅ `bienSo`, `tongTien`, `soLuongTon`, `danhSachXe`<br>
❌ `bs`, `tt`, `data1`, `arr` |

| **Biến Boolean (Đúng/Sai)** | `camelCase` + tiền tố `is / has / can` |
✅ `isLoading`, `isAuthenticated`, `hasDebt`, `canEdit`<br>
❌ `loading`, `check`, `status` |

| **Hàm / Phương thức** | `camelCase` + **Động từ đứng đầu** |
✅ `layDanhSachXe()`, `taoPhieuSuaChua()`, `tinhThanhTien()`, `kiemTraTonKho()`<br>
❌ `phieuSuaChua()`, `xuLy()` |

| **Hằng số & Mã lỗi** | `UPPER_SNAKE_CASE` |
✅ `MAX_CARS_EXCEEDED`, `API_BASE_URL`, `DEFAULT_PAGE_SIZE` |

| **React Component & File UI** | `PascalCase` | Tên file trùng khớp 100% với tên Component bên trong.<br>
✅ `MainLayout.jsx`, `CurrencyInput.jsx`, `PhieuSuaChua.jsx`<br>
❌ `mainLayout.jsx`, `phieu_sua_chua.jsx` |

| **File Backend (3-Layer)** | `camelCase` + hậu tố tầng |
✅ `tiepNhan.routes.js`, `suaChua.controller.js`, `thuTien.service.js`, `xe.repo.js` |

| **File API & Utils (Frontend)** | `camelCase` |
✅ `axiosClient.js`, `tiepNhanApi.js`, `formatters.js` |

| **Bảng & Cột Database (SQL)** | `PascalCase` (không dấu) | Giữ nguyên theo thiết kế vật lý SQL Server.<br>
✅ Bảng: `PHIEU_SUA_CHUA` (`UPPER_SNAKE_CASE`), Cột: `MaPSC`, `BienSo`, `NgaySuaChua`, `TongTien` |

| **Biến JSON (API Payload)** | `camelCase` | Tầng Repository/Service chịu trách nhiệm ánh xạ cột SQL sang JSON chuẩn `camelCase`.<br>
✅ `{ "bienSo": "51G-123.45", "tongTien": 1500000 }` |

---

## 2. Cấu trúc thư mục chuẩn (Project Structure)

Dự án tổ chức theo mô hình **Monorepo** (1 Repository chung trên GitHub) tách biệt rõ 3 khu vực: `database/`, `server/` (mô hình 3-Layer) và `client/` (chia theo Feature).

```text
quan-ly-gara-oto/
│
├── database/                         # Kịch bản SQL Server 2022
│   ├── 01_init_schema.sql            # Tạo DB, 10 bảng, PK/FK, ràng buộc
│   ├── 02_seed_data.sql              # Dữ liệu mẫu (Tài khoản, Hiệu xe, Vật tư...)
│   └── README_DB.md                  # Hướng dẫn chạy script & chuỗi kết nối
│
├── server/                           # BACKEND (Node.js + Express - 3-Layer)
│   ├── src/
│   │   ├── config/                   # Cấu hình DB (db.js) & biến môi trường (env.js)
│   │   ├── middlewares/              # auth.middleware.js (JWT), error.middleware.js
│   │   ├── routes/                   # [Layer 1.1] Định nghĩa URL Endpoints (/api/v1/...)
│   │   ├── controllers/              # [Layer 1.2] Nhận Request, validate & trả Response
│   │   ├── services/                 # [Layer 2] Xử lý Logic nghiệp vụ cốt lõi
│   │   ├── repositories/             # [Layer 3] Truy vấn SQL Server & Transaction
│   │   ├── utils/                    # Hàm tiện ích (format ngày, tạo mã lỗi chuẩn)
│   │   └── app.js                    # Khởi tạo Express & gắn middlewares
│   ├── server.js                     # Entry point lắng nghe Port
│   ├── .env.example                  # Mẫu cấu hình biến môi trường (đẩy lên Git)
│   ├── .gitignore                    # Chặn node_modules, .env
│   └── package.json
│
├── client/                           # FRONTEND (ReactJS + Vite + Bootstrap 5)
│   ├── public/                       # Tài nguyên tĩnh (favicon, logo)
│   ├── src/
│   │   ├── api/                      # axiosClient.js & các file gọi API theo chức năng
│   │   ├── components/
│   │   │   ├── layout/               # MainLayout.jsx, Header.jsx, Sidebar.jsx, Footer.jsx
│   │   │   └── common/               # ProtectedRoute, DataTable, ConfirmModal, ToastAlert, CurrencyInput
│   │   ├── context/                  # AuthContext.jsx (lưu thông tin user & vai trò)
│   │   ├── pages/                    # Các màn hình (Login, Dashboard, TiepNhanXe, PhieuSuaChua...)
│   │   ├── routes/                   # AppRoutes.jsx (định tuyến & phân quyền route)
│   │   ├── utils/                    # formatters.js (định dạng tiền tệ VND, ngày tháng)
│   │   ├── App.jsx
│   │   └── main.jsx                  # Import CSS Bootstrap 5
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
├── docs/                             # Postman Collection & tài liệu kỹ thuật
├── CODE_GUIDELINE.md                 # Tài liệu quy tắc lập trình này
└── README.md                         # Hướng dẫn cài đặt & chạy dự án
```

### Nguyên tắc phân tách tầng (Bắt buộc tuân thủ)

- **Backend:** `Routes` chỉ gọi `Controller` -> `Controller` chỉ gọi `Service` -> `Service` chỉ gọi `Repository` -> `Repository` mới được viết câu lệnh SQL. **Tuyệt đối không viết câu truy vấn SQL trong Controller hoặc Service.**
- **Frontend:** Các trang trong `pages/` **không gọi trực tiếp `axios`**, mà phải gọi thông qua các hàm định nghĩa sẵn trong thư mục `src/api/`.

---

## 3. Quy tắc định dạng code & Xử lý lỗi (Clean Code Rules)

### 3.1. Cấu hình `.prettierrc` chuẩn (Đặt ở cả thư mục `client/` và `server/`)

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "useTabs": false,
  "trailingComma": "es5",
  "printWidth": 100,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

### 3.2. Các quy tắc viết code bắt buộc

1.  **Thụt lề & Dấu câu:** Sử dụng **2 dấu cách (2 spaces)** cho mỗi cấp thụt lề; dùng **nháy đơn `'...'`** cho chuỗi JavaScript (trừ JSX attribute dùng nháy kép `"..."`); luôn kết thúc câu lệnh bằng dấu chấm phẩy `;`.
2.  **Khai báo biến:** Chỉ dùng `const` (mặc định) và `let` (khi biến có gán lại giá trị). **Cấm sử dụng `var`**.
3.  **Bất đồng bộ:** Ưu tiên dùng cú pháp `async / await` thay vì `.then().catch()` lồng nhau.
4.  **Giới hạn độ dài:** Mỗi hàm chỉ làm một nhiệm vụ duy nhất (không quá 40–50 dòng). Nếu dài hơn phải tách thành hàm phụ.
5.  **Xử lý lỗi (Error Handling):**
    - **Backend:** Mọi hàm `async` ở Controller phải bọc `try { ... } catch (err) { next(err); }`. Tại `Service`, lỗi nghiệp vụ phải gắn kèm `statusCode` và `errorCode` đúng theo API Contract. Các nghiệp vụ ghi nhiều bảng (`Lập phiếu sửa chữa`, `Lập phiếu thu tiền`) bắt buộc dùng `Transaction`.
    - **Frontend:** Mọi lời gọi API đều phải có `try/catch` để bắt lỗi và hiển thị thông báo tiếng Việt thân thiện qua `ToastAlert` (không dùng `alert()` mặc định của trình duyệt).
6.  **Dọn dẹp code thừa:** Xóa hết `console.log()` dùng để debug và các biến/import không sử dụng trước khi tạo Pull Request.

---

## 4. Quy trình làm việc Git & Review Code

### 4.1. Chiến lược phân nhánh (Branching Strategy)

- **`main`:** Nhánh chính thức, luôn ở trạng thái chạy ổn định để demo và nộp đồ án. **Khóa quyền push trực tiếp** lên `main`.
- **`develop`:** Nhánh tích hợp chung của cả nhóm.
- **Nhánh chức năng (Feature Branch):** Mỗi thành viên tạo nhánh mới tách từ `develop` theo cú pháp:
  - Tính năng mới: `feature/<ten-chuc-nang>` (VD: `feature/tiep-nhan-xe`, `feature/api-sua-chua`)
  - Sửa lỗi: `fix/<mo-ta-loi-ngan>` (VD: `fix/tinh-tien-no`)

### 4.2. Quy tắc viết Commit Message

Viết ngắn gọn, không dấu (hoặc tiếng Anh), bắt đầu bằng tiền tố phân loại rõ ràng:

- `feat:` Thêm tính năng mới (VD: `feat: them api va giao dien lap phieu thu tien`)
- `fix:` Sửa lỗi (VD: `fix: sua loi khong tru ton kho khi luu phieu sua`)
- `ui:` Chỉnh sửa giao diện, CSS/Bootstrap (VD: `ui: can chinh bang tra cuu xe`)
- `docs:` Cập nhật tài liệu, SQL script (VD: `docs: cap nhat du lieu mau sql server`)
- `refactor:` Tối ưu lại cấu trúc code nhưng không đổi tính năng

### 4.3. Quy trình Tạo & Review Pull Request (4 bước)

1.  **Bước 1 – Đồng bộ code mới nhất:** Trước khi đẩy code lên, thành viên chạy `git pull origin develop` về nhánh cá nhân để tự giải quyết xung đột (Conflict) ngay trên máy mình và chạy thử lại chức năng.
2.  **Bước 2 – Tạo Pull Request (PR):** Đẩy nhánh cá nhân lên GitHub (`git push origin feature/...`), sau đó tạo **Pull Request** từ nhánh của mình vào nhánh `develop`. Ghi rõ mô tả PR đã làm xong phần nào và đính kèm ảnh chụp màn hình hoặc kết quả test Postman.
3.  **Bước 3 – Kiểm tra chéo (Code Review):** Nhóm trưởng (hoặc thành viên phụ trách đầu mối Backend/Frontend) kiểm tra PR dựa trên **Checklist Review** bên dưới:
    - [ ] Code chạy đúng yêu cầu nghiệp vụ, không phát sinh lỗi màn hình trắng hay sập server.
    - [ ] Đúng cấu trúc thư mục 3-Layer / Feature-based, không sửa nhầm file của thành viên khác.
    - [ ] Đặt tên biến/hàm đúng quy chuẩn, đã format bằng Prettier và không còn `console.log` rác.
    - [ ] Không đẩy nhầm thư mục `node_modules/` hay file cấu hình mật khẩu `.env` lên GitHub.
4.  **Bước 4 – Gộp code (Merge):** Nếu đạt tất cả tiêu chí, người review nhấn **Approve & Merge** vào `develop` và xóa nhánh `feature/...` cũ để giữ kho mã nguồn gọn gàng.

---

## 5. Cấu hình công cụ tự động hóa (ESLint & VS Code)

Để cả 4 máy tính của thành viên tự động kiểm tra lỗi cú pháp và căn chỉnh format mỗi khi lưu file (`Ctrl + S`), nhóm thiết lập sẵn cấu hình sau:

### 5.1. File `.vscode/settings.json` (Đặt ở thư mục gốc dự án)

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "files.eol": "
"
}
```

### 5.2. Quy tắc ESLint bắt buộc (`.eslintrc.cjs` hoặc `eslint.config.js`)

- `no-unused-vars`: **Báo lỗi (Error)** nếu khai báo biến hoặc `import` thư viện nhưng không sử dụng.
- `no-var`: **Báo lỗi (Error)** nếu dùng từ khóa `var` (bắt buộc dùng `const` hoặc `let`).
- `eqeqeq`: **Báo lỗi (Error)** nếu dùng so sánh lỏng `==` hoặc `!=` (bắt buộc dùng `===` và `!==`).
- `no-console`: **Cảnh báo (Warning)** nếu để sót `console.log()` trong mã nguồn đẩy lên Git.

---

## 6. Quy chuẩn đặt tên API Endpoint & Ràng buộc CSDL

| Thành phần             | Quy tắc chuẩn                                                                                                                             | Ví dụ áp dụng trong dự án                                                                                   |
| :--------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------- |
| **URL API Endpoint**   | `kebab-case`, danh từ không dấu, không chứa động từ (`get`, `create`, `delete`) vì đã có HTTP Method (`GET`, `POST`, `DELETE`) đảm nhiệm. | ✅ `POST /api/v1/phieu-sua-chua`<br>✅ `GET /api/v1/bao-cao/doanh-thu`<br>❌ `POST /api/v1/taoPhieuSuaChua` |
| **Query Parameters**   | `camelCase`                                                                                                                               | ✅ `/api/v1/tra-cuu/xe?maHieuXe=1&conNo=true`                                                               |
| **Khóa chính SQL**     | `PK_<TenBang>`                                                                                                                            | ✅ `PK_XE`, `PK_PHIEU_SUA_CHUA`                                                                             |
| **Khóa ngoại SQL**     | `FK_<BangCon>_<BangCha>`                                                                                                                  | ✅ `FK_XE_CHUXE`, `FK_CTPSC_VATTU`                                                                          |
| **Ràng buộc kiểm tra** | `CK_<TenBang>_<TenCot>`                                                                                                                   | ✅ `CK_XE_TienNo` (`TienNo >= 0`)                                                                           |

---

## 7. Quy chuẩn viết Comment (Tài liệu hóa mã nguồn)

- **Không viết comment hiển nhiên:** Tránh giải thích những dòng code ai đọc cũng hiểu (VD: `// Gán tổng tiền bằng 0`).
- **Bắt buộc viết comment cho Logic nghiệp vụ phức tạp:** Các hàm xử lý quy định đặc thù của gara (kiểm tra giới hạn số xe tiếp nhận trong ngày, tính toán khấu trừ tồn kho, đối trừ công nợ, Transaction) phải có khối comment JSDoc ngắn gọn ở đầu hàm mô tả: _Chức năng làm gì, Tham số đầu vào, Kết quả trả về và Lỗi có thể ném ra_.
- **Đánh dấu công việc dở dang:** Sử dụng từ khóa chuẩn `// TODO: <Nội dung cần làm tiếp>` hoặc `// FIXME: <Lỗi cần sửa>` để dễ tìm kiếm toàn dự án.

---

## 8. Quy tắc Bảo mật & An toàn dữ liệu (Security Rules)

1.  **Chống SQL Injection (Bắt buộc):** Khi dùng thư viện `mssql` ở Backend, **tuyệt đối không nối chuỗi trực tiếp** biến từ người dùng vào câu lệnh SQL (`"SELECT * FROM XE WHERE BienSo = '" + bienSo + "'"`). Bắt buộc truyền qua tham số `.input('BienSo', sql.VarChar, bienSo)`.
2.  **Bảo vệ thông tin nhạy cảm:** Chuỗi kết nối SQL Server (User/Password), khóa bí mật `JWT_SECRET` và cổng chạy server chỉ được lưu trong file `.env` cục bộ trên từng máy, tuyệt đối không viết cứng (hardcode) vào file `.js`.
3.  **Xác thực dữ liệu 2 lớp:** Frontend kiểm tra định dạng trên Form để báo lỗi nhanh cho người dùng, nhưng Backend **vẫn phải kiểm tra lại toàn bộ** dữ liệu đầu vào và quyền hạn (`QuanLy` / `NhanVien`) trước khi ghi xuống SQL Server.
