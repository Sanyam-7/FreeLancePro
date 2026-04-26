// services/payment.service.js

import { getRazorpayInstance } from "../config/razorpay.js";
import User from "../models/user.model.js";

// 🔹 Create Razorpay Order
export const createOrderService = async ({ amount, userId, plan = "PRO" }) => {
  const razorpay = getRazorpayInstance();

  const options = {
    amount: amount * 100, // ₹ → paise
    currency: "INR",
    receipt: "receipt_" + Date.now(),

    // 🔥 IMPORTANT: webhook ke liye user identify karne ke liye
    notes: {
      userId: userId.toString(),
      plan,
    },
  };

  const order = await razorpay.orders.create(options);

  return order;
};



// 🔹 Verify payment (optional but good practice)
export const verifyAndUpgradeUser = async ({
  userId,
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) => {
  const crypto = await import("crypto");

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_SECRET)
    .update(body)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    throw new Error("Invalid payment signature ❌");
  }

  return await upgradeUserToPro(userId, {
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
  });
};



// 🔹 Upgrade user (used by webhook OR verify API)
export const upgradeUserToPro = async (userId, paymentData = {}) => {
  const start = new Date();
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 30);

  return await User.findByIdAndUpdate(
    userId,
    {
      plan: "PRO",

      subscription: {
        status: "active",
        startDate: start,
        expiryDate: expiry,
      },

      lastPayment: {
        razorpay_order_id: paymentData.orderId || "",
        razorpay_payment_id: paymentData.paymentId || "",
        amount: paymentData.amount || 0,
        status: "captured",
      },
    },
    { new: true }
  );
};