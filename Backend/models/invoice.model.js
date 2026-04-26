import mongoose from "mongoose";

const invoiceItemSchema = new mongoose.Schema({
  title: String,
  description: String,
  quantity: Number,
  rate: Number,
  amount: Number,

  sourceType: {
    type: String,
    enum: ["manual", "work", "time"],
    default: "manual",
  },

  sourceId: {
    type: mongoose.Schema.Types.ObjectId,
  },
 paymentLinkId: String,

 paidAt: Date,

 paymentUrl: String,

 paymentDetails: {
    provider: String,
    paymentId: String,
 },
});


const invoiceSchema = new mongoose.Schema(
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

    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },

    invoiceDate: Date,
    dueDate: Date,

    items: [invoiceItemSchema],

    subtotal: Number,

    gstPercent: Number,
    gstAmount: Number,

    totalAmount: Number,

    seller: {
      businessName: String,
      address: String,
      gstNumber: String,
      email: String,
      phone: String,
      bankName: String,
      accountNumber: String,
      ifsc: String,
    },

    status: {
      type: String,
      enum: ["draft", "sent", "paid", "overdue"],
      default: "draft",
    },

    reminderBeforeSent: {
        type: Boolean,
        default: false,
    },

    reminderAfterSent: {
        type: Boolean,
        default: false,
    },

    pdfUrl: String,
  },
  { timestamps: true }
);

export default mongoose.model("Invoice", invoiceSchema);
