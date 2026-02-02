import { Router } from "express";
import * as adminController from "./admin.controller";
import authMiddleware, { UserRole } from "../../middlewares/authMiddleware";

const router = Router();

// All admin routes are protected
router.use(authMiddleware(UserRole.ADMIN));

router.get("/users", adminController.getAllUsers);
router.patch("/users/:id", adminController.updateUserStatus);

export const adminRouter = router;