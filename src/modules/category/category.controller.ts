import { Request, Response } from "express";
import * as categoryService from "./category.service";

export async function createCategory(req: Request, res: Response) {
 try {
    const { name } = req.body;
    const category = await categoryService.createCategory(name);
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: "Failed to create category" });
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