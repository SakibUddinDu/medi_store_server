import { UserRole } from '../../middlewares/authMiddleware';
import { Router } from "express";
import { createCategory, getCategories } from "./category.controller";
import authMiddleware from "../../middlewares/authMiddleware";

const router = Router();
// Public
router.get("/", getCategories);

// Admin only
router.post("/create", authMiddleware(UserRole.ADMIN), createCategory);

export const categoryRouter = router;