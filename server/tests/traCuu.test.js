const { test, beforeEach } = require('node:test');
const assert = require('node:assert');
const { thayModule, napLai } = require('./giaLap');

// Repository giả: trả ketQua đặt sẵn và ghi lại tham số nhận được.
let ketQua;
let cacLanGoi;
thayModule('repositories/traCuu.repo.js', {
  async timXe(thamSo) {
    cacLanGoi.push(thamSo);
    return ketQua;
  },
});
napLai('services/traCuu.service.js');
const traCuuController = napLai('controllers/traCuu.controller.js');

const taoXe = (i) => ({
  MaXe: String(i),
  BienSo: `51A-${String(i).padStart(4, '0')}`,
  TenHieuXe: 'Toyota',
  TenChuXe: `Chủ xe ${i}`,
  TienNo: '150000',
});
const taoDanhSach = (tu, den) => Array.from({ length: den - tu + 1 }, (_, i) => taoXe(tu + i));

const traCuu = async (query = {}) => {
  let loi = null;
  let data = null;
  await traCuuController.traCuuXe(
    { query },
    { json: (noiDung) => (data = noiDung.data) },
    (err) => (loi = err)
  );
  return { loi, data };
};

beforeEach(() => {
  ketQua = { tongSo: 0, danhSach: [] };
  cacLanGoi = [];
});

test('TC-FN03-01 · không có xe khớp → danh sách rỗng, 0 trang', async () => {
  const { data } = await traCuu({ bienSo: '99Z' });
  assert.deepStrictEqual(data.danhSach, []);
  assert.strictEqual(data.tongSo, 0);
  assert.strictEqual(data.tongTrang, 0);
});

test('TC-FN03-02 · đúng 20 xe → 1 trang, STT từ 1 đến 20', async () => {
  ketQua = { tongSo: 20, danhSach: taoDanhSach(1, 20) };
  const { data } = await traCuu();
  assert.strictEqual(data.tongTrang, 1);
  assert.strictEqual(data.danhSach[0].stt, 1);
  assert.strictEqual(data.danhSach[19].stt, 20);
});

test('TC-FN03-03 · 21 xe → 2 trang, dòng đầu trang 2 có STT 21', async () => {
  ketQua = { tongSo: 21, danhSach: taoDanhSach(21, 21) };
  const { data } = await traCuu({ trang: '2' });
  assert.strictEqual(data.tongTrang, 2);
  assert.strictEqual(data.danhSach[0].stt, 21);
  assert.strictEqual(cacLanGoi[0].trang, 2);
});

test('TC-FN03-04 · đủ cột BM3, tiền nợ là số', async () => {
  ketQua = { tongSo: 1, danhSach: taoDanhSach(1, 1) };
  const { data } = await traCuu();
  const { stt, bienSo, tenHieuXe, tenChuXe, tienNo } = data.danhSach[0];
  assert.deepStrictEqual(
    [stt, bienSo, tenHieuXe, tenChuXe, tienNo],
    [1, '51A-0001', 'Toyota', 'Chủ xe 1', 150000]
  );
});

test('TC-FN03-05 · nhập nhiều tiêu chí → chuyển đủ xuống tầng dữ liệu, biển số bỏ dấu', async () => {
  await traCuu({ bienSo: ' 51a-123.45 ', maHieuXe: '3', tenChuXe: ' Lan ', conNo: 'true' });
  const { khoaSoKhop, maHieuXe, tenChuXe, conNo } = cacLanGoi[0];
  assert.deepStrictEqual([khoaSoKhop, maHieuXe, tenChuXe, conNo], ['51A12345', 3, 'Lan', true]);
});

test('TC-FN03-06 · bỏ trống tiêu chí → không lọc, trang 1, 20 dòng dù client gửi cỡ trang khác', async () => {
  await traCuu({ soDong: '500' });
  assert.deepStrictEqual(cacLanGoi[0], {
    khoaSoKhop: null,
    maHieuXe: null,
    tenChuXe: null,
    conNo: false,
    trang: 1,
    soDong: 20,
  });
});

test('TC-FN03-07 · đầu vào sai → lỗi 400, không đọc CSDL', async () => {
  const truongHop = [
    { trang: '0' },
    { trang: '-1' },
    { trang: 'abc' },
    { maHieuXe: 'abc' },
    { bienSo: 'A'.repeat(21) },
    { tenChuXe: 'A'.repeat(101) },
  ];
  for (const query of truongHop) {
    const { loi } = await traCuu(query);
    assert.strictEqual(loi?.statusCode, 400, JSON.stringify(query));
  }
  assert.strictEqual(cacLanGoi.length, 0);
});
