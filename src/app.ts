import express from 'express';
import cors from 'cors' 
import { auth } from './lib/auth';
import { toNodeHandler } from "better-auth/node";
import { shopMedicineRouter } from './modules/shopMedicine/shopMedicine.route';
import { categoryRouter } from './modules/category/category.routes';
import { orderRouter } from './modules/orders/orders.routes';
import { sellerRouter } from './modules/seller/seller.routes';
import { adminRouter } from './modules/admin/admin.routes';

import authMiddleware from './middlewares/authMiddleware';
import { reviewsRouter } from './modules/shopMedicine/reviews/reviews.route';

const app: express.Application = express();
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: process.env.APP_URL || "http://localhost:3000",
  credentials: true,
}))

app.all('/api/auth/*splat', toNodeHandler(auth));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/shop-medicines", shopMedicineRouter);
app.use("/api/shop-medicines/reviews", reviewsRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/orders", authMiddleware(), orderRouter);
app.use('/api/seller/medicines', sellerRouter);
app.use("/api/admin", adminRouter);
app.get('/', (req, res) => {
  res.send('Hello, MediStore Backend!');
});

export { app };