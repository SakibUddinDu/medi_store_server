import { Request, Response } from "express";
import * as orderService from "./orders.service";

export const createOrder = async (req: Request, res: Response) => {
  try {
    const userId = req?.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const order = await orderService.createOrder(userId as string, req.body);
    res.status(201).json(order);
  } catch (err) {
    const msg = (err as Error).message || 'Failed to create order';
    if (msg.startsWith('Medicine(s) not found')) return res.status(404).json({ error: msg });
    if (msg.startsWith('Insufficient stock')) return res.status(400).json({ error: msg });
    if (msg.includes('not authenticated')) return res.status(401).json({ error: msg });

    console.error('createOrder error:', err);
    res.status(500).json({ error: msg });
  }
};

export const getMyOrders = async (req: Request, res: Response) => {
  const userId = req?.user?.id;
  const orders = await orderService.getOrdersByUser(userId as string);
  res.json(orders);
};

export const getOrderById = async (req: Request, res: Response) => {
  const userId = req?.user?.id;
  const orderId = req.params.id;

  const order = await orderService.getOrderDetails(userId as string, orderId);
  res.json(order);
};