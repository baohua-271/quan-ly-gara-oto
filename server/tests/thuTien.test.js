const { test, beforeEach } = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const { thayModule, napLai } = require('./giaLap');

// ---------------------------------------------------------------------------
// CSDL giả: một hồ sơ xe; giao dịch ghi vào bản nháp, chỉ COMMIT mới chép vào dữ liệu thật.
// ---------------------------------------------------------------------------
let duLieu;
let nhap;
const saoChep = (giaTri) => structuredClone(giaTri);

const thuTienRepoGia = {
  async moGiaoDich() {
    nhap = saoChep(duLieu);
    return {
      commit: async () => {
        duLieu = nhap;
      },
      rollback: async () => {},
    };
  },
  async khoaYeuCauDaXuLy(tx, { maTK, thaoTac, khoaYeuCau }) {
    const yc = nhap.yeuCau.find(
      (y) => y.maTK === maTK && y.thaoTac === thaoTac && y.khoaYeuCau === khoaYeuCau
    );
    return yc ? { MaBamNoiDung: yc.maBamNoiDung, MaKetQua: String(yc.maKetQua) } : null;
  },
  async khoaHoSoXe(tx, maXe) {
    return nhap.xe[maXe] ? { ...nhap.xe[maXe] } : null;
  },
  async themPhieuThu(tx, phieu) {
    const ma = nhap.phieuThu.length + 1;
    nhap.phieuThu.push({ ...phieu, maPhieuThu: ma });
    return { MaPhieuThu: String(ma), NoSauThu: String(phieu.noTruocThu - phieu.soTienThu) };
  },
  async capNhatCongNo(tx, { maXe, soTienThu, noTruocThu }) {
    const xe = nhap.xe[maXe];
    if (Number(xe.TienNo) !== noTruocThu || Number(xe.TienNo) < soTienThu) return 0;
    xe.TienNo = String(Number(xe.TienNo) - soTienThu);
    return 1;
  },
  async ghiYeuCauDaXuLy(tx, yc) {
    nhap.yeuCau.push(yc);
  },
  async layPhieuThuTheoMa(ma, tx) {
    const p = (tx ? nhap : duLieu).phieuThu.find((x) => x.maPhieuThu === Number(ma));
    return (
      p && {
        MaPhieuThu: String(p.maPhieuThu),
        MaXe: String(p.maXe),
        NgayThuTien: new Date(`${p.ngayThuTien}T00:00:00Z`),
        SoTienThu: String(p.soTienThu),
        NoTruocThu: String(p.noTruocThu),
        NoSauThu: String(p.noTruocThu - p.soTienThu),
        BienSoApDung: p.bienSoApDung,
        ChuXeApDung: p.chuXeApDung,
        DienThoaiApDung: p.dienThoaiApDung,
        EmailApDung: p.emailApDung,
        GhiChu: p.ghiChu,
      }
    );
  },
};

thayModule('repositories/thuTien.repo.js', thuTienRepoGia);
thayModule('repositories/nhatKy.repo.js', {
  async ghiNhatKy(dong, tx) {
    (tx ? nhap : duLieu).nhatKy.push(dong);
  },
});
const thuTienService = napLai('services/thuTien.service.js');
const thuTienController = napLai('controllers/thuTien.controller.js');

const THU_NGAN = { maTK: 4, vaiTro: 'ThuNgan' };
const yeuCau = (ghiDe = {}) => ({
  khoaYeuCau: crypto.randomUUID(),
  maXe: 1,
  ngayThuTien: '2026-11-10',
  soTienThu: 350000,
  ghiChu: null,
  ...ghiDe,
});
const loiCoMa = (errorCode) => (err) => {
  assert.strictEqual(err.errorCode, errorCode, err.message);
  return true;
};

beforeEach(() => {
  duLieu = {
    xe: {
      1: {
        MaXe: '1',
        BienSo: '51A-123.45',
        TenChuXe: 'Nguyễn Thị Lan',
        DienThoai: '0909123456',
        Email: 'lan.nguyen@example.com',
        NgayChotNo: new Date('2026-10-01T00:00:00Z'),
        TienNo: '500000',
      },
    },
    phieuThu: [],
    yeuCau: [],
    nhatKy: [],
  };
});

// --- QĐ4: bảng tình huống Spec 3.4 -------------------------------------------------

test('TC-FN04-01 · nợ 500.000, thu 350.000 → chấp nhận, còn 150.000', async () => {
  const { phieuThu, isGuiLap } = await thuTienService.lapPhieuThu(THU_NGAN, yeuCau());
  assert.strictEqual(isGuiLap, false);
  assert.strictEqual(phieuThu.noTruocThu, 500000);
  assert.strictEqual(phieuThu.noSauThu, 150000);
  assert.strictEqual(duLieu.xe[1].TienNo, '150000');
});

test('TC-FN04-02 · thu đúng bằng nợ → còn 0', async () => {
  const { phieuThu } = await thuTienService.lapPhieuThu(THU_NGAN, yeuCau({ soTienThu: 500000 }));
  assert.strictEqual(phieuThu.noSauThu, 0);
  assert.strictEqual(duLieu.xe[1].TienNo, '0');
});

test('TC-FN04-03 · thu vượt 1 đồng → từ chối, nợ giữ nguyên, không tạo phiếu', async () => {
  await assert.rejects(
    thuTienService.lapPhieuThu(THU_NGAN, yeuCau({ soTienThu: 500001 })),
    loiCoMa('SO_TIEN_THU_VUOT_CONG_NO')
  );
  assert.strictEqual(duLieu.xe[1].TienNo, '500000');
  assert.strictEqual(duLieu.phieuThu.length, 0);
});

test('TC-FN04-04 · thu 0 hoặc số âm → từ chối', async () => {
  for (const soTienThu of [0, -1]) {
    await assert.rejects(
      thuTienService.lapPhieuThu(THU_NGAN, yeuCau({ soTienThu })),
      loiCoMa('SO_TIEN_THU_KHONG_HOP_LE')
    );
  }
  assert.strictEqual(duLieu.phieuThu.length, 0);
});

test('TC-FN04-05 · nợ 0, thu 1 đồng → từ chối (không thu trước)', async () => {
  duLieu.xe[1].TienNo = '0';
  await assert.rejects(
    thuTienService.lapPhieuThu(THU_NGAN, yeuCau({ soTienThu: 1 })),
    loiCoMa('XE_KHONG_CON_NO')
  );
});

test('TC-FN04-06 · hai quầy cùng thấy nợ 500.000: 350.000 rồi 200.000 → khoản sau bị từ chối', async () => {
  await thuTienService.lapPhieuThu(THU_NGAN, yeuCau({ soTienThu: 350000 }));
  await assert.rejects(
    thuTienService.lapPhieuThu({ maTK: 5 }, yeuCau({ soTienThu: 200000 })),
    (err) => err.errorCode === 'SO_TIEN_THU_VUOT_CONG_NO' && err.chiTiet.tienNoHienTai === 150000
  );
  assert.strictEqual(duLieu.xe[1].TienNo, '150000');
});

// --- Ngày thu -----------------------------------------------------------------------

test('TC-FN04-07 · ngày thu trước ngày chốt nợ hoặc ở tương lai → từ chối', async () => {
  await assert.rejects(
    thuTienService.lapPhieuThu(THU_NGAN, yeuCau({ ngayThuTien: '2026-09-30' })),
    loiCoMa('NGAY_THU_TRUOC_NGAY_CHOT_NO')
  );
  await assert.rejects(
    thuTienService.lapPhieuThu(THU_NGAN, yeuCau({ ngayThuTien: '2999-01-01' })),
    loiCoMa('NGAY_THU_TRONG_TUONG_LAI')
  );
});

// --- Chống gửi lặp (Spec 8.2) ----------------------------------------------------------

test('TC-FN04-08 · gửi lại cùng khóa, cùng nội dung → trả kết quả cũ, không trừ nợ lần hai', async () => {
  const lan1 = yeuCau();
  const kq1 = await thuTienService.lapPhieuThu(THU_NGAN, lan1);
  const kq2 = await thuTienService.lapPhieuThu(THU_NGAN, { ...lan1 });
  assert.strictEqual(kq2.isGuiLap, true);
  assert.strictEqual(kq2.phieuThu.maPhieuThu, kq1.phieuThu.maPhieuThu);
  assert.strictEqual(duLieu.phieuThu.length, 1);
  assert.strictEqual(duLieu.xe[1].TienNo, '150000');
});

test('TC-FN04-09 · dùng lại khóa với nội dung khác → từ chối', async () => {
  const lan1 = yeuCau();
  await thuTienService.lapPhieuThu(THU_NGAN, lan1);
  await assert.rejects(
    thuTienService.lapPhieuThu(THU_NGAN, { ...lan1, soTienThu: 100000 }),
    loiCoMa('KHOA_YEU_CAU_DA_DUNG')
  );
  assert.strictEqual(duLieu.xe[1].TienNo, '150000');
});

// --- Giao dịch nguyên tử (Spec 8.1) -------------------------------------------------

test('TC-FN04-10 · lỗi ở bước ghi sau → ROLLBACK, không có phiếu dở dang', async () => {
  const goc = thuTienRepoGia.ghiYeuCauDaXuLy;
  thuTienRepoGia.ghiYeuCauDaXuLy = async () => {
    throw Object.assign(new Error('mat ket noi'), { number: 1205 });
  };
  try {
    await assert.rejects(
      thuTienService.lapPhieuThu(THU_NGAN, yeuCau()),
      loiCoMa('GIAO_DICH_XUNG_DOT')
    );
  } finally {
    thuTienRepoGia.ghiYeuCauDaXuLy = goc;
  }
  assert.strictEqual(duLieu.phieuThu.length, 0);
  assert.strictEqual(duLieu.xe[1].TienNo, '500000');
});

// --- Bản chụp và nhật ký -------------------------------------------------------------

test('TC-FN04-11 · phiếu lưu bản chụp biển số, chủ xe, điện thoại, email lúc thu', async () => {
  const { phieuThu } = await thuTienService.lapPhieuThu(THU_NGAN, yeuCau());
  duLieu.xe[1].TenChuXe = 'Chủ mới';
  assert.strictEqual(phieuThu.bienSoApDung, '51A-123.45');
  assert.strictEqual(phieuThu.chuXeApDung, 'Nguyễn Thị Lan');
  assert.strictEqual(phieuThu.emailApDung, 'lan.nguyen@example.com');
  assert.strictEqual(duLieu.phieuThu[0].chuXeApDung, 'Nguyễn Thị Lan');
});

test('TC-FN04-12 · nhật ký ghi thành công và từ chối', async () => {
  await thuTienService.lapPhieuThu(THU_NGAN, yeuCau());
  await thuTienService.lapPhieuThu(THU_NGAN, yeuCau({ soTienThu: 999999 })).catch(() => {});
  assert.deepStrictEqual(
    duLieu.nhatKy.map((d) => d.ketQua),
    ['ThanhCong', 'TuChoi']
  );
  assert.deepStrictEqual(duLieu.nhatKy[0].giaTriTruoc, { maXe: 1, tienNo: 500000 });
});

// --- Kiểm tra đầu vào ở controller -------------------------------------------------

const goiController = async (body) => {
  let loi = null;
  let phanHoi = null;
  const res = {
    status(ma) {
      this.ma = ma;
      return this;
    },
    json(noiDung) {
      phanHoi = { ma: this.ma, noiDung };
    },
  };
  await thuTienController.lapPhieuThu({ body, user: THU_NGAN }, res, (err) => {
    loi = err;
  });
  return { loi, phanHoi };
};

test('TC-FN04-13 · controller từ chối số tiền lẻ, email sai, thiếu khóa và ghi nhật ký', async () => {
  const hopLe = { ...yeuCau(), khoaYeuCau: crypto.randomUUID() };
  const truongHop = [
    [{ ...hopLe, soTienThu: 1.5 }, 'SO_TIEN_THU_KHONG_HOP_LE'],
    [{ ...hopLe, soTienThu: '12a' }, 'SO_TIEN_THU_KHONG_HOP_LE'],
    [{ ...hopLe, emailApDung: 'abc' }, 'EMAIL_KHONG_HOP_LE'],
    [{ ...hopLe, khoaYeuCau: 'khong-phai-uuid' }, 'THIEU_KHOA_YEU_CAU'],
    [{ ...hopLe, ngayThuTien: '2026-02-30' }, 'NGAY_THU_KHONG_HOP_LE'],
  ];
  for (const [body, ma] of truongHop) {
    const { loi } = await goiController(body);
    assert.strictEqual(loi?.errorCode, ma);
  }
  assert.strictEqual(duLieu.nhatKy.filter((d) => d.ketQua === 'TuChoi').length, truongHop.length);
});

test('TC-FN04-14 · controller trả 201 khi tạo mới, 200 khi gửi lặp', async () => {
  const body = yeuCau();
  const lan1 = await goiController(body);
  const lan2 = await goiController(body);
  assert.strictEqual(lan1.phanHoi.ma, 201);
  assert.strictEqual(lan2.phanHoi.ma, 200);
  assert.strictEqual(lan2.phanHoi.noiDung.data.isGuiLap, true);
});

// --- Nhánh lỗi bổ sung (đợt kiểm chứng 30/12/2026) -----------------------------------

/** Chạy hanhDong với một hàm của repository giả bị thay tạm. */
const thayTam = async (tenHam, hamMoi, hanhDong) => {
  const goc = thuTienRepoGia[tenHam];
  thuTienRepoGia[tenHam] = hamMoi;
  try {
    await hanhDong();
  } finally {
    thuTienRepoGia[tenHam] = goc;
  }
};
const kiemTraKhongGhiSo = () => {
  assert.strictEqual(duLieu.xe[1].TienNo, '500000');
  assert.strictEqual(duLieu.phieuThu.length, 0);
  assert.strictEqual(duLieu.yeuCau.length, 0);
};

test('TC-FN04-15 · xe không tồn tại → 404, không tạo phiếu', async () => {
  await assert.rejects(
    thuTienService.lapPhieuThu(THU_NGAN, yeuCau({ maXe: 999 })),
    (err) => err.statusCode === 404 && err.errorCode === 'KHONG_TIM_THAY_XE'
  );
  kiemTraKhongGhiSo();
});

test('TC-FN04-16 · không cập nhật được công nợ → 409, phiếu đã thêm bị hoàn tác', async () => {
  await thayTam(
    'capNhatCongNo',
    async () => 0,
    () =>
      assert.rejects(
        thuTienService.lapPhieuThu(THU_NGAN, yeuCau()),
        (err) => err.statusCode === 409 && err.errorCode === 'CONG_NO_DA_THAY_DOI'
      )
  );
  kiemTraKhongGhiSo();
});

test('TC-FN04-17 · lỗi SQL trùng khóa, vi phạm ràng buộc → mã lỗi rõ ràng, hoàn tác', async () => {
  const truongHop = [
    [2601, 409, 'YEU_CAU_DANG_XU_LY'],
    [2627, 409, 'YEU_CAU_DANG_XU_LY'],
    [547, 400, 'VI_PHAM_RANG_BUOC_DU_LIEU'],
  ];
  for (const [number, statusCode, errorCode] of truongHop) {
    await thayTam(
      'ghiYeuCauDaXuLy',
      async () => {
        throw Object.assign(new Error('loi SQL'), { number });
      },
      () =>
        assert.rejects(
          thuTienService.lapPhieuThu(THU_NGAN, yeuCau()),
          (err) => err.statusCode === statusCode && err.errorCode === errorCode
        )
    );
    kiemTraKhongGhiSo();
  }
});

test('TC-FN04-18 · xem phiếu thu hoặc xe không tồn tại → 404', async () => {
  await assert.rejects(thuTienService.layPhieuThu(999), loiCoMa('KHONG_TIM_THAY_PHIEU_THU'));
  await thayTam(
    'layXeTheoMa',
    async () => null,
    () => assert.rejects(thuTienService.layThongTinThuTien(999), loiCoMa('KHONG_TIM_THAY_XE'))
  );
});
