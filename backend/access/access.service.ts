import { Query } from "../utils/Query.js";
import { normalizeRole } from "../middlewares/Role.middleware.js";

export interface PermissionDef {
  code: string;
  label: string;
  module: string;
  description: string;
}

export const SUPPORTED_ROLES = ["admin", "supervisor", "employee"] as const;
export type SupportedRole = (typeof SUPPORTED_ROLES)[number];

export const DEFAULT_PERMISSIONS: PermissionDef[] = [
  {
    code: "dashboard:view",
    label: "Ver Dashboard y estadísticas",
    module: "Dashboard",
    description: "Permite visualizar gráficas globales y resumen de progreso del equipo.",
  },
  {
    code: "users:read",
    label: "Ver usuarios",
    module: "Usuarios",
    description: "Permite ver el listado de empleados y su avance de tareas.",
  },
  {
    code: "users:create",
    label: "Crear usuarios",
    module: "Usuarios",
    description: "Permite registrar nuevos empleados y asignarles un rol.",
  },
  {
    code: "users:update",
    label: "Editar usuarios",
    module: "Usuarios",
    description: "Permite modificar datos, contraseña, foto o rol de los empleados.",
  },
  {
    code: "users:delete",
    label: "Eliminar usuarios",
    module: "Usuarios",
    description: "Permite eliminar cuentas de empleados del sistema.",
  },
  {
    code: "tasks:read_own",
    label: "Ver mis tareas",
    module: "Tareas",
    description: "Permite visualizar las tareas asignadas al usuario actual.",
  },
  {
    code: "tasks:read_all",
    label: "Ver todas las tareas",
    module: "Tareas",
    description: "Permite visualizar y filtrar las tareas asignadas a cualquier empleado.",
  },
  {
    code: "tasks:create",
    label: "Crear tareas",
    module: "Tareas",
    description: "Permite crear nuevas tareas en el sistema.",
  },
  {
    code: "tasks:assign_any",
    label: "Asignar tareas a otros",
    module: "Tareas",
    description: "Permite asignar tareas a cualquier empleado (sin esto, solo a sí mismo).",
  },
  {
    code: "tasks:manage_own",
    label: "Gestionar mis tareas",
    module: "Tareas",
    description: "Permite editar, cambiar estado y eliminar tareas propias.",
  },
  {
    code: "tasks:manage_any",
    label: "Gestionar tareas del equipo",
    module: "Tareas",
    description: "Permite editar, cambiar estado y eliminar tareas de cualquier usuario.",
  },
  {
    code: "access:manage",
    label: "Administrar niveles de acceso",
    module: "Seguridad",
    description: "Permite ver y modificar la matriz de permisos por rol.",
  },
];

const DEFAULT_ROLE_GRANTS: Record<SupportedRole, string[]> = {
  admin: DEFAULT_PERMISSIONS.map((p) => p.code),
  supervisor: [
    "dashboard:view",
    "users:read",
    "tasks:read_own",
    "tasks:read_all",
    "tasks:create",
    "tasks:assign_any",
    "tasks:manage_own",
    "tasks:manage_any",
  ],
  employee: ["tasks:read_own", "tasks:create", "tasks:manage_own"],
};

const rolePermissionsCache = new Map<string, Set<string>>();
let initPromise: Promise<void> | null = null;

export function invalidatePermissionsCache() {
  rolePermissionsCache.clear();
}

export async function ensureAccessTables(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await Query(`
        CREATE TABLE IF NOT EXISTS permissions (
          "code" VARCHAR(60) PRIMARY KEY,
          "label" VARCHAR(120) NOT NULL,
          "module" VARCHAR(60) NOT NULL,
          "description" TEXT NOT NULL
        )
      `);

      await Query(`
        CREATE TABLE IF NOT EXISTS role_permissions (
          "role" VARCHAR(30) NOT NULL,
          "permission_code" VARCHAR(60) NOT NULL REFERENCES permissions("code") ON DELETE CASCADE,
          "granted" BOOLEAN NOT NULL DEFAULT FALSE,
          PRIMARY KEY ("role", "permission_code")
        )
      `);

      for (const perm of DEFAULT_PERMISSIONS) {
        await Query(
          `INSERT INTO permissions ("code", "label", "module", "description")
           VALUES ($1, $2, $3, $4)
           ON CONFLICT ("code") DO UPDATE
           SET "label" = EXCLUDED."label",
               "module" = EXCLUDED."module",
               "description" = EXCLUDED."description"`,
          [perm.code, perm.label, perm.module, perm.description],
        );
      }

      for (const role of SUPPORTED_ROLES) {
        const grantedSet = new Set(DEFAULT_ROLE_GRANTS[role]);
        for (const perm of DEFAULT_PERMISSIONS) {
          await Query(
            `INSERT INTO role_permissions ("role", "permission_code", "granted")
             VALUES ($1, $2, $3)
             ON CONFLICT ("role", "permission_code") DO NOTHING`,
            [role, perm.code, grantedSet.has(perm.code)],
          );
        }
      }

      invalidatePermissionsCache();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }

  return initPromise;
}

export async function getPermissionsForRole(role?: string): Promise<string[]> {
  const normalized = normalizeRole(role);
  if (!normalized) return [];

  await ensureAccessTables();

  const cached = rolePermissionsCache.get(normalized);
  if (cached) {
    return Array.from(cached);
  }

  const rows = await Query<{ permission_code: string }>(
    `SELECT "permission_code"
     FROM role_permissions
     WHERE "role" = $1 AND "granted" = TRUE`,
    [normalized],
  );

  const set = new Set(rows.map((r) => r.permission_code));
  rolePermissionsCache.set(normalized, set);
  return Array.from(set);
}

export async function roleHasPermission(
  role: string | undefined,
  permissionCode: string,
): Promise<boolean> {
  const perms = await getPermissionsForRole(role);
  return perms.includes(permissionCode);
}

export async function getAccessMatrix() {
  await ensureAccessTables();

  const permissions = await Query<PermissionDef>(
    `SELECT "code", "label", "module", "description"
     FROM permissions
     ORDER BY "module", "code"`,
  );

  const grants = await Query<{
    role: string;
    permission_code: string;
    granted: boolean;
  }>(`SELECT "role", "permission_code", "granted" FROM role_permissions`);

  const matrix: Record<string, Record<string, boolean>> = {};
  for (const role of SUPPORTED_ROLES) {
    matrix[role] = {};
    for (const perm of permissions) {
      matrix[role][perm.code] = false;
    }
  }

  for (const row of grants) {
    const roleKey = normalizeRole(row.role);
    if (matrix[roleKey]) {
      matrix[roleKey][row.permission_code] = Boolean(row.granted);
    }
  }

  return {
    roles: [...SUPPORTED_ROLES],
    permissions,
    matrix,
  };
}

export async function updateRolePermission(
  role: string,
  permissionCode: string,
  granted: boolean,
): Promise<{ ok: true } | { ok: false; message: string; status: number }> {
  const normalizedRole = normalizeRole(role);

  if (!SUPPORTED_ROLES.includes(normalizedRole as SupportedRole)) {
    return { ok: false, message: "Rol no válido", status: 400 };
  }

  if (normalizedRole === "admin" && permissionCode === "access:manage" && !granted) {
    return {
      ok: false,
      message: "No se puede revocar el permiso de administración de acceso al rol admin.",
      status: 400,
    };
  }

  const existingPerm = await Query<{ code: string }>(
    `SELECT "code" FROM permissions WHERE "code" = $1`,
    [permissionCode],
  );
  if (existingPerm.length === 0) {
    return { ok: false, message: "Permiso no encontrado", status: 404 };
  }

  await Query(
    `INSERT INTO role_permissions ("role", "permission_code", "granted")
     VALUES ($1, $2, $3)
     ON CONFLICT ("role", "permission_code")
     DO UPDATE SET "granted" = EXCLUDED."granted"`,
    [normalizedRole, permissionCode, granted],
  );

  invalidatePermissionsCache();
  return { ok: true };
}
