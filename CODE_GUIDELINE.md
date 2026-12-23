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
✅ `MAX_CARS_EXCEEDED`, `API_BASE_URL`, `DEFAULT_PAGE_SIZE` (FN-03 = 20) |

| **React Component & File UI** | `PascalCase` | Tên file trùng khớp 100% với tên Component bên trong.<br>
✅ `MainLayout.jsx`, `CurrencyInput.jsx`, `PhieuSuaChua.jsx`<br>
❌ `mainLayout.jsx`, `phieu_sua_chua.jsx` |

| **File Backend (3-Layer)** | `camelCase` + hậu tố tầng |
✅ `tiepNhan.routes.js`, `suaChua.controller.js`, `thuTien.service.js`, `xe.repo.js` |

| **File API & Utils (Frontend)** | `camelCase` |
✅ `axiosClient.js`, `tiepNhanApi.js`, `formatters.js` |

| **Bảng & Cột Database (SQL)** | Bảng `UPPER_SNAKE_CASE`; cột `PascalCase` không dấu | Tên phải khớp tuyệt đối với `01_init_schema.sql`.<br>
✅ Bảng: `HO_SO_XE`, `PHIEU_SUA_CHUA`; cột: `MaXe`, `BienSo`, `NgaySuaChua`, `TongTien` |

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
│   │   ├── middlewares/              # auth.middleware.js (JWT: TiepNhan, KyThuat, ThuNgan, QuanLy), error.middleware.js
│   │   ├── routes/                   # Khai báo URL Endpoints (/api/v1/...), gắn middleware và controller
│   │   ├── controllers/              # Control: nhận Request, validate đầu vào và trả Response
│   │   ├── services/                 # Control: xử lý logic và quy tắc nghiệp vụ
│   │   ├── repositories/             # Entity: truy vấn SQL Server và thao tác dữ liệu/Transaction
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

### 2.1. Ánh xạ BCE ↔ 3-Layer (Bắt buộc thống nhất cách gọi)

Trong Spec, kiến trúc được gọi theo BCE (**Boundary – Control – Entity**). Trong quá trình tổ chức source code, nhóm cũng dùng cách gọi 3-Layer. Hai cách gọi được ánh xạ như sau:

| BCE trong Spec | Thành phần trong source code | Trách nhiệm |
| :--- | :--- | :--- |
| **Boundary** | `client/src/pages/` | Màn hình nhận dữ liệu đầu vào, hiển thị kết quả và thông báo cho người dùng. |
| **Control** | `server/src/controllers/` và `server/src/services/` | Controller tiếp nhận request/response; Service điều phối quy trình và thực thi quy tắc nghiệp vụ. |
| **Entity** | `server/src/repositories/` | Truy vấn và ghi dữ liệu SQL Server, quản lý thao tác dữ liệu và giao dịch. |

**Lưu ý để tránh nhầm:** `routes/` là lớp khai báo endpoint và kết nối middleware/controller, không phải một BCE layer độc lập. `middlewares/`, `config/` và `utils/` là thành phần hỗ trợ xuyên tầng. Trong trao đổi nhóm, khi Spec nói Boundary/Control/Entity thì đối chiếu theo bảng trên; khi nói 3-Layer thì dùng đúng ánh xạ này.

### Nguyên tắc phân tách tầng (Bắt buộc tuân thủ)

- **Backend:** `Routes` chỉ gọi `Controller` -> `Controller` chỉ gọi `Service` -> `Service` chỉ gọi `Repository` -> `Repository` mới được viết câu lệnh SQL. **Tuyệt đối không viết câu truy vấn SQL trong Controller hoặc Service.**
- **Frontend:** Các trang trong `pages/` (Boundary) **không gọi trực tiếp `axios`**, mà phải gọi thông qua các hàm định nghĩa sẵn trong thư mục `src/api/`.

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
    - **Backend:** Mọi hàm `async` ở Controller phải bọc `try { ... } catch (err) { next(err); }`. Tại `Service`, lỗi nghiệp vụ phải gắn kèm `statusCode` và `errorCode` đúng theo API Contract. Các nghiệp vụ ghi nhiều bảng FN-01, FN-02, FN-04 và FN-06 bắt buộc dùng `sql.Transaction`.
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
    - [ ] Đúng cấu trúc BCE/3-Layer (pages = Boundary; controllers/services = Control; repositories = Entity), không sửa nhầm file của thành viên khác.
    - [ ] Dùng đúng tên 10 bảng theo Spec; không xóa cứng danh mục; FN-03 phân trang 20 dòng và lọc AND.
    - [ ] FN-01/FN-02/FN-04/FN-06 có Transaction, COMMIT/ROLLBACK và lưu snapshot lịch sử.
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
| **Khóa chính SQL**     | `PK_<TenBang>`                                                                                                                            | ✅ `PK_HO_SO_XE`, `PK_PHIEU_SUA_CHUA`                                                                       |
| **Khóa ngoại SQL**     | `FK_<BangCon>_<BangCha>`                                                                                                                  | ✅ `FK_TIEP_NHAN_XE_HO_SO_XE`, `FK_CT_PHIEU_SUA_CHUA_VAT_TU_PHU_TUNG`                                        |
| **Ràng buộc kiểm tra** | `CK_<TenBang>_<TenCot>`                                                                                                                   | ✅ `CK_HO_SO_XE_TienNo` (`TienNo >= 0`)                                                                      |


### 6.1. Danh mục 10 bảng CSDL chuẩn Spec (70 cột)

Tên bảng và cột trong code SQL/Repository phải khớp với `database/01_init_schema.sql`. Không tự đặt tên thay thế hoặc dùng tên rút gọn từ tài liệu UML cũ.

| # | Tên bảng chuẩn | Vai trò dữ liệu |
| -: | :--- | :--- |
| 1 | `HIEU_XE` | Danh mục hiệu xe |
| 2 | `TIEN_CONG` | Danh mục loại tiền công |
| 3 | `THAM_SO` | Tham số vận hành |
| 4 | `HO_SO_XE` | Hồ sơ xe và công nợ hiện tại |
| 5 | `TIEP_NHAN_XE` | Các lượt xe được tiếp nhận |
| 6 | `VAT_TU_PHU_TUNG` | Danh mục vật tư và số lượng tồn |
| 7 | `PHIEU_NHAP_VAT_TU` | Các lần nhập kho, mỗi bản ghi cho một loại vật tư |
| 8 | `PHIEU_SUA_CHUA` | Phần đầu phiếu sửa chữa |
| 9 | `CT_PHIEU_SUA_CHUA` | Các dòng chi tiết sửa chữa |
| 10 | `PHIEU_THU_TIEN` | Các lần thu tiền và số dư trước/sau thu |

**Các định danh cần nhớ khi lập trình:**

- `HO_SO_XE`: khóa chính là `MaXe`; `BienSo` là `UNIQUE`, không phải khóa chính. Các bảng liên quan tham chiếu xe bằng `MaXe`.
- `TIEP_NHAN_XE`: khóa chính `MaTiepNhan`; liên kết xe qua `MaXe`; cặp `MaXe` + `NgayTiepNhan` không được trùng.
- `VAT_TU_PHU_TUNG`: khóa chính `MaVatTu`; có `DonGiaHienHanh`, `SoLuongTon`, `TonDauKy`, `NgayChotTon`, `TrangThaiHoatDong`.
- `PHIEU_NHAP_VAT_TU`: khóa chính `MaPhieuNhap`; liên kết vật tư bằng `MaVatTu`; `ThanhTienNhap` được tính từ `SoLuongNhap × DonGiaNhap`.
- `PHIEU_SUA_CHUA` lưu các trường lịch sử như `MaHieuXeApDung`, `TenHieuXeApDung`, `BienSoApDung`, `ChuXeApDung`. `CT_PHIEU_SUA_CHUA` lưu `DonGiaApDung` và `TienCongApDung`.
- `PHIEU_THU_TIEN` lưu `BienSoApDung`, `ChuXeApDung`, `DienThoaiApDung`, `EmailApDung` (nếu có), `NoTruocThu` và `NoSauThu`.

Tổng số cột của 10 bảng theo từ điển vật lý trong Spec là **70 cột**. Khi có khác biệt giữa ví dụ cũ trong Guideline và `01_init_schema.sql`, ưu tiên schema mới nhất và cập nhật ví dụ trong Guideline/code theo schema đó.

### 6.2. Ba quy tắc nghiệp vụ bắt buộc

1. **Không xóa cứng danh mục:** Với `HIEU_XE`, `VAT_TU_PHU_TUNG` và `TIEN_CONG`, không dùng câu lệnh `DELETE`. Khi danh mục không còn được sử dụng, cập nhật `TrangThaiHoatDong = 0`. Giữ nguyên bản ghi để bảo toàn khóa ngoại và lịch sử chứng từ. Giá trị `1` nghĩa là đang hoạt động; `0` nghĩa là ngừng sử dụng. Danh mục ngừng sử dụng không được chọn cho giao dịch mới, nhưng vẫn phải đọc được khi xem chứng từ cũ.

2. **Phân trang FN-03:** Màn hình/API tra cứu xe bắt buộc phân trang **20 dòng/trang**. Khi người dùng nhập nhiều tiêu chí, kết hợp các điều kiện bằng **AND** (xe phải thỏa tất cả tiêu chí được cung cấp), không dùng OR để nới rộng kết quả. Nên khai báo `DEFAULT_PAGE_SIZE = 20` và kiểm soát `page`, `pageSize` ở Backend; không cho client tùy ý làm sai quy định 20 dòng/trang.

3. **Transaction cho nghiệp vụ ghi nhiều bảng:** FN-01 (tiếp nhận xe), FN-02 (lập phiếu sửa chữa), FN-04 (thu tiền) và FN-06 (nhập kho) bắt buộc dùng `sql.Transaction` của package `mssql`. Mọi thao tác ghi liên quan trong cùng một nghiệp vụ phải cùng thành công hoặc cùng bị hoàn tác. Chỉ trả response thành công sau `COMMIT`; nếu có lỗi/điều kiện không hợp lệ thì `ROLLBACK`.

   - FN-01: ghi/cập nhật `HO_SO_XE` (khi cần) và tạo `TIEP_NHAN_XE` trong cùng transaction.
   - FN-02: tạo `PHIEU_SUA_CHUA`, các dòng `CT_PHIEU_SUA_CHUA`, cập nhật `HO_SO_XE.TienNo`, trừ `VAT_TU_PHU_TUNG.SoLuongTon` và ghi nhật ký liên quan trong cùng transaction.
   - FN-04: tạo `PHIEU_THU_TIEN` và cập nhật `HO_SO_XE.TienNo` trong cùng transaction; phải đọc lại/khóa số nợ mới nhất trước khi kiểm tra số tiền thu.
   - FN-06: tạo `PHIEU_NHAP_VAT_TU` và cộng `VAT_TU_PHU_TUNG.SoLuongTon` trong cùng transaction.

   **Mẫu triển khai tối thiểu với `mssql`:**
   ```js
   const transaction = new sql.Transaction(pool);

   try {
     await transaction.begin();

     // Mọi request ghi/đọc cần bảo vệ đều phải dùng transaction này.
     const request = new sql.Request(transaction);
     // await request.input(...).query(...);

     await transaction.commit();
   } catch (error) {
     await transaction.rollback();
     throw error;
   }
   ```
   Không mở transaction trong lúc người dùng đang nhập liệu; chỉ mở khi bắt đầu bước xác nhận/lưu. Với nhiều request, tất cả phải được tạo từ cùng `transaction` (ví dụ `new sql.Request(transaction)`).

### 6.3. Lưu giá trị lịch sử trên chứng từ

Không lấy thông tin hiện tại trong danh mục/hồ sơ để ghi đè hoặc dựng lại nội dung chứng từ cũ. Khi ghi sổ, phải chụp và lưu các giá trị áp dụng tại thời điểm giao dịch:

- Phiếu sửa: lưu biển số, chủ xe, hiệu xe tại thời điểm lập (`BienSoApDung`, `ChuXeApDung`, `MaHieuXeApDung`, `TenHieuXeApDung`).
- Chi tiết sửa: lưu giá vật tư và tiền công đã áp dụng (`DonGiaApDung`, `TienCongApDung`); không dùng giá danh mục hiện tại để tính lại chứng từ đã ghi sổ.
- Phiếu thu: lưu thông tin nhận diện khách/xe tại thời điểm thu (`BienSoApDung`, `ChuXeApDung`, `DienThoaiApDung`, `EmailApDung` nếu có) cùng `NoTruocThu` và `NoSauThu`.
- Phiếu nhập: giữ `DonGiaNhap` là giá mua của lần nhập đó; không tự động thay đổi `DonGiaHienHanh` (giá áp dụng khi sửa chữa).

Các chứng từ đã ghi sổ không được sửa/xóa trực tiếp theo cách làm thay đổi lịch sử. Mọi thay đổi danh mục chỉ tác động đến giao dịch mới.

---

## 7. Quy chuẩn viết Comment (Tài liệu hóa mã nguồn)

- **Không viết comment hiển nhiên:** Tránh giải thích những dòng code ai đọc cũng hiểu (VD: `// Gán tổng tiền bằng 0`).
- **Bắt buộc viết comment cho Logic nghiệp vụ phức tạp:** Các hàm xử lý quy định đặc thù của gara (kiểm tra giới hạn số xe tiếp nhận trong ngày, tính toán khấu trừ tồn kho, đối trừ công nợ, Transaction) phải có khối comment JSDoc ngắn gọn ở đầu hàm mô tả: _Chức năng làm gì, Tham số đầu vào, Kết quả trả về và Lỗi có thể ném ra_.
- **Đánh dấu công việc dở dang:** Sử dụng từ khóa chuẩn `// TODO: <Nội dung cần làm tiếp>` hoặc `// FIXME: <Lỗi cần sửa>` để dễ tìm kiếm toàn dự án.

---

## 8. Quy tắc Bảo mật & An toàn dữ liệu (Security Rules)

1.  **Chống SQL Injection (Bắt buộc):** Khi dùng thư viện `mssql` ở Backend, **tuyệt đối không nối chuỗi trực tiếp** biến từ người dùng vào câu lệnh SQL (`"SELECT * FROM HO_SO_XE WHERE BienSo = '" + bienSo + "'"`). Bắt buộc truyền qua tham số `.input('BienSo', sql.VarChar, bienSo)`.
2.  **Bảo vệ thông tin nhạy cảm:** Chuỗi kết nối SQL Server (User/Password), khóa bí mật `JWT_SECRET` và cổng chạy server chỉ được lưu trong file `.env` cục bộ trên từng máy, tuyệt đối không viết cứng (hardcode) vào file `.js`.
3.  **Xác thực dữ liệu 2 lớp:** Frontend kiểm tra định dạng trên Form để báo lỗi nhanh cho người dùng, nhưng Backend **vẫn phải kiểm tra lại toàn bộ** dữ liệu đầu vào và quyền hạn (`TiepNhan`, `KyThuat`, `ThuNgan`, `QuanLy`) trước khi ghi xuống SQL Server.
