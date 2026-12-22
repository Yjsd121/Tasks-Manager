import express from "express";
import * as controller from "./Dashboard.controller.js";
import { requirePermission } from "../../middlewares/Permission.middleware.js";

const router = express.Router();

router.use(requirePermission("dashboard:view"));

router.get("/Totaltask", controller.TotalTasks);
router.get("/Usertask", controller.UsersTaks);
router.get("/Mini", controller.minicards);

export default router;
