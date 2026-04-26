// models/expense.model.js
import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Software",
        "Internet",
        "Travel",
        "Office Rent",
        "Marketing",
        "Equipment",
        "Utilities",
        "Tax",
        "Other",
      ],
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    paymentMethod: {
      type: String,
      enum: ["Cash", "UPI", "Card", "Bank Transfer"],
      default: "UPI",
    },

    expenseDate: {
      type: Date,
      required: true,
      index: true,
    },

    notes: String,

    receiptUrl: String, // future: upload receipt

  },
  { timestamps: true }
);

export default mongoose.model("Expense", expenseSchema);
