import { prisma } from "../../lib/prisma";

interface CreateMedicineInput {
  name: string;
  description?: string;
  price: string | number;
  stock: number;
  manufacturer?: string;
  categoryId: string;
  imageUrl?: string | null;
  sellerId: string;
}
export const createMedicineService = async (data: CreateMedicineInput) => {
  // Defensive: ensure sellerId is provided
  if (!data.sellerId) throw new Error('Missing sellerId');

  // Validate category exists
  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) throw new Error("Invalid categoryId");

  // Optionally validate seller exists
  const seller = await prisma.user.findUnique({ where: { id: data.sellerId } });
  if (!seller) throw new Error("Invalid sellerId");

  return prisma.medicine.create({
    data: {
      name: data.name,
      description: data.description ?? "",
      price: typeof data.price === "number" ? data.price.toString() : data.price,
      stock: data.stock,
      manufacturer: data.manufacturer ?? "",
      categoryId: data.categoryId,
      sellerId: data.sellerId,
      imageUrl: data.imageUrl ?? null,
    },
  });
};

export async function updateMedicineService(sellerId: string, medicineId: string, data: any) {
  const medicine = await prisma.medicine.findFirst({
    where: { id: medicineId, sellerId }
  });

  if (!medicine) throw new Error("Medicine not found or not owned by seller");

  // Prevent sellerId change
  if ("sellerId" in data) delete data.sellerId;

  return prisma.medicine.update({
    where: { id: medicineId },
    data
  });
}

export async function deleteMedicineService(sellerId: string, medicineId: string) {
  const medicine = await prisma.medicine.findFirst({
    where: { id: medicineId, sellerId }
  });

  if (!medicine) throw new Error("Medicine not found or not owned by seller");

  // Prevent delete if referenced by any order items (to preserve historical orders)
  const refs = await prisma.orderItem.count({ where: { medicineId } });
  if (refs > 0) {
    throw new Error(`Cannot delete medicine: referenced by ${refs} order item(s). Consider archiving instead.`);
  }

  await prisma.medicine.delete({ where: { id: medicineId } });
}

export async function getSellerOrdersService(sellerId: string) {
  // Orders where at least one orderItem medicine belongs to this seller
  return prisma.order.findMany({
    where: {
      orderItems: {
        some: {
          medicine: { sellerId }
        }
      }
    },
    orderBy: { createdAt: "desc" },
    include: {
      customer: { select: { id: true, name: true, email: true, phone: true } },
      orderItems: {
        include: {
          medicine: {
            select: { id: true, name: true, manufacturer: true, price: true, sellerId: true }
          }
        }
      }
    }
  });
}

export async function updateOrderStatusService(sellerId: string, orderId: string, status: OrderStatus) {
  // IMPORTANT: only allow seller to update if ALL items in this order belong to seller
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      orderItems: {
        include: { medicine: { select: { sellerId: true } } }
      }
    }
  });

  if (!order) throw new Error("Order not found");

  const allBelongToSeller = order.orderItems.every(oi => oi.medicine.sellerId === sellerId);
  if (!allBelongToSeller) {
    throw new Error("Cannot update status: order contains items from other sellers");
  }

  // Optional: basic status flow guard (simple)
  // Example: don't go backwards from DELIVERED
  if (order.status === "DELIVERED") {
    throw new Error("Delivered orders cannot be updated");
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: {
      orderItems: true
    }
  });
}
