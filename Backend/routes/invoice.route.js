import { Router } from "express";
import {
  createInvoice,
  getInvoices,
  getInvoiceById,
  downloadInvoicePDF,
  updateInvoiceStatus,
  duplicateInvoice,
  sendInvoiceEmail
} from "../controllers/invoice.controller.js";
import {authMiddleware} from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", authMiddleware, createInvoice);
router.get("/", authMiddleware, getInvoices);
router.get("/:id", authMiddleware, getInvoiceById);
router.patch("/:id/status", authMiddleware, updateInvoiceStatus);
router.get("/:id/download", authMiddleware, downloadInvoicePDF);
router.post("/:id/duplicate", authMiddleware, duplicateInvoice);
router.post("/:id/send-email", authMiddleware, sendInvoiceEmail);


export default router;
