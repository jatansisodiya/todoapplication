/*
    ============================================================
    Todo Management Application - Auth Database Setup Script
    Database: TODOManagement
    Execute this script in SSMS (SQL Server Management Studio)
    ============================================================
*/

USE TODOManagement;
GO

-- 1. Create Users Table
IF NOT EXISTS (
    SELECT 1
    FROM sys.tables
    WHERE name = N'Users' AND schema_id = SCHEMA_ID(N'dbo')
)
BEGIN
    CREATE TABLE dbo.Users
    (
        UserId       INT IDENTITY(1, 1) NOT NULL PRIMARY KEY,
        FullName     NVARCHAR(150)      NOT NULL,
        Email        NVARCHAR(255)      NOT NULL,
        PasswordHash NVARCHAR(500)      NOT NULL,
        CreatedAt    DATETIME2(3)       NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT UQ_Users_Email UNIQUE (Email)
    );
END
GO

-- 2. Stored Procedure: Get User By Email (used by Login & duplicate check)
CREATE OR ALTER PROCEDURE dbo.usp_GetUserByEmail
    @Email NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        UserId,
        FullName,
        Email,
        PasswordHash
    FROM dbo.Users
    WHERE LOWER(Email) = LOWER(@Email);
END
GO

-- 3. Stored Procedure: Get User By Id (never returns PasswordHash)
CREATE OR ALTER PROCEDURE dbo.usp_GetUserById
    @UserId INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        UserId,
        FullName,
        Email
    FROM dbo.Users
    WHERE UserId = @UserId;
END
GO

-- 4. Stored Procedure: Register User
CREATE OR ALTER PROCEDURE dbo.usp_RegisterUser
    @FullName     NVARCHAR(150),
    @Email        NVARCHAR(255),
    @PasswordHash NVARCHAR(500)
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO dbo.Users (FullName, Email, PasswordHash)
    VALUES (@FullName, LOWER(@Email), @PasswordHash);

    DECLARE @NewUserId INT = CAST(SCOPE_IDENTITY() AS INT);

    SELECT
        UserId,
        FullName,
        Email
    FROM dbo.Users
    WHERE UserId = @NewUserId;
END
GO
