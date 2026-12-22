import express from "express";
import * as controller from "./users.controller.js";
import upload from "../middlewares/uploads.middleware.js";
import { requireRole } from "../middlewares/Role.middleware.js";

const router = express.Router();

// Rutas de sesión propia (cualquier rol autenticado)
router.get("/Me", controller.gettingMe);
router.put("/", controller.changeFirstPass);

// Lectura de usuarios (admin y supervisor)
router.get("/users", requireRole("admin", "supervisor"), controller.getUsers);
router.get("/userid", requireRole("admin", "supervisor"), controller.getuserIDS);

// Gestión completa de usuarios (solo admin)
router.post("/create", requireRole("admin"), upload.single("Img_rute"), controller.createUser);
router.put("/:id", requireRole("admin"), upload.single("Img_rute"), controller.updateUser);
router.delete("/:id", requireRole("admin"), controller.deleteUser);

export default router;
