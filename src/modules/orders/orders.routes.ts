import { UserRole } from '../../middlewares/authMiddleware';
import { Router } from "express";

import { createOrder, getMyOrders, getOrderById } from './orders.controller';
const router = Router();

router.post("/create", createOrder);
router.get("/", getMyOrders);
router.get("/:id", getOrderById);

export const orderRouter = router;