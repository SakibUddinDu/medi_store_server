import { Request, Response } from "express";
import * as categoryService from "./category.service";

import { Prisma } from "../../../generated/prisma";

export async function createCategory(req: Request, res: Response) {
  try {
    const { name, icon } = req.body;

    const category = await categoryService.createCategory(name, icon);
    return res.status(201).json(category);
  } catch (error: any) {
    console.error("createCategory error:", error);

    // Prisma known errors
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return res.status(409).json({
          message: "Category name already exists",
          meta: error.meta,
        });
      }
    }

    return res.status(500).json({
      message: "Failed to create category",
      details: error?.message ?? String(error),
    });
  }
}


export async function getCategories(req: Request, res: Response) {
  try {
    const categories = await categoryService.getAllCategories();
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch categories" });
  }
}