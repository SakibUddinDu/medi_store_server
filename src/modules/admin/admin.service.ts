import { Role } from "../../../generated/prisma";
import { prisma } from "../../lib/prisma";

type UpdateUserInput = {
  isBanned?: boolean;
  role?: Role;
};

export async function getAllUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      isBanned: true,
      createdAt: true
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function updateUserStatus(
  userId: string,
  data: UpdateUserInput
) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Optional: prevent banning another admin
  if (user.role === "ADMIN" && data.isBanned === true) {
    throw new Error("Cannot ban another admin");
  }

  return prisma.user.update({
    where: { id: userId },
    data
  });
}
