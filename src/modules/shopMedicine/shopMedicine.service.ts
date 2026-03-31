import { prisma } from "../../lib/prisma";

interface CreateMedicineInput {
  name: string;
  description?: string;
  price: string | number;
  stock: number;
  manufacturer?: string;
  categoryId: string;
  imageUrl?: string | null;
}



export const getShopMedicinesService = async () => {
  try {
    return prisma.medicine.findMany();
  } catch (error) {
    throw new Error("Error fetching medicines");
  }
};

export const getMedicineByIdService = async (id: string) => {
  try {
    return prisma.medicine.findUnique({ where: { id } });
  } catch (error) {
    throw new Error("Error fetching medicine by ID");
  } 
};

 export const createOrUpdateReviewService = async ({
  medicineId,
  customerId,
  rating,
  comment,
}: CreateOrUpdateReviewInput) => {
  // ensure medicine exists
  const medicine = await prisma.medicine.findUnique({
    where: { id: medicineId },
    select: { id: true },
  });

  if (!medicine) {
    const err: any = new Error("Medicine not found");
    err.code = "MEDICINE_NOT_FOUND";
    throw err;
  }

  // upsert using compound unique: @@unique([customerId, medicineId])
  const review = await prisma.review.upsert({
    where: {
      customerId_medicineId: {
        customerId,
        medicineId,
      },
    },
    create: {
      rating,
      comment: comment ?? null,
      customer: { connect: { id: customerId } },
      medicine: { connect: { id: medicineId } },
    },
    update: {
      rating,
      comment: comment ?? null,
    },
    include: {
      customer: { select: { id: true, name: true, image: true } },
    },
  });

  return review;
};








