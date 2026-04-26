import Invoice from "../models/invoice.model.js";
import path from "path";
import fs from "fs";
import { generateInvoiceNumber } from "../utils/generateInvoiceNumber.js";
import { generateInvoicePDF } from "../utils/generateInvoicePDF.js";
import { sendEmail } from "../utils/sendEmail.js";
import TimeEntry from "../models/timeEntry.model.js";
import Work from "../models/work.model.js";
import { createPaymentLink } from "../utils/createPaymentLink.js";
import User from "../models/user.model.js";

export const createInvoice = async (req, res) => {
  try {
    const {
      clientId,
      items,
      gstPercent,
      seller,
      invoiceDate,
      dueDate,
    } = req.body;

    /* ---------------- CALCULATIONS ---------------- */
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const gstAmount = (subtotal * gstPercent) / 100;
    const totalAmount = subtotal + gstAmount;

    /* ---------------- CREATE INVOICE ---------------- */
    const invoice = await Invoice.create({
      userId: req.user.id,
      clientId,
      invoiceNumber: generateInvoiceNumber(),
      invoiceDate,
      dueDate,
      items,
      subtotal,
      gstPercent,
      gstAmount,
      totalAmount,
      seller,
      status: "draft",
    });

    /* ---------------- CREATE PAYMENT LINK IF PAYMENT CONNECTED ---------------- */
    const user = await User.findById(req.user.id);

    let paymentLink = null;

    if (user.payment?.connected) {
    paymentLink = await createPaymentLink({
        amount: totalAmount,
        invoiceNumber: invoice.invoiceNumber,
        client: { name: clientId.name, email: clientId.email },
        userPayment: user.payment,
    });

    invoice.paymentLinkId = paymentLink.id;
    invoice.paymentUrl = paymentLink.short_url;
    }
    /* ---------------- MARK TIME ENTRIES AS INVOICED ---------------- */
    const timeEntryIds = items
      .filter((i) => i.source === "time" && i.sourceId)
      .map((i) => i.sourceId);

    if (timeEntryIds.length > 0) {
      await TimeEntry.updateMany(
        { _id: { $in: timeEntryIds }, userId: req.user.id },
        { $set: { isInvoiced: true, invoiceId: invoice._id } }
      );
    }

    /* ---------------- MARK WORK AS INVOICED ---------------- */
    const workIds = items
      .filter((i) => i.source === "work" && i.sourceId)
      .map((i) => i.sourceId);

    if (workIds.length > 0) {
      await Work.updateMany(
        { _id: { $in: workIds }, userId: req.user.id },
        { $set: { isInvoiced: true, invoiceId: invoice._id } }
      );
    }

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ userId: req.user.id })
      .populate("clientId", "name email")
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).populate("clientId", "name email address");

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE invoice status
export const updateInvoiceStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatus = ["draft", "sent", "paid", "overdue"];
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { status },
      { new: true }
    );

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const downloadInvoicePDF = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).populate("clientId");

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    const pdfBuffer = await generateInvoicePDF(invoice);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`
    );

    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const duplicateInvoice = async (req, res) => {
  try {
    const original = await Invoice.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!original) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    const newInvoiceNumber = await generateInvoiceNumber();

    const newInvoice = await Invoice.create({
      userId: req.user.id,
      invoiceNumber: newInvoiceNumber, // ✅ FIX
      clientId: original.clientId,
      items: original.items,
      gstPercent: original.gstPercent,
      subtotal: original.subtotal,
      gstAmount: original.gstAmount,
      totalAmount: original.totalAmount,
      seller: original.seller,
      status: "draft",
      invoiceDate: new Date(),
      dueDate: original.dueDate,
    });

    res.json(newInvoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const sendInvoiceEmail = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).populate("clientId");

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (!invoice.clientId.email) {
      return res.status(400).json({ message: "Client email missing" });
    }

    const pdfBuffer = await generateInvoicePDF(invoice);

    await sendEmail({
    to: invoice.clientId.email,
    subject: `Invoice ${invoice.invoiceNumber}`,
    html: `<p>Please find attached your invoice.</p>`,
    attachments: [
        {
        filename: `${invoice.invoiceNumber}.pdf`,
        content: pdfBuffer,
        },
    ],
    });

    invoice.status = "sent";
    await invoice.save();

    res.json({ message: "Invoice email sent successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};