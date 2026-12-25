const { test } = require('node:test');
const assert = require('node:assert');
const { napLai } = require('./giaLap');

const { dinhDangBienSoLuu } = napLai('utils/bienSo.js');
const tiepNhan = napLai('services/tiepNhan.service.js');
const suaChua = napLai('services/suaChua.service.js');

const vatTu = (thayDoi = {}) => ({
  TenVatTu: 'Bugi',
  DonGiaHienHanh: '120000',
  NgayChotTon: '2026-10-01',
  SoLuongTon: 4,
  TrangThaiHoatDong: true,
  ...thayDoi,
});
const dong = (thayDoi = {}) => ({
  maVatTu: 1,
  soLuong: 2,
  donGiaApDung: 120000,
  maTienCong: 1,
  tienCongApDung: 60000,
  ...thayDoi,
});
const loi = (errorCode) => (err) => err.errorCode === errorCode;

test('TC-FN01-01 · một biển số gõ nhiều kiểu → cùng một dạng lưu', () => {
  ['51A-123.45', '51a 123 45', '51A12345', '51a-12345'].forEach((bienSo) =>
    assert.equal(dinhDangBienSoLuu(bienSo), '51A-123.45')
  );
  assert.equal(dinhDangBienSoLuu('51a1234'), '51A-1234');
  assert.equal(dinhDangBienSoLuu('TM-12.34'), 'TM1234');
});

test('TC-FN01-02 · trần 30: xe thứ 30 được nhận, xe thứ 31 bị từ chối', () => {
  tiepNhan.kiemTraGioiHanNgay({ soLuot: 29, soLuotCuaXe: 0, gioiHan: 30 });
  assert.throws(
    () => tiepNhan.kiemTraGioiHanNgay({ soLuot: 30, soLuotCuaXe: 0, gioiHan: 30 }),
    loi('VUOT_GIOI_HAN_TIEP_NHAN')
  );
});

test('TC-FN01-03 · hạ trần dưới số đã nhận → không nhận thêm', () => {
  assert.throws(
    () => tiepNhan.kiemTraGioiHanNgay({ soLuot: 28, soLuotCuaXe: 0, gioiHan: 25 }),
    loi('VUOT_GIOI_HAN_TIEP_NHAN')
  );
});

test('TC-FN01-04 · cùng xe cùng ngày bị chặn dù còn chỗ', () => {
  assert.throws(
    () => tiepNhan.kiemTraGioiHanNgay({ soLuot: 1, soLuotCuaXe: 1, gioiHan: 30 }),
    loi('XE_DA_TIEP_NHAN_TRONG_NGAY')
  );
});

test('TC-FN02-01 · hai bugi + công 60.000 và dòng chỉ công 100.000 → 300.000 + 100.000', () => {
  const chiCong = dong({ maVatTu: null, soLuong: 0, donGiaApDung: 0, tienCongApDung: 100000 });
  assert.equal(suaChua.tinhThanhTienDong(dong()), 300000);
  assert.equal(suaChua.tinhThanhTienDong(chiCong), 100000);
  assert.equal(suaChua.tinhTongTien([dong(), chiCong]), 400000);
});

test('TC-FN02-02 · hai dòng cần 2 và 3 cùng mã, kho có 4 → chặn', () => {
  const tong = suaChua.gomSoLuongVatTu([dong(), dong({ soLuong: 3 })]);
  assert.deepEqual([...tong], [[1, 5]]);
  assert.throws(
    () => suaChua.kiemTraTonKho(tong, new Map([[1, vatTu()]]), '2026-11-10'),
    loi('KHONG_DU_TON_KHO')
  );
});

test('TC-FN02-03 · gom vật tư theo mã tăng dần để khóa đúng thứ tự', () => {
  const tong = suaChua.gomSoLuongVatTu([
    dong({ maVatTu: 9 }),
    dong({ maVatTu: 2 }),
    dong({ maVatTu: 9 }),
  ]);
  assert.deepEqual(
    [...tong],
    [
      [2, 2],
      [9, 4],
    ]
  );
});

test('TC-FN02-04 · vật tư ngừng dùng hoặc ngày sửa trước ngày chốt tồn → từ chối', () => {
  const tong = new Map([[1, 1]]);
  assert.throws(
    () =>
      suaChua.kiemTraTonKho(
        tong,
        new Map([[1, vatTu({ TrangThaiHoatDong: false })]]),
        '2026-11-10'
      ),
    loi('DANH_MUC_KHONG_HOP_LE')
  );
  assert.throws(
    () => suaChua.kiemTraTonKho(tong, new Map([[1, vatTu()]]), '2026-09-30'),
    loi('NGAY_SUA_TRUOC_MOC')
  );
});

test('TC-FN02-05 · giá vật tư hoặc tiền công đã đổi → yêu cầu xác nhận lại', () => {
  const tienCong = {
    TenLoaiTienCong: 'Thay bugi',
    DonGiaTienCong: '60000',
    TrangThaiHoatDong: true,
  };
  const kiemTra = (giaVatTu, giaCong) =>
    suaChua.kiemTraGia(
      [dong()],
      new Map([[1, vatTu({ DonGiaHienHanh: giaVatTu })]]),
      new Map([[1, { ...tienCong, DonGiaTienCong: giaCong }]])
    );
  kiemTra('120000', '60000');
  assert.throws(() => kiemTra('135000', '60000'), loi('GIA_DA_THAY_DOI'));
  assert.throws(() => kiemTra('120000', '70000'), loi('GIA_DA_THAY_DOI'));
});

test('TC-FN02-06 · trạng thái lượt: chưa có phiếu → có phiếu → đã xác nhận', () => {
  assert.equal(suaChua.kiemTraTrangThai({ SoPhieu: 0, IsHoanTat: false }), 'ChoSua');
  assert.equal(suaChua.kiemTraTrangThai({ SoPhieu: 2, IsHoanTat: false }), 'DangSua');
  assert.equal(suaChua.kiemTraTrangThai({ SoPhieu: 2, IsHoanTat: true }), 'HoanTat');
});
