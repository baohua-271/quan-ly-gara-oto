'use strict';

const { sql } = require('./dbPool');

// Shared SQL Server types. For variable-length types, call the exported type:
// sqlTypes.NVarChar(100), sqlTypes.VarChar(20), sqlTypes.Binary(32), etc.
module.exports = Object.freeze({
    Int: sql.Int,
    BigInt: sql.BigInt,
    SmallInt: sql.SmallInt,
    TinyInt: sql.TinyInt,
    Bit: sql.Bit,

    Date: sql.Date,
    DateTime2: sql.DateTime2,

    Char: sql.Char,
    VarChar: sql.VarChar,
    NChar: sql.NChar,
    NVarChar: sql.NVarChar,
    Text: sql.Text,
    NText: sql.NText,

    Binary: sql.Binary,
    VarBinary: sql.VarBinary,
    UniqueIdentifier: sql.UniqueIdentifier,

    Decimal: sql.Decimal,
    Numeric: sql.Numeric,

    MAX: sql.MAX
});
