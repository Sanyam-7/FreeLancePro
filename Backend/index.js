// ================= ENV SETUP (ALWAYS TOP) =================
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// __dirname fix for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file
dotenv.config({ path: path.join(__dirname, ".env") });

// Debug (remove later)
console.log("ENV PATH:", path.join(__dirname, ".env"));
console.log("RAZORPAY KEY:", process.env.RAZORPAY_KEY_ID);
console.log("RAZORPAY SECRET:", process.env.RAZORPAY_SECRET);

// ================= IMPORTS =================
import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";

// Routes
import authRoutes from "./routes/auth.route.js";
import clientRoutes from "./routes/client.route.js";
import workRoutes from "./routes/work.route.js";
import invoiceRoutes from "./routes/invoice.route.js";
import expenseRoutes from "./routes/expense.route.js";
import paymentRoutes from "./routes/payment.route.js";
import timeRoutes from "./routes/time.route.js";
import webhookRoutes from "./routes/webhook.route.js";

// Config
import connectDB from "./config/db.js";

// Jobs
import { startInvoiceReminderJob } from "./jobs/invoiceReminder.job.js";

// ================= APP INIT =================
const app = express();

// ================= DATABASE =================
connectDB();

// ================= MIDDLEWARE =================
app.use("/webhooks", webhookRoutes);
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(cookieParser());

// Static folders
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/invoices", express.static(path.join(__dirname, "invoices")));

// ================= CRON JOB =================
startInvoiceReminderJob();

// ================= ROUTES =================
app.use("/auth", authRoutes);
app.use("/clients", clientRoutes);
app.use("/work", workRoutes);
app.use("/invoices", invoiceRoutes);
app.use("/expenses", expenseRoutes);
app.use("/time", timeRoutes);
app.use("/payments", paymentRoutes);

// ================= ROOT =================
app.get("/", (req, res) => {
  res.send("API is running...");
});

// ================= SERVER =================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});