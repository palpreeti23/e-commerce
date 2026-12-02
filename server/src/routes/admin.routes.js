import { Router } from "express";
import {
  adminAuthMiddleware,
  userAuthMiddleware,
} from "../middlewares/auth.middlewares.js";
import { adminDashboardStats, getAllUsers} from "../controllers/admin.controllers.js";

const router = Router();

router.get(
  "/dashboard",
  userAuthMiddleware,
  adminAuthMiddleware,
  adminDashboardStats,
);

router.get("/", userAuthMiddleware, adminAuthMiddleware, getAllUsers);

export default router;
