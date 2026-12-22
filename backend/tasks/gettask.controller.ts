import type { Request, Response } from "express";
import * as tasksservice from "./getTasks.service.js";
import type { TaskInput } from "../models/Task.js";
import { normalizeRole } from "../middlewares/Role.middleware.js";

interface ValidationResult { errors: string[] }

const getAuthenticatedUserId = (req: Request): string | null => {
  return typeof req.user?.id === "string" ? req.user.id : null;
};

const isEmployee = (req: Request): boolean => {
  return normalizeRole(req.user?.role) === "employee";
};

const getRouteParam = (req: Request, name: string): string | null => {
  const value = req.params[name];

  return typeof value === "string" ? value : null;
};

const hasErrors = (value: unknown): value is ValidationResult => {
  return (
    typeof value === "object" &&
    value !== null &&
    "errors" in value &&
    Array.isArray(value.errors)
  );
};

export const gettasks = async (req: Request, res: Response) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        ok: false,
        message: "Usuario no autenticado",
      });
    }

    const data = await tasksservice.gettasks(userId);

    if (data.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "Sin tareas",
      });
    }
    return res.status(200).json({
      ok: true,
      data,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      ok: false,
      message: "Error al obtener tareas",
    });
  }
};

export const createtask = async (req: Request, res: Response) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        ok: false,
        message: "Usuario no autenticado",
      });
    }

    const payload: TaskInput = { ...(req.body as TaskInput) };
    if (isEmployee(req)) {
      payload.assignedTo = userId;
    }

    const task = await tasksservice.createtask(payload, req.user);

    if (hasErrors(task)) {
      return res.status(400).json({
        ok: false,
        message: task.errors,
      });
    }

    return res.status(201).json({
      ok: true,
      data: task,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      ok: false,
      message: "Error al crear tarea",
    });
  }
};

export const updatetask = async (req: Request, res: Response) => {
  try {
    const id = getRouteParam(req, "id");
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        ok: false,
        message: "Usuario no autenticado",
      });
    }

    if (!id) {
      return res.status(400).json({
        ok: false,
        message: "Id de tarea invalido",
      });
    }

    const existingTask = await tasksservice.gettaskbyid(id);
    if (!existingTask) {
      return res.status(404).json({
        ok: false,
        message: "Tarea no encontrada",
      });
    }

    const payload: TaskInput = { ...(req.body as TaskInput) };
    if (isEmployee(req)) {
      if (existingTask.assignedTo !== userId) {
        return res.status(403).json({
          ok: false,
          message: "No tienes permisos para editar esta tarea",
        });
      }
      payload.assignedTo = userId;
    }

    const task = await tasksservice.updatetask(id, payload);

    if (hasErrors(task)) {
      return res.status(400).json({
        ok: false,
        message: task.errors,
      });
    }

    if (!task) {
      return res.status(404).json({
        ok: false,
        message: "Tarea no encontrada",
      });
    }

    return res.status(200).json({
      ok: true,
      data: task,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      ok: false,
      message: "Error al actualizar tarea",
    });
  }
};

export const deletetask = async (req: Request, res: Response) => {
  try {
    const id = getRouteParam(req, "id");
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        ok: false,
        message: "Usuario no autenticado",
      });
    }

    if (!id) {
      return res.status(400).json({
        ok: false,
        message: "Id de tarea invalido",
      });
    }

    const existingTask = await tasksservice.gettaskbyid(id);
    if (!existingTask) {
      return res.status(404).json({
        ok: false,
        message: "Tarea no encontrada",
      });
    }

    if (isEmployee(req) && existingTask.assignedTo !== userId) {
      return res.status(403).json({
        ok: false,
        message: "No tienes permisos para eliminar esta tarea",
      });
    }

    const deleted = await tasksservice.deletetask(id);

    if (!deleted) {
      return res.status(404).json({
        ok: false,
        message: "Tarea no encontrada",
      });
    }

    return res.status(200).json({
      ok: true,
      message: "Tarea eliminada",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      ok: false,
      message: "Error al eliminar tarea",
    });
  }
};
