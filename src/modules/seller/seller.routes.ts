import express from "express";
import {
  createMedicine,
  deleteMedicine,
  getSellerOrders,
  updateMedicine,
  updateOrderStatus,
} from "./seller.controller";
import { upload } from "../../middlewares/upload";
import authMiddlewarwe, { UserRole } from "../../middlewares/authMiddleware";


const router = express.Router();

router.post("/create", authMiddlewarwe(UserRole.SELLER), upload.single("image"), createMedicine);

router.put("/:id", authMiddlewarwe(UserRole.SELLER), updateMedicine);

router.delete("/:id", authMiddlewarwe(UserRole.SELLER), deleteMedicine);

// ---- Orders (Seller) ----
router.get("/orders", authMiddlewarwe(UserRole.SELLER), getSellerOrders);

router.patch(
  "/orders/:orderId",
  authMiddlewarwe(UserRole.SELLER),
  updateOrderStatus,
);

export const sellerRouter = router;
