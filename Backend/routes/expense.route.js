// routes/expense.routes.js
import { Router } from "express";
import Expense from "../models/expense.model.js";
import {authMiddleware} from "../middlewares/auth.middleware.js";
import mongoose from "mongoose";
const router = Router();

/**
 * Add Expense
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const expense = await Expense.create({
      ...req.body,
      userId: req.user.id,
    });

    res.status(201).json(expense);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const { month, year, category } = req.query;

    let filter = { userId: req.user.id };

    if (category) filter.category = category;

    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);

      filter.expenseDate = { $gte: start, $lte: end };
    }

    const expenses = await Expense.find(filter).sort({ expenseDate: -1 });

    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );

    res.json(expense);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    res.json({ message: "Expense deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/summary", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const totalExpense = await Expense.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const monthlyExpense = await Expense.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          expenseDate: {
            $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const byCategory = await Expense.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
        },
      },
    ]);

    res.json({
      totalExpense: totalExpense[0]?.total || 0,
      monthlyExpense: monthlyExpense[0]?.total || 0,
      categoryBreakdown: byCategory,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;