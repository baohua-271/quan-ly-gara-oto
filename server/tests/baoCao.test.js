const { test } = require('node:test');
const assert = require('node:assert');
const { thayModule, napLai } = require('./giaLap');

const baoCaoRepoGia = { doanhSo: [], tonKho: [] };
thayModule('repositories/baoCao.repo.js', {
  async layDoanhSoTheoHieuXe() {
    return baoCaoRepoGia.doanhSo;
  },
  async layBienDongTonKho() {
    return baoCaoRepoGia.tonKho;
  },
});
const baoCaoService = napLai('services/baoCao.service.js');

const ngay = (chuoi) => new Date(`${chuoi}T00:00:00Z`);
const vatTu = (ghiDe) => ({
  MaVatTu: 1,
  TenVatTu: 'Bugi',
  DonViTinh: 'Chiếc',
  NgayChotTon: ngay('2026-10-01'),
  TonDauKy: 10,
  TrangThaiHoatDong: true,
  NhapTruocKy: '0',
  NhapTrongKy: '0',
  XuatTruocKy: '0',
  XuatTrongKy: '0',
  ...ghiDe,
});
const loiCoMa = (errorCode) => (err) => err.errorCode === errorCode;

// --- Kỳ báo cáo (Spec 4.1) -----------------------------------------------------------

test('TC-FN05-01 · tháng 11 tính [01/11, 01/12); tháng 12 sang 01/01 năm sau', () => {
  assert.deepStrictEqual(baoCaoService.xacDinhKyBaoCao(11, 2026), {
    thang: 11,
    nam: 2026,
    tuNgay: '2026-11-01',
    denNgay: '2026-12-01',
  });
  assert.strictEqual(baoCaoService.xacDinhKyBaoCao(12, 2025).denNgay, '2026-01-01');
});

test('TC-FN05-02 · kỳ tương lai hoặc tháng/năm sai → từ chối', () => {
  assert.throws(() => baoCaoService.xacDinhKyBaoCao(1, 2999), loiCoMa('KY_BAO_CAO_TUONG_LAI'));
  for (const [thang, nam] of [
    [0, 2026],
    [13, 2026],
    [NaN, 2026],
    [11, 1999],
  ]) {
    assert.throws(
      () => baoCaoService.xacDinhKyBaoCao(thang, nam),
      loiCoMa('KY_BAO_CAO_KHONG_HOP_LE')
    );
  }
});

// --- BM5.1 (Spec 4.2) -----------------------------------------------------------------

test('TC-FN05-03 · Toyota 400.000 + Ford 600.000 → 40,00% / 60,00%, tổng 1.000.000, 2 lượt', async () => {
  baoCaoRepoGia.doanhSo = [
    { MaHieuXeApDung: 1, TenHieuXe: 'Toyota', SoLuotSua: 1, ThanhTien: 400000 },
    { MaHieuXeApDung: 6, TenHieuXe: 'Ford', SoLuotSua: 1, ThanhTien: 600000 },
  ];
  const bc = await baoCaoService.lapBaoCaoDoanhSoThang(11, 2026);
  assert.deepStrictEqual(
    bc.danhSach.map((d) => [d.stt, d.tenHieuXe, d.soLuotSua, d.thanhTien, d.tyLe]),
    [
      [1, 'Toyota', 1, 400000, 40],
      [2, 'Ford', 1, 600000, 60],
    ]
  );
  assert.strictEqual(bc.tongDoanhThu, 1000000);
  assert.strictEqual(bc.tongSoLuotSua, 2);
  assert.strictEqual(bc.tongTyLe, 100);
});

test('TC-FN05-04 · tháng không có phiếu → tổng 0, tỷ lệ 0,00%', async () => {
  baoCaoRepoGia.doanhSo = [];
  const bc = await baoCaoService.lapBaoCaoDoanhSoThang(11, 2026);
  assert.strictEqual(bc.tongDoanhThu, 0);
  assert.strictEqual(bc.tongTyLe, 0);
  assert.deepStrictEqual(bc.danhSach, []);
});

test('TC-FN05-05 · tỷ lệ làm tròn luôn cộng đúng 100,00%', () => {
  const tyLe = baoCaoService.phanBoTyLe([1, 1, 1]);
  assert.deepStrictEqual(tyLe, [33.34, 33.33, 33.33]);
  assert.strictEqual(Math.round(tyLe.reduce((a, b) => a + b) * 100), 10000);
  assert.deepStrictEqual(baoCaoService.phanBoTyLe([0, 0]), [0, 0]);
});

// --- BM5.2 (Spec 4.3) -----------------------------------------------------------------

const KY_11 = { tuNgay: '2026-11-01', denNgay: '2026-12-01' };

test('TC-FN05-06 · mốc 01/10 có 10; T10 nhập 4 xuất 2; T11 nhập 5 xuất 2 → 12, +3, 15', () => {
  const dong = baoCaoService.tinhDongTonKho(
    vatTu({ NhapTruocKy: '4', XuatTruocKy: '2', NhapTrongKy: '5', XuatTrongKy: '2' }),
    KY_11,
    1
  );
  assert.deepStrictEqual([dong.tonDau, dong.phatSinh, dong.tonCuoi], [12, 3, 15]);
});

test('TC-FN05-07 · không phát sinh → tồn cuối = tồn đầu', () => {
  const dong = baoCaoService.tinhDongTonKho(vatTu({ TonDauKy: 12 }), KY_11, 1);
  assert.deepStrictEqual([dong.tonDau, dong.phatSinh, dong.tonCuoi], [12, 0, 12]);
});

test('TC-FN05-08 · nhập 2, xuất 5 → phát sinh −3, tồn cuối 9', () => {
  const dong = baoCaoService.tinhDongTonKho(
    vatTu({ TonDauKy: 12, NhapTrongKy: '2', XuatTrongKy: '5' }),
    KY_11,
    1
  );
  assert.deepStrictEqual([dong.phatSinh, dong.tonCuoi], [-3, 9]);
});

test('TC-FN05-09 · mốc chốt sau kỳ → báo thiếu dữ liệu, không tự điền 0', async () => {
  baoCaoRepoGia.tonKho = [vatTu({ NgayChotTon: ngay('2026-12-01') })];
  const bc = await baoCaoService.lapBaoCaoTonKhoThang(11, 2026);
  assert.strictEqual(bc.soVatTuThieuDuLieu, 1);
  assert.strictEqual(bc.danhSach[0].hasDuLieu, false);
  assert.strictEqual(bc.danhSach[0].tonDau, null);
  assert.strictEqual(bc.danhSach[0].tonCuoi, null);
});

test('TC-FN05-10 · mốc chốt giữa kỳ → tồn đầu là tồn mở đầu tại mốc', () => {
  const dong = baoCaoService.tinhDongTonKho(
    vatTu({ NgayChotTon: ngay('2026-11-15'), TonDauKy: 7, NhapTrongKy: '1' }),
    KY_11,
    1
  );
  assert.strictEqual(dong.isMocChotTrongKy, true);
  assert.deepStrictEqual([dong.tonDau, dong.tonCuoi], [7, 8]);
});
