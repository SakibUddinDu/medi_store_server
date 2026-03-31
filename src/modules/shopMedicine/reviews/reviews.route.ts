import express from "express";
import authMiddleware, { UserRole } from "../../../middlewares/authMiddleware";
import { createOrUpdateReview, deleteMyReview, getMedicineReviews } from "./reviews.controller";


const router = express.Router();
router.get("/:medicineId", getMedicineReviews);

router.post(
  "/:medicineId",
  authMiddleware(UserRole.CUSTOMER),
  createOrUpdateReview,
);

router.put(
  "/:medicineId",
  authMiddleware(UserRole.CUSTOMER),
  createOrUpdateReview,
);

router.delete(
  "/:medicineId",
  authMiddleware(UserRole.CUSTOMER),
  deleteMyReview,
);

export const reviewsRouter = router;
