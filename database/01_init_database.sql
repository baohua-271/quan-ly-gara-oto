/*
    01_init_database.sql
    Khoi tao database QuanLyGaraOto tren SQL Server 2022.

    AN TOAN:
    - Khong DROP DATABASE.
    - Khong xoa du lieu neu database da ton tai.
    - Co the chay lai de kiem tra/cau hinh Snapshot Isolation.
*/

USE [master];
GO

IF DB_ID(N'QuanLyGaraOto') IS NULL
BEGIN
    EXEC (N'CREATE DATABASE [QuanLyGaraOto];');
    PRINT N'Da tao database QuanLyGaraOto.';
END
ELSE
BEGIN
    PRINT N'Database QuanLyGaraOto da ton tai; giu nguyen du lieu hien co.';
END;
GO

/*
    RCSI: cac truy van READ COMMITTED doc phien ban du lieu nhat quan,
    giup bao cao khong can dung NOLOCK.
    Neu SQL Server bao database dang duoc su dung, dong cac query window/
    ket noi dang mo toi QuanLyGaraOto roi chay lai lenh ALTER DATABASE nay.
*/
IF EXISTS
(
    SELECT 1
    FROM sys.databases
    WHERE name = N'QuanLyGaraOto'
      AND is_read_committed_snapshot_on = 0
)
BEGIN
    ALTER DATABASE [QuanLyGaraOto] SET READ_COMMITTED_SNAPSHOT ON;
END;
GO

/* Cho phep transaction chu dong su dung SET TRANSACTION ISOLATION LEVEL SNAPSHOT. */
IF EXISTS
(
    SELECT 1
    FROM sys.databases
    WHERE name = N'QuanLyGaraOto'
      AND snapshot_isolation_state = 0
)
BEGIN
    ALTER DATABASE [QuanLyGaraOto] SET ALLOW_SNAPSHOT_ISOLATION ON;
END;
GO

/* SQL Server 2022: compatibility level 160. */
IF EXISTS
(
    SELECT 1
    FROM sys.databases
    WHERE name = N'QuanLyGaraOto'
      AND compatibility_level <> 160
)
BEGIN
    ALTER DATABASE [QuanLyGaraOto] SET COMPATIBILITY_LEVEL = 160;
END;
GO

PRINT N'Hoan tat 01_init_database.sql.';
GO
