import "../utils/loadEnv.js";
import fs from "fs";
import path from "path";
import * as bcrypt from "bcrypt";
import { pool } from "../utils/bdConnection.js";
import { ensureAccessTables } from "../access/access.service.js";

async function initLocalDb() {
  const schemaPath = path.resolve(process.cwd(), "database", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  console.log("[DB:INIT] Aplicando esquema SQL...");
  await pool.query(schemaSql);

  console.log("[DB:INIT] Inicializando matriz de permisos por rol...");
  await ensureAccessTables();

  const defaultPass = "Password123!";
  const hashedPass = await bcrypt.hash(defaultPass, 10);

  const seedUsers = [
    {
      clientId: "2026-AD-0001",
      names: "Admin",
      lastnames: "Principal",
      email: "admin@test.com",
      role: "admin",
      firstLogin: false,
    },
    {
      clientId: "2026-SU-0002",
      names: "Laura",
      lastnames: "Supervisor",
      email: "supervisor@test.com",
      role: "supervisor",
      firstLogin: false,
    },
    {
      clientId: "2026-EM-0003",
      names: "Carlos",
      lastnames: "Empleado",
      email: "employee@test.com",
      role: "Employee",
      firstLogin: false,
    },
  ];

  console.log("[DB:INIT] Insertando usuarios de prueba (si no existen)...");
  for (const u of seedUsers) {
    await pool.query(
      `INSERT INTO users ("Client_id", "User_names", "User_lastnames", "User_email", "User_pass", "Role", "Img_rute", "first_login")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT ("User_email") DO NOTHING`,
      [u.clientId, u.names, u.lastnames, u.email, hashedPass, u.role, null, u.firstLogin],
    );
  }

  const seedTasks = [
    {
      taskId: "TASK-001",
      title: "Revisar métricas semanales",
      priority: "high",
      status: "in process",
      description: "Validar avance de tareas en el Dashboard general",
      createdBy: "2026-AD-0001",
      assignedTo: "2026-AD-0001",
      dueDate: "2026-12-30",
    },
    {
      taskId: "TASK-002",
      title: "Supervisar entregas del equipo",
      priority: "medium",
      status: "pending",
      description: "Revisar lista de usuarios y estado de tareas asignadas",
      createdBy: "2026-AD-0001",
      assignedTo: "2026-SU-0002",
      dueDate: "2026-12-28",
    },
    {
      taskId: "TASK-003",
      title: "Completar reporte de actividades",
      priority: "low",
      status: "completed",
      description: "Subir resumen semanal de tareas completadas",
      createdBy: "2026-SU-0002",
      assignedTo: "2026-EM-0003",
      dueDate: "2026-12-25",
    },
    {
      taskId: "TASK-004",
      title: "Actualizar documentación interna",
      priority: "medium",
      status: "in process",
      description: "Documentar flujo de pruebas en entorno local",
      createdBy: "2026-EM-0003",
      assignedTo: "2026-EM-0003",
      dueDate: "2026-12-29",
    },
  ];

  console.log("[DB:INIT] Insertando tareas de prueba (si no existen)...");
  for (const t of seedTasks) {
    await pool.query(
      `INSERT INTO tasks ("Task_id", "title", "priority", "Status", "Description", "Createdby", "Assignedto", "Createat", "dueDate")
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), $8)
       ON CONFLICT ("Task_id") DO NOTHING`,
      [
        t.taskId,
        t.title,
        t.priority,
        t.status,
        t.description,
        t.createdBy,
        t.assignedTo,
        t.dueDate,
      ],
    );
  }

  console.log("\n[DB:INIT] Base de datos local lista.");
  console.log("Usuarios de prueba (contraseña para todos: Password123!):");
  console.log("  - Admin:      admin@test.com");
  console.log("  - Supervisor: supervisor@test.com");
  console.log("  - Employee:   employee@test.com");
}

initLocalDb()
  .catch((err) => {
    console.error("[DB:INIT] Error inicializando la base de datos local:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
