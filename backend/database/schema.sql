-- Esquema de base de datos PostgreSQL para Tasks-Manager (Local / Producción)

CREATE TABLE IF NOT EXISTS users (
  "id" SERIAL PRIMARY KEY,
  "Client_id" VARCHAR(50) UNIQUE NOT NULL,
  "User_names" VARCHAR(100) NOT NULL,
  "User_lastnames" VARCHAR(100) NOT NULL,
  "User_email" VARCHAR(150) UNIQUE NOT NULL,
  "User_pass" TEXT NOT NULL,
  "Role" VARCHAR(30) NOT NULL,
  "Img_rute" TEXT,
  "first_login" BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS tasks (
  "id" SERIAL PRIMARY KEY,
  "Task_id" VARCHAR(50) UNIQUE NOT NULL,
  "title" VARCHAR(200) NOT NULL,
  "priority" VARCHAR(30) NOT NULL,
  "Status" VARCHAR(30) NOT NULL DEFAULT 'pending',
  "Description" TEXT NOT NULL,
  "Createdby" VARCHAR(150),
  "Assignedto" VARCHAR(50) REFERENCES users("Client_id") ON DELETE SET NULL,
  "Createat" TIMESTAMP NOT NULL DEFAULT NOW(),
  "dueDate" DATE
);

CREATE TABLE IF NOT EXISTS permissions (
  "code" VARCHAR(60) PRIMARY KEY,
  "label" VARCHAR(120) NOT NULL,
  "module" VARCHAR(60) NOT NULL,
  "description" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS role_permissions (
  "role" VARCHAR(30) NOT NULL,
  "permission_code" VARCHAR(60) NOT NULL REFERENCES permissions("code") ON DELETE CASCADE,
  "granted" BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY ("role", "permission_code")
);
