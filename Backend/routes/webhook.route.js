// routes/webhook.route.js
import express from "express";
import { handleWebhook } from "../controllers/webhook.controller.js";

const router = express.Router();

// IMPORTANT: raw body chahiye
router.post(
  "/razorpay",
  express.raw({ type: "application/json" }),
  handleWebhook
);

export default router;