import type { NextFunction, Request, Response } from "express";

export function normalizeRole(role?: string): string {
  return (role ?? "").trim().toLowerCase();
}

export function requireRole(...allowedRoles: string[]) {
  const normalizedAllowed = allowedRoles.map((r) => r.trim().toLowerCase());

  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = normalizeRole(req.user?.role);

    if (!userRole || !normalizedAllowed.includes(userRole)) {
      return res.status(403).json({
        ok: false,
        message: "No tienes permisos para realizar esta acción.",
      });
    }

    next();
  };
}
