import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    otp: String,
    otpExpire: Date,

    // 🔥 NEW: Subscription Info
    plan: {
      type: String,
      enum: ["FREE", "PRO"],
      default: "FREE",
    },

    subscription: {
      status: {
        type: String,
        enum: ["active", "expired", "cancelled"],
        default: "active",
      },
      startDate: Date,
      expiryDate: Date,
    },

    // 🔥 Payment Info
    payment: {
      provider: {
        type: String,
        enum: ["razorpay", "stripe"],
      },
      accountId: String,
      publicKey: String,
      connected: {
        type: Boolean,
        default: false,
      },
    },

    // 🔥 Track last payment
    lastPayment: {
      razorpay_order_id: String,
      razorpay_payment_id: String,
      amount: Number,
      status: String,
    },

    refreshToken: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;