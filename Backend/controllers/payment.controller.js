// controllers/payment.controller.js

import {
  createOrderService,
  verifyAndUpgradeUser,
} from "../services/payment.service.js";

import User from "../models/user.model.js";

// 🔹 Create Order
export const createOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    const userId = req.user._id;

    const order = await createOrderService({
      amount,
      userId,
    });

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Verify Payment
export const verifyPayment = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await verifyAndUpgradeUser({
      userId,
      ...req.body,
    });

    res.json({
      success: true,
      message: "Upgraded to PRO",
      user,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};