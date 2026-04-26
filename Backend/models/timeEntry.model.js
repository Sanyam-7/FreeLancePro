import mongoose from "mongoose";

const timeEntrySchema = new mongoose.Schema(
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

    workId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Work", 
        required: true
    },

    taskName: { 
        type: String, 
        required: true 
    }, // 🔥 NEW

    description: {
      type: String,
      trim: true,
    },

    startTime: {
      type: Date,
      required: true,
    },

    endTime: {
      type: Date,
      default: null,
    },

    durationMinutes: {
      type: Number,
      default: 0,
    },

    hourlyRate: {
      type: Number,
      required: true,
    },

    billable: {
      type: Boolean,
      default: true,
    },

    amount: {
      type: Number,
      default: 0,
    },

    source: {
      type: String,
      enum: ["timer", "manual"],
      default: "timer",
    },
    isPaused: {
        type: Boolean,
        default: false
    },
    pausedAt: {
        type: Date
    },
    pausedDuration: {
        type: Number,
        default: 0  // Total paused time in seconds
    },
    pauseHistory: [{
        pausedAt: Date,
        resumedAt: Date,
        duration: Number  // in seconds
    }],

    isRunning: {
      type: Boolean,
      default: true,
    },
    isInvoiced: {
        type: Boolean,
        default: false,
    },
    invoiceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Invoice",
    },
  },
  { timestamps: true }
);

export default mongoose.model("TimeEntry", timeEntrySchema);
