// routes/payment.routes.js
import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
  createOrder,
  verifyPayment,
  getCurrentUser
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/create-order", authMiddleware, createOrder);
router.post("/verify-payment", authMiddleware, verifyPayment);
router.get("/me", authMiddleware, getCurrentUser);

export default router;