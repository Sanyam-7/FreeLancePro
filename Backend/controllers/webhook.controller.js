// controllers/webhook.controller.js
import crypto from "crypto";
import User from "../models/user.model.js";

export const handleWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];

    // 🔐 Verify signature
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(req.body)
      .digest("hex");

    if (expectedSignature !== signature) {
      return res.status(400).json({ message: "Invalid webhook signature ❌" });
    }

    const event = JSON.parse(req.body.toString());

    console.log("📡 Webhook event:", event.event);

    // =========================
    // 🎯 EVENT HANDLING
    // =========================

    switch (event.event) {

      // ✅ PAYMENT SUCCESS
      case "payment.captured": {
        const payment = event.payload.payment.entity;

        const userId = payment.notes?.userId;

        if (!userId) return res.json({ success: true });

        const start = new Date();
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 30);

        await User.findByIdAndUpdate(userId, {
          plan: "PRO",
          subscription: {
            status: "active",
            startDate: start,
            expiryDate: expiry,
          },
          lastPayment: {
            razorpay_order_id: payment.order_id,
            razorpay_payment_id: payment.id,
            amount: payment.amount / 100,
            status: payment.status,
          },
        });

        console.log("✅ User upgraded to PRO via webhook");
        break;
      }

      // ❌ PAYMENT FAILED
      case "payment.failed": {
        const payment = event.payload.payment.entity;

        const userId = payment.notes?.userId;

        console.log("❌ Payment failed for user:", userId);

        // optional: store failure
        if (userId) {
          await User.findByIdAndUpdate(userId, {
            lastPayment: {
              razorpay_order_id: payment.order_id,
              razorpay_payment_id: payment.id,
              amount: payment.amount / 100,
              status: "failed",
            },
          });
        }

        break;
      }

      // 📦 ORDER PAID (optional backup)
      case "order.paid": {
        console.log("📦 Order marked as paid");
        break;
      }

      default:
        console.log("⚠️ Unhandled event:", event.event);
    }

    return res.json({ success: true });

  } catch (err) {
    console.error("Webhook Error:", err);
    res.status(500).json({ error: err.message });
  }
};