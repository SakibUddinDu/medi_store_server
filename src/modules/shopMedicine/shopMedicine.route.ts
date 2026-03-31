
import express from 'express';
import { createBulkShopMedicine, getShopMedicineById, getShopMedicines} from './shopMedicine.controller';
import { upload } from '../../middlewares/upload';
import authMiddlewarwe, { UserRole } from '../../middlewares/authMiddleware';
import { auth } from '../../lib/auth';
import authMiddleware from '../../middlewares/authMiddleware';

const router = express.Router();

// Define your medicine-related routes here
router.get('/', getShopMedicines);
router.get('/:id', getShopMedicineById);


router.post(
  "/bulk-create",
  authMiddleware(UserRole.SELLER, UserRole.ADMIN), // Only allow sellers and admins to create medicines
  upload.fields([
    { name: "images", maxCount: 11 },
    { name: "images[]", maxCount: 11 },
  ]),
  createBulkShopMedicine
);
export const shopMedicineRouter = router;