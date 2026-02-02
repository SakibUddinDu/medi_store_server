import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../lib/cloudinary";

const storage = new CloudinaryStorage({
  cloudinary,
  params: async () => ({
    folder: "medicines",
    allowed_formats: ["jpg", "jpeg", "png", "webp", "gif", "avif"],
    transformation: [
      { width: 600, height: 600, crop: "fill" }
    ]
  }),
});

export const upload = multer({ storage });
