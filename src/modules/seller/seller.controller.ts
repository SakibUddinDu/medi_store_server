import { Request, Response } from "express";
import {
  createMedicineService,
  deleteMedicineService,
  getSellerOrdersService,
  updateMedicineService,
  updateOrderStatusService,
} from "./seller.service";
import { OrderStatus } from "../../../generated/prisma";

export const createMedicine = async (req: Request, res: Response) => {
  console.log(req?.file?.path);
  try {
    const sellerId = req?.user?.id;
    console.log('createMedicine - sellerId:', sellerId);
    if (!sellerId) return res.status(401).json({ error: 'Unauthorized' });

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const payload = {
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      stock: Number(req.body.stock),
      manufacturer: req.body.manufacturer,
      categoryId: req.body.categoryId,
      imageUrl: req.file.path, // Cloudinary URL
      sellerId,
    };

    console.log('createMedicine - payload keys:', Object.keys(req.body), 'categoryId:', req.body.categoryId);

    const medicine = await createMedicineService(payload as any);

    res.status(201).json({ success: true, medicine });
  } catch (error) {
    console.error(error);
    const msg = (error as Error).message || 'Failed to create medicine';
    if (msg.includes('Invalid categoryId') || msg.includes('Invalid sellerId') || msg.includes('Missing sellerId')) {
      return res.status(400).json({ error: msg });
    }
    if (msg.includes('Unauthorized')) return res.status(401).json({ error: msg });
    res.status(500).json({ error: msg });
  }
};

export async function updateMedicine(req: Request, res: Response) {
  try {
    const sellerId = req?.user?.id;
    const medicineId = req.params.id;
    const data = req.body;
    console.log(data)
    const updatedMedicine = await updateMedicineService(
      sellerId as string,
      medicineId as string,
      data,
    );
    return res.json(updatedMedicine);
  } catch (error) {
    console.error("updateMedicine error:", error);
    res.status(500).json({ error: "Failed to update medicine" });
  }
}

export async function deleteMedicine(req: Request, res: Response) {
  try {
    const sellerId = req?.user?.id;
    const medicineId = req.params.id;

    await deleteMedicineService(sellerId as string, medicineId as string);
    return res.status(204).send();
  } catch (error) {
    console.error("deleteMedicine error:", error);
    const msg = (error as Error).message || "Failed to delete medicine";
    if (msg.startsWith('Cannot delete medicine')) return res.status(409).json({ success: false, message: msg });
    if (msg.includes('not found')) return res.status(404).json({ success: false, message: msg });
    res.status(500).json({ error: msg });
  }
}

export async function getSellerOrders(req: Request, res: Response) {
  try {
    const sellerId = req?.user?.id;

    const orders = await getSellerOrdersService(sellerId as string);
    return res.json(orders);
  } catch (error) {
    console.error("getSellerOrders error:", error);
    res.status(500).json({ error: "Failed to fetch seller orders" });
  }
}

export async function updateOrderStatus(req: Request, res: Response) {
  try {
    const sellerId = req?.user?.id;
    const orderId = req.params.orderId;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "status is required" });
    }

    // Basic runtime guard
    const allowed: OrderStatus[] = [
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
      "PLACED",
    ];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await updateOrderStatusService(
      sellerId as string,
      orderId as string,
      status,
    );
    return res.json(order);
  } catch (error) {
    console.error("updateOrderStatus error:", error);
    res.status(500).json({ error: "Failed to update order status" });
  }
}
