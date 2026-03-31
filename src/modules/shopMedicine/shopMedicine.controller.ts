import { Request, Response } from "express";
import {
  createOrUpdateReviewService,
  getMedicineByIdService,
  getShopMedicinesService,
} from "./shopMedicine.service";
import { prisma } from "../../lib/prisma";
import { OrderStatus } from "../../../generated/prisma";
import { Prisma } from "../../../generated/prisma";

const getShopMedicines = async (req: Request, res: Response) => {
  try {
    const medicines = await getShopMedicinesService();
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch medicines" });
  }
};

const getShopMedicineById = async (req: Request, res: Response) => {
  const { id } = req.params;
  console.log(id)
  try {
    const medicine = await getMedicineByIdService(id as string);
    if (!medicine) {
      return res.status(404).json({ error: "Medicine not found" });
    }
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch medicine by ID" });
  }
};



const createBulkShopMedicine = async (req: Request, res: Response) => {
  console.log(req.user) // Debugging line to check req.user
  const sellerId = (req as any).user?.id || (req as any).userId; // adjust
  if (!sellerId) return res.status(401).json({ error: "Unauthorized" });
  try {
    // Debugging info (dev only)
    console.log("Bulk upload - content-type:", req.headers["content-type"]);
    console.log(
      "Bulk upload - req.files type:",
      Array.isArray(req.files) ? "array" : typeof req.files,
      "value:",
      req.files,
    );

    // Normalize files: support both upload.array (req.files as array) and upload.fields (req.files as object)
    let filesArray: Express.Multer.File[] = [];
    if (Array.isArray(req.files)) {
      filesArray = req.files as Express.Multer.File[];
    } else if (req.files && typeof req.files === "object") {
      filesArray = Object.values(
        req.files as { [key: string]: Express.Multer.File[] },
      ).flat();
    }

    if (!filesArray || filesArray.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    // Parse medicines data in a flexible way
    let medicinesData: any[] = [];

    if (req.body.medicines) {
      // Could be a single JSON string, an array of JSON strings/objects, or an object
      try {
        if (typeof req.body.medicines === "string") {
          const parsed = JSON.parse(req.body.medicines);
          medicinesData = Array.isArray(parsed) ? parsed : [parsed];
        } else if (Array.isArray(req.body.medicines)) {
          medicinesData = (req.body.medicines as any[]).map((item) =>
            typeof item === "string" ? JSON.parse(item) : item,
          );
        } else {
          medicinesData = [req.body.medicines];
        }
      } catch (parseErr) {
        console.error("Invalid medicines JSON:", parseErr);
        return res.status(400).json({ error: "Invalid medicines JSON" });
      }
    } else {
      // Support parallel arrays like name[], price[], etc.
      const possibleKeys = [
        "name",
        "description",
        "price",
        "stock",
        "manufacturer",
        "categoryId",
      ];
      const hasArrayFields = possibleKeys.some((k) =>
        Array.isArray(req.body[k]),
      );
      if (hasArrayFields) {
        // Determine count from first array field
        const count = possibleKeys.reduce((acc, k) => {
          if (Array.isArray(req.body[k]))
            return Math.max(acc, req.body[k].length);
          return acc;
        }, 0);

        for (let i = 0; i < count; i++) {
          const obj: any = {};
          for (const key of possibleKeys) {
            const val = req.body[key];
            obj[key] = Array.isArray(val) ? val[i] : val;
          }
          medicinesData.push(obj);
        }
      }
    }

    // Debug counts
    console.log(
      "files count:",
      filesArray.length,
      "medicines entries count:",
      medicinesData.length,
    );
    console.log("req.body keys:", Object.keys(req.body));

    // If medicinesData is provided, ensure it lines up with files
    if (medicinesData.length && medicinesData.length !== filesArray.length) {
      const uploadedFiles = filesArray.map((f) => ({
        fieldname: f.fieldname,
        originalname: f.originalname,
      }));
      const medicinesNames = medicinesData.map((m) =>
        m && m.name ? m.name : null,
      );
      console.error("Bulk upload mismatch:", {
        files: filesArray.length,
        medicines: medicinesData.length,
        uploadedFiles,
        medicinesNames,
      });

      return res.status(400).json({
        error:
          "Number of medicine entries does not match number of uploaded files",
        details: {
          files: filesArray.length,
          medicines: medicinesData.length,
          uploadedFiles,
          medicinesNames,
          reqBodyKeys: Object.keys(req.body),
        },
        help: "Ensure you are uploading exactly one file per medicine and that they use the same order. Check the uploaded file fieldnames and names returned here.",
      });
    }

    const results: any[] = [];
    const errors: any[] = [];

    for (let i = 0; i < filesArray.length; i++) {
      const file = filesArray[i] as Express.Multer.File;
      const data = medicinesData[i] || {};

      // Basic validation
      if (!data.name) {
        errors.push({ index: i, error: "Missing 'name' field" });
        continue; // skip this item but continue processing others
      }
      if (!data.categoryId) {
        errors.push({ index: i, error: "Missing 'categoryId' field" });
        continue;
      }

      // Validate category exists
      const categoryExists = await prisma.category.findUnique({
        where: { id: data.categoryId },
      });
      if (!categoryExists) {
        errors.push({
          index: i,
          error: `Invalid 'categoryId' (${data.categoryId}) - category not found`,
        });
        continue;
      }

      try {
        const medicine = await prisma.medicine.create({
          data: {
            name: data.name,
            description: data.description ?? "",
            price: new Prisma.Decimal(String(data.price ?? "0")),
            stock: Number(data.stock ?? 0),
            manufacturer: data.manufacturer ?? "",
            imageUrl: file.path,

            // ✅ instead of categoryId
            category: { connect: { id: data.categoryId } },

            // ✅ required by schema
            seller: { connect: { id: sellerId } },
          },
        });
        results.push({ index: i, medicine });
      } catch (itemErr) {
        console.error(`Failed to create medicine at index ${i}:`, itemErr);
        errors.push({
          index: i,
          error: (itemErr as Error).message || String(itemErr),
        });
        // continue processing remaining items
      }
    }

    if (errors.length) {
      return res.status(207).json({
        success: false,
        message: "Partial failure during bulk upload",
        results,
        errors,
      });
    }

    res.json({ success: true, medicines: results });
  } catch (error) {
    console.error("Bulk upload error:", error);
    res.status(500).json({ error: "Failed to upload bulk medicines" });
  }
};

export { getShopMedicines, createBulkShopMedicine, getShopMedicineById };

// export const createBulkShopMedicine = async (req: Request, res: Response) => {
//   try {
//     if (!req.files || !(req.files instanceof Array)) {
//       return res.status(400).json({ error: "No files uploaded" });
//     }

//     // req.body fields can also be arrays for multiple medicines
//     const medicinesData = req.body.medicines ? JSON.parse(req.body.medicines) : [];

//     const results = [];

//     // Loop through uploaded files
//     for (let i = 0; i < req.files.length; i++) {
//       const file = req.files[i] as Express.Multer.File;
//       const data = medicinesData[i]; // corresponding medicine info

//       const medicine = await createShopMedicineService({
//         name: data.name,
//         description: data.description,
//         price: data.price,
//         stock: Number(data.stock),
//         manufacturer: data.manufacturer,
//         categoryId: data.categoryId,
//         imageUrl: file.path, // Cloudinary URL
//       });

//       results.push(medicine);
//     }

//     res.json({ success: true, medicines: results });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Failed to upload bulk medicines" });
//   }
// };
