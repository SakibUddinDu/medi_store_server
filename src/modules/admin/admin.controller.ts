import { Request, Response } from "express";
import * as adminService from "./admin.service";

export async function getAllUsers(req: Request, res: Response) {
  const users = await adminService.getAllUsers();
  res.json(users);
}

export async function updateUserStatus(req: Request, res: Response) {
  const adminId = req?.user?.id;
  const userId = req.params.id;
  const { isBanned, role } = req.body;

  // Prevent admin from modifying themselves
  if (adminId === userId) {
    return res.status(400).json({
      message: "Admin cannot modify their own account"
    });
  }

  if (isBanned === undefined && !role) {
    return res.status(400).json({
      message: "Nothing to update"
    });
  }

  const user = await adminService.updateUserStatus(userId as string, {
    isBanned,
    role
  });

  res.json(user);
}
