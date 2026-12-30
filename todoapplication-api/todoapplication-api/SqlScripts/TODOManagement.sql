/*
    ============================================================
    Todo Management Application - MSSQL Database Setup Script
    Database: TODOManagement
    Execute this script in SSMS (SQL Server Management Studio)
    ============================================================
*/

-- 1. Create Database if it does not exist
IF NOT EXISTS (SELECT 1 FROM sys.databases WHERE name = N'TODOManagement')
BEGIN
    CREATE DATABASE TODOManagement;
END
GO

USE TODOManagement;
GO

-- 2. Create Todos Table
IF NOT EXISTS (
    SELECT 1
    FROM sys.tables
    WHERE name = N'Todos' AND schema_id = SCHEMA_ID(N'dbo')
)
BEGIN
    CREATE TABLE dbo.Todos
    (
        Id        INT IDENTITY(1, 1) NOT NULL PRIMARY KEY,
        Title     NVARCHAR(255)      NOT NULL,
        Completed BIT                NOT NULL CONSTRAINT DF_Todos_Completed DEFAULT (0),
        UserId    INT                NOT NULL CONSTRAINT DF_Todos_UserId DEFAULT (1),
        CreatedAt DATETIME2(3)       NOT NULL CONSTRAINT DF_Todos_CreatedAt DEFAULT (SYSUTCDATETIME()),
        UpdatedAt DATETIME2(3)       NULL
    );
END
GO

-- 3. Stored Procedure: Get All Todos for a User
CREATE OR ALTER PROCEDURE dbo.usp_GetAllTodos
    @UserId INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        Id,
        Title,
        Completed,
        UserId
    FROM dbo.Todos
    WHERE UserId = @UserId
    ORDER BY Id DESC;
END
GO

-- 4. Stored Procedure: Get Todo By Id for a User
CREATE OR ALTER PROCEDURE dbo.usp_GetTodoById
    @Id     INT,
    @UserId INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        Id,
        Title,
        Completed,
        UserId
    FROM dbo.Todos
    WHERE Id = @Id
      AND UserId = @UserId;
END
GO

-- 5. Stored Procedure: Create Todo
CREATE OR ALTER PROCEDURE dbo.usp_CreateTodo
    @Title     NVARCHAR(255),
    @Completed BIT,
    @UserId    INT
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO dbo.Todos (Title, Completed, UserId)
    VALUES (@Title, @Completed, @UserId);

    DECLARE @NewId INT = CAST(SCOPE_IDENTITY() AS INT);

    SELECT
        Id,
        Title,
        Completed,
        UserId
    FROM dbo.Todos
    WHERE Id = @NewId;
END
GO

-- 6. Stored Procedure: Update Todo for a User
CREATE OR ALTER PROCEDURE dbo.usp_UpdateTodo
    @Id        INT,
    @Title     NVARCHAR(255),
    @Completed BIT,
    @UserId    INT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Todos
    SET
        Title     = @Title,
        Completed = @Completed,
        UpdatedAt = SYSUTCDATETIME()
    WHERE Id = @Id
      AND UserId = @UserId;

    IF @@ROWCOUNT = 0
    BEGIN
        SELECT
            CAST(NULL AS INT) AS Id,
            CAST(NULL AS NVARCHAR(255)) AS Title,
            CAST(NULL AS BIT) AS Completed,
            CAST(NULL AS INT) AS UserId
        WHERE 1 = 0;
        RETURN;
    END

    SELECT
        Id,
        Title,
        Completed,
        UserId
    FROM dbo.Todos
    WHERE Id = @Id
      AND UserId = @UserId;
END
GO

-- 7. Stored Procedure: Delete Todo for a User
CREATE OR ALTER PROCEDURE dbo.usp_DeleteTodo
    @Id     INT,
    @UserId INT
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM dbo.Todos
    WHERE Id = @Id
      AND UserId = @UserId;

    SELECT @@ROWCOUNT AS AffectedRows;
END
GO

-- 8. Optional Seed Data (25 Todos for Pagination & Debounced Search demo)
IF NOT EXISTS (SELECT 1 FROM dbo.Todos)
BEGIN
    INSERT INTO dbo.Todos (Title, Completed, UserId) VALUES
        (N'Set up .NET 10 Web API project', 1, 1),
        (N'Configure MSSQL connection string', 1, 1),
        (N'Create Todos table and stored procedures', 1, 1),
        (N'Implement ExecuteInTransactionAsync in DLTodo', 1, 1),
        (N'Add validation logic in TodoRepository', 1, 1),
        (N'Configure global exception middleware', 1, 1),
        (N'Standardize ApiResponse wrapper', 1, 1),
        (N'Build common fetch helper in api.ts', 1, 1),
        (N'Create useDebounce hook with 500ms delay', 1, 1),
        (N'Implement Todo table with status badges', 1, 1),
        (N'Build client-side pagination (10 per page)', 0, 1),
        (N'Add controlled form validation for Title', 0, 1),
        (N'Test Create Todo POST endpoint', 0, 1),
        (N'Test Update Todo PUT endpoint', 0, 1),
        (N'Test Delete Todo confirmation dialog', 0, 1),
        (N'Review Login and Register pages', 0, 1),
        (N'Verify ProtectedRoute redirection', 0, 1),
        (N'Check CORS configuration for Vite client', 0, 1),
        (N'Inspect network requests in DevTools', 0, 1),
        (N'Test case-insensitive search filtering', 0, 1),
        (N'Check pagination reset after search', 0, 1),
        (N'Check pagination adjustment after delete', 0, 1),
        (N'Verify error banner when API is offline', 0, 1),
        (N'Review TypeScript build output', 0, 1),
        (N'Prepare laptop demo for interview round', 0, 1);
END
GO
