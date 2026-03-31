import { createOrUpdateReviewService, deleteMyReviewService, getMedicineReviewsService } from "./reviews.service";
import { Request, Response } from "express";

export const getMedicineReviews = async (req: Request, res: Response) => {
  try {
    const medicineId = String(req.params.medicineId);
    // console.log(medicineId)

    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 10)));
    const result = await getMedicineReviewsService({ medicineId, page, limit });
    console.log(result)

    return res.json({ success: true, ...result });
  } catch (error: any) {
    if (error?.code === "MEDICINE_NOT_FOUND") {
      return res.status(404).json({ success: false, message: "Medicine not found" });
    }
    console.error("getMedicineReviews error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch reviews" });
  }
};

 export const createOrUpdateReview = async (req: Request, res: Response) => {
  try {
    const medicineId = String(req.params.medicineId);
    const customerId = req.user?.id;

    if (!customerId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const rating = Number(req.body.rating);
    const comment =
      typeof req.body.comment === "string" ? req.body.comment.trim() : undefined;

    // basic validation
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "rating must be an integer between 1 and 5",
      });
    }

    const review = await createOrUpdateReviewService({
      medicineId,
      customerId,
      rating,
      comment,
    });

    return res.status(201).json({ success: true, review });
  } catch (error: any) {
    // handle known service errors
    if (error?.code === "MEDICINE_NOT_FOUND") {
      return res.status(404).json({ success: false, message: "Medicine not found" });
    }

    console.error("createOrUpdateReview error:", error);
    return res.status(500).json({ success: false, message: "Failed to submit review" });
  }
};


export const deleteMyReview = async (req: Request, res: Response) => {
  try {
    const medicineId = String(req.params.medicineId);
    const customerId = req.user?.id;

    if (!customerId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    await deleteMyReviewService({ medicineId, customerId });
    return res.json({ success: true, message: "Review deleted" });
  } catch (error: any) {
    if (error?.code === "REVIEW_NOT_FOUND") {
      return res.status(404).json({ success: false, message: "Review not found" });
    }
    console.error("deleteMyReview error:", error);
    return res.status(500).json({ success: false, message: "Failed to delete review" });
  }
};

