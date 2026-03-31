
import { Icon } from "../../../generated/prisma";
import { prisma } from "../../lib/prisma";

export async function createCategory(name: string, icon: Icon) {
  console.log(name, icon)
  return prisma.category.create({
    data: { name, icon }
  });
}

export async function getAllCategories() {
  return prisma.category.findMany({
     orderBy: { name: "asc" }
  });
}   