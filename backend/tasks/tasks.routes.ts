import express from "express";
import * as controller from "./gettask.controller.js";
import { requirePermission } from "../middlewares/Permission.middleware.js";

const router = express.Router();

router.get("/all", requirePermission("tasks:read_all"), controller.getAllTasks);
router.get("/", requirePermission("tasks:read_own"), controller.gettasks);
router.post("/", requirePermission("tasks:create"), controller.createtask);
router.put("/:id", controller.updatetask);
router.delete("/:id", controller.deletetask);

export default router;
