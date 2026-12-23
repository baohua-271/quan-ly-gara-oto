const sql = require("mssql");
require("dotenv").config();

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

const poolPromise = new sql.ConnectionPool(dbConfig)
  .connect()
  .then((pool) => {
    console.log("✅ Đã kết nối thành công SQL Server 2022");
    return pool;
  })
  .catch((err) => {
    console.error("❌ Lỗi kết nối CSDL:", err);
    throw err;
  });

module.exports = { sql, poolPromise };
