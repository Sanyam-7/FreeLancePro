import cron from "node-cron";
import Invoice from "../models/invoice.model.js";
import { sendEmail } from "../utils/sendEmail.js";
import { generateInvoicePDF } from "../utils/generateInvoicePDF.js";

export const startInvoiceReminderJob = () => {
  // Runs every day at 9 AM
  cron.schedule("* 9 * * *", async () => {
    console.log("🔔 Running invoice reminder job");

    const today = new Date();
    const twoDaysLater = new Date();
    twoDaysLater.setDate(today.getDate() + 2);

    /* ---------------- BEFORE DUE REMINDERS ---------------- */
    const upcomingInvoices = await Invoice.find({
      status: { $in: ["draft", "sent"] },
      dueDate: {
        $gte: today,
        $lte: twoDaysLater,
      },
      reminderBeforeSent: false,
    }).populate("clientId");

    for (const invoice of upcomingInvoices) {
      const pdfBuffer = await generateInvoicePDF(invoice);

      await sendEmail({
        to: invoice.clientId.email,
        subject: `Payment Reminder: Invoice ${invoice.invoiceNumber}`,
        html: `
          <p>Hello ${invoice.clientId.name},</p>
          <p>This is a reminder that your invoice <b>${invoice.invoiceNumber}</b>
          is due on <b>${invoice.dueDate.toDateString()}</b>.</p>
          <p>Total Amount: ₹${invoice.totalAmount}</p>
        `,
        attachments: [
          {
            filename: `${invoice.invoiceNumber}.pdf`,
            content: pdfBuffer,
          },
        ],
      });

      invoice.reminderBeforeSent = true;
      await invoice.save();
    }

    /* ---------------- AFTER DUE REMINDERS ---------------- */
    const overdueInvoices = await Invoice.find({
      status: { $in: ["draft", "sent", "overdue"] }, // ✅ "overdue" add karo
      dueDate: { $lte: today },
      reminderAfterSent: false,
    }).populate("clientId");

    for (const invoice of overdueInvoices) {
      console.log("Sending overdue reminder for invoice:", invoice.invoiceNumber);
      const pdfBuffer = await generateInvoicePDF(invoice);

      await sendEmail({
        to: invoice.clientId.email,
        subject: `Overdue Invoice: ${invoice.invoiceNumber}`,
        html: `
          <p>Hello ${invoice.clientId.name},</p>
          <p>Your invoice <b>${invoice.invoiceNumber}</b> is now overdue.</p>
          <p>Please make the payment at the earliest.</p>
          <p>Total Amount: ₹${invoice.totalAmount}</p>
        `,
        attachments: [
          {
            filename: `${invoice.invoiceNumber}.pdf`,
            content: pdfBuffer,
          },
        ],
      });

      invoice.reminderAfterSent = true;
      invoice.status = "overdue";
      await invoice.save();
    }
  });
};
