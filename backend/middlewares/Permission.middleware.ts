import type { NextFunction, Request, Response } from "express";
import { getPermissionsForRole } from "../access/access.service.js";

export function requirePermission(permissionCode: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const permissions = await getPermissionsForRole(req.user?.role);

      if (!permissions.includes(permissionCode)) {
        return res.status(403).json({
          ok: false,
          message: "No tienes permisos para realizar esta acción.",
        });
      }

      next();
    } catch (err) {
      console.error(err);
      return res.status(500).json({
        ok: false,
        message: "Error al verificar permisos",
      });
    }
  };
}

export function requireAnyPermission(...permissionCodes: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const permissions = await getPermissionsForRole(req.user?.role);
      const allowed = permissionCodes.some((code) => permissions.includes(code));

      if (!allowed) {
        return res.status(403).json({
          ok: false,
          message: "No tienes permisos para realizar esta acción.",
        });
      }

      next();
    } catch (err) {
      console.error(err);
      return res.status(500).json({
        ok: false,
        message: "Error al verificar permisos",
      });
    }
  };
}
