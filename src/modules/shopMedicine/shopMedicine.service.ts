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


