import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
    },

    company: {
      type: String,
    },

    phone: {
      type: String,
    },

    address: {
      type: String,
    },

    country: {
      type: String,
    }
  },
  { timestamps: true }
);

export default mongoose.model("Client", clientSchema);
