// Giả lập tầng Entity (repository) để kiểm thử Control (service/controller) không cần SQL Server.
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const duongDan = (tep) => require.resolve(path.join(SRC, tep));

/** Thay module trong require cache trước khi service nạp nó. */
const thayModule = (tep, giaTri) => {
  require.cache[duongDan(tep)] = {
    id: duongDan(tep),
    filename: duongDan(tep),
    loaded: true,
    exports: giaTri,
  };
};

/** Nạp lại module thật (bỏ bản cache cũ) sau khi đã thay các phụ thuộc. */
const napLai = (tep) => {
  delete require.cache[duongDan(tep)];
  return require(path.join(SRC, tep));
};

thayModule('config/db.js', { sql: {}, poolPromise: Promise.resolve({}) });

module.exports = { thayModule, napLai };
