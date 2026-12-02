import { Router } from "express";
import { z } from "zod";
import { requireUser, sessionUser } from "../lib/auth.js";
import { Order } from "../models/Order.js";

const money = z.number().int().nonnegative();

const orderSchema = z
  .object({
    subtotal: money,
    shipping: money,
    discount: money,
    total: money,
    paymentMethod: z.string().trim().min(1).max(50),
    shippingAddress: z.record(z.string().max(255)),
    items: z
      .array(
        z.object({
          productSlug: z.string().trim().min(1).max(200),
          productName: z.string().trim().min(1).max(200),
          unitPrice: money,
          quantity: z.number().int().positive().max(100),
          imageUrl: z.string().max(2000).optional(),
        }),
      )
      .min(1, "Your bag is empty."),
  })
  .refine(
    (order) => order.subtotal === order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    "Order subtotal does not match its items.",
  )
  .refine(
    (order) => order.total === order.subtotal + order.shipping - order.discount,
    "Order total does not match its subtotal, shipping and discount.",
  );

const toOrderResponse = (order: InstanceType<typeof Order>) => ({
  id: order._id,
  status: order.status,
  subtotal: order.subtotal,
  shipping: order.shipping,
  discount: order.discount,
  total: order.total,
  paymentMethod: order.paymentMethod,
  shippingAddress: order.shippingAddress,
  items: order.items,
  createdAt: order.get("createdAt") as Date,
});

export const ordersRouter = Router();
ordersRouter.use(requireUser);

ordersRouter.post("/", async (request, response) => {
  const parsed = orderSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid order." });
    return;
  }
  const order = await Order.create({
    ...parsed.data,
    userId: sessionUser(response)._id,
    status: "placed",
  });
  response.status(201).json({ order: { id: order._id } });
});

ordersRouter.get("/", async (request, response) => {
  const orders = await Order.find({ userId: sessionUser(response)._id }).sort({ createdAt: -1 });
  response.json({ orders: orders.map(toOrderResponse) });
});

ordersRouter.get("/:id", async (request, response) => {
  const order = await Order.findOne({ _id: request.params.id, userId: sessionUser(response)._id });
  if (!order) {
    response.status(404).json({ error: "Order not found." });
    return;
  }
  response.json({ order: toOrderResponse(order) });
});
