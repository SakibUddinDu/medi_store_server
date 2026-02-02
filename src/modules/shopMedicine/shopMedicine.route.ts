
import express from 'express';
import { createBulkShopMedicine, getShopMedicineById, getShopMedicines} from './shopMedicine.controller';
import { upload } from '../../middlewares/upload';
import authMiddlewarwe, { UserRole } from '../../middlewares/authMiddleware';

const router = express.Router();

// Define your medicine-related routes here
router.get('/', getShopMedicines);
router.get('/:id', getShopMedicineById);

router.post(
  "/bulk-create",
  upload.fields([
    { name: "images", maxCount: 11 },
    { name: "images[]", maxCount: 11 },
  ]),
  createBulkShopMedicine
);
export const shopMedicineRouter = router;