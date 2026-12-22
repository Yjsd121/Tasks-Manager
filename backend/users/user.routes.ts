import express from "express";
import * as controller from "./users.controller.js";
import upload from "../middlewares/uploads.middleware.js";
import {
  requireAnyPermission,
  requirePermission,
} from "../middlewares/Permission.middleware.js";

const router = express.Router();

// Rutas de sesión propia (cualquier rol autenticado)
router.get("/Me", controller.gettingMe);
router.put("/", controller.changeFirstPass);

// Lectura de usuarios según permisos dinámicos
router.get("/users", requirePermission("users:read"), controller.getUsers);
router.get(
  "/userid",
  requireAnyPermission("tasks:assign_any", "tasks:read_all", "users:read"),
  controller.getuserIDS,
);

// Gestión de usuarios según permisos dinámicos
router.post(
  "/create",
  requirePermission("users:create"),
  upload.single("Img_rute"),
  controller.createUser,
);
router.put(
  "/:id",
  requirePermission("users:update"),
  upload.single("Img_rute"),
  controller.updateUser,
);
router.delete(
  "/:id",
  requirePermission("users:delete"),
  controller.deleteUser,
);

export default router;
