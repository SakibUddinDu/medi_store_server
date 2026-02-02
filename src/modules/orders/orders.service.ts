import { prisma } from "../../lib/prisma";

interface CreateOrderInput {
  shippingAddress: string;
  items: {
    medicineId: string;
    quantity: number;
  }[];
}

export const createOrder = async (
  userId?: string,
  data: CreateOrderInput
) => {
  if (!userId) {
    throw new Error('User not authenticated');
  }

  if (!data.items || data.items.length === 0) {
    throw new Error("Order must contain at least one item");
  }

  // 1️⃣ Fetch medicines
  const medicineIds = data.items.map(i => i.medicineId);
  const medicines = await prisma.medicine.findMany({ where: { id: { in: medicineIds } } });

  // Detect missing medicines
  const foundIds = new Set(medicines.map(m => m.id));
  const missingIds = medicineIds.filter(id => !foundIds.has(id));
  if (missingIds.length) {
    console.error('Missing medicine IDs:', missingIds);
    throw new Error(`Medicine(s) not found: ${missingIds.join(', ')}`);
  }

  // 2️⃣ Build order items and validate stock
  let totalAmount = 0;
  const orderItems: { medicineId: string; quantity: number; price: any }[] = [];

  for (const item of data.items) {
    const medicine = medicines.find(m => m.id === item.medicineId)!;

    // Validate stock
    if (medicine.stock < item.quantity) {
      throw new Error(`Insufficient stock for medicine ${medicine.id}. Available: ${medicine.stock}, requested: ${item.quantity}`);
    }

    const price = medicine.price;
    totalAmount += Number(price) * item.quantity;

    orderItems.push({ medicineId: medicine.id, quantity: item.quantity, price });
  }

  // 3️⃣ Transaction (VERY IMPORTANT)
  return prisma.$transaction(async tx => {
    const order = await tx.order.create({
      data: {
        customerId: userId,
        shippingAddress: data.shippingAddress,
        totalAmount,
        orderItems: {
          create: orderItems
        }
      },
      include: {
        orderItems: true
      }
    });

    // 4️⃣ Reduce stock
    for (const item of orderItems) {
      await tx.medicine.update({
        where: { id: item.medicineId },
        data: {
          stock: { decrement: item.quantity }
        }
      });
    }

    return order;
  });
};

export const getOrdersByUser = async (userId: string) => {
  return prisma.order.findMany({
    where: { customerId: userId },
    orderBy: { createdAt: "desc" }
  });
};

export const getOrderDetails = async (userId: string, orderId: string) => {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      customerId: userId
    },
    include: {
      orderItems: {
        include: {
          medicine: true
        }
      }
    }
  });

  if (!order) throw new Error("Order not found");

  return order;
};