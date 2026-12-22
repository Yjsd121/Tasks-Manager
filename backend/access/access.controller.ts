import type { Request, Response } from "express";
import * as AccessService from "./access.service.js";

export const getMatrix = async (_req: Request, res: Response) => {
  try {
    const data = await AccessService.getAccessMatrix();
    return res.status(200).json({
      ok: true,
      data,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      ok: false,
      message: "Error al obtener matriz de niveles de acceso",
    });
  }
};

export const updatePermission = async (req: Request, res: Response) => {
  try {
    const { role, permissionCode, granted } = req.body as {
      role?: string;
      permissionCode?: string;
      granted?: boolean;
    };

    if (!role || !permissionCode || typeof granted !== "boolean") {
      return res.status(400).json({
        ok: false,
        message: "Parámetros inválidos (role, permissionCode y granted son requeridos)",
      });
    }

    const result = await AccessService.updateRolePermission(
      role,
      permissionCode,
      granted,
    );

    if (!result.ok) {
      return res.status(result.status).json({
        ok: false,
        message: result.message,
      });
    }

    const updatedMatrix = await AccessService.getAccessMatrix();
    return res.status(200).json({
      ok: true,
      data: updatedMatrix,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      ok: false,
      message: "Error al actualizar permiso",
    });
  }
};
