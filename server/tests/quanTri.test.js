// Kiểm thử FN-06, tài khoản, quyền và sao lưu với tầng Entity giả lập.
process.env.JWT_SECRET = 'khoa-kiem-thu';
const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const { thayModule, napLai } = require('./giaLap');

const nhatKy = [];
let isCommit;
thayModule('repositories/thuTien.repo.js', {
  moGiaoDich: async () => ({
    commit: async () => (isCommit = true),
    rollback: async () => (isCommit = false),
  }),
  khoaYeuCauDaXuLy: async () => null,
  ghiYeuCauDaXuLy: async () => {},
});
thayModule('repositories/nhatKy.repo.js', { ghiNhatKy: async (dong) => nhatKy.push(dong) });

const thamSo = { GiaTri: 30, PhienBan: '0x01' };
const kho = { MaVatTu: 1, NgayChotTon: '2026-10-01', SoLuongTon: 10, TenVatTu: 'Bugi' };
const daGhi = {};
thayModule('repositories/quanLyDanhMuc.repo.js', {
  khoaThamSo: async (_, ten) => (ten === 'SoXeTiepNhanToiDa' ? thamSo : null),
  capNhatGiaTri: async (_, ten, giaTri) => (daGhi.thamSo = giaTri),
  khoaDong: async (_, bang, ma) =>
    ma === 1
      ? { ...kho, DonViTinh: 'Chiếc', DonGiaHienHanh: '120000', TrangThaiHoatDong: true }
      : null,
  capNhatThongTin: async (_, bang, ma, giaTri) => (daGhi.danhMuc = giaTri),
  them: async () => {
    throw Object.assign(new Error('trùng'), { number: 2627 });
  },
  ghiNhanNhapKho: async () => 7,
  capNhatTonKho: async (_, ma, soLuong) => (daGhi.congTon = soLuong),
});

const taiKhoan = {
  MaTK: 1,
  TenDangNhap: 'admin',
  HoTen: 'Quản lý',
  VaiTro: 'QuanLy',
  TrangThai: true,
  MatKhauHash: bcrypt.hashSync('mat-khau-1', 4),
};
thayModule('repositories/taiKhoan.repo.js', {
  timDeDangNhap: async (ten) => (ten === 'admin' ? taiKhoan : null),
  layTheoMa: async () => taiKhoan,
  khoaTaiKhoan: async (_, ma) => ({ ...taiKhoan, MaTK: ma }),
  capNhat: async (_, ma, giaTri) => (daGhi.taiKhoan = giaTri),
  doiMatKhau: async (_, ma, hash) => (daGhi.hash = hash),
});

napLai('services/ghiSo.service.js');
const danhMuc = napLai('services/quanLyDanhMuc.service.js');
const taiKhoanService = napLai('services/taiKhoan.service.js');
const { verifyToken, requireRole } = napLai('middlewares/auth.middleware.js');
const saoLuu = napLai('services/saoLuu.service.js');
const quanLy = { maTK: 1, vaiTro: 'QuanLy' };
const doiThamSo = (x) =>
  danhMuc.capNhatThamSo(quanLy, {
    tenThamSo: 'SoXeTiepNhanToiDa',
    giaTri: 25,
    phienBan: '0x01',
    ...x,
  });

test('TC-FN06-01 - đổi tham số đúng phiên bản: ghi và lưu nhật ký trước, sau', async () => {
  await doiThamSo();
  assert.equal(daGhi.thamSo, 25);
  assert.deepEqual(nhatKy.at(-1).giaTriTruoc, { giaTri: 30 });
  assert.deepEqual(nhatKy.at(-1).giaTriSau, { giaTri: 25 });
});

test('TC-FN06-02 - phiên bản cũ thì từ chối, không ghi đè, có nhật ký từ chối', async () => {
  daGhi.thamSo = null;
  await assert.rejects(doiThamSo({ phienBan: '0x00' }), { errorCode: 'PHIEN_BAN_DA_THAY_DOI' });
  assert.equal(daGhi.thamSo, null);
  assert.equal(isCommit, false);
  assert.equal(nhatKy.at(-1).ketQua, 'TuChoi');
});

test('TC-FN06-03 - đổi giá giữ nguyên trường khác và ghi nhật ký', async () => {
  await danhMuc.capNhatVatTu(quanLy, 1, { donGiaHienHanh: 135000 });
  assert.equal(daGhi.danhMuc.tenVatTu, 'Bugi');
  assert.equal(nhatKy.at(-1).giaTriTruoc.donGiaHienHanh, 120000);
  assert.equal(nhatKy.at(-1).giaTriSau.donGiaHienHanh, 135000);
});

test('TC-FN06-04 - tên trùng và mã không có đều bị từ chối', async () => {
  await assert.rejects(danhMuc.capNhatHieuXe(quanLy, null, { tenHieuXe: 'Toyota' }), {
    statusCode: 400,
    errorCode: 'TEN_DA_TON_TAI',
  });
  await assert.rejects(danhMuc.capNhatHieuXe(quanLy, 99, { trangThai: false }), {
    statusCode: 404,
  });
});

test('TC-FN06-05 - nhập kho cộng tồn, ghi nhật ký; trước mốc chốt thì từ chối', async () => {
  const phieu = { khoaYeuCau: 'k', maVatTu: 1, ngayNhap: '2026-11-01', soLuongNhap: 5 };
  assert.deepEqual(await danhMuc.nhapKhoVatTu(quanLy, phieu), { ma: 7, isGuiLap: false });
  assert.equal(daGhi.congTon, 5);
  assert.equal(nhatKy.at(-1).giaTriSau.soLuongTon, 15);
  await assert.rejects(danhMuc.nhapKhoVatTu(quanLy, { ...phieu, ngayNhap: '2026-09-30' }), {
    errorCode: 'NGAY_NHAP_TRUOC_MOC',
  });
});

test('TC-TK-01 - đăng nhập đúng nhận phiên, sai mật khẩu bị từ chối', async () => {
  const { token, user } = await taiKhoanService.dangNhap('admin', 'mat-khau-1');
  assert.equal(user.MatKhauHash, undefined);
  assert.equal((await taiKhoanService.xacThucPhien(token)).vaiTro, 'QuanLy');
  await assert.rejects(taiKhoanService.dangNhap('admin', 'sai'), { statusCode: 401 });
  assert.equal(await taiKhoanService.xacThucPhien('phien-gia'), null);
});

test('TC-TK-02 - khóa tài khoản thì phiên đang mở mất hiệu lực ngay', async () => {
  const { token } = await taiKhoanService.dangNhap('admin', 'mat-khau-1');
  taiKhoan.TrangThai = false;
  assert.equal(await taiKhoanService.xacThucPhien(token), null);
  taiKhoan.TrangThai = true;
});

test('TC-TK-03 - quản lý không tự khóa hoặc tự hạ quyền', async () => {
  for (const thayDoi of [{ trangThai: false }, { vaiTro: 'ThuNgan' }]) {
    await assert.rejects(taiKhoanService.capNhatTaiKhoan(quanLy, 1, thayDoi), {
      errorCode: 'KHONG_TU_KHOA',
    });
  }
  await taiKhoanService.capNhatTaiKhoan(quanLy, 2, { trangThai: false });
  assert.equal(daGhi.taiKhoan.trangThai, false);
});

test('TC-TK-04 - đặt lại mật khẩu: lưu bản băm, nhật ký không chứa mật khẩu', async () => {
  await taiKhoanService.datLaiMatKhau(quanLy, 2, 'bi-mat-moi');
  assert.ok(await bcrypt.compare('bi-mat-moi', daGhi.hash));
  assert.ok(!JSON.stringify(nhatKy.at(-1)).includes('bi-mat-moi'));
});

test('TC-TK-05 - không có cookie thì 401, sai vai trò thì 403 và ghi nhật ký', async () => {
  const taoRes = () => ({
    status(ma) {
      this.ma = ma;
      return this;
    },
    json() {},
  });
  const chuaDangNhap = taoRes();
  await verifyToken({ headers: { authorization: 'Bearer x' } }, chuaDangNhap, assert.fail);
  assert.equal(chuaDangNhap.ma, 401);

  const traiQuyen = taoRes();
  const req = { method: 'POST', originalUrl: '/api/v1/tai-khoan', user: { maTK: 3, vaiTro: 'X' } };
  await requireRole(['QuanLy'])(req, traiQuyen, assert.fail);
  assert.equal(traiQuyen.ma, 403);
  assert.equal(nhatKy.at(-1).thaoTac, 'TRAI_QUYEN');
});

test('TC-SL-01 - chỉ sao lưu khi chưa có bản nào hoặc bản cuối đã đủ 23 giờ', () => {
  const bayGio = new Date('2026-12-25T10:00:00Z');
  assert.equal(saoLuu.canSaoLuu(null, bayGio), true);
  assert.equal(saoLuu.canSaoLuu(new Date('2026-12-25T00:00:00Z'), bayGio), false);
  assert.equal(saoLuu.canSaoLuu(new Date('2026-12-24T11:00:00Z'), bayGio), true);
  assert.equal(saoLuu.taoTenTep(bayGio), 'QuanLyGaraOto_20261225_100000.bak');
});

test('TC-DN-01 · sai 5 lần thì tạm chặn, hết 15 phút thử lại được, đúng thì xóa bộ đếm', () => {
  const { choPhepThu, xoaLanSai } = napLai('utils/chanDangNhap.js');
  const thu = (n, luc) => Array.from({ length: n }, () => choPhepThu('may|admin', luc));
  assert.deepEqual(thu(6, 0), [true, true, true, true, true, false]);
  assert.equal(choPhepThu('may-khac|admin', 0), true);
  assert.equal(choPhepThu('may|admin', 15 * 60 * 1000), true);
  xoaLanSai('may|admin');
  assert.equal(thu(5, 0).includes(false), false);
});

test('TC-DN-02 · bị chặn thì mật khẩu đúng cũng nhận 429', async () => {
  const sai = () => taiKhoanService.dangNhap('admin', 'sai', 'may-x').catch((e) => e.statusCode);
  const ketQua = [];
  for (let i = 0; i < 6; i++) ketQua.push(await sai());
  assert.deepEqual(ketQua, [401, 401, 401, 401, 401, 429]);
  await assert.rejects(taiKhoanService.dangNhap('admin', 'mat-khau-1', 'may-x'), {
    statusCode: 429,
  });
  assert.ok((await taiKhoanService.dangNhap('admin', 'mat-khau-1', 'may-y')).token);
});
