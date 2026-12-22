import express from "express";
import * as controller from "./Dashboard.controller.js";
import { requireRole } from "../../middlewares/Role.middleware.js";

const router = express.Router();

router.use(requireRole("admin", "supervisor"));

router.get("/Totaltask", controller.TotalTasks);
router.get("/Usertask", controller.UsersTaks);
router.get("/Mini", controller.minicards);

export default router;
