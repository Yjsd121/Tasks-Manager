import express from "express";
import * as controller from "./access.controller.js";
import { requirePermission } from "../middlewares/Permission.middleware.js";

const router = express.Router();

router.use(requirePermission("access:manage"));

router.get("/matrix", controller.getMatrix);
router.put("/matrix", controller.updatePermission);

export default router;
