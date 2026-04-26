import mongoose from "mongoose";

const workSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
    },

    requirements: {
      type: String,
    },

    amount: {
      type: Number,
      default: 0,
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Urgent"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: ["Todo", "In Progress", "Completed"],
      default: "Todo",
    },

    startDate: {
      type: Date,
      default: Date.now,
    },
    

    dueDate: {
      type: Date,
    },

    attachments: [
      {
        name: String,
        url: String,
      },
    ],
    isInvoiced: {
      type: Boolean,
      default: false,
    },

    invoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Invoice",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Work", workSchema);
